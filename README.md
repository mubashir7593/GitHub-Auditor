# AI-Powered GitHub Repository & Pull Request Auditor

An AI-powered platform for analyzing GitHub repositories, searching source code semantically, explaining code with AI, and identifying potential security vulnerabilities.

## Overview

**AI-Powered GitHub Repository & Pull Request Auditor** is a web-based application designed to help developers understand, analyze, and review their GitHub repositories more efficiently.

Traditional code reviews often require developers to manually inspect large amounts of source code to understand implementation details, locate relevant functions, identify potential security issues, and review changes.

This project combines Artificial Intelligence, semantic code search, GitHub integration, and automated security scanning to simplify these tasks.

Users can connect their GitHub accounts, access repositories, collect source code, generate code chunks and embeddings, perform semantic searches, receive AI-generated code explanations, and scan source code for potential security issues.

## Problem Statement

Software developers frequently face challenges when working with large codebases:

- Finding relevant code in large repositories is time-consuming.
- Understanding unfamiliar functions and modules requires significant effort.
- Manual code reviews can overlook potential security issues.
- Developers may struggle to understand complex code written by other team members.
- Searching using exact keywords does not always return conceptually relevant code.
- Reviewing repository changes can become difficult as projects grow.

This project aims to address these challenges through an integrated AI-powered repository auditing platform.

## Objectives

1. Integrate GitHub accounts using OAuth authentication.
2. Allow users to access their connected GitHub repositories.
3. Collect supported source-code files from repositories.
4. Divide source code into manageable chunks.
5. Generate vector embeddings for semantic code search.
6. Retrieve relevant code using natural-language queries.
7. Explain source code using a generative AI model.
8. Detect selected potentially insecure coding patterns.
9. Support repository and pull-request review workflows.
10. Provide a centralized web interface for repository analysis.

## Key Features

### 1. GitHub Integration

- GitHub OAuth authentication.
- Connect GitHub accounts.
- Support multiple connected GitHub accounts.
- Retrieve accessible repositories.
- Access repository source code through GitHub integration.
- Support private repositories when the connected account has permission.

### 2. Repository Code Collection

The application collects supported source-code files from connected repositories.

Supported extensions include:

- Python (`.py`)
- JavaScript (`.js`)
- TypeScript (`.ts`, `.tsx`)
- Java (`.java`)
- C and C++ (`.c`, `.cpp`)
- C# (`.cs`)
- PHP (`.php`)
- Go (`.go`)
- Rust (`.rs`)
- Ruby (`.rb`)
- Swift (`.swift`)
- Kotlin (`.kt`)
- HTML and CSS
- SQL
- JSON
- YAML
- XML
- Markdown

The collector includes file-size and repository-collection limits to control processing.

### 3. Intelligent Code Chunking

Large source files are divided into smaller chunks to support efficient processing and retrieval.

The system uses:

- AST-based chunking for Python files.
- Line-based chunking for other supported file types.
- Configurable chunk size.
- Configurable overlap.
- Original source-line tracking.

Python files that cannot be parsed successfully fall back to line-based chunking.

### 4. AI-Powered Semantic Code Search

The application uses vector embeddings to retrieve code based on meaning rather than relying only on exact keyword matching.

Workflow:

1. Collect repository source code.
2. Generate code chunks.
3. Generate vector embeddings using Google's Gemini embedding model.
4. Store code chunks and embeddings in Supabase PostgreSQL with pgvector.
5. Convert user queries into embeddings.
6. Retrieve semantically similar code using vector search.

This makes it possible to search using natural-language questions.

### 5. AI Code Explanation

The application integrates Google's Gemini generative AI model to explain source code.

Potential uses include:

- Understanding unfamiliar functions.
- Explaining code logic.
- Understanding implementation details.
- Helping developers navigate unfamiliar repositories.

### 6. Automated Security Scanning

The project includes a rule-based security scanner that checks for selected potentially dangerous coding patterns.

Current detection rules include:

| Rule | Description | Severity |
|---|---|---|
| SEC001 | Hardcoded password | High |
| SEC002 | Hardcoded API key | High |
| SEC003 | Use of `eval()` | High |
| SEC004 | Use of `exec()` | High |
| SEC005 | Use of MD5 | Medium |
| SEC006 | Use of SHA1 | Medium |

These rules provide an initial security review. Findings require manual verification, and the scanner does not guarantee that a repository is free from vulnerabilities.

### 7. Pull Request Review Workflow

The application includes GitHub pull-request integration and services intended to support pull-request review workflows.

The goal is to help developers inspect repository changes and improve the code-review process.

### 8. User Authentication and Security

Security-related implementation includes:

- Supabase authentication.
- GitHub OAuth integration.
- Backend authentication dependencies.
- Encrypted GitHub access-token storage.
- Server-side handling of sensitive credentials.
- Authenticated API communication.

GitHub tokens and other credentials should never be exposed in frontend code or committed to the repository.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API |
| Next.js | Frontend framework |
| React | User interface |
| TypeScript | Frontend programming |
| Tailwind CSS | UI styling |
| Supabase | Authentication and database integration |
| PostgreSQL | Database |
| pgvector | Vector similarity search |
| Google Gemini | AI code explanation and embeddings |
| PyGithub | GitHub API integration |
| GitHub OAuth | GitHub account connection |

## System Architecture

