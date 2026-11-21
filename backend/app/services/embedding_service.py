
from google import genai
from google.genai import types

from app.core.config import settings


# Initialize Gemini client
client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)


def generate_embedding(text: str):
    """
    Convert a text or code chunk into an embedding vector.
    """

    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    try:
        response = client.models.embed_content(
            model=settings.embedding_model,
            contents=text,
            config=types.EmbedContentConfig(
                output_dimensionality=settings.embedding_dimension,
                task_type="RETRIEVAL_DOCUMENT"
            )
        )

        embedding = response.embeddings[0].values

        return embedding

    except Exception as error:
        raise RuntimeError(
            f"Embedding generation failed: {error}"
        ) from error


def generate_embeddings(texts: list[str]):
    """
    Generate embeddings for multiple text chunks.
    """

    if not texts:
        raise ValueError("Text list cannot be empty.")

    embeddings = []

    for text in texts:
        embedding = generate_embedding(text)
        embeddings.append(embedding)

    return embeddings
