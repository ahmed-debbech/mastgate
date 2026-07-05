import http from "http";
import https from "https";
import { URL } from "url";
import { canPassToProxy } from "./router.js";
import { startMastgateFace } from "./face.js";
import { Readable } from "stream";

startMastgateFace()

const TARGET = process.env.MASTODON_INSTANCE; 

function getClient(protocol) {
  return protocol === "https:" ? https : http
}

function getClientAgent(protocol) {
  return protocol === "https:" ? new https.Agent({ keepAlive: true }) : new http.Agent({ keepAlive: true });
}

const server = http.createServer(async (req, res) => {

  let chunks = [];
  for await (const chunk of req) {
      chunks.push(chunk);
  }
  let req1Body = Buffer.concat(chunks);
  const req2Body = Buffer.from(req1Body);
  //we clone the original req body into two streams to use
  let req1BodyStreamable = Readable.from(req1Body);
  let req2BodyStreamable = Readable.from(req2Body);

  if (!(await canPassToProxy(req, req1BodyStreamable, res))) return

  const base = new URL(TARGET);
  const target = new URL(req.url, base);
  
  const client = getClient(base.protocol);

  const options = {
    protocol: base.protocol,
    hostname: base.hostname,
    port: base.port || (base.protocol === "https:" ? 443 : 80),
    method: req.method,
    path: target.pathname + target.search,
    headers: req.headers,
    agent: getClientAgent(base.protocol)
  };

  const proxyReq = client.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (err) => {
    console.log("Upstream error:", err);
    res.writeHead(502);
    res.end("Bad Gateway");
  });

  req2BodyStreamable.pipe(proxyReq, { end: true });

  req.on("error", (err) => {
    console.log("Client error:", err);
    proxyReq.destroy();
  });
});

server.listen(process.env.PORT, () => {
  console.log("Proxy up and running on port " + process.env.PORT);
});