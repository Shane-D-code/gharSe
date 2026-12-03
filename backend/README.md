# GharSe Backend

Backend API for GharSe - From Craving to Cooking. A demand-first homemade food marketplace.

## Tech Stack

- **Framework**: FastAPI 0.115+ with Python 3.12
- **Database**: PostgreSQL 16 with pgvector extension
- **ORM**: SQLAlchemy 2.0 (async)
- **Migrations**: Alembic
- **Auth**: Supabase Auth (JWT verification)
- **AI/ML**: OpenAI/Anthropic for LLM, Sentence Transformers for embeddings
- **Validation**: Pydantic v2
- **Server**: Uvicorn

## Project Structure

```
backend/
├── app/
│   ├── main.py                 # FastAPI app factory
│   ├── core/                   # Core configuration & utilities
│   │   ├── config.py           # Settings from environment
│   │   ├── security.py         # Supabase JWT verification
│   │   ├── dependencies.py     # FastAPI dependencies (auth, roles)
│   │   ├── exceptions.py       # Custom exceptions & handlers
│   │   └── logging.py
│   ├── database/               # Database setup
│   │   ├── session.py          # Async session management
│   │   ├── base.py             # Base models & mixins
│   │   └── migrations/         # Alembic migrations
│   ├── models/                 # SQLAlchemy models
│   ├── schemas/                # Pydantic v2 schemas (API contracts)
│   ├── api/
│   │   ├── router.py           # Main API router
│   │   └── v1/                 # Versioned endpoints
│   ├── services/               # Business logic layer
│   ├── ai/                     # AI/ML modules
│   │   ├── parser.py           # LLM craving parser
│   │   ├── embeddings.py       # Sentence Transformers embeddings
│   │   ├── semantic_matcher.py # Vector similarity search
│   │   ├── clustering.py       # Demand clustering algorithm
│   │   ├── chef_recommender.py # Weighted chef scoring
│   │   └── batch_forecaster.py # Rule-based forecasting
│   ├── integrations/           # External service adapters
│   │   ├── swiggy/             # Swiggy MCP adapter
│   │   ├── llm/                # LLM provider abstraction
│   │   └── storage/            # Supabase Storage
│   ├── utils/                  # Shared utilities
│   └── seed/                   # Database seeding
├── tests/                      # Pytest test suite
├── alembic/                    # Migration configuration
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.12+
- PostgreSQL 16 with pgvector extension
- Supabase project (for Auth)

### Local Development

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

4. **Start PostgreSQL with pgvector:**
   ```bash
   docker-compose up -d db
   ```

5. **Run migrations:**
   ```bash
   alembic upgrade head
   ```

6. **Seed demo data:**
   ```bash
   python -m app.seed.seed
   ```

7. **Start the API server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

8. **Access API docs:**
   - Swagger UI: http://localhost:8000/docs
   - ReDoc: http://localhost:8000/redoc

### Docker Development

```bash
docker-compose up --build
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_ANON_KEY` | Supabase anon public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `SUPABASE_JWT_ISSUER` | JWT issuer (usually `{SUPABASE_URL}/auth/v1`) | Yes |
| `LLM_PROVIDER` | `openai` or `anthropic` | Yes |
| `LLM_API_KEY` | API key for LLM provider | Yes |
| `EMBEDDING_MODEL` | Sentence Transformers model name | No (default: `intfloat/multilingual-e5-small`) |
| `FRONTEND_ORIGINS` | Comma-separated allowed origins | No |

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh` - Refresh token

### Customers
- `GET /api/v1/customers/me` - Current user profile
- `PATCH /api/v1/customers/me` - Update profile
- `GET/POST /api/v1/customers/me/addresses` - Address management
- `GET/PATCH /api/v1/customers/me/taste-memory` - Taste preferences

### Cravings
- `POST /api/v1/cravings/parse` - Parse natural language (LLM)
- `POST /api/v1/cravings` - Create confirmed craving
- `GET /api/v1/cravings/mine` - List my cravings
- `GET /api/v1/cravings/trending` - Trending cravings

