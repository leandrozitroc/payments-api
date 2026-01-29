import { UpdatePaymentUseCase } from './update-payment.use-case';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentMethod } from '../../domain/enums/payment-method.enum';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';
import { NotFoundException } from '@nestjs/common';

describe('UpdatePaymentUseCase', () => {
  let useCase: UpdatePaymentUseCase;
  let paymentRepository: jest.Mocked<PaymentRepositoryInterface>;

  beforeEach(() => {
    paymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    useCase = new UpdatePaymentUseCase(paymentRepository);
  });

  it('should update payment status', async () => {
    const existingPayment = new Payment({
      id: '1',
      cpf: '12345678901',
      description: 'Test payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.PIX,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const updatedPayment = { ...existingPayment, status: PaymentStatus.PAID };

    paymentRepository.findById.mockResolvedValue(existingPayment);
    paymentRepository.update.mockResolvedValue(
      new Payment(updatedPayment),
    );

    const result = await useCase.execute({
      id: '1',
      status: PaymentStatus.PAID,
    });

    expect(result.status).toBe(PaymentStatus.PAID);
    expect(paymentRepository.update).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundException when payment does not exist', async () => {
    paymentRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute({
        id: 'non-existent',
        status: PaymentStatus.PAID,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should update payment description and amount', async () => {
    const existingPayment = new Payment({
      id: '1',
      cpf: '12345678901',
      description: 'Old description',
      amount: 100.0,
      paymentMethod: PaymentMethod.PIX,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    paymentRepository.findById.mockResolvedValue(existingPayment);
    paymentRepository.update.mockResolvedValue(existingPayment);

    const result = await useCase.execute({
      id: '1',
      description: 'New description',
      amount: 150.0,
    });

    expect(result.description).toBe('New description');
    expect(result.amount).toBe(150.0);
  });
});
