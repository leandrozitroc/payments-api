export interface MercadoPagoRepositoryInterface {
  createPreference(data: CreatePreferenceData): Promise<CreatePreferenceResponse>;
}

export interface CreatePreferenceData {
  description: string;
  amount: number;
  payerEmail?: string;
}

export interface CreatePreferenceResponse {
  id: string;
  initPoint: string;
}
