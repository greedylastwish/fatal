/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./colors.css";

import * as DataStore from "@api/DataStore";
import { copyToClipboard } from "@utils/clipboard";
import { contrast, hexToHsl, hexToHsv, hslToHex, Hsv, hsvToHex, ideas, readColor, toHex, toRgb } from "@utils/lunarColor";
import { showToast, useEffect, useReducer, useRef, useState } from "@webpack/common";

// ---------- Colors and pairs you've used ----------
interface Kept { recent: string[]; saved: string[]; pairs: string[]; }
let kept: Kept = { recent: [], saved: [], pairs: [] };
let loading: Promise<void> | undefined;
const watchers = new Set<() => void>();
const load = () => loading ??= DataStore.get<Kept>("LunarColors").then(k => {
    if (k) kept = { ...kept, ...k };
    watchers.forEach(w => w());
});
function keep(change: Partial<Kept>) {
    kept = { ...kept, ...change };
    DataStore.set("LunarColors", kept);
    watchers.forEach(w => w());
}
const remember = (hex: string) => kept.recent[0] !== hex && keep({ recent: [hex, ...kept.recent.filter(c => c !== hex)].slice(0, 14) });
function useKept() {
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    useEffect(() => {
        watchers.add(refresh);
        load();
        return () => void watchers.delete(refresh);
    }, []);
    return kept;
}

interface PickerProps {
    value: string;
    /** Runs on every movement, so it has to be cheap */
    live?(hex: string): void;
    /** Runs once you let go or stop typing */
    set(hex: string): void;
    reset?(): void;
}

/**
 * The picker keeps its color to itself while you drag. React only hears about it when you let go,
 * and so does the rest of Discord
 */
