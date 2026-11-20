
from app.services.code_chunker import chunk_repository_files


# Sample Python code containing two functions
sample_code = """def first_function():
    x = 10
    y = 20
    return x + y
def second_function():
    a = 30
    b = 40
    return a + b
"""

# Prepare a sample repository file
files = [
    {
        "path": "example.py",
        "content": sample_code
    }
]

# Run AST-aware chunking
result = chunk_repository_files(
    files=files,
    chunk_size=5,
    overlap=2
)

print("\n========== AST CHUNKING TEST ==========\n")

print("Total files:", result["total_files"])
print("Total chunks:", result["total_chunks"])

for chunk in result["chunks"]:

    print("\n-----------------------------------")
    print("Chunk ID:", chunk["chunk_id"])
    print("File:", chunk["file_path"])
    print("Start line:", chunk["start_line"])
    print("End line:", chunk["end_line"])
    print("Method:", chunk["chunking_method"])
    print("Content:")
    print(chunk["content"])

# Verify that both functions remain complete
all_content = "\n".join(
    chunk["content"] for chunk in result["chunks"]
)

assert "return x + y" in all_content
assert "return a + b" in all_content

print("\nSUCCESS: Both Python functions were processed.")
