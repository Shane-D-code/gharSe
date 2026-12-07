from app.ai.parser import parse_craving, FallbackCravingParser
from app.ai.schemas import (
    ParsedCraving,
    DishNormalizer,
    EmbeddingRequest,
    EmbeddingResponse,
    SemanticMatchResult,
    ClusterCandidate,
    ChefRecommendation,
    ForecastInput,
    ForecastOutput,
)
from app.schemas.craving import CravingParseRequest, CravingParseResponse
from app.ai.embeddings import (
    get_embedding_service,
    generate_craving_embedding,
    generate_craving_embeddings_batch,
)
from app.ai.semantic_matcher import find_semantic_matches
from app.ai.clustering import DemandClusteringService, cluster_craving
from app.ai.chef_recommender import recommend_chefs_for_cluster
from app.ai.batch_forecaster import BatchForecaster, calculate_forecast, recalculate_forecast
from app.ai.providers import LLMProvider, LLMProviderFactory
from app.ai.observability import AIObservability, track_parser, track_semantic_matching, track_clustering, track_forecast, track_chef_recommendation