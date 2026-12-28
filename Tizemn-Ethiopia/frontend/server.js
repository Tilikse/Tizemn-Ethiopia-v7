// small static file server for local development (no dependencies)
const http = require("http"), fs = require("fs"), path = require("path");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const PUBLIC = path.join(__dirname, "public");
const port = process.env.PORT || 3000;

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const file = path.join(PUBLIC, pathname === "/" ? "index.html" : pathname);
  const type = MIME[path.extname(file)];
  const notFound = () => { res.writeHead(404); res.end("Not found"); };
  if (!file.startsWith(PUBLIC + path.sep) || !type) return notFound();
  fs.readFile(file, (err, body) => {
    if (err) return notFound();
    res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
    res.end(body);
  });
}).listen(port, () => console.log(`Tizemn web: http://localhost:${port}`));
