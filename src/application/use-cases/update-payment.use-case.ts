import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';

export interface UpdatePaymentInput {
  id: string;
  status?: PaymentStatus;
  description?: string;
  amount?: number;
}

@Injectable()
export class UpdatePaymentUseCase {
  constructor(
    @Inject('PaymentRepositoryInterface')
    private readonly paymentRepository: PaymentRepositoryInterface,
  ) {}

  async execute(input: UpdatePaymentInput): Promise<Payment> {
    const payment = await this.paymentRepository.findById(input.id);

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${input.id} not found`);
    }

    if (input.status) {
      payment.status = input.status;
    }

    if (input.description) {
      payment.description = input.description;
    }

    if (input.amount) {
      payment.amount = input.amount;
    }

    payment.updatedAt = new Date();

    return await this.paymentRepository.update(payment);
  }
}
