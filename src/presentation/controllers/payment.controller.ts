import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreatePaymentDto } from '../dtos/create-payment.dto';
import { UpdatePaymentDto } from '../dtos/update-payment.dto';
import { ListPaymentsQueryDto } from '../dtos/list-payments-query.dto';
import { CreatePaymentUseCase } from '../../application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from '../../application/use-cases/update-payment.use-case';
import { GetPaymentByIdUseCase } from '../../application/use-cases/get-payment-by-id.use-case';
import { ListPaymentsUseCase } from '../../application/use-cases/list-payments.use-case';
import { ProcessCreditCardPaymentUseCase } from '../../application/use-cases/process-credit-card-payment.use-case';
import { TemporalService } from '../../infrastructure/temporal/temporal.service';
import { processPaymentWorkflow } from '../../infrastructure/temporal/workflows/process-payment.workflow';

@Controller('api/payment')
export class PaymentController {
  constructor(
    private readonly createPaymentUseCase: CreatePaymentUseCase,
    private readonly updatePaymentUseCase: UpdatePaymentUseCase,
    private readonly getPaymentByIdUseCase: GetPaymentByIdUseCase,
    private readonly listPaymentsUseCase: ListPaymentsUseCase,
    private readonly processCreditCardPaymentUseCase: ProcessCreditCardPaymentUseCase,
    private readonly temporalService: TemporalService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createPaymentDto: CreatePaymentDto) {
    const useTemporalWorkflow = process.env.USE_TEMPORAL_WORKFLOW === 'true';

    if (useTemporalWorkflow) {
      const client = this.temporalService.getClient();
      const handle = await client.workflow.start(processPaymentWorkflow, {
        taskQueue: 'payment-processing',
        workflowId: `payment-${Date.now()}`,
        args: [
          {
            cpf: createPaymentDto.cpf,
            description: createPaymentDto.description,
            amount: createPaymentDto.amount,
            paymentMethod: createPaymentDto.paymentMethod,
          },
        ],
      });

      const paymentId = await handle.result();
      return await this.getPaymentByIdUseCase.execute(paymentId);
    }

    const payment = await this.createPaymentUseCase.execute(createPaymentDto);

    if (payment.isCreditCard()) {
      return await this.processCreditCardPaymentUseCase.execute(payment);
    }

    return payment;
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
  ) {
    return await this.updatePaymentUseCase.execute({
      id,
      ...updatePaymentDto,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.getPaymentByIdUseCase.execute(id);
  }

  @Get()
  async findAll(@Query() query: ListPaymentsQueryDto) {
    return await this.listPaymentsUseCase.execute(query);
  }

  @Post('webhook/mercadopago')
  @HttpCode(HttpStatus.OK)
  async handleMercadoPagoWebhook(@Body() body: any) {
    if (body.type === 'payment') {
      const paymentId = body.data.id;
      return { received: true, paymentId };
    }
    return { received: true };
  }
}
