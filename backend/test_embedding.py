
from app.services.embedding_service import generate_embedding


# Sample source code for testing
sample_code = """
def calculate_sum(a, b):
    return a + b
"""

print("Testing Gemini Embedding Generation...")

try:
    embedding = generate_embedding(sample_code)

    print("\nEmbedding generated successfully!")
    print("Model: gemini-embedding-001")
    print("Embedding dimensions:", len(embedding))
    print("Data type:", type(embedding).__name__)

    if len(embedding) == 768:
        print("\nTEST PASSED!")
    else:
        print("\nTEST FAILED: Unexpected embedding dimensions.")

except Exception as error:
    print("\nTEST FAILED!")
    print("Error:", error)

