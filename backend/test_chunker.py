
from app.services.code_chunker import (
    chunk_source_code,
    chunk_python_code,
    chunk_repository_files
)


# ==========================================
# TEST 1: LINE-BASED CHUNKING
# ==========================================

print("\n========== TEST 1: LINE CHUNKING ==========")

sample_code = "\n".join(
    [f"print('Line {i}')" for i in range(1, 251)]
)

chunks = chunk_source_code(
    source_code=sample_code,
    file_path="test.js",
    chunk_size=100,
    overlap=20
)

print("Total chunks:", len(chunks))

for chunk in chunks:
    print(
        chunk["chunk_id"],
        "| Method:", chunk["chunking_method"],
        "| Lines:", chunk["total_lines"]
    )


# ==========================================
# TEST 2: PYTHON AST CHUNKING
# ==========================================

print("\n========== TEST 2: PYTHON AST ==========")

python_code = """
import math

def calculate_area(radius):
    return math.pi * radius * radius


def calculate_square(number):
    return number * number


class Student:
    def __init__(self, name):
        self.name = name

    def display(self):
        print(self.name)
"""

python_chunks = chunk_python_code(
    source_code=python_code,
    file_path="student.py",
    chunk_size=10,
    overlap=2
)

print("Python chunks:", len(python_chunks))

for chunk in python_chunks:
    print(
        chunk["chunk_id"],
        "| Method:", chunk["chunking_method"]
    )


# ==========================================
# TEST 3: COMPLETE REPOSITORY CHUNKING
# ==========================================

print("\n========== TEST 3: REPOSITORY ==========")

repository_files = [
    {
        "path": "main.py",
        "content": python_code
    },
    {
        "path": "app.js",
        "content": "\n".join(
            [f"console.log({i})" for i in range(1, 151)]
        )
    }
]

result = chunk_repository_files(
    files=repository_files,
    chunk_size=100,
    overlap=20
)

print("Total files:", result["total_files"])
print("Total chunks:", result["total_chunks"])

print("\n========== ALL TESTS COMPLETED ==========")
