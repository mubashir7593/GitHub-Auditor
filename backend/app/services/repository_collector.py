
from github import Github, Auth
from github import GithubException


# Source-code file extensions supported by our auditor
SUPPORTED_EXTENSIONS = {
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".java",
    ".cpp",
    ".c",
    ".h",
    ".hpp",
    ".cs",
    ".php",
    ".go",
    ".rs",
    ".rb",
    ".swift",
    ".kt",
    ".html",
    ".css",
    ".scss",
    ".sql",
    ".json",
    ".yaml",
    ".yml",
    ".xml",
    ".md",
}

# Directories that should not be scanned
IGNORED_DIRECTORIES = {
    "node_modules",
    ".git",
    ".venv",
    "venv",
    "__pycache__",
    "dist",
    "build",
    ".next",
    "vendor",
    "coverage",
}

MAX_FILE_SIZE = 1_000_000  # 1 MB per file
MAX_FILES = 300


def collect_repository_files(
    token: str,
    owner: str,
    repository: str
):
    """Collect supported source files from a GitHub repository."""

    github = None

    try:
        auth = Auth.Token(token)
        github = Github(auth=auth)

        repo = github.get_repo(f"{owner}/{repository}")

        collected_files = []
        skipped_files = 0
        total_size = 0

        # Start scanning from the repository root
        pending_paths = [""]

        while pending_paths:

            current_path = pending_paths.pop()

            contents = repo.get_contents(current_path)

            if not isinstance(contents, list):
                contents = [contents]

            for item in contents:

                # Stop when the maximum file count is reached
                if len(collected_files) >= MAX_FILES:
                    break

                # Ignore unnecessary directories
                if item.type == "dir":

                    if item.name not in IGNORED_DIRECTORIES:
                        pending_paths.append(item.path)

                    continue

                # Get file extension
                extension = ""

                if "." in item.name:
                    extension = "." + item.name.rsplit(".", 1)[-1].lower()

                # Skip unsupported file types
                if extension not in SUPPORTED_EXTENSIONS:
                    skipped_files += 1
                    continue

                # Skip files larger than 1 MB
                if item.size > MAX_FILE_SIZE:
                    skipped_files += 1
                    continue

                # Limit total collected source code to 10 MB
                if total_size + item.size > 10_000_000:
                    skipped_files += 1
                    continue

                try:
                    source_code = item.decoded_content.decode("utf-8")
                except UnicodeDecodeError:
                    skipped_files += 1
                    continue

                collected_files.append({
                    "name": item.name,
                    "path": item.path,
                    "extension": extension,
                    "size": item.size,
                    "url": item.html_url,
                    "content": source_code,
                })

                total_size += item.size

            if len(collected_files) >= MAX_FILES:
                break

        return {
            "repository": repo.full_name,
            "total_files": len(collected_files),
            "skipped_files": skipped_files,
            "total_size_bytes": total_size,
            "files": collected_files,
        }

    except GithubException as error:
        raise ValueError(
            f"GitHub API error ({error.status}): {error.data}"
        ) from error

    finally:
        if github:
            github.close()
