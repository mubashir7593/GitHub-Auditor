from fastapi import APIRouter, HTTPException, Depends

from pydantic import BaseModel, SecretStr, Field

from starlette.concurrency import run_in_threadpool



from app.core.security import (

    get_current_user,

    get_supabase_headers

)



from app.core.supabase import (

    supabase_request,

    supabase_admin_request

)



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
from app.services.embedding_service import generate_embeddings


from app.services.github_oauth_service import (

    get_connected_github_token,

    get_connected_github_connection

)





router = APIRouter(

    prefix="/github",

    tags=["GitHub Integration"],

    dependencies=[Depends(get_current_user)]

)





# --------------------------------------------------

# REQUEST MODELS

# --------------------------------------------------



# Legacy manual PAT connection.

class GitHubTokenRequest(BaseModel):

    token: SecretStr





# Common GitHub account selection.

class GitHubAccountSelection(BaseModel):

    connection_id: str | None = None





class RepositoryContentsRequest(GitHubAccountSelection):

    owner: str

    repository: str

    path: str = ""





class RepositoryFileRequest(GitHubAccountSelection):

    owner: str

    repository: str

    path: str





class RepositoryCollectorRequest(GitHubAccountSelection):

    owner: str

    repository: str





class RepositoryChunkRequest(GitHubAccountSelection):

    owner: str

    repository: str

    chunk_size: int = Field(default=100, gt=0)

    overlap: int = Field(default=20, ge=0)





class PullRequestRequest(GitHubAccountSelection):

    owner: str

    repository: str





# --------------------------------------------------

# 1. LIST CONNECTED GITHUB ACCOUNTS

# --------------------------------------------------



@router.get("/connections")

async def get_github_connections(

    current_user: dict = Depends(get_current_user)

):

    """

    Return connected GitHub accounts without exposing tokens.

    """



    connections = await supabase_admin_request(

        table="github_connections",

        method="GET",

        params={

            "select": (

                "id,github_user_id,github_username,"

                "created_at,updated_at"

            ),

            "user_id": f"eq.{current_user['id']}",

            "order": "created_at.asc"

        }

    )



    return {

        "success": True,

        "total_connections": len(connections or []),

        "connections": connections or []

    }


# --------------------------------------------------
# DISCONNECT A GITHUB ACCOUNT
# --------------------------------------------------

