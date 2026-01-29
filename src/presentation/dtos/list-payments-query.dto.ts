import { IsEnum, IsOptional, Matches } from 'class-validator';
import { PaymentMethod } from '../../domain/enums/payment-method.enum';

export class ListPaymentsQueryDto {
  @IsOptional()
  @Matches(/^\d{11}$/, { message: 'CPF must be exactly 11 digits' })
  cpf?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;
}
