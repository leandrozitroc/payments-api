import { Injectable, OnModuleInit } from '@nestjs/common';
import { Connection, Client } from '@temporalio/client';

@Injectable()
export class TemporalService implements OnModuleInit {
  private client: Client;

  async onModuleInit() {
    if (process.env.USE_TEMPORAL_WORKFLOW === 'true') {
      try {
        const connection = await Connection.connect({
          address: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
        });

        this.client = new Client({
          connection,
          namespace: 'default',
        });
      } catch (error) {
        console.warn('Temporal connection failed. Workflow features disabled.');
      }
    }
  }

  getClient(): Client {
    if (!this.client) {
      throw new Error('Temporal client not initialized. Set USE_TEMPORAL_WORKFLOW=true');
    }
    return this.client;
  }
}
