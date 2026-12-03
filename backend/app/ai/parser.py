import asyncio
import re
from datetime import datetime, date, time, timedelta, timezone
from typing import Optional, List
import pytz
from app.ai.schemas import ParsedCraving
from app.integrations.llm.provider import get_llm_provider
from app.core.config import get_settings


class FallbackCravingParser:
    """Deterministic fallback parser when LLM is unavailable."""

    DISH_ALIASES = {
        "rajma chawal": ["rajma", "rajma chawal", "rajma rice", "kidney bean"],
        "paneer paratha": ["paneer paratha", "panner paratha", "paneer paranthas"],
        "aloo paratha": ["aloo paratha", "alu paratha", "potato paratha", "paratha"],
        "bengali fish curry": ["bengali fish curry", "fish curry", "machher jhol", "macher jhol", "rohu"],
        "hyderabadi biryani": ["biryani", "biriyani", "hyderabadi biryani", "egg biryani"],
        "kadhi chawal": ["kadhi", "kadhi chawal", "kadhi rice"],
        "andhra veg meal": ["andhra", "andhra meals", "andhra meal", "south indian meal", "south indian"],
        "dal chawal": ["dal", "dal chawal", "dal rice", "dal bhat", "ghar ka khana", "ghar ka khaana"],
        "chole bhature": ["chole", "chole bhature", "chana", "bhature"],
        "paneer butter masala": ["paneer butter masala", "paneer masala", "paneer"],
    }

    CUISINE_MAP = {
        "rajma chawal": "North Indian",
        "paneer paratha": "Punjabi",
        "aloo paratha": "Punjabi",
        "bengali fish curry": "Bengali",
        "hyderabadi biryani": "Hyderabadi",
        "kadhi chawal": "Gujarati",
        "andhra veg meal": "Andhra",
        "dal chawal": "Home-style",
        "chole bhature": "Punjabi",
        "paneer butter masala": "Punjabi",
    }

    def parse(self, text: str, timezone_str: str = "Asia/Kolkata") -> ParsedCraving:
        """Parse using deterministic rules."""
        text_lower = text.lower()
        tz = pytz.timezone(timezone_str)
        now = datetime.now(tz)

        # Detect dish
        dish = self._detect_dish(text_lower)
        cuisine = self.CUISINE_MAP.get(dish, "Home-style") if dish else None

        # Detect homemade style
        homemade = bool(re.search(r"\b(homemade|home made|home-style|ghar ka|ghar jaisa|homestyle|home chef)\b", text_lower))

        # Detect day
        requested_date = self._detect_day(text_lower, now)

        # Detect time
        time_from, time_to = self._detect_time_window(text_lower)

        # Detect budget
        budget_min, budget_max = self._detect_budget(text_lower)

        # Detect portions
        portions = self._detect_portions(text_lower)

        # Detect diet
        diet = self._detect_diet(text_lower)

        # Detect fulfilment
        fulfilment = self._detect_fulfilment(text_lower)

        # Build notes
        notes_parts = []
        if "light" in text_lower or "less oil" in text_lower:
            notes_parts.append("light")
        if "spicy" in text_lower or "extra chilli" in text_lower:
            notes_parts.append("spicy")
        notes = ", ".join(notes_parts) if notes_parts else None

        # Confidence based on detected signals
        signals = [dish is not None, budget_max is not None, requested_date is not None, time_from is not None]
        confidence = 0.5 + sum(signals) * 0.12

        return ParsedCraving(
            dish=dish,
            cuisine=cuisine,
            style="Homemade" if homemade else "Home chef",
            diet=diet,
            budget_min=budget_min,
            budget_max=budget_max,
            portions=portions,
            requested_date=requested_date,
            time_from=time_from,
            time_to=time_to,
            fulfilment=fulfilment,
            notes=notes,
            confidence=min(0.85, confidence),  # Cap fallback confidence
            fallback_used=True,
        )

    def _detect_dish(self, text: str) -> Optional[str]:
        for dish, aliases in self.DISH_ALIASES.items():
            for alias in aliases:
                if alias in text:
                    return dish.title()
        return None

    def _detect_day(self, text: str, now: datetime) -> Optional[date]:
        if re.search(r"\b(today|tonight|now)\b", text):
            return now.date()
        if re.search(r"\b(tomorrow|kal)\b", text):
            return (now + timedelta(days=1)).date()
        if re.search(r"\b(weekend|saturday|sunday|sat|sun)\b", text):
            days_ahead = (5 - now.weekday()) % 7
            if days_ahead == 0:
                days_ahead = 7
            return (now + timedelta(days=days_ahead)).date()
        # Check for specific weekdays
        weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
        for i, day in enumerate(weekdays):
            if day in text:
                days_ahead = (i - now.weekday()) % 7
                if days_ahead == 0:
                    days_ahead = 7
                return (now + timedelta(days=days_ahead)).date()
        return (now + timedelta(days=1)).date()  # Default to tomorrow

    def _detect_time_window(self, text: str) -> tuple[Optional[time], Optional[time]]:
        if re.search(r"\b(breakfast|morning|nashta|subah)\b", text):
            return time(7, 0), time(10, 0)
        if re.search(r"\b(lunch|afternoon|dopahar)\b", text):
            return time(12, 0), time(15, 0)
        if re.search(r"\b(dinner|tonight|night|raat)\b", text):
            return time(19, 0), time(22, 0)
        return None, None

    def _detect_budget(self, text: str) -> tuple[Optional[int], Optional[int]]:
        # Match patterns like "under ₹120", "within ₹150", "max ₹200", "₹100"
        patterns = [
            r"(?:under|within|max|maximum|upto|up to)\s*[₹rs\.?rupees?inr]\s*([\d,]+)",
            r"[₹rs\.?rupees?inr]\s*([\d,]+)",
            r"budget\s+(?:of\s+)?[₹rs\.?rupees?inr]?\s*([\d,]+)",
        ]
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                value = int(match.group(1).replace(",", ""))
                if "under" in pattern or "within" in pattern or "max" in pattern:
                    return None, value
                return value, value
        return None, None

    def _detect_portions(self, text: str) -> Optional[int]:
        match = re.search(r"(\d+)\s*(?:portion|portion[s]?|plate|meal|tiffin|box|people|pax|for\s+(\d+))", text, re.IGNORECASE)
        if match:
            # Try group 1 first, then group 2
            for g in match.groups():
                if g:
                    return min(50, max(1, int(g)))
        # Check for "for two", "for 2", etc.
        match2 = re.search(r"for\s+(\d+)", text, re.IGNORECASE)
        if match2:
            return min(50, max(1, int(match2.group(1))))
        return None

    def _detect_diet(self, text: str) -> Optional[str]:
        if re.search(r"\b(veg|vegetarian)\b", text):
            return "veg"
        if re.search(r"\b(non.?veg|nonveg|meat|chicken|mutton|fish)\b", text):
            return "non-veg"
        if re.search(r"\b(vegan)\b", text):
            return "vegan"
        if re.search(r"\b(jain)\b", text):
            return "jain"
        return None

    def _detect_fulfilment(self, text: str) -> Optional[str]:
        has_delivery = bool(re.search(r"\b(delivery|home delivery|deliver)\b", text))
        has_pickup = bool(re.search(r"\b(pickup|collect|pick up)\b", text))
        if has_delivery and has_pickup:
            return "both"
        if has_delivery:
            return "delivery"
        if has_pickup:
            return "pickup"
        return None


async def parse_craving(text: str, timezone: str = "Asia/Kolkata") -> ParsedCraving:
    """Parse craving text with LLM fallback to deterministic parser."""
    settings = get_settings()

    # Try LLM first
    try:
        provider = get_llm_provider()
        # Use asyncio.wait_for for timeout
        parsed = await asyncio.wait_for(
            provider.parse_craving(text, timezone),
            timeout=settings.LLM_TIMEOUT,
        )
        parsed.fallback_used = False
        return parsed
    except (asyncio.TimeoutError, RuntimeError, NotImplementedError) as e:
        # Fallback to deterministic parser
        fallback = FallbackCravingParser()
        parsed = fallback.parse(text, timezone)
        return parsed
    except Exception as e:
        # Any other error - use fallback
        fallback = FallbackCravingParser()
        parsed = fallback.parse(text, timezone)
        return parsed