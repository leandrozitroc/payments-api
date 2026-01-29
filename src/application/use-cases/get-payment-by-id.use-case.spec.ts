import { GetPaymentByIdUseCase } from './get-payment-by-id.use-case';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentMethod } from '../../domain/enums/payment-method.enum';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';
import { NotFoundException } from '@nestjs/common';

describe('GetPaymentByIdUseCase', () => {
  let useCase: GetPaymentByIdUseCase;
  let paymentRepository: jest.Mocked<PaymentRepositoryInterface>;

  beforeEach(() => {
    paymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    useCase = new GetPaymentByIdUseCase(paymentRepository);
  });

  it('should return payment when found', async () => {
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

    paymentRepository.findById.mockResolvedValue(payment);

    const result = await useCase.execute('1');

    expect(result).toBe(payment);
    expect(paymentRepository.findById).toHaveBeenCalledWith('1');
  });

  it('should throw NotFoundException when payment not found', async () => {
    paymentRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent')).rejects.toThrow(
      NotFoundException,
    );
  });
});
