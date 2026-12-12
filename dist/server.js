import http from "node:http";
import { URL } from "node:url";
import { track, readEvents, stats } from "./storage.js";
const PORT = Number(process.env.PORT ?? 3001);
function send(res, status, body) {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
}
function dashboardHtml() {
    const s = stats();
    const byTypeRows = Object.entries(s.byType).map(([t, c]) => `<tr><td>${t}</td><td>${c}</td></tr>`).join("");
    const dailyRows = s.dailyActive.map(d => `<tr><td>${d.day}</td><td>${d.count}</td></tr>`).join("");
    return `<!DOCTYPE html><html><head><title>Bot Analytics</title><style>body{font-family:sans-serif;margin:40px;background:#111;color:#eee}table{border-collapse:collapse;width:100%;max-width:600px}th,td{padding:8px;border:1px solid #333}th{background:#222}h2{margin-top:24px}</style></head><body><h1>Telegram Bot Analytics</h1><p>Events: ${s.totalEvents} · Unique users: ${s.uniqueUsers}</p><h2>By type</h2><table><tr><th>Type</th><th>Count</th></tr>${byTypeRows}</table><h2>Daily active users</h2><table><tr><th>Day</th><th>Users</th></tr>${dailyRows}</table></body></html>`;
}
const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
    if (req.method === "GET" && url.pathname === "/") {
        res.writeHead(200, { "content-type": "text/html" });
        res.end(dashboardHtml());
        return;
    }
    if (req.method === "GET" && url.pathname === "/api/stats") {
        send(res, 200, stats());
        return;
    }
    if (req.method === "GET" && url.pathname === "/api/events") {
        send(res, 200, readEvents());
        return;
    }
    if (req.method === "POST" && url.pathname === "/event") {
        let raw = "";
        req.on("data", c => (raw += c));
        req.on("end", () => {
            try {
                const e = JSON.parse(raw);
                track({ ts: Date.now(), type: e.type ?? "unknown", userId: e.userId ?? 0, chatId: e.chatId, data: e.data });
                send(res, 200, { ok: true });
            }
            catch {
                send(res, 400, { error: "Invalid JSON" });
            }
        });
        return;
    }
    send(res, 404, { error: "Not found" });
});
server.listen(PORT, () => {
    console.log(`Bot Analytics listening on http://localhost:${PORT}`);
    console.log(`POST events to http://localhost:${PORT}/event`);
});
