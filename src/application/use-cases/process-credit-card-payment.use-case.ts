import { Injectable, Inject } from '@nestjs/common';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { MercadoPagoRepositoryInterface } from '../../domain/repositories/mercadopago.repository.interface';

@Injectable()
export class ProcessCreditCardPaymentUseCase {
  constructor(
    @Inject('PaymentRepositoryInterface')
    private readonly paymentRepository: PaymentRepositoryInterface,
    @Inject('MercadoPagoRepositoryInterface')
    private readonly mercadoPagoRepository: MercadoPagoRepositoryInterface,
  ) {}

  async execute(payment: Payment): Promise<Payment> {
    const preference = await this.mercadoPagoRepository.createPreference({
      description: payment.description,
      amount: payment.amount,
    });

    payment.mercadoPagoPreferenceId = preference.id;
    payment.updatedAt = new Date();

    return await this.paymentRepository.update(payment);
  }
}
