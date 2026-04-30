import http from "http";
import fetch from "node-fetch";

const TARGET = process.env.TARGET_DOMAIN;

const server = http.createServer(async (req, res) => {
  if (!TARGET) {
    res.writeHead(500);
    return res.end("TARGET_DOMAIN not set");
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const targetUrl = TARGET + url.pathname + url.search;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: req.headers,
      body: req.method !== "GET" && req.method !== "HEAD" ? req : undefined,
    });

    res.writeHead(upstream.status, Object.fromEntries(upstream.headers));
    upstream.body.pipe(res);

  } catch (err) {
    res.writeHead(502);
    res.end("Bad Gateway");
  }
});

server.listen(3000, () => {
  console.log("Relay running on port 3000");
});
