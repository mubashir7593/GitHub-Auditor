
import re
import time

from google import genai
from google.genai import types

from app.core.config import settings


# Initialize Gemini client
client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)


def _get_retry_delay(error: Exception) -> float:
    """
    Extract Gemini's suggested retry delay.
    """

    error_text = str(error)

    patterns = [
        r"Please retry in ([\d.]+)s",
        r"retryDelay['\"]?\s*:\s*['\"]([\d.]+)s"
    ]

    for pattern in patterns:
        match = re.search(pattern, error_text)

        if match:
            return float(match.group(1)) + 2

    # Default wait if Gemini does not provide a retry delay.
    return 60


def _generate_embedding_with_retry(
    text: str,
    task_type: str
):
    """
    Generate one embedding with automatic rate-limit retries.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    max_attempts = 5

    for attempt in range(1, max_attempts + 1):

        try:
            response = client.models.embed_content(
                model=settings.embedding_model,
                contents=text,
                config=types.EmbedContentConfig(
                    output_dimensionality=settings.embedding_dimension,
                    task_type=task_type
                )
            )

            return response.embeddings[0].values

        except Exception as error:

            error_text = str(error).upper()

            is_rate_limit = (
                "429" in error_text
                or "RESOURCE_EXHAUSTED" in error_text
            )

            if not is_rate_limit:
                raise RuntimeError(
                    f"Embedding generation failed: {error}"
                ) from error

            if attempt == max_attempts:
                raise RuntimeError(
                    "Gemini embedding quota is still exceeded "
                    "after multiple retries. Please try again later."
                ) from error

            wait_seconds = _get_retry_delay(error)

            print(
                f"Gemini rate limit reached. "
                f"Waiting {wait_seconds:.1f} seconds. "
                f"Attempt {attempt}/{max_attempts - 1}"
            )

            time.sleep(wait_seconds)

    raise RuntimeError("Embedding generation failed.")


def generate_embedding(text: str):
    """
    Convert a code chunk into an embedding vector.
    """

    return _generate_embedding_with_retry(
        text,
        "RETRIEVAL_DOCUMENT"
    )


def generate_embeddings(texts: list[str]):
    """
    Generate embeddings for multiple text chunks sequentially.
    Automatically retries when Gemini's rate limit is reached.
    """

    if not texts:
        raise ValueError("Text list cannot be empty.")

    embeddings = []

    for index, text in enumerate(texts, start=1):

        embedding = generate_embedding(text)

        embeddings.append(embedding)

        print(
            f"Generated embedding {index}/{len(texts)}"
        )

    return embeddings


def generate_query_embedding(text: str):
    """
    Generate an embedding for a semantic search query.
    """

    if not text or not text.strip():
        raise ValueError("Search query cannot be empty.")

    return _generate_embedding_with_retry(
        text,
        "RETRIEVAL_QUERY"
    )
