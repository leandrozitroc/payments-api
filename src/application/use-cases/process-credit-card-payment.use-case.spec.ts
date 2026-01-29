import { ProcessCreditCardPaymentUseCase } from './process-credit-card-payment.use-case';
import { PaymentRepositoryInterface } from '../../domain/repositories/payment.repository.interface';
import { MercadoPagoRepositoryInterface } from '../../domain/repositories/mercadopago.repository.interface';
import { Payment } from '../../domain/entities/payment.entity';
import { PaymentMethod } from '../../domain/enums/payment-method.enum';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';

describe('ProcessCreditCardPaymentUseCase', () => {
  let useCase: ProcessCreditCardPaymentUseCase;
  let paymentRepository: jest.Mocked<PaymentRepositoryInterface>;
  let mercadoPagoRepository: jest.Mocked<MercadoPagoRepositoryInterface>;

  beforeEach(() => {
    paymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    mercadoPagoRepository = {
      createPreference: jest.fn(),
    };

    useCase = new ProcessCreditCardPaymentUseCase(
      paymentRepository,
      mercadoPagoRepository,
    );
  });

  it('should process credit card payment and update with preference ID', async () => {
    const payment = new Payment({
      id: '1',
      cpf: '12345678901',
      description: 'Credit card payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const preference = {
      id: 'preference-123',
      initPoint: 'https://mercadopago.com/checkout/preference-123',
    };

    mercadoPagoRepository.createPreference.mockResolvedValue(preference);
    paymentRepository.update.mockResolvedValue(payment);

    const result = await useCase.execute(payment);

    expect(mercadoPagoRepository.createPreference).toHaveBeenCalledWith({
      description: payment.description,
      amount: payment.amount,
    });
    expect(paymentRepository.update).toHaveBeenCalled();
    expect(result.mercadoPagoPreferenceId).toBe(preference.id);
  });

  it('should throw error when MercadoPago fails', async () => {
    const payment = new Payment({
      id: '1',
      cpf: '12345678901',
      description: 'Credit card payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.CREDIT_CARD,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    mercadoPagoRepository.createPreference.mockRejectedValue(
      new Error('MercadoPago API error'),
    );

    await expect(useCase.execute(payment)).rejects.toThrow('MercadoPago API error');
  });
});
