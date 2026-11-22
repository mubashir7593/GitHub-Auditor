
from app.services.audit_service import audit_repository_files


# Deliberately vulnerable sample code for testing
files = [
    {
        "path": "test.py",
        "content": '''
password = "secret123"
eval(user_input)
exec(code)

import hashlib
hashlib.md5(b"test")
'''
    }
]


# Run the audit scanner
result = audit_repository_files(files)


# Display results
print("Files scanned:", result["total_files_scanned"])
print("Total findings:", result["total_findings"])
print("Severity counts:", result["severity_counts"])

print("\nDetected issues:")

for finding in result["findings"]:
    print(
        finding["rule_id"],
        "|",
        finding["title"],
        "| Line:",
        finding["line_number"]
    )
