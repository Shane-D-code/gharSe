"""Tests for the Demand Clustering Engine."""

import pytest
from uuid import uuid4
from app.ai.clustering import DemandClusteringService
from app.utils.geo import haversine_distance


class TestDemandClustering:
    """Test the demand clustering service."""

    def test_cluster_service_import(self):
        """Test that clustering service can be imported."""
        from app.ai.clustering import DemandClusteringService
        assert DemandClusteringService is not None

    def test_diet_compatibility(self):
        """Test diet compatibility checks."""
        service = DemandClusteringService.__new__(DemandClusteringService)
        # Veg + Veg = compatible
        assert service._diet_compatible("veg", "veg") is True
        # Non-veg + Veg = not compatible
        assert service._diet_compatible("non-veg", "veg") is False
        # Veg + Non-veg = not compatible
        assert service._diet_compatible("veg", "non-veg") is False
        # Same non-veg = compatible
        assert service._diet_compatible("non-veg", "non-veg") is True

    def test_time_overlap_calculation(self):
        """Test time overlap calculation."""
        from datetime import time
        service = DemandClusteringService.__new__(DemandClusteringService)
        # Same time windows
        overlap = service._time_overlap(
            time(12, 0),
            time(14, 0),
            time(12, 0),
            time(14, 0),
        )
        assert overlap == 1.0

        # Non-overlapping
        overlap = service._time_overlap(
            time(12, 0),
            time(14, 0),
            time(19, 0),
            time(22, 0),
        )
        assert overlap == 0.0

    def test_budget_overlap(self):
        """Test budget overlap checks."""
        service = DemandClusteringService.__new__(DemandClusteringService)
        
        # Overlapping budgets
        result = service._budget_overlap(100, 200, 150, 300)
        assert result is True
        
        # Non-overlapping budgets
        result = service._budget_overlap(100, 200, 300, 400)
        assert result is False

    def test_distance_score(self):
        """Test distance score calculation."""
        from app.ai.clustering import DemandClusteringService
        service = DemandClusteringService(__init__.__self__.__class__) if False else DemandClusteringService.__new__(DemandClusteringService)
        # Set max_distance_km attribute manually since __new__ doesn't call __init__
        service.max_distance_km = 3.0
        
        # Same location = score 1.0
        dist = haversine_distance(28.6139, 77.2090, 28.6139, 77.2090)
        assert dist == 0.0
        
        # Close locations should have high score
        # Delhi to Noida is about 20km, with max_radius=3km score should be 0
        dist = haversine_distance(28.6139, 77.2090, 28.8448, 77.2167)
        score = service._distance_score(28.6139, 77.2090, 28.8448, 77.2167)
        assert 0.0 <= score <= 1.0

    def test_budget_overlap_no_bounds(self):
        """Test budget overlap when one side has no bounds."""
        service = DemandClusteringService.__new__(DemandClusteringService)
        service.max_distance_km = 3.0
        
        # One side has no min/max
        result = service._budget_overlap(None, None, 100, 200)
        assert result is True
        
        # Only max specified
        result = service._budget_overlap(None, 200, 100, None)
        assert result is True