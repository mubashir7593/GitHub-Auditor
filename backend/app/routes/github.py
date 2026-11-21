
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, SecretStr, Field
from starlette.concurrency import run_in_threadpool

from app.core.security import (
    get_current_user,
    get_supabase_headers
)
from app.core.supabase import supabase_request

from app.services.github_service import (
    verify_github_token,
    get_user_repositories,
    get_repository_contents,
    get_repository_file
)

from app.services.pull_request_service import (
    get_repository_pull_requests
)

from app.services.repository_collector import (
    collect_repository_files
)

from app.services.code_chunker import (
    chunk_repository_files
)


router = APIRouter(
    prefix="/github",
    tags=["GitHub Integration"],
    dependencies=[Depends(get_current_user)]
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


class PullRequestRequest(BaseModel):
    token: SecretStr
    owner: str
    repository: str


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


# 2. Fetch GitHub repositories and save them in Supabase

@router.post("/repositories")
async def fetch_repositories(
    request: GitHubTokenRequest,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):

    token = request.token.get_secret_value()

    try:
        repositories = await run_in_threadpool(
            get_user_repositories,
            token
        )

        if not repositories:
            return {
                "success": True,
                "message": "No GitHub repositories found",
                "total_repositories": 0,
                "saved_repositories": 0,
                "repositories": []
            }

        user_id = current_user["id"]

        database_records = []

        for repo in repositories:
            database_records.append({
                "user_id": user_id,
                "github_repo_id": repo["github_repo_id"],
                "name": repo["name"],
                "full_name": repo["full_name"],
                "description": repo["description"],
                "language": repo["language"],
                "stars": repo["stars"],
                "forks": repo["forks"],
                "is_private": repo["private"],
                "html_url": repo["url"],
                "updated_at_github": repo["updated_at"]
            })

        database_headers = {
            **headers,
            "Prefer": "resolution=merge-duplicates,return=representation"
        }

        saved_repositories = await supabase_request(
            table="repositories",
            method="POST",
            headers=database_headers,
            params={
                "on_conflict": "user_id,github_repo_id"
            },
            data=database_records
        )

        return {
            "success": True,
            "message": "GitHub repositories fetched and saved successfully",
            "total_repositories": len(repositories),
            "saved_repositories": len(saved_repositories or []),
            "repositories": repositories
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 3. Fetch pull requests and save them in Supabase

@router.post("/repository/pull-requests")
async def fetch_and_save_pull_requests(
    request: PullRequestRequest,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):

    token = request.token.get_secret_value()
    user_id = current_user["id"]

    full_name = f"{request.owner}/{request.repository}"

    try:
        # Step 1: Find this user's repository in Supabase.
        repositories = await supabase_request(
            table="repositories",
            method="GET",
            headers=headers,
            params={
                "select": "id,github_repo_id,full_name",
                "user_id": f"eq.{user_id}",
                "full_name": f"eq.{full_name}"
            }
        )

        if not repositories:
            raise HTTPException(
                status_code=404,
                detail=(
                    "Repository not found in your account. "
                    "Fetch and save your GitHub repositories first."
                )
            )

        repository_id = repositories[0]["id"]

        # Step 2: Fetch pull requests from GitHub.
        pull_requests = await run_in_threadpool(
            get_repository_pull_requests,
            token,
            request.owner,
            request.repository
        )

        if not pull_requests:
            return {
                "success": True,
                "message": "No pull requests found in this repository",
                "total_pull_requests": 0,
                "saved_pull_requests": 0,
                "pull_requests": []
            }

        # Step 3: Prepare database records.
        database_records = []

        for pr in pull_requests:
            database_records.append({
                "user_id": user_id,
                "repository_id": repository_id,
                "github_pr_id": pr["github_pr_id"],
                "number": pr["number"],
                "title": pr["title"],
                "description": pr["description"],
                "state": pr["state"],
                "author": pr["author"],
                "html_url": pr["html_url"],
                "base_branch": pr["base_branch"],
                "head_branch": pr["head_branch"],
                "additions": pr["additions"],
                "deletions": pr["deletions"],
                "changed_files": pr["changed_files"],
                "github_created_at": pr["github_created_at"],
                "github_updated_at": pr["github_updated_at"],
                "github_merged_at": pr["github_merged_at"]
            })

        # Step 4: Save or update pull requests.
        database_headers = {
            **headers,
            "Prefer": "resolution=merge-duplicates,return=representation"
        }

        saved_pull_requests = await supabase_request(
            table="pull_requests",
            method="POST",
            headers=database_headers,
            params={
                "on_conflict": "user_id,github_pr_id"
            },
            data=database_records
        )

        return {
            "success": True,
            "message": "Pull requests fetched and saved successfully",
            "repository": full_name,
            "total_pull_requests": len(pull_requests),
            "saved_pull_requests": len(saved_pull_requests or []),
            "pull_requests": pull_requests
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


# 4. Fetch repository files and folders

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


# 5. Read an individual repository file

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


# 6. Collect repository source files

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


# 7. Collect and chunk repository source code

@router.post("/repository/chunk")
def chunk_repository_source_code(
    request: RepositoryChunkRequest
):

    token = request.token.get_secret_value()

    try:
        collection = collect_repository_files(
            token=token,
            owner=request.owner,
            repository=request.repository
        )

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
