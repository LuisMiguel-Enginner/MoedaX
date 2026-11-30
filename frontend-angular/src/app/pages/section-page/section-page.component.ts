<<<<<<< HEAD
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService, CurrentUser } from '../../services/auth.service';
import {
  DemoAccount,
  DemoInvestment,
  MarketAsset,
  MoedaxDataService,
  PriceAlert,
} from '../../services/moedax-data.service';

type SectionName = 'market' | 'portfolio' | 'alerts' | 'history';
=======
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534

@Component({
  selector: 'app-section-page',
  standalone: false,
  templateUrl: './section-page.component.html',
<<<<<<< HEAD
  styleUrl: './section-page.component.css',
})
export class SectionPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly data = inject(MoedaxDataService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly section: SectionName = this.route.snapshot.data['section'] as SectionName;
  readonly title = String(this.route.snapshot.data['title'] ?? 'Seção');
  user?: CurrentUser;
  assets: MarketAsset[] = [];
  favorites: string[] = [];
  account: DemoAccount = this.data.getAccount('demo-user-1');
  alerts: PriceAlert[] = [];
  loading = true;
  message = '';
  error = '';
  depositAmount: number | null = null;
  editingInvestmentId: string | null = null;
  investmentSymbol = '';
  investmentQuantity: number | null = 1;
  investmentUnitPrice: number | null = null;
  editingAlertId: string | null = null;
  alertForm = {
    symbol: '',
    targetPrice: null as number | null,
    condition: 'above' as 'above' | 'below',
    note: '',
  };

  async ngOnInit(): Promise<void> {
    this.user = await this.auth.getCurrentUser();
    this.account = this.data.getAccount(this.user.id);
    this.alerts = this.data.getPriceAlerts(this.user.id);
    await this.loadAssets();
    this.favorites = this.data.getFavoriteSymbols(this.user.id, this.assets);
    this.alertForm.symbol = this.assets[0]?.symbol || '';
    this.loading = false;
    this.changeDetector.markForCheck();
  }

  get selectedAsset(): MarketAsset | undefined {
    return this.assets.find((asset) => asset.symbol === this.investmentSymbol);
  }

  get estimatedInvestmentCost(): number {
    return Number(this.investmentQuantity || 0) * Number(this.investmentUnitPrice || 0);
  }

  isFavorite(symbol: string): boolean {
    return this.favorites.includes(symbol);
  }

  toggleFavorite(asset: MarketAsset): void {
    this.favorites = this.isFavorite(asset.symbol)
      ? this.favorites.filter((symbol) => symbol !== asset.symbol)
      : [...this.favorites, asset.symbol];
    this.data.saveFavoriteSymbols(this.currentUserId, this.favorites);
    this.message = this.isFavorite(asset.symbol)
      ? `${asset.symbol} foi adicionado aos favoritos.`
      : `${asset.symbol} foi removido dos favoritos.`;
    this.error = '';
  }

  startPurchase(asset: MarketAsset): void {
    this.editingInvestmentId = null;
    this.investmentSymbol = asset.symbol;
    this.investmentQuantity = 1;
    this.investmentUnitPrice = this.data.priceInBrl(asset.price);
    this.message = '';
    this.error = '';
  }

  editInvestment(investment: DemoInvestment): void {
    this.editingInvestmentId = investment.id;
    this.investmentSymbol = investment.symbol;
    this.investmentQuantity = investment.quantity;
    this.investmentUnitPrice = investment.unitPrice;
    this.message = '';
    this.error = '';
  }

  cancelInvestmentEdit(): void {
    this.editingInvestmentId = null;
    this.investmentSymbol = '';
    this.investmentQuantity = 1;
    this.investmentUnitPrice = null;
  }

  saveInvestment(): void {
    if (!this.user || !this.investmentSymbol) {
      this.error = 'Selecione um ativo antes de continuar.';
      return;
    }

    try {
      const asset = this.assets.find((item) => item.symbol === this.investmentSymbol);
      if (!asset) {
        throw new Error('O ativo selecionado não está disponível.');
      }

      this.account = this.editingInvestmentId
        ? this.data.updateInvestment(
          this.user.id,
          this.editingInvestmentId,
          Number(this.investmentQuantity),
          Number(this.investmentUnitPrice),
        )
        : this.data.addInvestment(
          this.user.id,
          asset.symbol,
          asset.name,
          Number(this.investmentQuantity),
          Number(this.investmentUnitPrice),
        );
      this.message = this.editingInvestmentId ? 'Investimento atualizado.' : 'Compra demo registrada.';
      this.error = '';
      this.cancelInvestmentEdit();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Não foi possível salvar o investimento.';
    }
  }

  deleteInvestment(investment: DemoInvestment): void {
    if (!this.user) return;
    try {
      this.account = this.data.deleteInvestment(this.user.id, investment.id);
      this.message = `Investimento em ${investment.symbol} removido; o valor demo foi devolvido ao saldo.`;
      this.error = '';
      if (this.editingInvestmentId === investment.id) this.cancelInvestmentEdit();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Não foi possível remover o investimento.';
    }
  }

  addDeposit(): void {
    if (!this.user) return;
    try {
      this.account = this.data.addDeposit(this.user.id, Number(this.depositAmount));
      this.depositAmount = null;
      this.message = 'Saldo virtual adicionado à conta demo.';
      this.error = '';
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Não foi possível adicionar saldo.';
    }
  }

  editAlert(alert: PriceAlert): void {
    this.editingAlertId = alert.id;
    this.alertForm = {
      symbol: alert.symbol,
      targetPrice: alert.targetPrice,
      condition: alert.condition,
      note: alert.note,
    };
    this.message = '';
    this.error = '';
  }

  cancelAlertEdit(): void {
    this.editingAlertId = null;
    this.alertForm = {
      symbol: this.assets[0]?.symbol || '',
      targetPrice: null,
      condition: 'above',
      note: '',
    };
  }

  saveAlert(): void {
    if (!this.user || this.alertForm.targetPrice === null) {
      this.error = 'Selecione um ativo e informe o preço-alvo.';
      return;
    }
    try {
      this.alerts = this.data.savePriceAlert(this.user.id, {
        symbol: this.alertForm.symbol,
        targetPrice: Number(this.alertForm.targetPrice),
        condition: this.alertForm.condition,
        note: this.alertForm.note,
      }, this.editingAlertId || undefined);
      this.message = this.editingAlertId ? 'Alerta atualizado.' : 'Alerta cadastrado.';
      this.error = '';
      this.cancelAlertEdit();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Não foi possível salvar o alerta.';
    }
  }

  deleteAlert(alert: PriceAlert): void {
    if (!this.user) return;
    this.alerts = this.data.deletePriceAlert(this.user.id, alert.id);
    this.message = 'Alerta removido.';
    this.error = '';
    if (this.editingAlertId === alert.id) this.cancelAlertEdit();
  }

  money(value: number): string {
    return this.data.formatBrl(value);
  }

  formatQuantity(value: number): string {
    return value.toLocaleString('pt-BR', { maximumFractionDigits: 8 });
  }

  formatDate(date: string): string {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleString('pt-BR');
  }

  assetName(symbol: string): string {
    return this.assets.find((asset) => asset.symbol === symbol)?.name || symbol;
  }

  private get currentUserId(): string {
    return this.user?.id || 'demo-user-1';
  }

  private async loadAssets(): Promise<void> {
    try {
      this.assets = await this.data.getAssets();
    } catch (error) {
      console.error('Erro ao carregar ativos do Worker Cloudflare:', error);
      this.assets = this.data.fallbackAssets;
      this.message = 'Cotações de demonstração: não foi possível consultar a API Cloudflare.';
    }
  }
=======
})
export class SectionPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = String(this.route.snapshot.data['title'] ?? 'Seção');
>>>>>>> c79e79ac751905b0d7a34eb9db957624da2f1534
}
