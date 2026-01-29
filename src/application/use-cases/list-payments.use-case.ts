import { Injectable, Inject } from '@nestjs/common';
import { Payment } from '../../domain/entities/payment.entity';
import {
  PaymentRepositoryInterface,
  PaymentFilters,
} from '../../domain/repositories/payment.repository.interface';

@Injectable()
export class ListPaymentsUseCase {
  constructor(
    @Inject('PaymentRepositoryInterface')
    private readonly paymentRepository: PaymentRepositoryInterface,
  ) {}

  async execute(filters?: PaymentFilters): Promise<Payment[]> {
    return await this.paymentRepository.findAll(filters);
  }
}
