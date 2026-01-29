import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import {
  MercadoPagoRepositoryInterface,
  CreatePreferenceData,
  CreatePreferenceResponse,
} from '../../domain/repositories/mercadopago.repository.interface';

@Injectable()
export class MercadoPagoRepository implements MercadoPagoRepositoryInterface {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.MERCADO_PAGO_API_URL || 'https://api.mercadopago.com',
      headers: {
        'Authorization': `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createPreference(
    data: CreatePreferenceData,
  ): Promise<CreatePreferenceResponse> {
    const response = await this.client.post('/checkout/preferences', {
      items: [
        {
          title: data.description,
          quantity: 1,
          unit_price: data.amount,
        },
      ],
      payer: {
        email: data.payerEmail,
      },
      notification_url: `${process.env.API_BASE_URL}/api/payment/webhook/mercadopago`,
    });

    return {
      id: response.data.id,
      initPoint: response.data.init_point,
    };
  }
}
