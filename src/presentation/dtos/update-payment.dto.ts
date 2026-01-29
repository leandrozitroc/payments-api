import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';

export class UpdatePaymentDto {
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  amount?: number;
}