function Picker({ value, live, set, reset, watch }: PickerProps & { watch?(hex: string): void; }) {
    const box = useRef<HTMLDivElement>(null);
    const dot = useRef<HTMLElement>(null);
    const hue = useRef<HTMLInputElement>(null);
    const codes = useRef<HTMLDivElement>(null);
    const hsv = useRef<Hsv>(hexToHsv(value));
    const now = useRef(value);
    const size = useRef<DOMRect>();
    const past = useRef<{ list: string[]; at: number; }>({ list: [value], at: 0 });
    const frame = useRef(0);
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const { recent, saved } = useKept();

    const paint = () => {
        frame.current = 0;
        const [h, s, v] = hsv.current, hex = now.current, el = box.current;
        if (!el) return;
        el.style.setProperty("--hue", `${h}`);
        el.style.setProperty("--now", hex);
        const sv = dot.current!.parentElement!;
        const { width, height } = size.current ?? sv.getBoundingClientRect();
        dot.current!.style.transform = `translate(${s * width}px, ${(1 - v) * height}px)`;
        sv.setAttribute("aria-valuetext", `${Math.round(s * 100)}% saturation, ${Math.round(v * 100)}% brightness`);
        if (document.activeElement !== hue.current) hue.current!.value = `${h}`;
        const values = [hex, ...toRgb(hex), ...hexToHsl(hex)];
        codes.current!.querySelectorAll("input").forEach((input, i) => { if (input !== document.activeElement) input.value = `${values[i]}`; });
        watch?.(hex);
        live?.(hex);
    };
    const move = (next: Hsv | string) => {
        if (typeof next === "string") hsv.current = hexToHsv(now.current = next, hsv.current);
        else now.current = hsvToHex(hsv.current = next);
        frame.current ||= requestAnimationFrame(paint);
    };
    const done = (track = true) => {
        if (track && past.current.list[past.current.at] !== now.current) {
            past.current.list = [...past.current.list.slice(0, past.current.at + 1), now.current].slice(-60);
            past.current.at = past.current.list.length - 1;
            remember(now.current);
        }
        refresh();
        set(now.current);
    };
    const use = (hex: string) => { move(hex); done(); };
    const step = (by: number) => {
        past.current.at += by;
        move(past.current.list[past.current.at]);
        done(false);
    };

    useEffect(() => {
        paint();
        return () => cancelAnimationFrame(frame.current);
    }, []);
    // Something else changed it, such as an undo
    useEffect(() => { if (value !== now.current) move(value); }, [value]);

    const at = (e: any) => {
        const r = size.current!;
        move([hsv.current[0], Math.min(1, Math.max(0, (e.clientX - r.x) / r.width)), 1 - Math.min(1, Math.max(0, (e.clientY - r.y) / r.height))]);
    };
    const codeRow = (name: string, labels: string[], most: number[], make: (n: number[]) => string | undefined) => (
        <div>
            {name}
            {labels.map((label, i) => (
                <input
                    key={label} className="lunar-num" aria-label={label} inputMode="numeric" maxLength={3} spellCheck={false}
                    onChange={e => {
                        const n = [...e.currentTarget.parentElement!.querySelectorAll("input")].map((x, k) => Math.min(most[k], Number(x.value.replace(/\D/g, "")) || 0));
                        move(make(n)!);
                    }}
                    onBlur={() => { done(); paint(); }}
                    onKeyDown={e => {
                        if (e.key === "Enter") e.currentTarget.blur();
                        const by = { ArrowUp: 1, ArrowDown: -1 }[e.key];
                        if (!by) return;
                        e.preventDefault();
                        const input = e.currentTarget;
                        input.value = `${Math.min(most[i], Math.max(0, Number(input.value) + by * (e.shiftKey ? 10 : 1)))}`;
                        input.dispatchEvent(new Event("input", { bubbles: true }));
                        const n = [...input.parentElement!.querySelectorAll("input")].map(x => Number(x.value) || 0);
                        move(make(n)!);
                    }}
                />
            ))}
        </div>
    );
    const { list, at: spot } = past.current;
    const swatches = (title: string, colors: string[], empty: string) => (
        <div className="lunar-recent">
            {title}
            <div>{colors.length ? colors.map(c => <button key={c} title={c} aria-label={`Use ${c}`} style={{ background: c }} onClick={() => use(c)} />) : empty}</div>
        </div>
    );
    const isSaved = saved.includes(now.current);

    return (
        <div ref={box} className="lunar-picker">
            <div>
                <div
                    className="lunar-sv" role="slider" tabIndex={0} aria-label="Saturation and brightness" aria-valuenow={0}
                    onPointerDown={e => {
                        if (e.button) return;
                        size.current = e.currentTarget.getBoundingClientRect();
                        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Already let go */ }
                        at(e);
                    }}
                    onPointerMove={e => { if (size.current && e.buttons) at(e); }}
                    onPointerUp={() => { if (size.current) { size.current = undefined; done(); } }}
                    onPointerCancel={() => { size.current = undefined; done(); }}
                    onKeyDown={e => {
                        const by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key];
                        if (!by) return;
                        e.preventDefault();
                        const [h, s, v] = hsv.current, n = e.shiftKey ? 0.1 : 0.01;
                        move([h, Math.min(1, Math.max(0, s + by[0] * n)), Math.min(1, Math.max(0, v + by[1] * n))]);
                    }}
                    onKeyUp={e => { if (e.key.startsWith("Arrow")) done(); }}
                ><i ref={dot as any} /></div>
                <input
                    ref={hue} className="lunar-hue" type="range" min={0} max={359} step={1} defaultValue={hsv.current[0]} aria-label="Hue"
                    onInput={e => move([Number(e.currentTarget.value), hsv.current[1], hsv.current[2]])}
                    onPointerUp={() => done()} onKeyUp={() => done()}
                />
            </div>
            <div className="lunar-codes">
                <div ref={codes} style={{ display: "contents" }}>
                    <div>
                        HEX
                        <input
                            className="lunar-num" aria-label="Hex code" maxLength={24} spellCheck={false}
                            onChange={e => {
                                const hex = readColor(e.currentTarget.value);
                                e.currentTarget.setAttribute("aria-invalid", `${!hex}`);
                                // Three digits could be half of a longer code
                                if (hex && e.currentTarget.value.replace("#", "").trim().length !== 3) move(hex);
                            }}
                            onBlur={e => {
                                const hex = readColor(e.currentTarget.value);
                                e.currentTarget.removeAttribute("aria-invalid");
                                if (hex) use(hex);
                                e.currentTarget.value = now.current;
                            }}
                            onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
                        />
                    </div>
                    {codeRow("RGB", ["Red", "Green", "Blue"], [255, 255, 255], ([r, g, b]) => toHex(r, g, b))}
                    {codeRow("HSL", ["Hue in degrees", "Saturation percent", "Lightness percent"], [360, 100, 100], ([h, s, l]) => hslToHex(h, s, l))}
                </div>
                <div className="lunar-tools" style={{ display: "flex" }}>
                    <button className="lunar-mini" disabled={!spot} onClick={() => step(-1)}>Undo</button>
                    <button className="lunar-mini" disabled={spot >= list.length - 1} onClick={() => step(1)}>Redo</button>
                    <button className="lunar-mini" onClick={() => { copyToClipboard(now.current); showToast({ text: `Copied ${now.current}`, variant: "success" }); }}>Copy</button>
                    <button className="lunar-mini" onClick={async () => {
                        const hex = readColor(await navigator.clipboard.readText().catch(() => ""));
                        hex ? use(hex) : showToast({ text: "There's no color code on your clipboard", variant: "critical" });
                    }}>Paste</button>
                    <button className="lunar-mini" aria-pressed={isSaved} onClick={() => keep({ saved: isSaved ? saved.filter(c => c !== now.current) : [now.current, ...saved].slice(0, 28) })}>{isSaved ? "Saved" : "☆ Save"}</button>
                    {reset && <button className="lunar-mini" onClick={reset}>Reset</button>}
                </div>
            </div>
            {swatches("Recent", recent, "Colors you use show up here")}
            {!!saved.length && swatches("Saved", saved, "")}
        </div>
    );
}

