# TeamSync — Cloud Architecture (AWS)

## 1. Deployment Plan

### 1.1 API — ECS Fargate

**Choice: ECS Fargate**

The NestJS API is a long-running HTTP server, making it a poor fit for Lambda. Lambda's cold-start latency on a Node.js/NestJS bootstrap (loading Prisma, decorators, DI container) is typically 800ms–2s, which degrades the interactive feel of the web and mobile apps. Fargate runs a persistent container with no cold starts, predictable latency, and a straightforward deployment model that mirrors the existing Docker Compose setup.

**Deployment topology:**
- One ECS Cluster with a Fargate service running 2 tasks minimum (one per AZ for high availability)
- Behind an **Application Load Balancer (ALB)** on port 443 (TLS terminated at the ALB)
- ALB forwards to port 3000 on the containers
- Auto-scaling policy: scale out when CPU > 70% or request count > 500 req/min per task
- Container image pushed to **Amazon ECR** on every deploy

```
Internet → Route 53 → ALB (HTTPS 443) → ECS Fargate Tasks (HTTP 3000)
                                              ↓
                                         RDS PostgreSQL
```

### 1.2 Database — RDS PostgreSQL (Single-AZ → Multi-AZ)

**Choice: RDS PostgreSQL (not Aurora Serverless)**

Aurora Serverless v2 has a minimum ACU of 0.5 (~1 GB RAM), which still costs ~$40/month at idle — more than a `db.t4g.micro` RDS instance. For a project at this scale, RDS gives full Postgres compatibility (required for Prisma's native driver), predictable pricing, and simpler operations.

- Instance class: `db.t4g.micro` for dev/staging, `db.t4g.small` for production
- Start Single-AZ; promote to Multi-AZ when uptime SLA requires it (adds a synchronous standby replica in a second AZ with automatic failover)
- Automated daily snapshots retained for 7 days
- Port 5432 accessible only from the ECS task security group — never public

### 1.3 Web App — Amplify (Next.js SSR)

**Choice: AWS Amplify**

The Next.js app uses the App Router with server components and API route handlers, so it requires an SSR runtime — a plain S3 + CloudFront static host won't work. Amplify Hosting supports Next.js SSR natively, handles build and deploy automatically on git push, and provisions CloudFront + a managed compute layer without manual infrastructure setup.

Alternative (Vercel) was ruled out to keep everything on a single cloud provider.

- Branch `main` → production environment
- Branch `staging` → preview environment
- Environment variables (API URL, etc.) configured per environment in Amplify Console

### 1.4 Mobile App — Expo Application Services (EAS)

The React Native app is distributed via **Expo Application Services (EAS Build)**:

- `eas build` produces a signed `.ipa` (iOS) and `.aab` (Android)
- Submitted to the Apple App Store and Google Play via `eas submit`
- OTA (over-the-air) JS updates for non-native changes via `eas update`, avoiding full store review cycles for bug fixes

---

## 2. Secrets Management

**AWS Secrets Manager** is used for all runtime secrets. No secret ever lives in source code, environment files committed to git, or CI logs.

| Secret | Key in Secrets Manager |
|--------|----------------------|
| Database connection string | `teamsync/prod/database-url` |
| JWT signing secret | `teamsync/prod/jwt-secret` |
| JWT refresh secret | `teamsync/prod/jwt-refresh-secret` |

**How it works at runtime:**

ECS task definitions reference secrets by ARN. ECS injects them as environment variables at container startup — the application code reads `process.env.DATABASE_URL` as normal, but the value is never written to disk or visible in the task definition itself.

```json
"secrets": [
  {
    "name": "DATABASE_URL",
    "valueFrom": "arn:aws:secretsmanager:us-east-1:123456789:secret:teamsync/prod/database-url"
  }
]
```

The ECS task execution role is granted `secretsmanager:GetSecretValue` only for the specific secret ARNs it needs — no wildcard permissions.

For the CI/CD pipeline, GitHub Actions uses **OIDC federation** with AWS (no long-lived AWS access keys stored as GitHub secrets). The pipeline assumes a scoped IAM role that can push to ECR and update the ECS service, but cannot read application secrets.

---

## 3. CI/CD Pipeline

GitHub Actions drives the pipeline from pull request to production.

```
Pull Request opened
       │
       ▼
┌─────────────────────────────┐
│  ci.yml                     │
│  - pnpm install             │
│  - npx prisma generate      │
│  - npm run build (backend)  │
│  - npm run test (Jest)      │
│  - npm run build (web)      │
│  → Must pass before merge   │
└─────────────────────────────┘
       │  PR merged to main
       ▼
┌─────────────────────────────┐
│  deploy.yml                 │
│  1. Assume AWS role (OIDC)  │
│  2. docker build + push     │
│     → ECR (backend image)   │
│  3. eas update (mobile OTA) │
│  4. Amplify auto-deploys    │
│     web on git push         │
│  5. aws ecs update-service  │
│     --force-new-deployment  │
│  6. ECS drains old tasks,   │
│     starts new ones (zero   │
│     downtime rolling deploy)│
└─────────────────────────────┘
```

**Database migrations** run as a one-off ECS task before the service update:

```bash
aws ecs run-task \
  --cluster teamsync-prod \
  --task-definition teamsync-migrate \
  --overrides '{"containerOverrides":[{"name":"api","command":["npx","prisma","migrate","deploy"]}]}'
```

This ensures the schema is updated before any new API container starts serving traffic.

---

## 4. Scaling Concern — Database Connection Exhaustion

**The concern:** PostgreSQL has a hard limit on concurrent connections (typically 100 on a `db.t4g.micro`). Each NestJS container maintains a Prisma connection pool. As ECS scales out to 10+ tasks, each with a pool of 10 connections, you can hit the limit and start seeing `too many clients` errors under load.

**How to address it: PgBouncer as a connection pooler**

Add a **PgBouncer** sidecar container (or a standalone ECS service) between the API tasks and RDS. PgBouncer multiplexes thousands of application-side connections into a small number of real Postgres connections using transaction-mode pooling.

```
ECS Tasks (N × pool_size connections)
         ↓
    PgBouncer (e.g. max 20 real connections to RDS)
         ↓
    RDS PostgreSQL
```

With PgBouncer in place, 20 real connections to RDS can serve hundreds of application-side requests concurrently because most queries are short (< 5ms) and connections are returned to the pool immediately after each transaction.

Alternatively, **RDS Proxy** provides a managed version of this pattern (AWS-native, no sidecar to maintain) at the cost of additional per-connection pricing. For a low-traffic start, RDS Proxy is the easier choice; migrate to a self-managed PgBouncer if cost becomes a concern at scale.
