
from google import genai
from google.genai import types

from app.core.config import settings


# Reuse the existing Gemini API key.
client = genai.Client(
    api_key=settings.gemini_api_key.get_secret_value()
)


def generate_code_explanation(
    question: str,
    code_chunks: list[dict]
) -> str:
    """
    Generate an explanation using code retrieved
    from the user's selected GitHub repository.
    """

    if not question or not question.strip():
        raise ValueError("Question cannot be empty.")

    if not code_chunks:
        return (
            "I could not find relevant code in this repository "
            "to answer your question. Try a more specific question."
        )

    # Prepare retrieved source code with reference numbers.
    context_parts = []

    for index, chunk in enumerate(code_chunks, start=1):
        file_path = chunk.get("file_path", "Unknown file")
        start_line = chunk.get("start_line", "?")
        end_line = chunk.get("end_line", "?")
        content = chunk.get("chunk_content", "")

        context_parts.append(
            f"""
SOURCE [{index}]
File: {file_path}
Lines: {start_line}-{end_line}

Code:
{content}
"""
        )

    code_context = "\n".join(context_parts)

    prompt = f"""
You are an expert software engineer and code explanation assistant.

Answer the user's question using ONLY the repository code provided below.

USER QUESTION:
{question}

RETRIEVED REPOSITORY CODE:
{code_context}

INSTRUCTIONS:
1. Explain the relevant code clearly and accurately.
2. Use simple language suitable for a computer science student.
3. Explain the execution flow when relevant.
4. Mention actual file paths and line numbers.
5. Cite sources using their exact reference numbers, such as [1] or [2].
6. Never invent file names, line numbers, functions, or code.
7. If the supplied code does not contain enough information,
   clearly explain what is missing.
8. Format the answer using Markdown.
9. Do not claim that you inspected files that were not provided.
"""

    try:
        response = client.models.generate_content(
            model=settings.generation_model,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.2,
                max_output_tokens=2000
            )
        )

        answer = response.text

        if not answer:
            raise RuntimeError(
                "Gemini returned an empty explanation."
            )

        return answer.strip()

    except Exception as error:
        raise RuntimeError(
            f"AI code explanation failed: {error}"
        ) from error