/** A color you can type, or click to open the picker */
export function ColorField({ label, about, open, onOpen, value, live, set, reset, against, extra }: PickerProps & { label: string; about?: string; open: boolean; onOpen(open: boolean): void; against?: string; extra?: any; }) {
    const dot = useRef<HTMLButtonElement>(null);
    const code = useRef<HTMLInputElement>(null);
    const show = (hex: string) => {
        dot.current?.style.setProperty("--now", hex);
        if (code.current && code.current !== document.activeElement) code.current.value = hex;
    };
    useEffect(() => show(value), [value]);
    return (
        <div className="lunar-pick-field">
            <div className="lunar-pick-row">
                <button ref={dot} className="lunar-pick-dot" aria-expanded={open} aria-label={`${label}: open the color picker`} onClick={() => onOpen(!open)} />
                <span>{label}{(about || against) && <small>{against && contrast(value, against) < 3 ? "Hard to read on this theme" : about}</small>}</span>
                <input
                    ref={code} className="lunar-num" aria-label={`${label} hex code`} maxLength={24} spellCheck={false} defaultValue={value}
                    onChange={e => {
                        const hex = readColor(e.currentTarget.value);
                        e.currentTarget.setAttribute("aria-invalid", `${!hex}`);
                        if (!hex || e.currentTarget.value.replace("#", "").trim().length === 3) return;
                        dot.current?.style.setProperty("--now", hex);
                        set(hex);
                    }}
                    onBlur={e => {
                        const hex = readColor(e.currentTarget.value);
                        e.currentTarget.removeAttribute("aria-invalid");
                        e.currentTarget.value = hex ?? value;
                        if (hex && hex !== value) set(hex);
                    }}
                    onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
                />
                {extra}
            </div>
            {open && <Picker value={value} live={live} set={set} reset={reset} watch={show} />}
        </div>
    );
}

