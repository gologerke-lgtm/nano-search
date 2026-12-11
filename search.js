const STOP_WORDS = new Set(['the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'in', 'to', 'for', 'of', 'with']);

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

class NanoSearch {
  constructor() {
    this.docs = new Map(); // docId -> { id, title, body, length }
    this.index = new Map(); // term -> Map(docId -> termFreq)
  }

  addDocument(id, title, body) {
    const tokens = tokenize(`${title} ${title} ${body}`); // Boost title weight 2x
    this.docs.set(id, { id, title, body, length: tokens.length });

    const counts = new Map();
    for (const tok of tokens) {
      counts.set(tok, (counts.get(tok) || 0) + 1);
    }

    for (const [term, freq] of counts.entries()) {
      if (!this.index.has(term)) this.index.set(term, new Map());
      this.index.get(term).set(id, freq);
    }
  }

  search(query, limit = 5) {
    const qTerms = tokenize(query);
    const totalDocs = this.docs.size;
    if (qTerms.length === 0 || totalDocs === 0) return [];

    const scores = new Map();

    for (const term of qTerms) {
      const postings = this.index.get(term);
      if (!postings) continue;

      // Smooth Inverse Document Frequency (IDF)
      const idf = Math.log(1 + totalDocs / (1 + postings.size));

      for (const [docId, freq] of postings.entries()) {
        const doc = this.docs.get(docId);
        const tf = freq / Math.max(1, doc.length);
        scores.set(docId, (scores.get(docId) || 0) + tf * idf);
      }
    }

    return Array.from(scores.entries())
      .map(([docId, score]) => ({
        id: docId,
        title: this.docs.get(docId).title,
        score: Number(score.toFixed(4)),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

if (require.main === module) {
  const engine = new NanoSearch();
  engine.addDocument('doc-1', 'Raft Distributed Consensus', 'Leader election and quorum log replication across cluster nodes.');
  engine.addDocument('doc-2', 'Layer-7 Reverse Proxy', 'Load balancing, edge caching, and circuit breaker failover.');
  engine.addDocument('doc-3', 'Write-Ahead Log Storage', 'Crash-safe key-value engine with secondary field indexing and compaction.');
  engine.addDocument('doc-4', 'Whitehat Security Suite', 'Port scanner, secret entropy detection, and AES-256-GCM encryption.');

  console.log('Query: "quorum leader replication"\n');
  console.table(engine.search('quorum leader replication'));

  console.log('\nQuery: "circuit breaker load balancing"\n');
  console.table(engine.search('circuit breaker load balancing'));
}

module.exports = { NanoSearch, tokenize };
