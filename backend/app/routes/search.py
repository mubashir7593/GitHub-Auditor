
from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field

from app.core.security import (
    get_current_user,
    get_supabase_headers
)

from app.core.supabase import supabase_request

from app.services.embedding_service import (
    generate_query_embedding
)
from app.services.ai_explanation_service import (
    generate_code_explanation
)

router = APIRouter(
    prefix="/search",
    tags=["Semantic Code Search"]
)


class CodeSearchRequest(BaseModel):
    query: str = Field(
        min_length=2,
        max_length=2000
    )

    connection_id: str | None = None

    repository_name: str | None = None

    match_count: int = Field(
        default=10,
        ge=1,
        le=50
    )


@router.post("/code")
async def search_repository_code(
    request: CodeSearchRequest,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    try:
        # Generate embedding for the user's search query
        query_embedding = await run_in_threadpool(
            generate_query_embedding,
            request.query
        )

        # Search matching code chunks in Supabase
        results = await supabase_request(
            table="rpc/match_code_chunks",
            method="POST",
            headers=headers,
            data={
                "p_user_id": current_user["id"],
                "p_query_embedding": query_embedding,
                "p_match_count": request.match_count,
                "p_connection_id": request.connection_id,
                "p_repository_name": request.repository_name
            }
        )

        return {
            "success": True,
            "query": request.query,
            "total_results": len(results or []),
            "results": results or []
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError:
        raise HTTPException(
            status_code=502,
            detail="Unable to generate search query embedding."
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Semantic code search failed."
        )

class CodeExplanationRequest(BaseModel):
    query: str = Field(
        min_length=2,
        max_length=2000
    )

    connection_id: str | None = None

    repository_name: str | None = None

    match_count: int = Field(
        default=8,
        ge=1,
        le=15
    )


@router.post("/explain")
async def explain_repository_code(
    request: CodeExplanationRequest,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    try:
        # Generate embedding for the user's question.
        query_embedding = await run_in_threadpool(
            generate_query_embedding,
            request.query
        )

        # Retrieve relevant code from Supabase.
        results = await supabase_request(
            table="rpc/match_code_chunks",
            method="POST",
            headers=headers,
            data={
                "p_user_id": current_user["id"],
                "p_query_embedding": query_embedding,
                "p_match_count": request.match_count,
                "p_connection_id": request.connection_id,
                "p_repository_name": request.repository_name
            }
        )

        results = results or []

        if not results:
            return {
                "success": True,
                "query": request.query,
                "total_sources": 0,
                "answer": (
                    "No relevant code was found in the selected "
                    "repository. Try another question."
                ),
                "sources": []
            }

        # Ask Gemini to explain the retrieved code.
        answer = await run_in_threadpool(
            generate_code_explanation,
            request.query,
            results
        )

        # Return the explanation and actual source references.
        sources = [
            {
                "file_path": chunk.get("file_path"),
                "start_line": chunk.get("start_line"),
                "end_line": chunk.get("end_line"),
                "chunk_content": chunk.get("chunk_content"),
                "similarity": chunk.get("similarity")
            }
            for chunk in results
        ]

        return {
            "success": True,
            "query": request.query,
            "total_sources": len(sources),
            "answer": answer,
            "sources": sources
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        print(f"AI EXPLANATION ERROR: {error}")

        raise HTTPException(
            status_code=502,
            detail="AI code explanation could not be generated."
        )

    except Exception as error:
        print(f"UNEXPECTED EXPLANATION ERROR: {error}")

        raise HTTPException(
            status_code=500,
            detail="AI code explanation failed."
        )