The application follows a frontend-backend architecture.

```text
                 USER
                   |
                   v
          NEXT.JS FRONTEND
           React + TypeScript
                   |
                   v
             FASTAPI BACKEND
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
   GITHUB API   GEMINI AI   SUPABASE
       |           |           |
       v           v           v
  Repository    Code AI     PostgreSQL
  Collection   Processing   + pgvector
       |
       v
  Code Chunking
       |
       v
  Embeddings
       |
       v
  Semantic Search
       |
       v
  Relevant Code Results
```

## Application Workflow

### Repository Analysis Workflow

1. User signs in to the application.
2. User connects a GitHub account.
3. Backend retrieves the authorized GitHub connection.
4. User selects a repository.
5. Backend collects supported source files.
6. Source files are divided into code chunks.
7. Gemini generates embeddings for the chunks.
8. Code chunks and embeddings are stored in Supabase.
9. Users can search and analyze repository code.

### Semantic Search Workflow

```text
User Query
    |
    v
Query Embedding
    |
    v
Supabase Vector Search
    |
    v
Relevant Code Chunks
    |
    v
Search Results
```

## Project Structure

The project is organized into separate frontend, backend, database, and documentation directories.

```text
GitHub-Auditor/
|
|-- backend/
|   |
|   |-- app/
|   |   |-- core/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- models/
|   |   |-- utils/
|   |
|   |-- tests/
|   |-- main.py
|   |
|-- frontend/
|   |
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |-- lib/
|   |
|   |-- public/
|   |-- package.json
|
|-- database/
|
|-- documentation/
|
|-- README.md
|-- .gitignore
```

*Note: This is a high-level structure; individual folders and files may vary in your current implementation.*

## Installation and Setup

### Prerequisites

Install the following tools before running the project:

- Python
- Node.js and npm
- Git
- Visual Studio Code
- A GitHub account
- A Supabase project
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/mubashir7593/GitHub-Auditor.git
cd GitHub-Auditor
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
python -m pip install -r requirements.txt
```

Configure the backend environment variables using the project's required settings. These include credentials and configuration for Supabase, GitHub OAuth, and Gemini.

**Important:** Never upload your actual `.env` file or API keys to GitHub.

Start the backend server:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend environment variables required by the application.

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

## API Endpoints

The backend provides REST API endpoints for authentication, GitHub integration, repository processing, semantic search, and auditing.

| Endpoint | Method | Purpose |
|---|---|---|
| `/github/login` | GET | GitHub OAuth login |
| `/github/connections` | GET | Retrieve connected GitHub accounts |
| `/github/repositories` | GET | Retrieve accessible repositories |
| `/github/repository/pull-requests` | GET | Retrieve repository pull requests |
| `/github/repository/collect` | POST | Collect repository source code |
| `/github/repository/chunk` | POST | Chunk, embed, and save repository code |
| `/search/code` | POST | Semantic code search |
| `/search/explain` | POST | AI-powered code explanation |
| `/audit` | POST | Run security audit |

For exact request parameters and response schemas, use the interactive FastAPI documentation at `/docs`.

## Database and Vector Search

The project uses Supabase PostgreSQL and pgvector for storing and retrieving source-code embeddings.

The `code_chunks` table stores information such as:

- User ID.
- GitHub connection ID.
- Repository name.
- Source file path.
- Chunk index.
- Chunk content.
- Starting and ending line numbers.
- Chunking method.
- Vector embedding.

The `match_code_chunks` database function is used for vector similarity search.

This architecture enables semantic retrieval of source code using natural-language queries.

## Security Considerations

Security is an important part of repository auditing.

The project includes:

- GitHub OAuth-based account connection.
- Authentication checks in backend routes.
- Encrypted token handling.
- Server-side API credential management.
- Rule-based detection of selected insecure coding patterns.
- Supabase-backed data storage.

**Disclaimer:** The security scanner is an assistance tool, not a replacement for professional security audits, static-analysis platforms, penetration testing, or manual code review.

## Current Limitations

- Security detection currently relies on a defined set of heuristic rules.
- The scanner may produce false positives or miss vulnerabilities.
- Repository collection has file-count and file-size limits.
- AI-generated explanations may require developer verification.
- Semantic search quality depends on code collection, chunking, and embedding quality.
- Pull-request review capabilities should be evaluated against the implemented review workflow before being treated as a complete automated review system.

## Future Enhancements

Possible future improvements include:

1. More advanced vulnerability detection.
2. AI-powered pull-request review summaries.
3. Automated code-quality recommendations.
4. Support for additional programming languages.
5. Improved repository collection and synchronization.
6. More advanced semantic ranking.
7. Repository health and quality reports.
8. Historical audit comparisons.
9. Exportable security reports.
10. CI/CD integration.

## Development Status

This project is under active development.

The current implementation includes GitHub integration, repository collection, code chunking, vector embeddings, semantic search, AI-powered code explanation, and rule-based security scanning.

Some features and workflows may require further testing and refinement.

## Author

**Mubashir Irshad**

GitHub: https://github.com/mubashir7593

Project Repository: https://github.com/mubashir7593/GitHub-Auditor

## License

Add the appropriate license before distributing or allowing reuse of this project. No license is specified in this README draft.

---

**AI-Powered GitHub Repository & Pull Request Auditor**

*Making repository understanding, code exploration, and security analysis smarter with AI.*