### Clusters (Demand Circles)
- `GET /api/v1/clusters` - List clusters (with filters)
- `POST /api/v1/clusters/{id}/join` - Join cluster
- `POST /api/v1/clusters/{id}/leave` - Leave cluster
- `GET /api/v1/clusters/{id}` - Cluster detail
- `GET /api/v1/clusters/{id}/offers` - Offers for cluster

### Offers
- `GET /api/v1/offers` - List offers (customer view)
- `POST /api/v1/offers` - Submit offer (seller)
- `GET /api/v1/sellers/offers` - My offers (seller)
- `PATCH/DELETE /api/v1/offers/{id}` - Update/withdraw offer

### Orders
- `POST /api/v1/orders` - Create reservation (idempotent)
- `GET /api/v1/orders/mine` - My orders (customer)
- `GET /api/v1/orders/{id}` - Order detail + timeline
- `POST /api/v1/orders/{id}/cancel` - Cancel order
- `GET /api/v1/sellers/orders` - Kitchen orders (seller)
- `PATCH /api/v1/orders/{id}/status` - Advance status (seller)

### Batches
- `GET /api/v1/sellers/batches` - My batch plans
- `GET /api/v1/offers/{id}/forecast` - Get forecast
- `POST /api/v1/offers/{id}/forecast/recalc` - Recalculate
- `POST /api/v1/batches/{id}/confirm` - Confirm batch quantity

### Seller
- `POST /api/v1/sellers/register` - Register kitchen
- `GET/PATCH /api/v1/sellers/me` - Seller profile
- `GET /api/v1/sellers/dashboard` - Dashboard metrics
- `GET /api/v1/sellers/demand` - Nearby demand (ranked)

### Food Drops
- `POST/GET /api/v1/drops` - Create/list drops
- `PATCH /api/v1/drops/{id}` - Update drop
- `POST /api/v1/drops/{id}/toggle` - Toggle active

### Menu (Everyday Kitchen)
- `POST/GET /api/v1/listings` - Create/list menu items
- `PATCH/DELETE /api/v1/listings/{id}` - Update/delete item

### Admin
- `GET /api/v1/admin/dashboard` - Metrics
- `GET /api/v1/admin/sellers/pending` - Pending verifications
- `POST /api/v1/admin/sellers/{id}/approve|reject|suspend` - Manage sellers

### Integrations
- `GET /api/v1/integrations/swiggy/status` - Swiggy MCP status

## Database Schema

Key tables:
- `users` - Customers, sellers, admins
- `sellers` - Kitchen profiles & verification
- `dishes` - Canonical dish catalogue
- `cravings` - Customer demand expressions
- `clusters` - Aggregated demand circles
- `offers` - Chef offers for clusters
- `orders` - Reservations with status lifecycle
- `forecasts` - Batch planning recommendations

## AI Pipeline

1. **Craving Parser** (LLM) → Structured JSON
2. **Embeddings** (Sentence Transformers) → Vector
3. **Semantic Matching** (pgvector) → Similar cravings
4. **Demand Clustering** (Hard filters + Combined score) → Clusters
5. **Chef Recommendation** (Weighted scoring) → Ranked sellers
6. **Batch Forecasting** (Rule-based) → Suggested quantity

## Testing

```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=html

# Run specific test file
pytest tests/test_orders.py -v
```

## Deployment

### Render
1. Connect GitHub repo
2. Set environment variables
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Railway
Similar to Render, with automatic PostgreSQL provisioning.

### Production Checklist
- [ ] Set `APP_ENV=production`, `DEBUG=false`
- [ ] Use strong `LLM_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Configure Supabase Auth providers
- [ ] Enable pgvector on production PostgreSQL
- [ ] Set up SSL/TLS termination
- [ ] Configure rate limiting
- [ ] Set up monitoring (Sentry, DataDog, etc.)
- [ ] Configure backup strategy for PostgreSQL

## API Documentation

Auto-generated OpenAPI docs available at:
- `/docs` - Swagger UI
- `/redoc` - ReDoc

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Run `ruff check .` and `mypy app/`
5. Submit PR

## License

MIT License - see LICENSE file for details.