import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../../app.module';
import { CreatePaymentUseCase } from '../../../application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from '../../../application/use-cases/update-payment.use-case';
import { ProcessCreditCardPaymentUseCase } from '../../../application/use-cases/process-credit-card-payment.use-case';
import { GetPaymentByIdUseCase } from '../../../application/use-cases/get-payment-by-id.use-case';
import { PaymentMethod } from '../../../domain/enums/payment-method.enum';
import { PaymentStatus } from '../../../domain/enums/payment-status.enum';

let app: any;

async function getApp() {
  if (!app) {
    app = await NestFactory.createApplicationContext(AppModule);
  }
  return app;
}

export async function createPaymentActivity(data: {
  cpf: string;
  description: string;
  amount: number;
  paymentMethod: string;
}): Promise<any> {
  const appContext = await getApp();
  const useCase = appContext.get(CreatePaymentUseCase);

  return await useCase.execute({
    cpf: data.cpf,
    description: data.description,
    amount: data.amount,
    paymentMethod: data.paymentMethod as PaymentMethod,
  });
}

export async function processMercadoPagoActivity(data: {
  paymentId: string;
  description: string;
  amount: number;
}): Promise<any> {
  const appContext = await getApp();
  const getPaymentUseCase = appContext.get(GetPaymentByIdUseCase);
  const processPaymentUseCase = appContext.get(ProcessCreditCardPaymentUseCase);

  const payment = await getPaymentUseCase.execute(data.paymentId);
  return await processPaymentUseCase.execute(payment);
}

export async function updatePaymentStatusActivity(data: {
  paymentId: string;
  status: string;
  mercadoPagoPreferenceId?: string;
}): Promise<void> {
  const appContext = await getApp();
  const useCase = appContext.get(UpdatePaymentUseCase);

  await useCase.execute({
    id: data.paymentId,
    status: data.status as PaymentStatus,
  });
}
