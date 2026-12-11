const test = require("node:test");
const assert = require("node:assert/strict");
const { NanoSearch } = require("./search");

test("NanoSearch ranks relevant documents via BM25 and highlights matching query terms", () => {
  const idx = new NanoSearch()
    .addDocument({ id: "1", title: "Node.js Streams", body: "Backpressure and pipelines in Node.js" })
    .addDocument({ id: "2", title: "B-Tree Indexing", body: "Balanced trees speed up range scans" })
    .addDocument({ id: "3", title: "Distributed Consensus", body: "Raft consensus uses quorum votes" });

  const hits = idx.search("quorum consensus");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, "3");
  assert.equal(hits[0].snippet, "Raft [consensus] uses [quorum] votes");

  idx.removeDocument("3");
  assert.deepEqual(idx.search("quorum consensus"), []);
});