const NTH = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"];
/** Two to six colors that blend into each other */
export function GradientEditor({ colors, live, set, reset }: { colors: string[]; live?(colors: string[]): void; set(colors: string[]): void; reset?(): void; }) {
    const [open, setOpen] = useState(-1);
    const bar = useRef<HTMLDivElement>(null);
    const { pairs } = useKept();
    const blend = (c: string[]) => `linear-gradient(90deg, ${c.join(", ")})`;
    const put = (i: number, hex: string) => colors.map((c, k) => k === i ? hex : c);
    const key = colors.join(", ");
    useEffect(() => { if (bar.current) bar.current.style.background = blend(colors); }, [key]);
    return (
        <>
            <div ref={bar} className="lunar-bar" />
            {colors.map((c, i) => (
                <ColorField
                    key={i} label={`${NTH[i]} color`} value={c} open={open === i} onOpen={o => setOpen(o ? i : -1)}
                    live={hex => { const next = put(i, hex); if (bar.current) bar.current.style.background = blend(next); live?.(next); }}
                    set={hex => set(put(i, hex))} reset={reset}
                    extra={colors.length > 2 && <><button className="lunar-mini" disabled={!i} aria-label={`Move the ${NTH[i].toLowerCase()} color up`} onClick={() => { setOpen(-1); set(colors.map((x, k) => k === i ? colors[i - 1] : k === i - 1 ? c : x)); }}>↑</button><button className="lunar-mini" aria-label={`Remove the ${NTH[i].toLowerCase()} color`} onClick={() => { setOpen(-1); set(colors.filter((_, k) => k !== i)); }}>Remove</button></>}
                />
            ))}
            <div className="lunar-tools">
                {colors.length < NTH.length && <button className="lunar-mini" onClick={() => { set([...colors, ideas(colors[colors.length - 1])[0][2]]); setOpen(colors.length); }}>+ Add a color</button>}
                <button className="lunar-mini" onClick={() => set([...colors].reverse())}>Swap around</button>
                <button className="lunar-mini" disabled={pairs.includes(key)} onClick={() => keep({ pairs: [key, ...pairs].slice(0, 24) })}>{pairs.includes(key) ? "Saved" : "☆ Save this palette"}</button>
                {reset && <button className="lunar-mini" onClick={reset}>Reset</button>}
            </div>
            <div className="lunar-recent">
                Ideas
                <div className="lunar-pairs">{ideas(colors[0]).map(([name, ...c]) => <span key={name}><button title={name} aria-label={`${name}: ${c.join(" and ")}`} style={{ background: blend(c) }} onClick={() => set(c)} /></span>)}</div>
            </div>
            {!!pairs.length && (
                <div className="lunar-recent">
                    Saved
                    <div className="lunar-pairs">{pairs.map(p => <span key={p}><button aria-label={`Use ${p}`} title={p} style={{ background: blend(p.split(", ")) }} onClick={() => set(p.split(", "))} /><button aria-label={`Forget ${p}`} onClick={() => keep({ pairs: pairs.filter(x => x !== p) })}>✕</button></span>)}</div>
                </div>
            )}
        </>
    );
}

/** A slider that feels instant. The number moves with your hand, and the rest of Discord follows at most ten times a second */
export function Range({ title, about, value, min, max, step = 1, show, set }: { title: string; about?: string; value: number; min: number; max: number; step?: number; show?(v: number): string; set(v: number): void; }) {
    const [mine, setMine] = useState<number>();
    const timer = useRef<ReturnType<typeof setTimeout>>();
    const last = useRef<number>();
    const now = mine ?? value;
    const send = () => {
        clearTimeout(timer.current);
        timer.current = undefined;
        if (last.current !== undefined) set(last.current);
        last.current = undefined;
    };
    useEffect(() => send, []);
    const end = () => { send(); setMine(undefined); };
    return (
        <label className="lunar-field">
            <span>{title}<small>{show ? show(now) : now}{about && ` · ${about}`}</small></span>
            <input
                type="range" min={min} max={max} step={step} value={now}
                onChange={e => {
                    setMine(last.current = Number(e.currentTarget.value));
                    timer.current ??= setTimeout(send, 100);
                }}
                onPointerUp={end} onKeyUp={end} onBlur={end}
            />
        </label>
    );
}
