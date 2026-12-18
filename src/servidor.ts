import { createServer, type ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { AGENT, PORT, analyze, demoResult } from "./core.ts";
import { paginaHtml } from "./pagina.ts";
import { builtin, compare } from "./lab.ts";
import { experiment, history } from "./experiment.ts";

const files = new Map([
  ["/", ["web/index.html", "text/html"]],
  ["/lab.css", ["web/lab.css", "text/css"]],
  ["/lab.js", ["web/lab.js", "text/javascript"]],
  ["/logo.svg", ["assets/logo.svg", "image/svg+xml"]],
]);

function send(
  res: ServerResponse,
  status: number,
  body: string,
  type = "application/json",
  inline = false,
) {
  res.writeHead(status, {
    "Content-Type": type + "; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Content-Security-Policy":
      "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'" +
      (inline ? " 'unsafe-inline'" : "") +
      "; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  });
  res.end(body);
}

export function makeServer() {
  let busy = false;
  return createServer(async (req, res) => {
    const json = (status: number, value: unknown) =>
      send(res, status, JSON.stringify(value));
    const host = req.headers.host;
    if (
      !host ||
      !["127.0.0.1", "localhost"].some(
        (h) => host === h + ":" + req.socket.localPort,
      ) ||
      (req.headers.origin && req.headers.origin !== "http://" + host) ||
      req.headers["sec-fetch-site"] === "cross-site"
    )
      return json(403, { error: "Local only" });
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      const path = url.pathname;
      if (req.method === "GET") {
        const file = files.get(path);
        if (file)
          return send(
            res,
            200,
            readFileSync(new URL("../" + file[0], import.meta.url), "utf8"),
            file[1],
          );
        if (path === "/cards")
          return send(res, 200, paginaHtml(), "text/html", true);
        if (path === "/api/health")
          return json(200, { ok: true, agente: AGENT, porta: PORT });
        if (path === "/api/demo") return json(200, demoResult());
        if (path === "/api/history") return json(200, history());
        if (path === "/api/pack") {
          const pack = builtin(url.searchParams.get("lang") || "en");
          return json(200, { pack, preview: await compare(pack) });
        }
      }
      if (req.method === "POST" && ["/api/score", "/api/run"].includes(path)) {
        if (
          path === "/api/run" &&
          req.headers["content-type"]?.split(";")[0] !== "application/json"
        )
          return json(415, { error: "Use application/json" });
        req.setEncoding("utf8");
        let body = "";
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 1000000)
            return json(413, { error: "Pack too large" });
        }
        const data = JSON.parse(body);
        if (path === "/api/score") return json(200, analyze(data));
        if (busy) return json(409, { error: "Experiment in progress" });
        busy = true;
        try {
          return json(
            200,
            await experiment(data.pack, data.model, data.save !== false),
          );
        } finally {
          busy = false;
        }
      }
      json(404, { error: "not found" });
    } catch (e) {
      json(400, { ok: false, error: (e as Error).message });
    }
  });
}

export function serve(port: number = PORT): void {
  makeServer().listen(port, "127.0.0.1", () =>
    console.log(`ARA 2049 Prompt Engineering Lab at http://127.0.0.1:${port}`),
  );
}
