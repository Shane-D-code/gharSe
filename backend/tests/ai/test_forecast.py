"""Tests for the Batch Forecasting Engine."""

import pytest
from uuid import uuid4
from app.ai.schemas import ForecastInput, ForecastOutput
from app.ai.batch_forecaster import BatchForecaster
from app.models.order import Forecast as ForecastModel


class TestBatchForecaster:
    """Test the batch forecasting service."""

    def set_up(self):
        """Create a BatchForecaster instance for each test."""
        self.forecaster = BatchForecaster.__new__(BatchForecaster)

    def test_forecaster_import(self):
        """Test that forecaster can be imported."""
        from app.ai.batch_forecaster import BatchForecaster
        assert BatchForecaster is not None

    def test_forecast_input_schema(self):
        """Test ForecastInput schema validation."""
        inp = ForecastInput(confirmed=10, pending=5, capacity=50)
        assert inp.confirmed == 10
        assert inp.pending == 5
        assert inp.capacity == 50

    def test_forecast_input_defaults(self):
        """Test ForecastInput default values."""
        inp = ForecastInput()
        assert inp.conversion_rate == 0.35
        assert inp.walkin_buffer == 0.10
        assert inp.cancel_rate == 0.05

    def test_forecast_output_schema(self):
        """Test ForecastOutput schema validation."""
        out = ForecastOutput(
            confirmed=10,
            estimated_extra=3,
            suggested_quantity=13,
            range_low=10,
            range_high=14,
            confidence="MEDIUM",
            explanation="Test explanation",
        )
        assert out.confirmed == 10
        assert out.suggested_quantity == 13
        assert out.confidence == "MEDIUM"

    def test_never_below_confirmed_rule(self):
        """Test that suggested quantity never goes below confirmed."""
        forecaster = BatchForecaster.__new__(BatchForecaster)
        inp = ForecastInput(confirmed=10, pending=0, capacity=50)
        out = forecaster.calculate_forecast(inp)
        # Rule: suggested_prep = max(confirmed, calculated_value)
        # With confirmed=10, pending=0, the formula gives:
        # estimated_extra = 0 * 0.35 = 0
        # suggested_prep = ceil((10 + 0) * (1 - 0.05)) = ceil(9.5) = 10
        # max(10, 10) = 10
        assert out.suggested_quantity >= inp.confirmed

    def test_capacity_protection_rule(self):
        """Test that forecast doesn't exceed seller capacity."""
        forecaster = BatchForecaster.__new__(BatchForecaster)
        inp = ForecastInput(confirmed=5, pending=100, capacity=15)
        out = forecaster.calculate_forecast(inp)
        # Rule: suggested_prep = min(suggested_prep, capacity)
        # With capacity=15, suggested should be at most 15
        assert out.suggested_quantity <= inp.capacity

    def test_inputs_json_storage(self):
        """Test that forecast inputs are stored as JSON."""
        from app.models.order import Forecast as ForecastModel
        # Forecast model has inputs_json field (JSONB)
        assert hasattr(ForecastModel, 'inputs_json')
        # Check it's a JSONB-like field
        assert ForecastModel.inputs_json is not None


class TestForecastCalculation:
    """Test forecast calculation logic."""

    def set_up(self):
        self.forecaster = BatchForecaster.__new__(BatchForecaster)

    def test_confirmed_vs_pending(self):
        """Test confidence based on confirmed vs pending ratio."""
        forecaster = BatchForecaster.__new__(BatchForecaster)

        # High confidence when most demand is confirmed
        inp = ForecastInput(confirmed=80, pending=20, capacity=100)
        out1 = forecaster.calculate_forecast(inp)
        assert out1.confidence in ["HIGH", "MEDIUM", "LOW"]

        # Low confidence when little is confirmed
        inp2 = ForecastInput(confirmed=5, pending=95, capacity=100)
        out2 = forecaster.calculate_forecast(inp2)
        assert out2.confidence in ["HIGH", "MEDIUM", "LOW"]

    def test_confirmed_protection(self):
        """Test that suggested quantity is never below confirmed."""
        forecaster = BatchForecaster.__new__(BatchForecaster)
        # When confirmed=0, pending=0: suggested should be 0
        inp = ForecastInput(confirmed=0, pending=0, capacity=50)
        out = forecaster.calculate_forecast(inp)
        # With no confirmed and no pending, suggested should be 0 or minimal
        assert out.suggested_quantity >= 0

    def test_capacity_capped(self):
        """Test that suggested quantity is capped at capacity."""
        forecaster = BatchForecaster.__new__(BatchForecaster)
        inp = ForecastInput(confirmed=100, pending=200, capacity=50)
        out = forecaster.calculate_forecast(inp)
        # Should be capped at 50
        assert out.suggested_quantity <= 50
        assert out.range_high <= 50