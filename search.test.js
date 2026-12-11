const test = require('node:test');
const assert = require('node:assert/strict');
const { NanoSearch, tokenize } = require('./search');

test('tokenize strips punctuation, stop words, and normalizes case', () => {
  assert.deepEqual(tokenize('The Quick, Brown Fox!'), ['quick', 'brown', 'fox']);
});

test('NanoSearch ranks documents by TF-IDF relevance with title boost', () => {
  const idx = new NanoSearch();
  idx.addDocument('1', 'Circuit Breaker Pattern', 'Prevents cascading failures in microservices.');
  idx.addDocument('2', 'Database Indexing', 'B-tree and inverted indexes speed up queries.');

  const hits = idx.search('circuit breaker');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, '1');
  assert.ok(hits[0].score > 0);
});
