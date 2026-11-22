
from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from app.core.security import get_current_user
from app.services.github_oauth_service import (
    get_connected_github_connection
)
from app.services.repository_collector import (
    collect_repository_files
)
from app.services.audit_service import audit_repository_files


router = APIRouter(
    prefix="/audit",
    tags=["AI Security Audit"],
    dependencies=[Depends(get_current_user)]
)


# Request model
class RepositoryAuditRequest(BaseModel):
    connection_id: str | None = None
    owner: str
    repository: str


# Run security audit on a GitHub repository
@router.post("/repository")
async def audit_github_repository(
    request: RepositoryAuditRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        # Get the selected GitHub account
        connection = await get_connected_github_connection(
            current_user["id"],
            request.connection_id
        )

        token = connection["access_token"]

        # Collect repository source files
        collection = await run_in_threadpool(
            collect_repository_files,
            token,
            request.owner,
            request.repository
        )

        # Analyze collected source files
        audit_result = await run_in_threadpool(
            audit_repository_files,
            collection["files"]
        )

        return {
            "success": True,
            "message": "Repository security audit completed",
            "repository": collection["repository"],
            "total_files_collected": collection["total_files"],
            "skipped_files": collection["skipped_files"],
            "total_findings": audit_result["total_findings"],
            "severity_counts": audit_result["severity_counts"],
            "findings": audit_result["findings"]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Repository security audit failed"
        )
