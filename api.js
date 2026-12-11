const http = require('http');
const { NanoSearch } = require('./search');

const PORT = 8080;
const engine = new NanoSearch();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (req.method === 'GET' && url.pathname === '/search') {
    const q = url.searchParams.get('q') || '';
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ query: q, results: engine.search(q) }));
  }
  if (req.method === 'POST' && url.pathname === '/docs') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const { id, title, body: text } = JSON.parse(body);
      engine.addDocument(id, title, text);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ indexed: true, id }));
    });
    return;
  }
  res.writeHead(404);
  res.end();
});

if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`NanoSearch HTTP API active on http://127.0.0.1:${PORT}`);
  });
}

module.exports = { server, engine };
