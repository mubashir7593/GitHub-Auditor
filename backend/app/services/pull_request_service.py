
from github import Github, Auth
from github import GithubException


def get_repository_pull_requests(
    token: str,
    owner: str,
    repository: str
):
    """Fetch all pull requests from a GitHub repository."""

    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        repo = github.get_repo(f"{owner}/{repository}")
        pull_requests = repo.get_pulls(state="all")

        results = []

        for pr in pull_requests:
            # GitHub marks merged PRs as closed.
            # We identify merged PRs using merged_at.
            if pr.merged_at:
                state = "merged"
            else:
                state = pr.state

            results.append({
                "github_pr_id": pr.id,
                "number": pr.number,
                "title": pr.title,
                "description": pr.body,
                "state": state,
                "author": (
                    pr.user.login if pr.user else None
                ),
                "html_url": pr.html_url,
                "base_branch": pr.base.ref,
                "head_branch": pr.head.ref,
                "additions": pr.additions,
                "deletions": pr.deletions,
                "changed_files": pr.changed_files,
                "github_created_at": (
                    pr.created_at.isoformat()
                    if pr.created_at else None
                ),
                "github_updated_at": (
                    pr.updated_at.isoformat()
                    if pr.updated_at else None
                ),
                "github_merged_at": (
                    pr.merged_at.isoformat()
                    if pr.merged_at else None
                ),
            })

        return results

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()
