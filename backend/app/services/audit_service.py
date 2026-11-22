
import re
import ast


# --------------------------------------------------
# AUDIT RULES
# --------------------------------------------------

SECRET_PATTERNS = [
    {
        "rule_id": "SEC001",
        "title": "Possible hardcoded password",
        "pattern": re.compile(
            r"""(?i)\b(password|passwd|pwd)\s*=\s*["'][^"']{4,}["']"""
        ),
        "severity": "High",
        "description": "A possible password is directly stored in source code.",
        "recommendation": "Move the password to an environment variable or secure secret manager."
    },
    {
        "rule_id": "SEC002",
        "title": "Possible hardcoded API key",
        "pattern": re.compile(
            r"""(?i)\b(api_key|apikey|secret_key|access_token)\s*=\s*["'][^"']{8,}["']"""
        ),
        "severity": "High",
        "description": "A possible API key or access token is stored directly in source code.",
        "recommendation": "Store API keys and tokens in environment variables and rotate exposed credentials."
    },
]

DANGEROUS_FUNCTIONS = {
    "eval": {
        "rule_id": "SEC003",
        "title": "Use of eval()",
        "severity": "High",
        "description": "eval() executes dynamically supplied Python expressions.",
        "recommendation": "Avoid eval(). Use safer parsing or explicit validation."
    },
    "exec": {
        "rule_id": "SEC004",
        "title": "Use of exec()",
        "severity": "High",
        "description": "exec() executes dynamically supplied Python code.",
        "recommendation": "Avoid exec() where possible and use predefined functions instead."
    },
}

WEAK_HASHES = {
    "md5": {
        "rule_id": "SEC005",
        "title": "Weak MD5 hashing",
        "severity": "Medium",
        "description": "MD5 is not suitable for security-sensitive hashing.",
        "recommendation": "Use SHA-256 or a password-hashing algorithm such as Argon2."
    },
    "sha1": {
        "rule_id": "SEC006",
        "title": "Weak SHA1 hashing",
        "severity": "Medium",
        "description": "SHA1 is considered weak for security-sensitive uses.",
        "recommendation": "Use SHA-256 or a stronger cryptographic algorithm."
    },
}


# --------------------------------------------------
# FINDING CREATION
# --------------------------------------------------

def create_finding(
    rule_id,
    title,
    severity,
    description,
    recommendation,
    file_path,
    line_number,
    code_snippet
):
    return {
        "rule_id": rule_id,
        "title": title,
        "severity": severity,
        "description": description,
        "recommendation": recommendation,
        "file_path": file_path,
        "line_number": line_number,
        "code_snippet": code_snippet.strip()
    }


# --------------------------------------------------
# TEXT-BASED SECURITY SCANNING
# --------------------------------------------------

def scan_text_file(file):
    findings = []

    file_path = file.get("path", "unknown")
    source_code = file.get("content", "")

    for line_number, line in enumerate(
        source_code.splitlines(),
        start=1
    ):
        for rule in SECRET_PATTERNS:
            if rule["pattern"].search(line):
                findings.append(
                    create_finding(
                        rule["rule_id"],
                        rule["title"],
                        rule["severity"],
                        rule["description"],
                        rule["recommendation"],
                        file_path,
                        line_number,
                        line
                    )
                )

    return findings


# --------------------------------------------------
# PYTHON AST SECURITY SCANNING
# --------------------------------------------------

def scan_python_file(file):
    findings = []

    file_path = file.get("path", "unknown")
    source_code = file.get("content", "")

    # Also run text-based checks.
    findings.extend(scan_text_file(file))

    try:
        tree = ast.parse(source_code)
    except SyntaxError:
        # Syntax errors are handled separately in a future rule.
        return findings

    for node in ast.walk(tree):

        # Detect eval() and exec().
        if isinstance(node, ast.Call):

            if isinstance(node.func, ast.Name):
                function_name = node.func.id

                if function_name in DANGEROUS_FUNCTIONS:
                    rule = DANGEROUS_FUNCTIONS[function_name]

                    findings.append(
                        create_finding(
                            rule["rule_id"],
                            rule["title"],
                            rule["severity"],
                            rule["description"],
                            rule["recommendation"],
                            file_path,
                            node.lineno,
                            source_code.splitlines()[node.lineno - 1]
                        )
                    )

            # Detect weak hashlib algorithms.
            if isinstance(node.func, ast.Attribute):
                function_name = node.func.attr

                if function_name in WEAK_HASHES:
                    rule = WEAK_HASHES[function_name]

                    findings.append(
                        create_finding(
                            rule["rule_id"],
                            rule["title"],
                            rule["severity"],
                            rule["description"],
                            rule["recommendation"],
                            file_path,
                            node.lineno,
                            source_code.splitlines()[node.lineno - 1]
                        )
                    )

    return findings


# --------------------------------------------------
# FILE AND REPOSITORY AUDITING
# --------------------------------------------------

def scan_file(file):
    file_path = file.get("path", "unknown")

    if file_path.lower().endswith(".py"):
        return scan_python_file(file)

    return scan_text_file(file)


def audit_repository_files(files):
    all_findings = []

    for file in files:
        all_findings.extend(scan_file(file))

    severity_counts = {
        "Critical": 0,
        "High": 0,
        "Medium": 0,
        "Low": 0
    }

    for finding in all_findings:
        severity = finding["severity"]

        if severity in severity_counts:
            severity_counts[severity] += 1

    return {
        "total_files_scanned": len(files),
        "total_findings": len(all_findings),
        "severity_counts": severity_counts,
        "findings": all_findings
    }
