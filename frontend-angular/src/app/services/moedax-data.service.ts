import { inject, Injectable } from '@angular/core';
import { CloudflareApiService } from './cloudflare-api.service';

export interface MarketAsset {
  symbol: string;
  name: string;
  type: 'crypto' | 'fiat';
  price: string;
  change: string;
  direction: 'up' | 'down';
  icon: string;
  color: string;
}

export interface DemoInvestment {
  id: string;
  symbol: string;
  assetName: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  date: string;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'above' | 'below';
  note: string;
  createdAt: string;
}

export interface DemoTransaction {
  id: string;
  investmentId?: string;
  type: string;
  title: string;
  description: string;
  amount: number;
  date: string;
}

export interface DemoAccount {
  balance: number;
  deposits: Array<{ amount: number; date: string }>;
  holdings: Record<string, number>;
  investments: DemoInvestment[];
  transactions: DemoTransaction[];
  investedTotal: number;
}

const FALLBACK_ASSETS: MarketAsset[] = [
  { symbol: 'BTC', name: 'Bitcoin', type: 'crypto', price: 'R$ 621.480,20', change: '+3,84%', direction: 'up', icon: '₿', color: 'btc' },
  { symbol: 'ETH', name: 'Ethereum', type: 'crypto', price: 'R$ 18.942,70', change: '+2,19%', direction: 'up', icon: '◆', color: 'eth' },
  { symbol: 'USD', name: 'Dólar americano', type: 'fiat', price: 'R$ 5,2841', change: '-0,42%', direction: 'down', icon: '$', color: 'usd' },
  { symbol: 'EUR', name: 'Euro', type: 'fiat', price: 'R$ 6,1087', change: '+0,16%', direction: 'up', icon: '€', color: 'eur' },
];

const accountKey = (userId: string): string => `moedax_demo_account_${userId}`;
const alertKey = (userId: string): string => `moedax_demo_alerts_${userId}`;
const createId = (): string => globalThis.crypto?.randomUUID?.()
  ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const emptyAccount = (): DemoAccount => ({
  balance: 0,
  deposits: [],
  holdings: {},
  investments: [],
  transactions: [],
  investedTotal: 0,
});

@Injectable({ providedIn: 'root' })
export class MoedaxDataService {
  private readonly api = inject(CloudflareApiService);

  async getAssets(): Promise<MarketAsset[]> {
    const result = await this.api.request<{ assets?: MarketAsset[] }>('/api/assets');
    if (!Array.isArray(result.assets) || result.assets.length === 0) {
      throw new Error('O servidor não retornou cotações disponíveis.');
    }
    return result.assets;
  }

  async getHistory(symbol: string): Promise<Array<{ timestamp: number; price: number }>> {
    const result = await this.api.request<{ history?: Array<{ timestamp: number; price: number }> }>(
      `/api/history?symbol=${encodeURIComponent(symbol)}&period=24h`,
    );
    return Array.isArray(result.history) ? result.history : [];
  }

  getAccount(userId: string): DemoAccount {
    const stored = localStorage.getItem(accountKey(userId));
    if (!stored) {
      return emptyAccount();
    }

    try {
      const account = JSON.parse(stored) as Partial<DemoAccount>;
      const investments = Array.isArray(account.investments)
        ? account.investments.map((investment, index) => {
          const quantity = Number(investment.quantity) || 0;
          const amount = Number(investment.amount) || 0;
          const unitPrice = Number(investment.unitPrice) || (quantity ? amount / quantity : 0);
          return {
            id: investment.id || `legacy-${userId}-${index}`,
            symbol: String(investment.symbol || ''),
            assetName: String(investment.assetName || investment.symbol || 'Ativo'),
            quantity,
            unitPrice,
            amount: amount || quantity * unitPrice,
            date: String(investment.date || new Date().toISOString()),
          };
        }).filter((investment) => investment.symbol && investment.quantity > 0 && investment.amount > 0)
        : [];
      const holdings = investments.reduce<Record<string, number>>((result, investment) => {
        result[investment.symbol] = (result[investment.symbol] || 0) + investment.quantity;
        return result;
      }, {});
      const legacyHoldings = account.holdings && typeof account.holdings === 'object'
        ? account.holdings
        : {};

      return {
        ...emptyAccount(),
        ...account,
        balance: Number.isFinite(account.balance) ? Number(account.balance) : 0,
        deposits: Array.isArray(account.deposits) ? account.deposits : [],
        holdings: investments.length ? holdings : legacyHoldings,
        investments,
        transactions: Array.isArray(account.transactions) ? account.transactions : [],
        investedTotal: investments.length
          ? investments.reduce((total, investment) => total + investment.amount, 0)
          : Number(account.investedTotal) || 0,
      };
    } catch (error) {
      console.error('Não foi possível ler a conta demo salva.', error);
      return emptyAccount();
    }
  }

