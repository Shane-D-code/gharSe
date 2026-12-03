import json
import asyncio
from typing import Optional
from openai import AsyncOpenAI
from anthropic import AsyncAnthropic
from app.integrations.llm.base import LLMProvider, LLMProviderFactory
from app.ai.schemas import ParsedCraving
from app.ai.prompts import CRAVING_PARSER_SYSTEM_PROMPT, CRAVING_PARSER_EXAMPLES
from app.core.config import get_settings


class OpenAIProvider(LLMProvider):
    """OpenAI GPT provider."""

    def __init__(self, api_key: str, model: str = "gpt-4o-mini", timeout: float = 4.0):
        self.client = AsyncOpenAI(api_key=api_key, timeout=timeout)
        self.model = model
        self.timeout = timeout

    async def parse_craving(self, text: str, timezone: str) -> ParsedCraving:
        """Parse craving using OpenAI."""
        try:
            # Build few-shot examples
            examples = "\n\n".join([
                f"Input: {ex['input']}\nOutput: {json.dumps(ex['output'])}"
                for ex in CRAVING_PARSER_EXAMPLES
            ])

            user_prompt = f"""Parse this craving:
"{text}"

Current timezone: {timezone}
Current date: use today's date in that timezone.

{examples}

Return only the JSON output."""

            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": CRAVING_PARSER_SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.1,
                max_tokens=500,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content
            data = json.loads(content)
            return ParsedCraving(**data)

        except asyncio.TimeoutError:
            raise TimeoutError("LLM request timed out")
        except Exception as e:
            raise RuntimeError(f"LLM parsing failed: {str(e)}")

    async def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding using OpenAI."""
        response = await self.client.embeddings.create(
            model="text-embedding-3-small",
            input=text,
        )
        return response.data[0].embedding

    async def close(self):
        await self.client.close()


class AnthropicProvider(LLMProvider):
    """Anthropic Claude provider."""

    def __init__(self, api_key: str, model: str = "claude-3-haiku-20240307", timeout: float = 4.0):
        self.client = AsyncAnthropic(api_key=api_key, timeout=timeout)
        self.model = model
        self.timeout = timeout

    async def parse_craving(self, text: str, timezone: str) -> ParsedCraving:
        """Parse craving using Anthropic."""
        try:
            examples = "\n\n".join([
                f"Input: {ex['input']}\nOutput: {json.dumps(ex['output'])}"
                for ex in CRAVING_PARSER_EXAMPLES
            ])

            user_prompt = f"""Parse this craving:
"{text}"

Current timezone: {timezone}
Current date: use today's date in that timezone.

{examples}

Return only the JSON output."""

            response = await self.client.messages.create(
                model=self.model,
                max_tokens=500,
                temperature=0.1,
                system=CRAVING_PARSER_SYSTEM_PROMPT,
                messages=[{"role": "user", "content": user_prompt}],
            )

            content = response.content[0].text
            data = json.loads(content)
            return ParsedCraving(**data)

        except asyncio.TimeoutError:
            raise TimeoutError("LLM request timed out")
        except Exception as e:
            raise RuntimeError(f"LLM parsing failed: {str(e)}")

    async def generate_embedding(self, text: str) -> list[float]:
        """Anthropic doesn't provide embeddings - raise not implemented."""
        raise NotImplementedError("Anthropic provider does not support embeddings")

    async def close(self):
        await self.client.close()


# Register providers
LLMProviderFactory.register("openai", OpenAIProvider)
LLMProviderFactory.register("anthropic", AnthropicProvider)


def get_llm_provider() -> LLMProvider:
    """Get configured LLM provider."""
    settings = get_settings()
    return LLMProviderFactory.create(
        settings.LLM_PROVIDER,
        api_key=settings.LLM_API_KEY,
        model=settings.LLM_MODEL,
        timeout=settings.LLM_TIMEOUT,
    )