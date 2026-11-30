import { TestBed } from '@angular/core/testing';
import { MoedaxDataService } from './moedax-data.service';

describe('MoedaxDataService demo CRUD', () => {
  const userId = 'moedax-data-service-test';
  let service: MoedaxDataService;

  beforeEach(() => {
    localStorage.removeItem(`moedax_demo_account_${userId}`);
    localStorage.removeItem(`moedax_demo_alerts_${userId}`);
    TestBed.configureTestingModule({});
    service = TestBed.inject(MoedaxDataService);
  });

  afterEach(() => {
    localStorage.removeItem(`moedax_demo_account_${userId}`);
    localStorage.removeItem(`moedax_demo_alerts_${userId}`);
    TestBed.resetTestingModule();
  });

  it('creates, updates and deletes investments while keeping the virtual balance consistent', () => {
    service.addDeposit(userId, 1000);
    let account = service.addInvestment(userId, 'BTC', 'Bitcoin', 2, 100);
    const investmentId = account.investments[0].id;

    expect(account.balance).toBe(800);
    expect(account.holdings['BTC']).toBe(2);

    account = service.updateInvestment(userId, investmentId, 3, 150);
    expect(account.balance).toBe(550);
    expect(account.investedTotal).toBe(450);
    expect(account.holdings['BTC']).toBe(3);

    account = service.deleteInvestment(userId, investmentId);
    expect(account.balance).toBe(1000);
    expect(account.investments).toHaveLength(0);
    expect(account.holdings).toEqual({});
    expect(account.transactions).toHaveLength(1);
  });

  it('rejects an investment that exceeds the available demo balance', () => {
    service.addDeposit(userId, 100);

    expect(() => service.addInvestment(userId, 'BTC', 'Bitcoin', 2, 100))
      .toThrowError('Saldo demo insuficiente. Adicione saldo antes de investir.');
  });

  it('creates, updates, reads and deletes a price alert', () => {
    let alerts = service.savePriceAlert(userId, {
      symbol: 'BTC',
      targetPrice: 100000,
      condition: 'above',
      note: 'acompanhar',
    });
    const alertId = alerts[0].id;

    alerts = service.savePriceAlert(userId, {
      symbol: 'ETH',
      targetPrice: 5000,
      condition: 'below',
      note: 'revisar',
    }, alertId);

    expect(service.getPriceAlerts(userId)).toEqual(alerts);
    expect(alerts[0]).toMatchObject({ symbol: 'ETH', targetPrice: 5000, condition: 'below' });

    alerts = service.deletePriceAlert(userId, alertId);
    expect(alerts).toHaveLength(0);
  });
});
