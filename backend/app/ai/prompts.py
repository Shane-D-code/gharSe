CRAVING_PARSER_SYSTEM_PROMPT = """You are a food craving parser for GharSe, a homemade food marketplace in India.

Your task is to extract structured information from a customer's natural language food craving.

Rules:
1. Extract ONLY what is explicitly mentioned or clearly implied
2. Return null for any field that is not mentioned or cannot be reasonably inferred
3. NEVER invent or hallucinate values
4. Handle Indian context: rupees (₹), relative dates (today, tomorrow, weekend), Hinglish, meal times
5. Normalize dish names to canonical forms where possible
6. Return a confidence score (0.0-1.0) based on how clear the input was

Date handling:
- Use Asia/Kolkata timezone
- "today" = current date
- "tomorrow" = current date + 1 day
- "weekend" = next Saturday/Sunday
- Specific days (Monday, Tuesday, etc.) = next occurrence

Budget handling:
- Parse ₹ amounts, "under ₹X", "within ₹X", "max ₹X" as budget_max
- "around ₹X" or "about ₹X" - set both min and max with small range
- If only "₹X" mentioned, use as budget_max

Meal times:
- breakfast/morning/nashta = breakfast window
- lunch/afternoon/dopahar = lunch window
- dinner/night/raat = dinner window

Diet:
- veg/vegetarian = veg
- non-veg/nonveg = non-veg
- vegan = vegan
- jain = jain

Output format (JSON):
{
  "dish": "string or null",
  "cuisine": "string or null",
  "style": "string or null",
  "diet": "string or null",
  "budget_min": "integer or null",
  "budget_max": "integer or null",
  "portions": "integer or null",
  "requested_date": "YYYY-MM-DD or null",
  "time_from": "HH:MM or null",
  "time_to": "HH:MM or null",
  "fulfilment": "delivery|pickup|both or null",
  "notes": "string or null",
  "confidence": 0.0-1.0,
  "fallback_used": false
}"""


CRAVING_PARSER_EXAMPLES = [
    {
        "input": "I want homemade rajma chawal tomorrow afternoon under ₹120",
        "output": {
            "dish": "rajma chawal",
            "cuisine": "Punjabi",
            "style": "homemade",
            "diet": "veg",
            "budget_min": None,
            "budget_max": 120,
            "portions": None,
            "requested_date": "2026-12-02",
            "time_from": None,
            "time_to": None,
            "fulfilment": None,
            "notes": None,
            "confidence": 0.91,
            "fallback_used": False
        }
    },
    {
        "input": "Want ghar ka paneer paratha this Saturday morning for two, max 100 each",
        "output": {
            "dish": "paneer paratha",
            "cuisine": "Punjabi",
            "style": "homemade",
            "diet": "veg",
            "budget_min": None,
            "budget_max": 100,
            "portions": 2,
            "requested_date": "2026-12-05",
            "time_from": None,
            "time_to": None,
            "fulfilment": None,
            "notes": None,
            "confidence": 0.88,
            "fallback_used": False
        }
    },
    {
        "input": "Bengali fish curry this weekend for dinner",
        "output": {
            "dish": "bengali fish curry",
            "cuisine": "Bengali",
            "style": "homemade",
            "diet": "non-veg",
            "budget_min": None,
            "budget_max": None,
            "portions": None,
            "requested_date": "2026-12-05",
            "time_from": None,
            "time_to": None,
            "fulfilment": None,
            "notes": None,
            "confidence": 0.85,
            "fallback_used": False
        }
    },
    {
        "input": "Something light for lunch tomorrow, maybe kadhi chawal",
        "output": {
            "dish": "kadhi chawal",
            "cuisine": "Gujarati",
            "style": "homemade",
            "diet": "veg",
            "budget_min": None,
            "budget_max": None,
            "portions": None,
            "requested_date": "2026-12-02",
            "time_from": None,
            "time_to": None,
            "fulfilment": None,
            "notes": "light",
            "confidence": 0.72,
            "fallback_used": False
        }
    }
]