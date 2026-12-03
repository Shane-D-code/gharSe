import re
from datetime import datetime, date, time, timedelta
import pytz
from typing import Optional, Tuple


def parse_relative_date(text: str, timezone_str: str = "Asia/Kolkata") -> Optional[date]:
    """Parse relative date expressions like 'today', 'tomorrow', 'this weekend'."""
    tz = pytz.timezone(timezone_str)
    now = datetime.now(tz)
    text_lower = text.lower()

    if re.search(r"\b(today|tonight|now)\b", text_lower):
        return now.date()

    if re.search(r"\b(tomorrow|kal)\b", text_lower):
        return (now + timedelta(days=1)).date()

    if re.search(r"\b(this weekend|weekend)\b", text_lower):
        # Next Saturday
        days_ahead = (5 - now.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        return (now + timedelta(days=days_ahead)).date()

    # Specific weekdays
    weekdays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    for i, day in enumerate(weekdays):
        if day in text_lower:
            days_ahead = (i - now.weekday()) % 7
            if days_ahead == 0:
                days_ahead = 7
            return (now + timedelta(days=days_ahead)).date()

    return None


def parse_time_window(text: str) -> Tuple[Optional[time], Optional[time]]:
    """Parse time window expressions."""
    text_lower = text.lower()

    if re.search(r"\b(breakfast|morning|nashta|subah)\b", text_lower):
        return time(7, 0), time(10, 0)

    if re.search(r"\b(lunch|afternoon|dopahar)\b", text_lower):
        return time(12, 0), time(15, 0)

    if re.search(r"\b(dinner|tonight|night|raat)\b", text_lower):
        return time(19, 0), time(22, 0)

    return None, None


def parse_budget(text: str) -> Tuple[Optional[int], Optional[int]]:
    """Parse budget expressions."""
    patterns = [
        (r"(?:under|within|max|maximum|upto|up to)\s*[₹rs\.?rupees?inr]\s*([\d,]+)", "max"),
        (r"[₹rs\.?rupees?inr]\s*([\d,]+)", "exact"),
        (r"budget\s+(?:of\s+)?[₹rs\.?rupees?inr]?\s*([\d,]+)", "exact"),
    ]

    for pattern, ptype in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            value = int(match.group(1).replace(",", ""))
            if ptype == "max":
                return None, value
            return value, value

    return None, None


def parse_portions(text: str) -> Optional[int]:
    """Parse portion/quantity expressions."""
    match = re.search(r"(\d+)\s*(?:portion|portion[s]?|plate|meal|tiffin|box|people|pax|for\s+(\d+))", text, re.IGNORECASE)
    if match:
        for g in match.groups():
            if g:
                return min(50, max(1, int(g)))

    match2 = re.search(r"for\s+(\d+)", text, re.IGNORECASE)
    if match2:
        return min(50, max(1, int(match2.group(1))))

    return None


def get_timezone(timezone_str: str = "Asia/Kolkata") -> pytz.timezone:
    """Get timezone object."""
    return pytz.timezone(timezone_str)