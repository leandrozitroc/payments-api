import { proxyActivities } from '@temporalio/workflow';
import type * as activities from '../activities/payment.activities';

const { createPaymentActivity, processMercadoPagoActivity, updatePaymentStatusActivity } =
  proxyActivities<typeof activities>({
    startToCloseTimeout: '5 minutes',
  });

export async function processPaymentWorkflow(paymentData: {
  cpf: string;
  description: string;
  amount: number;
  paymentMethod: string;
}): Promise<string> {
  const payment = await createPaymentActivity(paymentData);

  if (paymentData.paymentMethod === 'CREDIT_CARD') {
    try {
      const preference = await processMercadoPagoActivity({
        paymentId: payment.id,
        description: payment.description,
        amount: payment.amount,
      });

      await updatePaymentStatusActivity({
        paymentId: payment.id,
        status: 'PENDING',
        mercadoPagoPreferenceId: preference.id,
      });

      return payment.id;
    } catch (error) {
      await updatePaymentStatusActivity({
        paymentId: payment.id,
        status: 'FAIL',
      });

      throw error;
    }
  }

  return payment.id;
}
