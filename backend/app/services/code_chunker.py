
import ast


def validate_chunk_settings(chunk_size: int, overlap: int):
    """Validate chunk size and overlap settings."""

    if chunk_size <= 0:
        raise ValueError("Chunk size must be greater than zero.")

    if overlap < 0:
        raise ValueError("Overlap cannot be negative.")

    if overlap >= chunk_size:
        raise ValueError("Overlap must be smaller than chunk size.")


def create_chunk(lines, file_path, start, end, method):
    """Create one chunk using original file line numbers."""

    return {
        "chunk_id": f"{file_path}:{start}-{end}",
        "file_path": file_path,
        "start_line": start,
        "end_line": end,
        "content": "\n".join(lines[start - 1:end]),
        "total_lines": end - start + 1,
        "chunking_method": method
    }


def chunk_source_code(
    source_code: str,
    file_path: str,
    chunk_size: int = 100,
    overlap: int = 20
):
    """Split source code into overlapping line-based chunks."""

    validate_chunk_settings(chunk_size, overlap)

    lines = source_code.splitlines()
    chunks = []
    start = 1

    while start <= len(lines):
        end = min(start + chunk_size - 1, len(lines))

        chunks.append(
            create_chunk(lines, file_path, start, end, "line")
        )

        if end == len(lines):
            break

        start = end - overlap + 1

    return chunks


def get_node_start_line(node):
    """Include decorator lines when processing functions and classes."""

    decorator_lines = [
        decorator.lineno
        for decorator in getattr(node, "decorator_list", [])
    ]

    if decorator_lines:
        return min(decorator_lines)

    return node.lineno


def chunk_python_code(
    source_code: str,
    file_path: str,
    chunk_size: int,
    overlap: int
):
    """Create Python chunks while preserving every original source line."""

    lines = source_code.splitlines()

    if not lines:
        return []

    try:
        tree = ast.parse(source_code)
    except SyntaxError:
        return chunk_source_code(
            source_code, file_path, chunk_size, overlap
        )

    nodes = sorted(
        tree.body,
        key=lambda node: get_node_start_line(node)
    )

    if not nodes:
        return chunk_source_code(
            source_code, file_path, chunk_size, overlap
        )

    # Each unit contains the lines before and including one AST node.
    # This ensures comments and blank lines are not discarded.
    units = []
    cursor = 1

    for node in nodes:
        node_end = getattr(node, "end_lineno", node.lineno)

        units.append((cursor, node_end))
        cursor = node_end + 1

    # Preserve any trailing comments or blank lines.
    if cursor <= len(lines):
        units.append((cursor, len(lines)))

    chunks = []
    current_start = None
    current_end = None

    for unit_start, unit_end in units:

        unit_length = unit_end - unit_start + 1

        # An individual AST unit is too large:
        # flush the current chunk and split this unit by lines.
        if unit_length > chunk_size:

            if current_start is not None:
                chunks.append(
                    create_chunk(
                        lines,
                        file_path,
                        current_start,
                        current_end,
                        "ast"
                    )
                )
                current_start = None
                current_end = None

            unit_content = "\n".join(
                lines[unit_start - 1:unit_end]
            )

            fallback_chunks = chunk_source_code(
                unit_content,
                file_path,
                chunk_size,
                overlap
            )

            for chunk in fallback_chunks:
                original_start = (
                    chunk["start_line"] + unit_start - 1
                )
                original_end = (
                    chunk["end_line"] + unit_start - 1
                )

                chunk["start_line"] = original_start
                chunk["end_line"] = original_end
                chunk["chunk_id"] = (
                    f"{file_path}:{original_start}-{original_end}"
                )
                chunk["chunking_method"] = "ast_fallback"

            chunks.extend(fallback_chunks)
            continue

        # Start a new AST chunk if adding this unit exceeds the limit.
        if (
            current_start is not None
            and unit_end - current_start + 1 > chunk_size
        ):
            chunks.append(
                create_chunk(
                    lines,
                    file_path,
                    current_start,
                    current_end,
                    "ast"
                )
            )

            current_start = None
            current_end = None

        if current_start is None:
            current_start = unit_start

        current_end = unit_end

    # Save the final pending AST chunk.
    if current_start is not None:
        chunks.append(
            create_chunk(
                lines,
                file_path,
                current_start,
                current_end,
                "ast"
            )
        )

    return chunks


def chunk_repository_files(
    files: list,
    chunk_size: int = 100,
    overlap: int = 20
):
    """Chunk multiple repository files."""

    validate_chunk_settings(chunk_size, overlap)

    all_chunks = []

    for file in files:

        file_path = file.get("path", "unknown")
        source_code = file.get("content", "")

        if not source_code.strip():
            continue

        if file_path.lower().endswith(".py"):
            file_chunks = chunk_python_code(
                source_code,
                file_path,
                chunk_size,
                overlap
            )
        else:
            file_chunks = chunk_source_code(
                source_code,
                file_path,
                chunk_size,
                overlap
            )

        all_chunks.extend(file_chunks)

    return {
        "total_files": len(files),
        "total_chunks": len(all_chunks),
        "chunks": all_chunks
    }
