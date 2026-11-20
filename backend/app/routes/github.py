
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, SecretStr, Field

from app.services.github_service import (
    verify_github_token,
    get_user_repositories,
    get_repository_contents,
    get_repository_file
)

from app.services.repository_collector import (
    collect_repository_files
)

from app.services.code_chunker import (
    chunk_repository_files
)


router = APIRouter(
    prefix="/github",
    tags=["GitHub Integration"]
)


# Request models

class GitHubTokenRequest(BaseModel):
    token: SecretStr


class RepositoryContentsRequest(BaseModel):
    token: SecretStr
    owner: str
    repository: str
    path: str = ""


class RepositoryFileRequest(BaseModel):
    token: SecretStr
    owner: str
    repository: str
    path: str


class RepositoryCollectorRequest(BaseModel):
    token: SecretStr
    owner: str
    repository: str


class RepositoryChunkRequest(BaseModel):
    token: SecretStr
    owner: str
    repository: str
    chunk_size: int = Field(default=100, gt=0)
    overlap: int = Field(default=20, ge=0)


# 1. Connect GitHub account

@router.post("/connect")
def connect_github(request: GitHubTokenRequest):

    token = request.token.get_secret_value()

    try:
        account = verify_github_token(token)

        return {
            "success": True,
            "message": "GitHub account connected successfully",
            "account": account
        }

    except ValueError as error:
        raise HTTPException(status_code=401, detail=str(error))


# 2. Fetch user repositories

@router.post("/repositories")
def fetch_repositories(request: GitHubTokenRequest):

    token = request.token.get_secret_value()

    try:
        repositories = get_user_repositories(token)

        return {
            "success": True,
            "total_repositories": len(repositories),
            "repositories": repositories
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 3. Fetch repository files and folders

@router.post("/repository/contents")
def fetch_repository_contents(
    request: RepositoryContentsRequest
):

    token = request.token.get_secret_value()

    try:
        contents = get_repository_contents(
            token=token,
            owner=request.owner,
            repository=request.repository,
            path=request.path
        )

        return {
            "success": True,
            "repository": f"{request.owner}/{request.repository}",
            "path": request.path,
            "total_items": len(contents),
            "contents": contents
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 4. Read an individual repository file

@router.post("/repository/file")
def fetch_repository_file(
    request: RepositoryFileRequest
):

    token = request.token.get_secret_value()

    try:
        file_data = get_repository_file(
            token=token,
            owner=request.owner,
            repository=request.repository,
            path=request.path
        )

        return {
            "success": True,
            "repository": f"{request.owner}/{request.repository}",
            "file": file_data
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 5. Collect repository source files

@router.post("/repository/collect")
def collect_repository_source_code(
    request: RepositoryCollectorRequest
):

    token = request.token.get_secret_value()

    try:
        result = collect_repository_files(
            token=token,
            owner=request.owner,
            repository=request.repository
        )

        return {
            "success": True,
            "message": "Repository source code collected successfully",
            "collection": result
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 6. Collect and chunk repository source code

@router.post("/repository/chunk")
def chunk_repository_source_code(
    request: RepositoryChunkRequest
):

    token = request.token.get_secret_value()

    try:
        # First, collect source files from GitHub
        collection = collect_repository_files(
            token=token,
            owner=request.owner,
            repository=request.repository
        )

        # Then divide collected files into chunks
        chunk_result = chunk_repository_files(
            files=collection["files"],
            chunk_size=request.chunk_size,
            overlap=request.overlap
        )

        return {
            "success": True,
            "message": "Repository collected and chunked successfully",
            "repository": collection["repository"],
            "total_collected_files": collection["total_files"],
            "total_skipped_files": collection["skipped_files"],
            "total_chunks": chunk_result["total_chunks"],
            "chunk_size": request.chunk_size,
            "overlap": request.overlap,
            "chunks": chunk_result["chunks"]
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
