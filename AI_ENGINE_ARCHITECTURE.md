# GharSe AI Intelligence Engine Architecture

## Overview
The GharSe AI Intelligence Engine is a rule-based, provider-independent system for parsing customer cravings, matching demand, recommending sellers, and forecasting batch preparation quantities. The engine is designed to work with the existing FastAPI backend, PostgreSQL database with pgvector, and Supabase JWT authentication.

## Architecture Components

### 1. Natural-Language Craving Parser (`app/ai/parser.py`)
- **FallbackCravingParser**: Deterministic rule-based parser with dish aliases, cuisine maps, and Hinglish support
- **parse_craving()**: Async function that tries LLM first, falls back to deterministic parser on timeout/error
- **Provider-independent architecture**: Uses `app/ai/providers/` for LLM integration
- **Pydantic validation**: Every model response validated using Pydantic schemas
- **Date resolution**: Uses Asia/Kolkata timezone for relative date parsing
- **Customer confirmation**: Allows customer to edit and confirm extracted information before saving

### 2. Food Embeddings and Semantic Matching (`app/ai/embeddings.py`, `app/ai/semantic_matcher.py`)
- **EmbeddingService**: SentenceTransformers model (`intfloat/multilingual-e5-small`, 384 dimensions)
- **DishNormalizer**: Multilingual dish name normalization and alias expansion
- **pgvector cosine similarity**: Vector search with configurable 0.75 threshold
- **Embedding caching**: LRU cache with 1000-entry limit
- **Model version tracking**: Tracks embedding model version for caching consistency

### 3. Demand Clustering Engine (`app/ai/clustering.py`)
- **DemandClusteringService**: Groups compatible customer cravings into demand circles
- **Hard compatibility conditions**:
  - Diet compatibility (veg/non-veg separation)
  - Date compatibility (same day)
  - Budget overlap
  - Time-window overlap (minimum 60 minutes)
  - Geographic proximity (max 3 km radius)
- **Semantic similarity**: Additional matching signal using vector similarity
- **Cluster management**: Creation, membership, joining, leaving, merging, expiry
- **Metrics tracking**: Separate counters for interested customers, portions, and confirmed reservations
- **Concurrent safety**: Database row-level locking (`with_for_update()`) for safe concurrent updates
- **Privacy**: No personal identities or precise addresses exposed in public clusters

### 4. Chef Recommendation Engine (`app/ai/chef_recommender.py`)
- **ChefRecommender**: Recommends verified sellers for demand clusters
- **Component scores**:
  - Cuisine fit (exact/related cuisine matching)
  - Distance (haversine formula, service radius aware)
  - Price compatibility (budget range alignment)
  - Capacity availability (daily capacity vs. needed portions)
  - Rating reliability (rating average + reliability score)
  - Verification freshness (recency of FSSAI verification)
- **Only eligible sellers**: APPROVED status, not suspended
- **Explainable recommendations**: Each recommendation includes specific reason(s)

### 5. Batch Forecasting Engine (`app/ai/batch_forecaster.py`)
- **BatchForecaster**: Rule-based forecasting system
- **Inputs**: Confirmed reservations, pending interest, conversion rate, walk-in buffer, cancellation rate, seller capacity
- **Outputs**: 
  - Confirmed portions
  - Estimated extra portions
  - Suggested preparation quantity
  - Low/high estimate range
  - Confidence level (VERY_LOW/LOW/MEDIUM/HIGH)
  - Human-readable explanation
- **Rules**:
  - Never recommend fewer portions than confirmed reservations
  - Never exceed seller capacity
  - Rule-based (not ML - explicitly stated)
  - Assumptions stored in PostgreSQL Forecast model

### 6. Provider-Independent LLM Architecture (`app/ai/providers/`)
- **LLMProvider**: Abstract base class
- **LLMProviderFactory**: Registry for OpenAI/Anthropic providers
- **Configurable**: Provider and model selected via settings
- **Graceful fallback**: Falls back to deterministic parser on any LLM error

### 7. Services Layer (`app/services/`)
- **craving_service.py**: Craving creation from parsed data, embedding generation, clustering
- **matching_service.py**: Seller-demand matching
- **forecast_service.py**: Forecast calculation and recalculation

### 8. Database Integration
- **pgvector**: Cosine similarity search for semantic matching
- **Forecast model**: Stores forecasts with assumptions (inputs_json JSONB)
- **Craving model**: Embeddings vector (384d), parse_confidence, status tracking
- **Cluster model**: Budget percentiles, customer count, portion totals
- **No personal data in public metrics**: Anonymized cluster views only

## Data Flow

1. Customer submits natural-language craving → `parse_craving()` → Structured `ParsedCraving`
2. Customer confirms parsed information → `create_craving_from_parsed()` → Craving saved to DB with embedding
3. Craving clustered → `cluster_craving()` → Demand circle formed
4. Seller views compatible clusters → `find_matching_clusters_for_seller()` → Ranked clusters
5. Seller submits offer → `submit_offer()` → Offer created
6. Forecast calculated → `calculate_forecast()` → Preparation recommendation
7. Forecast recalculated on status change → `recalculate_forecast()` → Updated recommendation

## Key Design Decisions

- **Rule-based, not ML**: All functionality uses explicit rules and calculations, not trained machine learning models. This is explicitly stated in the code and documentation.
- **Deterministic fallback**: If LLM is unavailable or times out, deterministic rule-based parser takes over
- **Provider-independent**: LLM provider can be swapped (OpenAI/Anthropic) without affecting other modules
- **Privacy-first**: No personal customer identities or precise addresses in public-facing outputs
- **Configurable thresholds**: Similarity threshold (0.75), geographic radius (3 km), cluster compatibility threshold (0.70) all configurable via settings
- **Observability**: All AI operations tracked for provider, model, duration, success/failure, and fallback usage