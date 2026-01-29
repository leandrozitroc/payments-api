# Payment API

API REST para gerenciamento de pagamentos com suporte a PIX e Cartão de Crédito.

## Stack

- Node.js + TypeScript
- NestJS
- PostgreSQL + TypeORM
- Temporal.io
- Jest

## Estrutura

```
src/
├── domain/              # Entidades e contratos
├── application/         # Casos de uso
├── infrastructure/      # Implementações (DB, APIs externas, Temporal)
└── presentation/        # Controllers e DTOs
```

## Setup

```bash
cp env.template .env
docker-compose up -d
npm install
npm run start:dev
```

Aguardar ~30s para os serviços subirem.

## Endpoints

```
POST   /api/payment
PUT    /api/payment/:id
GET    /api/payment/:id
GET    /api/payment?cpf=xxx&paymentMethod=PIX
POST   /api/payment/webhook/mercadopago
```

## Exemplo

```bash
curl -X POST http://localhost:3000/api/payment \
  -H "Content-Type: application/json" \
  -d '{
    "cpf": "12345678901",
    "description": "Pagamento teste",
    "amount": 100.00,
    "paymentMethod": "PIX"
  }'
```

## Testes

```bash
npm test
npm run test:cov
```

## Regras de Negócio

**PIX**: Cria pagamento com status PENDING no banco.

**Cartão de Crédito**: Integra com Mercado Pago via API de preferências. Webhook atualiza status do pagamento.

**Temporal (opcional)**: Workflow durável para processar pagamentos com resiliência. Para usar:

```bash
# Terminal 1
npm run build
node dist/infrastructure/temporal/worker.js

# Terminal 2 - configurar .env
USE_TEMPORAL_WORKFLOW=true
npm run start:dev
```

## Variáveis de Ambiente

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=payment_api

MERCADO_PAGO_ACCESS_TOKEN=seu_token
MERCADO_PAGO_API_URL=https://api.mercadopago.com

TEMPORAL_ADDRESS=localhost:7233
USE_TEMPORAL_WORKFLOW=false
API_BASE_URL=http://localhost:3000

PORT=3000
```

## Validações

- CPF: 11 dígitos
- Amount: maior que 0
- PaymentMethod: PIX ou CREDIT_CARD
- Status: PENDING, PAID ou FAIL

## Docker

PostgreSQL roda na porta 5432.
Temporal Server na porta 7233, UI na porta 8080.

```bash
docker-compose down     # parar
docker-compose down -v  # limpar volumes
```