  addDeposit(userId: string, amount: number): DemoAccount {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('Informe um valor de depósito maior que zero.');
    }

    const account = this.getAccount(userId);
    const date = new Date().toISOString();
    const transaction: DemoTransaction = {
      id: createId(),
      type: 'deposit',
      title: 'Depósito na conta demo',
      description: 'Saldo virtual adicionado',
      amount,
      date,
    };
    return this.saveAccount(userId, {
      ...account,
      balance: account.balance + amount,
      deposits: [{ amount, date }, ...account.deposits],
      transactions: [transaction, ...account.transactions],
    });
  }

  addInvestment(
    userId: string,
    symbol: string,
    assetName: string,
    quantity: number,
    unitPrice: number,
  ): DemoAccount {
    this.validateInvestment(symbol, quantity, unitPrice);
    const account = this.getAccount(userId);
    const amount = quantity * unitPrice;
    if (amount > account.balance) {
      throw new Error('Saldo demo insuficiente. Adicione saldo antes de investir.');
    }

    const date = new Date().toISOString();
    const investment: DemoInvestment = {
      id: createId(),
      symbol,
      assetName,
      quantity,
      unitPrice,
      amount,
      date,
    };
    const transaction: DemoTransaction = {
      id: createId(),
      investmentId: investment.id,
      type: 'purchase',
      title: `Compra de ${symbol}`,
      description: `${quantity} ${symbol} a ${this.formatBrl(unitPrice)} por unidade`,
      amount,
      date,
    };

    return this.saveAccount(userId, {
      ...account,
      balance: account.balance - amount,
      investments: [investment, ...account.investments],
      holdings: {
        ...account.holdings,
        [symbol]: (account.holdings[symbol] || 0) + quantity,
      },
      investedTotal: account.investedTotal + amount,
      transactions: [transaction, ...account.transactions],
    });
  }

  updateInvestment(
    userId: string,
    investmentId: string,
    quantity: number,
    unitPrice: number,
  ): DemoAccount {
    this.validateInvestment('investment', quantity, unitPrice);
    const account = this.getAccount(userId);
    const existing = account.investments.find((investment) => investment.id === investmentId);
    if (!existing) {
      throw new Error('O investimento não foi encontrado.');
    }

    const amount = quantity * unitPrice;
    const availableBalance = account.balance + existing.amount;
    if (amount > availableBalance) {
      throw new Error('Saldo demo insuficiente para aumentar este investimento.');
    }

    const updated: DemoInvestment = { ...existing, quantity, unitPrice, amount };
    const investments = account.investments.map((investment) =>
      investment.id === investmentId ? updated : investment,
    );
    const holdings = this.calculateHoldings(investments);
    const transactions = account.transactions.map((transaction) => transaction.investmentId === investmentId
      ? {
        ...transaction,
        title: `Compra de ${updated.symbol}`,
        description: `${quantity} ${updated.symbol} a ${this.formatBrl(unitPrice)} por unidade`,
        amount,
      }
      : transaction);

    return this.saveAccount(userId, {
      ...account,
      balance: availableBalance - amount,
      investments,
      holdings,
      investedTotal: investments.reduce((total, investment) => total + investment.amount, 0),
      transactions,
    });
  }

  deleteInvestment(userId: string, investmentId: string): DemoAccount {
    const account = this.getAccount(userId);
    const investment = account.investments.find((item) => item.id === investmentId);
    if (!investment) {
      throw new Error('O investimento não foi encontrado.');
    }

    const investments = account.investments.filter((item) => item.id !== investmentId);
    return this.saveAccount(userId, {
      ...account,
      balance: account.balance + investment.amount,
      investments,
      holdings: this.calculateHoldings(investments),
      investedTotal: investments.reduce((total, item) => total + item.amount, 0),
      transactions: account.transactions.filter((transaction) => transaction.investmentId !== investmentId),
    });
  }

  getPriceAlerts(userId: string): PriceAlert[] {
    const stored = localStorage.getItem(alertKey(userId));
    if (!stored) {
      return [];
    }

    try {
      const alerts = JSON.parse(stored) as unknown;
      return Array.isArray(alerts)
        ? alerts.filter((alert): alert is PriceAlert =>
          typeof alert?.id === 'string'
          && typeof alert?.symbol === 'string'
          && Number.isFinite(alert?.targetPrice)
          && (alert?.condition === 'above' || alert?.condition === 'below'))
        : [];
    } catch (error) {
      console.error('Não foi possível ler os alertas demo salvos.', error);
      return [];
    }
  }

  savePriceAlert(
    userId: string,
    alert: Omit<PriceAlert, 'id' | 'createdAt'>,
    alertId?: string,
  ): PriceAlert[] {
    if (!alert.symbol.trim() || !Number.isFinite(alert.targetPrice) || alert.targetPrice <= 0) {
      throw new Error('Selecione um ativo e informe um preço-alvo maior que zero.');
    }

    const alerts = this.getPriceAlerts(userId);
    const existing = alertId ? alerts.find((item) => item.id === alertId) : undefined;
    if (alertId && !existing) {
      throw new Error('O alerta não foi encontrado.');
    }

    const saved: PriceAlert = {
      id: alertId || createId(),
      symbol: alert.symbol,
      targetPrice: alert.targetPrice,
      condition: alert.condition,
      note: alert.note.trim(),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    const updated = existing
      ? alerts.map((item) => item.id === alertId ? saved : item)
      : [saved, ...alerts];
    localStorage.setItem(alertKey(userId), JSON.stringify(updated));
    return updated;
  }

  deletePriceAlert(userId: string, alertId: string): PriceAlert[] {
    const updated = this.getPriceAlerts(userId).filter((alert) => alert.id !== alertId);
    localStorage.setItem(alertKey(userId), JSON.stringify(updated));
    return updated;
  }

  getFavoriteSymbols(userId: string, assets: MarketAsset[]): string[] {
    const key = `moedax_favorites_${userId}`;
    const availableSymbols = assets.map((asset) => asset.symbol);
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const symbols = JSON.parse(stored) as unknown;
        if (Array.isArray(symbols)) {
          return symbols.filter((symbol): symbol is string => typeof symbol === 'string' && availableSymbols.includes(symbol));
        }
      } catch (error) {
        console.error('Não foi possível ler os ativos favoritos salvos.', error);
      }
    }

    const defaults = ['BTC', 'ETH', 'USD', 'EUR'].filter((symbol) => availableSymbols.includes(symbol));
    this.saveFavoriteSymbols(userId, defaults);
    return defaults;
  }

  saveFavoriteSymbols(userId: string, symbols: string[]): void {
    localStorage.setItem(`moedax_favorites_${userId}`, JSON.stringify([...new Set(symbols)]));
  }

  priceInBrl(price: string): number {
    return Number(price.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0;
  }

  formatBrl(value: number): string {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  changePercent(change: string): number {
    const value = Number(change.replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;
    return change.trim().startsWith('-') ? -Math.abs(value) : value;
  }

  get fallbackAssets(): MarketAsset[] {
    return FALLBACK_ASSETS;
  }

  private validateInvestment(symbol: string, quantity: number, unitPrice: number): void {
    if (!symbol.trim() || !Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new Error('Informe uma quantidade e um preço por unidade maiores que zero.');
    }
    if (!Number.isFinite(quantity * unitPrice)) {
      throw new Error('O valor total do investimento não é válido.');
    }
  }

  private calculateHoldings(investments: DemoInvestment[]): Record<string, number> {
    return investments.reduce<Record<string, number>>((holdings, investment) => {
      holdings[investment.symbol] = (holdings[investment.symbol] || 0) + investment.quantity;
      return holdings;
    }, {});
  }

  private saveAccount(userId: string, account: DemoAccount): DemoAccount {
    localStorage.setItem(accountKey(userId), JSON.stringify(account));
    window.dispatchEvent(new CustomEvent('moedax:account-updated', { detail: account }));
    return account;
  }
}
