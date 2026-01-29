import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PaymentEntity } from './infrastructure/database/entities/payment.entity';
import { PaymentRepository } from './infrastructure/database/repositories/payment.repository';
import { MercadoPagoRepository } from './infrastructure/mercadopago/mercadopago.repository';
import { CreatePaymentUseCase } from './application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from './application/use-cases/update-payment.use-case';
import { GetPaymentByIdUseCase } from './application/use-cases/get-payment-by-id.use-case';
import { ListPaymentsUseCase } from './application/use-cases/list-payments.use-case';
import { ProcessCreditCardPaymentUseCase } from './application/use-cases/process-credit-card-payment.use-case';
import { PaymentController } from './presentation/controllers/payment.controller';
import { TemporalService } from './infrastructure/temporal/temporal.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'payment_api',
      entities: [PaymentEntity],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([PaymentEntity]),
  ],
  controllers: [PaymentController],
  providers: [
    {
      provide: 'PaymentRepositoryInterface',
      useClass: PaymentRepository,
    },
    {
      provide: 'MercadoPagoRepositoryInterface',
      useClass: MercadoPagoRepository,
    },
    PaymentRepository,
    MercadoPagoRepository,
    CreatePaymentUseCase,
    UpdatePaymentUseCase,
    GetPaymentByIdUseCase,
    ListPaymentsUseCase,
    ProcessCreditCardPaymentUseCase,
    TemporalService,
  ],
  exports: [
    CreatePaymentUseCase,
    UpdatePaymentUseCase,
    GetPaymentByIdUseCase,
    ListPaymentsUseCase,
    ProcessCreditCardPaymentUseCase,
  ],
})
export class AppModule {}
