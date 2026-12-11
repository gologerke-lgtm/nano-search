# NanoSearch — Zero-Dependency Node.js Inverted Full-Text Search & TF-IDF Engine

A lightweight inverted posting-list search index, TF-IDF relevance ranker, and HTTP search API built with pure Node.js built-ins.

## Architecture & Modules
- **Inverted Index & TF-IDF Engine (`search.js`)**: Tokenization, stop-word removal, 2x title weighting, and smooth Inverse Document Frequency ranking.
- **HTTP Search API (`api.js`)**: Zero-dependency `POST /docs` and `GET /search?q=` endpoints on `127.0.0.1:8080`.
- **Automated Regression Suite (`search.test.js`)**: `node:test` verification covering tokenization and TF-IDF ranking.
