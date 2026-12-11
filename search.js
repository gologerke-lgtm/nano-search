const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "has", "in", "is", "it", "of", "on", "or", "that", "the", "to", "with",
]);

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

class NanoSearch {
  constructor({ k1 = 1.5, b = 0.75 } = {}) {
    this.k1 = k1;
    this.b = b;
    this.docs = new Map(); // id -> { id, title, body, length }
    this.index = new Map(); // term -> Map(docId -> termFrequency)
    this.totalDocLength = 0;
  }

  addDocument({ id, title = "", body = "" }) {
    if (this.docs.has(id)) this.removeDocument(id);

    const tokens = tokenize(`${title} ${title} ${body}`); // Boost title weight 2x
    const freqs = new Map();
    for (const tok of tokens) {
      freqs.set(tok, (freqs.get(tok) || 0) + 1);
    }

    for (const [term, count] of freqs.entries()) {
      if (!this.index.has(term)) this.index.set(term, new Map());
      this.index.get(term).set(id, count);
    }

    this.docs.set(id, { id, title, body, length: tokens.length });
    this.totalDocLength += tokens.length;
    return this;
  }

  removeDocument(id) {
    const doc = this.docs.get(id);
    if (!doc) return false;
    this.totalDocLength -= doc.length;
    this.docs.delete(id);

    for (const [term, postings] of this.index.entries()) {
      postings.delete(id);
      if (postings.size === 0) this.index.delete(term);
    }
    return true;
  }

  search(query, limit = 5) {
    const qTerms = Array.from(new Set(tokenize(query)));
    const N = this.docs.size;
    if (N === 0 || qTerms.length === 0) return [];

    const avgdl = this.totalDocLength / N;
    const scores = new Map();

    for (const term of qTerms) {
      const postings = this.index.get(term);
      if (!postings) continue;

      const df = postings.size;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

      for (const [docId, tf] of postings.entries()) {
        const doc = this.docs.get(docId);
        const denom = tf + this.k1 * (1 - this.b + this.b * (doc.length / avgdl));
        const bm25 = idf * ((tf * (this.k1 + 1)) / denom);
        scores.set(docId, (scores.get(docId) || 0) + bm25);
      }
    }

    return Array.from(scores.entries())
      .map(([docId, score]) => {
        const doc = this.docs.get(docId);
        return {
          id: doc.id,
          title: doc.title,
          score: Number(score.toFixed(4)),
          snippet: this._highlight(doc.body, qTerms),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  _highlight(text, terms) {
    let out = text;
    for (const term of terms) {
      const re = new RegExp(`\\b(${term})\\b`, "gi");
      out = out.replace(re, "[$1]");
    }
    return out;
  }
}

if (require.main === module) {
  const engine = new NanoSearch();
  engine
    .addDocument({
      id: "doc-1",
      title: "Write-Ahead Log Crash Recovery",
      body: "Databases guarantee durability using CRC32 checksums and sequential log replay.",
    })
    .addDocument({
      id: "doc-2",
      title: "Raft Distributed Consensus",
      body: "Leader election and majority quorum replication keep distributed clusters consistent.",
    })
    .addDocument({
      id: "doc-3",
      title: "LSM-Tree Compaction & Bloom Filters",
      body: "Sorted SSTables and probabilistic Bloom filters accelerate disk lookups and compaction.",
    });

  console.log("Search 'quorum consensus':");
  console.table(engine.search("quorum consensus"));

  console.log("Search 'CRC32 log durability':");
  console.table(engine.search("CRC32 log durability"));
}

module.exports = { NanoSearch, tokenize };
