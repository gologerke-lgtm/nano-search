# NanoSearch — Zero-Dependency Node.js Full-Text Search & BM25 Engine

An in-memory full-text search engine in pure Node.js featuring stop-word-filtered tokenization, an inverted posting-list index, Okapi BM25 relevance scoring, and inline query snippet highlighting.

## Architecture & Modules
- **Inverted Index & BM25 Ranker (`search.js`)**: `NanoSearch` posting-list store, title-boosted term indexing, Okapi BM25 IDF/TF scoring (`k1=1.5`, `b=0.75`), and regex term highlighter.
- **Automated Regression Suite (`search.test.js`)**: `node:test` verification covering multi-term BM25 ranking, inline bracket highlighting, and document deletion cleanup.
