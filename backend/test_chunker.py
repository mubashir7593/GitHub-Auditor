
from app.services.code_chunker import chunk_source_code


# Sample Python source code
sample_code = """
def login(username, password):
    print("Checking user credentials")

    if username == "admin":
        print("Welcome admin")
    else:
        print("Invalid username")


def logout():
    print("User logged out")


def register(username, email):
    print("Registering new user")
    print(username)
    print(email)
"""


# Generate code chunks
chunks = chunk_source_code(
    source_code=sample_code,
    file_path="auth.py",
    chunk_size=5,
    overlap=2
)


# Display results
print("\n========== CODE CHUNKING TEST ==========\n")

print("Total chunks:", len(chunks))

for chunk in chunks:

    print("\n-----------------------------------")

    print("Chunk ID:", chunk["chunk_id"])
    print("File:", chunk["file_path"])
    print("Start line:", chunk["start_line"])
    print("End line:", chunk["end_line"])

    print("\nSource Code:")
    print(chunk["content"])

print("\n========== TEST COMPLETED ==========")
