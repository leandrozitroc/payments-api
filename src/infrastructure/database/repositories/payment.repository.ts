import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaymentRepositoryInterface,
  PaymentFilters,
} from '../../../domain/repositories/payment.repository.interface';
import { Payment } from '../../../domain/entities/payment.entity';
import { PaymentEntity } from '../entities/payment.entity';

@Injectable()
export class PaymentRepository implements PaymentRepositoryInterface {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repository: Repository<PaymentEntity>,
  ) {}

  async create(payment: Payment): Promise<Payment> {
    const entity = this.repository.create(payment);
    const saved = await this.repository.save(entity);
    return this.toDomain(saved);
  }

  async update(payment: Payment): Promise<Payment> {
    await this.repository.save(payment);
    const updated = await this.repository.findOne({
      where: { id: payment.id },
    });
    return this.toDomain(updated);
  }

  async findById(id: string): Promise<Payment | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(filters?: PaymentFilters): Promise<Payment[]> {
    const queryBuilder = this.repository.createQueryBuilder('payment');

    if (filters?.cpf) {
      queryBuilder.andWhere('payment.cpf = :cpf', { cpf: filters.cpf });
    }

    if (filters?.paymentMethod) {
      queryBuilder.andWhere('payment.paymentMethod = :paymentMethod', {
        paymentMethod: filters.paymentMethod,
      });
    }

    const entities = await queryBuilder.getMany();
    return entities.map((entity) => this.toDomain(entity));
  }

  private toDomain(entity: PaymentEntity): Payment {
    return new Payment({
      id: entity.id,
      cpf: entity.cpf,
      description: entity.description,
      amount: Number(entity.amount),
      paymentMethod: entity.paymentMethod,
      status: entity.status,
      mercadoPagoPreferenceId: entity.mercadoPagoPreferenceId,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
