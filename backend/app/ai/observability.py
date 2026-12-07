"""Observability tracking for the AI Intelligence Engine."""

import time
import json
from typing import Optional, Dict, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class AIObservability:
    """Track AI engine observability metrics."""
    
    # Class-level storage for metrics (in production, use Redis or DB)
    _requests: list = []
    _provider: str = "unknown"
    _model_version: str = "unknown"
    
    @classmethod
    def set_provider(cls, provider: str, model_version: str = None):
        """Set the current LLM provider and model version."""
        cls._provider = provider
        cls._model_version = model_version or "unknown"
    
    @classmethod
    def record_request(
        cls,
        operation: str,
        success: bool,
        duration: float,
        fallback_used: bool = False,
        parser_confidence: Optional[float] = None,
        similarity_score: Optional[float] = None,
        cluster_decision: Optional[str] = None,
        forecast_assumptions: Optional[Dict[str, Any]] = None,
        error: Optional[str] = None,
    ):
        """Record an AI operation metric."""
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "operation": operation,
            "provider": cls._provider,
            "model_version": cls._model_version,
            "success": success,
            "duration_seconds": round(duration, 4),
            "fallback_used": fallback_used,
            "parser_confidence": parser_confidence,
            "similarity_score": similarity_score,
            "cluster_decision": cluster_decision,
            "forecast_assumptions": forecast_assumptions,
            "error": error,
        }
        cls._requests.append(record)
        
        # Log the request
        log_level = "ERROR" if not success else "INFO"
        logger.log(
            log_level,
            f"AI [{operation}] "
            f"provider={cls._provider} "
            f"model={cls._model_version} "
            f"success={success} "
            f"duration={duration:.4f}s "
            f"fallback={fallback_used} "
            f"confidence={parser_confidence} "
            f"similarity={similarity_score} "
            f"cluster={cluster_decision} "
            f"(stored for observability)"
        )
    
    @classmethod
    def get_metrics_summary(cls) -> Dict[str, Any]:
        """Get a summary of recorded metrics."""
        if not cls._requests:
            return {"total_requests": 0}
        
        total = len(cls._requests)
        successful = sum(1 for r in cls._requests if r["success"])
        fallbacks = sum(1 for r in cls._requests if r["fallback_used"])
        
        ops_by_type = {}
        for r in cls._requests:
            op = r["operation"]
            ops_by_type[op] = ops_by_type.get(op, 0) + 1
        
        avg_duration = sum(r["duration_seconds"] for r in cls._requests) / total
        
        return {
            "total_requests": total,
            "successful_requests": successful,
            "fallback_usage_count": fallbacks,
            "fallback_rate": round(fallbacks / total, 3) if total > 0 else 0,
            "average_duration_seconds": round(avg_duration, 4),
            "operations_by_type": ops_by_type,
            "provider": cls._provider,
            "model_version": cls._model_version,
        }
    
    @classmethod
    def export_metrics(cls, format: str = "json") -> str:
        """Export metrics in the specified format."""
        summary = cls.get_metrics_summary()
        if format == "json":
            return json.dumps(summary, indent=2)
        return str(summary)


# Convenience functions for common operations

def track_parser(operation: str, success: bool, duration: float, 
                 fallback_used: bool, parser_confidence: float,
                 **kwargs):
    """Track parser operation."""
    AIObservability.record_request(
        operation=operation,
        success=success,
        duration=duration,
        fallback_used=fallback_used,
        parser_confidence=parser_confidence,
        **kwargs,
    )


def track_semantic_matching(operation: str, success: bool, duration: float,
                            fallback_used: bool, similarity_score: float,
                            **kwargs):
    """Track semantic matching operation."""
    AIObservability.record_request(
        operation=operation,
        success=success,
        duration=duration,
        fallback_used=fallback_used,
        similarity_score=similarity_score,
        **kwargs,
    )


def track_clustering(operation: str, success: bool, duration: float,
                     fallback_used: bool, cluster_decision: str,
                     parser_confidence: float,
                     **kwargs):
    """Track clustering operation."""
    AIObservability.record_request(
        operation=operation,
        success=success,
        duration=duration,
        fallback_used=fallback_used,
        cluster_decision=cluster_decision,
        parser_confidence=parser_confidence,
        **kwargs,
    )


def track_forecast(operation: str, success: bool, duration: float,
                   fallback_used: bool, **kwargs):
    """Track forecast operation."""
    AIObservability.record_request(
        operation=operation,
        success=success,
        duration=duration,
        fallback_used=fallback_used,
        **kwargs,
    )


def track_chef_recommendation(operation: str, success: bool, duration: float,
                              fallback_used: bool, **kwargs):
    """Track chef recommendation operation."""
    AIObservability.record_request(
        operation=operation,
        success=success,
        duration=duration,
        fallback_used=fallback_used,
        **kwargs,
    )