@router.delete("/connections/{connection_id}")
async def disconnect_github_account(
    connection_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Disconnect only the selected GitHub account owned by the
    authenticated user. Existing repository and code data are preserved.
    """

    deleted_connections = await supabase_admin_request(
        table="github_connections",
        method="DELETE",
        params={
            "id": f"eq.{connection_id}",
            "user_id": f"eq.{current_user['id']}",
            "select": "id,github_username"
        }
    )

    if not deleted_connections:
        raise HTTPException(
            status_code=404,
            detail="GitHub connection not found"
        )

    return {
        "success": True,
        "message": "GitHub account disconnected successfully",
        "github_username": deleted_connections[0]["github_username"]
    }





# --------------------------------------------------

# 2. LEGACY MANUAL GITHUB CONNECTION

# --------------------------------------------------



@router.post("/connect")

def connect_github(

    request: GitHubTokenRequest

):

    token = request.token.get_secret_value()



    try:

        account = verify_github_token(token)



        return {

            "success": True,

            "message": "GitHub account connected successfully",

            "account": account

        }



    except ValueError as error:

        raise HTTPException(

            status_code=401,

            detail=str(error)

        )





# --------------------------------------------------

# 3. FETCH AND SAVE GITHUB REPOSITORIES

# --------------------------------------------------



@router.post("/repositories")

async def fetch_repositories(

    request: GitHubAccountSelection | None = None,

    current_user: dict = Depends(get_current_user),

    headers: dict = Depends(get_supabase_headers)

):



    connection = await get_connected_github_connection(

        current_user["id"],

        request.connection_id if request else None

    )



    token = connection["access_token"]

    connection_id = connection["connection_id"]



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

                "connection_id": connection_id,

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

                "on_conflict": "connection_id,github_repo_id"

            },

            data=database_records

        )



        return {

            "success": True,

            "message": "GitHub repositories fetched and saved successfully",

            "github_username": connection["github_username"],

            "total_repositories": len(repositories),

            "saved_repositories": len(saved_repositories or []),

            "repositories": repositories

        }



    except ValueError as error:

        raise HTTPException(

            status_code=400,

            detail=str(error)

        )





# --------------------------------------------------

# 4. FETCH AND SAVE PULL REQUESTS

# --------------------------------------------------



@router.post("/repository/pull-requests")

async def fetch_and_save_pull_requests(

    request: PullRequestRequest,

    current_user: dict = Depends(get_current_user),

    headers: dict = Depends(get_supabase_headers)

):



    # Retrieve the exact selected GitHub connection.

    connection = await get_connected_github_connection(

        current_user["id"],

        request.connection_id

    )



    token = connection["access_token"]

    connection_id = connection["connection_id"]

    user_id = current_user["id"]



    full_name = f"{request.owner}/{request.repository}"



    try:

        # Find the repository belonging to this exact account.

        repositories = await supabase_request(

            table="repositories",

            method="GET",

            headers=headers,

            params={

                "select": "id,github_repo_id,full_name,connection_id",

                "user_id": f"eq.{user_id}",

                "connection_id": f"eq.{connection_id}",

                "full_name": f"eq.{full_name}"

            }

        )



        if not repositories:

            raise HTTPException(

                status_code=404,

                detail=(

                    "Repository not found for the selected GitHub account. "

                    "Fetch and save its repositories first."

                )

            )



        repository = repositories[0]

        repository_id = repository["id"]



        # Fetch pull requests from GitHub.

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



        # Prepare database records.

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



        database_headers = {

            **headers,

            "Prefer": "resolution=merge-duplicates,return=representation"

        }



        saved_pull_requests = await supabase_request(

            table="pull_requests",

            method="POST",

            headers=database_headers,

            params={

                "on_conflict": "repository_id,github_pr_id"

            },

            data=database_records

        )



        return {

            "success": True,

            "message": "Pull requests fetched and saved successfully",

            "github_username": connection["github_username"],

            "repository": full_name,

            "total_pull_requests": len(pull_requests),

            "saved_pull_requests": len(saved_pull_requests or []),

            "pull_requests": pull_requests

        }



    except ValueError as error:

        raise HTTPException(

            status_code=400,

            detail=str(error)

        )





# --------------------------------------------------

# 5. FETCH REPOSITORY CONTENTS

# --------------------------------------------------



@router.post("/repository/contents")

async def fetch_repository_contents(

    request: RepositoryContentsRequest,

    current_user: dict = Depends(get_current_user)

):



    token = await get_connected_github_token(

        current_user["id"],

        request.connection_id

    )



    try:

        contents = await run_in_threadpool(

            get_repository_contents,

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

        raise HTTPException(

            status_code=400,

            detail=str(error)

        )





# --------------------------------------------------

# 6. FETCH AN INDIVIDUAL FILE

# --------------------------------------------------



@router.post("/repository/file")

async def fetch_repository_file(

    request: RepositoryFileRequest,

    current_user: dict = Depends(get_current_user)

):



    token = await get_connected_github_token(

        current_user["id"],

        request.connection_id

    )



    try:

        file_data = await run_in_threadpool(

            get_repository_file,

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

        raise HTTPException(

            status_code=400,

            detail=str(error)

        )





# --------------------------------------------------

# 7. COLLECT REPOSITORY SOURCE CODE

# --------------------------------------------------



@router.post("/repository/collect")

async def collect_repository_source_code(

    request: RepositoryCollectorRequest,

    current_user: dict = Depends(get_current_user)

):



    token = await get_connected_github_token(

        current_user["id"],

        request.connection_id

    )



    try:

        result = await run_in_threadpool(

            collect_repository_files,

            token,

            request.owner,

            request.repository

        )



        return {

            "success": True,

            "message": "Repository source code collected successfully",

            "collection": result

        }



    except ValueError as error:

        raise HTTPException(

            status_code=400,

            detail=str(error)

        )





# --------------------------------------------------

# 8. COLLECT, CHUNK AND SAVE SOURCE CODE

# --------------------------------------------------



@router.post("/repository/chunk")
async def chunk_repository_source_code(
    request: RepositoryChunkRequest,
    current_user: dict = Depends(get_current_user),
    headers: dict = Depends(get_supabase_headers)
):
    connection = await get_connected_github_connection(
        current_user["id"],
        request.connection_id
    )

    token = connection["access_token"]
    connection_id = connection["connection_id"]
    user_id = current_user["id"]

    try:
        # Collect repository source files.
        collection = await run_in_threadpool(
            collect_repository_files,
            token,
            request.owner,
            request.repository
        )

        # Generate code chunks.
        chunk_result = chunk_repository_files(
            files=collection["files"],
            chunk_size=request.chunk_size,
            overlap=request.overlap
        )

        # Generate Gemini embeddings for all chunks.
        chunk_contents = [
            chunk["content"]
            for chunk in chunk_result["chunks"]
        ]

        embeddings = []

        if chunk_contents:
            embeddings = await run_in_threadpool(
                generate_embeddings,
                chunk_contents
            )

        if len(embeddings) != len(chunk_result["chunks"]):
            raise RuntimeError(
                "Embedding count does not match chunk count."
            )

        # Prepare database records.
        database_records = []

        file_chunk_indexes = {}

        for chunk, embedding in zip(
            chunk_result["chunks"],
            embeddings
        ):
            file_path = chunk["file_path"]

            chunk_index = file_chunk_indexes.get(file_path, 0)

            database_records.append({
                "user_id": user_id,
                "connection_id": connection_id,
                "repository_name": collection["repository"],
                "file_path": file_path,
                "chunk_index": chunk_index,
                "chunk_content": chunk["content"],
                "start_line": chunk["start_line"],
                "end_line": chunk["end_line"],
                "chunk_method": chunk["chunking_method"],
                "embedding": embedding
            })

            file_chunk_indexes[file_path] = chunk_index + 1

        # Save chunks and embeddings in Supabase.
        saved_chunks = []

        if database_records:
            database_headers = {
                **headers,
                "Prefer": "resolution=merge-duplicates,return=representation"
            }

            saved_chunks = await supabase_request(
                table="code_chunks",
                method="POST",
                headers=database_headers,
                params={
                    "on_conflict": (
                        "connection_id,repository_name,"
                        "file_path,chunk_index"
                    )
                },
                data=database_records
            )

        return {
            "success": True,
            "message": (
                "Repository collected, chunked, embedded, "
                "and saved successfully"
            ),
            "github_username": connection["github_username"],
            "repository": collection["repository"],
            "total_collected_files": collection["total_files"],
            "total_skipped_files": collection["skipped_files"],
            "total_chunks": chunk_result["total_chunks"],
            "total_embeddings": len(embeddings),
            "saved_chunks": len(saved_chunks or []),
            "chunk_size": request.chunk_size,
            "overlap": request.overlap
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
