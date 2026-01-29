import { PaymentMethod } from '../enums/payment-method.enum';
import { PaymentStatus } from '../enums/payment-status.enum';

export class Payment {
  id: string;
  cpf: string;
  description: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  mercadoPagoPreferenceId?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<Payment>) {
    Object.assign(this, partial);
  }

  isPending(): boolean {
    return this.status === PaymentStatus.PENDING;
  }

  markAsPaid(): void {
    this.status = PaymentStatus.PAID;
  }

  markAsFailed(): void {
    this.status = PaymentStatus.FAIL;
  }

  isCreditCard(): boolean {
    return this.paymentMethod === PaymentMethod.CREDIT_CARD;
  }

  isPix(): boolean {
    return this.paymentMethod === PaymentMethod.PIX;
  }
}
