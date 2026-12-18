// servidor.ts — local-only HTTP server (127.0.0.1), Node stdlib only.
import { createServer } from "node:http";
import { AGENT, PORT, analyze, demoResult } from "./core.ts";
import { paginaHtml } from "./pagina.ts";

function send(res: any, status: number, type: string, body: string): void {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}
const json = (res: any, status: number, obj: unknown): void =>
  send(res, status, "application/json; charset=utf-8", JSON.stringify(obj));

export function makeServer() {
  return createServer((req: any, res: any) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/") return send(res, 200, "text/html; charset=utf-8", paginaHtml());
    if (req.method === "GET" && url.pathname === "/api/health") return json(res, 200, { ok: true, agente: AGENT, porta: PORT });
    if (req.method === "GET" && url.pathname === "/api/demo") return json(res, 200, demoResult());
    if (req.method === "POST" && url.pathname === "/api/score") {
      let body = "";
      req.on("data", (c: any) => { body += c; if (body.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try { json(res, 200, analyze(JSON.parse(body))); }
        catch (e) { json(res, 400, { ok: false, error: String((e as Error).message || e) }); }
      });
      return;
    }
    json(res, 404, { ok: false, error: "not found" });
  });
}

export function serve(port: number = PORT): void {
  makeServer().listen(port, "127.0.0.1", () =>
    console.log(`ARA 2049 Prompt Engineering Lab at http://127.0.0.1:${port}`));
}
