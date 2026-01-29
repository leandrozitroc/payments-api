import { Payment } from './payment.entity';
import { PaymentMethod } from '../enums/payment-method.enum';
import { PaymentStatus } from '../enums/payment-status.enum';

describe('Payment Entity', () => {
  it('should create a payment instance', () => {
    const payment = new Payment({
      id: '1',
      cpf: '12345678901',
      description: 'Test payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.PIX,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(payment.id).toBe('1');
    expect(payment.cpf).toBe('12345678901');
    expect(payment.status).toBe(PaymentStatus.PENDING);
  });

  it('should check if payment is pending', () => {
    const payment = new Payment({
      status: PaymentStatus.PENDING,
      paymentMethod: PaymentMethod.PIX,
    } as any);

    expect(payment.isPending()).toBe(true);
  });

  it('should mark payment as paid', () => {
    const payment = new Payment({
      status: PaymentStatus.PENDING,
      paymentMethod: PaymentMethod.PIX,
    } as any);

    payment.markAsPaid();

    expect(payment.status).toBe(PaymentStatus.PAID);
  });

  it('should mark payment as failed', () => {
    const payment = new Payment({
      status: PaymentStatus.PENDING,
      paymentMethod: PaymentMethod.PIX,
    } as any);

    payment.markAsFailed();

    expect(payment.status).toBe(PaymentStatus.FAIL);
  });

  it('should check if payment is credit card', () => {
    const payment = new Payment({
      paymentMethod: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PENDING,
    } as any);

    expect(payment.isCreditCard()).toBe(true);
    expect(payment.isPix()).toBe(false);
  });

  it('should check if payment is PIX', () => {
    const payment = new Payment({
      paymentMethod: PaymentMethod.PIX,
      status: PaymentStatus.PENDING,
    } as any);

    expect(payment.isPix()).toBe(true);
    expect(payment.isCreditCard()).toBe(false);
  });
});
