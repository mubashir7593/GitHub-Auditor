
from github import Github, Auth
from github import GithubException


def verify_github_token(token: str):
    """Verify GitHub token and return account information."""
    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        user = github.get_user()

        return {
            "username": user.login,
            "name": user.name,
            "avatar_url": user.avatar_url,
            "profile_url": user.html_url,
            "public_repositories": user.public_repos,
        }

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()


def get_user_repositories(token: str):
    """Fetch repositories belonging to authenticated user."""
    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        user = github.get_user()
        repositories = []

        for repo in user.get_repos():
            repositories.append({
                "github_repo_id": repo.id,
                "name": repo.name,
                "full_name": repo.full_name,
                "description": repo.description,
                "language": repo.language,
                "stars": repo.stargazers_count,
                "forks": repo.forks_count,
                "url": repo.html_url,
                "private": repo.private,
                "updated_at": (
                    repo.updated_at.isoformat()
                    if repo.updated_at else None
                ),
            })

        return repositories

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()


def get_repository_contents(
    token: str,
    owner: str,
    repository: str,
    path: str = ""
):
    """Fetch files and folders from a GitHub repository."""
    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        repo = github.get_repo(f"{owner}/{repository}")
        contents = repo.get_contents(path)

        if not isinstance(contents, list):
            contents = [contents]

        file_list = []

        for item in contents:
            file_list.append({
                "name": item.name,
                "path": item.path,
                "type": item.type,
                "size": item.size,
                "url": item.html_url,
            })

        return file_list

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()


def get_repository_file(
    token: str,
    owner: str,
    repository: str,
    path: str
):
    """Read the source code of a file from a GitHub repository."""
    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        repo = github.get_repo(f"{owner}/{repository}")
        file_content = repo.get_contents(path)

        if isinstance(file_content, list):
            raise ValueError(
                "The selected path is a folder, not a file."
            )

        if file_content.type != "file":
            raise ValueError(
                "The selected path is not a regular file."
            )

        # Avoid retrieving very large files.
        if file_content.size > 1_000_000:
            raise ValueError(
                "File is too large. Maximum supported size is 1 MB."
            )

        try:
            source_code = file_content.decoded_content.decode("utf-8")
        except UnicodeDecodeError as error:
            raise ValueError(
                "This file is not a supported UTF-8 text file."
            ) from error

        return {
            "name": file_content.name,
            "path": file_content.path,
            "size": file_content.size,
            "url": file_content.html_url,
            "content": source_code,
        }

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()
