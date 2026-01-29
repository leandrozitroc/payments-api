import { CreatePaymentUseCase } from './create-payment.use-case';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentMethod } from '../../domain/enums/payment-method.enum';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';

describe('CreatePaymentUseCase', () => {
  let useCase: CreatePaymentUseCase;
  let paymentRepository: jest.Mocked<PaymentRepositoryInterface>;

  beforeEach(() => {
    paymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    useCase = new CreatePaymentUseCase(paymentRepository);
  });

  it('should create a payment with PENDING status', async () => {
    const input = {
      cpf: '12345678901',
      description: 'Test payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.PIX,
    };

    const expectedPayment = new Payment({
      id: '1',
      ...input,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    paymentRepository.create.mockResolvedValue(expectedPayment);

    const result = await useCase.execute(input);

    expect(result.status).toBe(PaymentStatus.PENDING);
    expect(result.cpf).toBe(input.cpf);
    expect(result.amount).toBe(input.amount);
    expect(paymentRepository.create).toHaveBeenCalledTimes(1);
  });

  it('should create a payment with PIX method', async () => {
    const input = {
      cpf: '12345678901',
      description: 'PIX payment',
      amount: 50.0,
      paymentMethod: PaymentMethod.PIX,
    };

    const expectedPayment = new Payment({
      id: '2',
      ...input,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    paymentRepository.create.mockResolvedValue(expectedPayment);

    const result = await useCase.execute(input);

    expect(result.paymentMethod).toBe(PaymentMethod.PIX);
  });

  it('should create a payment with CREDIT_CARD method', async () => {
    const input = {
      cpf: '98765432100',
      description: 'Credit card payment',
      amount: 200.0,
      paymentMethod: PaymentMethod.CREDIT_CARD,
    };

    const expectedPayment = new Payment({
      id: '3',
      ...input,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    paymentRepository.create.mockResolvedValue(expectedPayment);

    const result = await useCase.execute(input);

    expect(result.paymentMethod).toBe(PaymentMethod.CREDIT_CARD);
  });
});
