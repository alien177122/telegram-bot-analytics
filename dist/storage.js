import { appendFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const DIR = process.env.DATA_DIR ?? "./data";
const FILE = join(DIR, "events.jsonl");
function ensure() { if (!existsSync(DIR))
    mkdirSync(DIR, { recursive: true }); }
export function track(e) {
    ensure();
    appendFileSync(FILE, JSON.stringify(e) + "\n");
}
export function readEvents() {
    if (!existsSync(FILE))
        return [];
    return readFileSync(FILE, "utf8").trim().split("\n").filter(Boolean).map(l => { try {
        return JSON.parse(l);
    }
    catch {
        return null;
    } }).filter(Boolean);
}
export function stats() {
    const events = readEvents();
    const users = new Set(events.map(e => e.userId));
    const byType = {};
    for (const e of events)
        byType[e.type] = (byType[e.type] ?? 0) + 1;
    // daily active
    const byDay = {};
    for (const e of events) {
        const day = new Date(e.ts).toISOString().slice(0, 10);
        if (!byDay[day])
            byDay[day] = new Set();
        byDay[day].add(e.userId);
    }
    const dailyActive = Object.entries(byDay).map(([day, set]) => ({ day, count: set.size })).sort((a, b) => a.day.localeCompare(b.day));
    return { totalEvents: events.length, uniqueUsers: users.size, byType, dailyActive };
}
