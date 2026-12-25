/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/*
 * Reads a recording of how Discord draws itself, and keeps only totals: how long each kind of work took, which style rules
 * were slow, and what the memory is made of. Nothing you wrote, saw or opened is in there.
 */

const WORK = new Set(["UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit", "FunctionCall", "EventDispatch", "FireAnimationFrame", "TimerFire", "RunMicrotasks", "MajorGC", "MinorGC", "HitTest", "IntersectionObserverController::computeIntersections", "ParseAuthorStyleSheet", "RasterTask", "Decode Image", "GPUTask"]);

export function readWork(events: any[]) {
    const work: Record<string, { times: number; ms: number; worst: number; }> = {}, rules: Record<string, number[]> = {}, sizes: string[] = [], slow: any[] = [];
    for (const e of events) {
        if (e.dur && WORK.has(e.name)) {
            const w = work[e.name] ??= { times: 0, ms: 0, worst: 0 };
            w.times++;
            w.ms += e.dur / 1000;
            w.worst = Math.max(w.worst, e.dur / 1000);
        }
        if (e.name === "UpdateLayoutTree" && e.dur > 8000 && sizes.length < 40) {
            sizes.push(`${Math.round(e.dur / 1000)}ms/${e.args?.elementCount ?? "?"}`);
            slow.push(e);
        }
        for (const s of e.name === "SelectorStats" && e.args?.selector_stats?.selector_timings || []) {
            const r = rules[s.selector] ??= [0, 0, 0];
            r[0] += s["elapsed (us)"] / 1000;
            r[1] += s.match_attempts;
            r[2] += s.match_count;
        }
    }
    // What the slow ones did inside, and what asked for them
    const inside: Record<string, number> = {}, asked: Record<string, number> = {};
    for (const e of events) {
        const why = e.args?.data?.reason ?? e.args?.reason;
        if (why && /Style|Invalidat/.test(e.name)) asked[`${e.name}: ${why}`.slice(0, 140)] = (asked[`${e.name}: ${why}`.slice(0, 140)] ?? 0) + 1;
        if (!(e.dur > 200) || e.name === "UpdateLayoutTree") continue;
        if (slow.some(u => u.pid === e.pid && u.tid === e.tid && e.ts >= u.ts && e.ts + e.dur <= u.ts + u.dur)) inside[e.name] = (inside[e.name] ?? 0) + e.dur / 1000;
    }
    // Which part of the page set off each of the slowest ones. Ids and numbers are cut, so nothing says who or what it was
    const starts = slow.sort((a, b) => b.dur - a.dur).slice(0, 8).map(u => {
        const before = events.reduce((t, e) => e.name === "UpdateLayoutTree" && e.pid === u.pid && e.ts < u.ts && e.ts > t ? e.ts : t, u.ts - 400000), by: Record<string, number> = {};
        for (const e of events) {
            const d = e.args?.data;
            if (e.pid !== u.pid || e.ts < before || e.ts > u.ts + u.dur || !d?.nodeName || !/Style.*Invalidat/.test(e.name)) continue;
            const f = d.stackTrace?.[0], key = `${d.subtree ? "ALL " : ""}${d.nodeName.replace(/\d{4,}/g, "#").slice(0, 90)} | ${d.reason ?? ""} ${String(d.extraData ?? d.invalidatedSelectorId ?? "").slice(0, 60)}${d.changedClass || d.changedAttribute || d.changedPseudo ? ` ${d.changedClass ?? d.changedAttribute ?? d.changedPseudo}` : ""}${f ? ` @${f.functionName || "?"}:${f.lineNumber}:${f.columnNumber}` : ""}`;
            by[key] = (by[key] ?? 0) + 1;
        }
        return { ms: Math.round(u.dur / 1000), parts: u.args?.elementCount, from: Object.entries(by).sort((a, b) => +b[0].startsWith("ALL") - +a[0].startsWith("ALL") || b[1] - a[1]).slice(0, 12).map(([k, v]) => `${v}x ${k}`) };
    });
    const most = (all: Record<string, number>, unit = "") => Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${Math.round(v)}${unit} ${k}`);
    const list = Object.entries(rules).sort((a, b) => b[1][0] - a[1][0]), tidy = (n: number) => Math.round(n * 10) / 10;
    return {
        work: Object.fromEntries(Object.entries(work).sort((a, b) => b[1].ms - a[1].ms).map(([k, v]) => [k, `${v.times}x ${tidy(v.ms)}ms worst ${tidy(v.worst)}`])),
        restyles: sizes,
        inside: most(inside, "ms"),
        asked: most(asked, "x"),
        starts,
        rulesTotal: tidy(list.reduce((a, r) => a + r[1][0], 0)),
        rules: list.slice(0, 40).map(([k, v]) => `${tidy(v[0])}ms ${v[1]}/${v[2]} ${k.slice(0, 160)}`)
    };
}

export function readMemory(events: any[]) {
    const names = new Map<number, string>(events.filter(e => e.name === "process_name").map(e => [e.pid, e.args.name]));
    // Each process says it several times over; the last one that has the details is kept
    const parts = new Map<number, Record<string, any>>();
    for (const e of events) if (e.ph === "v" && e.args?.dumps?.allocators) parts.set(e.pid, { ...parts.get(e.pid), ...e.args.dumps.allocators });
    return Object.fromEntries([...parts].map(([pid, all]) => {
        const sums: Record<string, number> = {};
        for (const [path, d] of Object.entries(all)) {
            const size = parseInt(d.attrs?.size?.value ?? "0", 16) / 1e6, steps = path.split("/").map(s => s.replace(/0x[\da-f]+|\d{2,}/gi, "#"));
            // Only the first two or three steps of a name are kinds of memory. What follows are numbers of single things
            if (steps.length <= 3 && size >= 1) sums[steps.join("/")] = (sums[steps.join("/")] ?? 0) + size;
        }
        return [`${names.get(pid) ?? "?"} ${pid}`, Object.fromEntries(Object.entries(sums).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, Math.round(v)]))];
    }));
}
