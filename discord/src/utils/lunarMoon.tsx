/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

const MONTH = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** 0 is a new moon, 0.5 a full moon */
export const moonPhase = (date = new Date()) => ((date.getTime() - NEW_MOON) / 86_400_000 / MONTH % 1 + 1) % 1;

const NAMES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
/** New, full and the quarters last about two days. The rest of the month is in between */
export function phaseName(phase = moonPhase()) {
    const quarter = Math.round(phase * 4);
    return NAMES[Math.abs(phase * 4 - quarter) < 0.136 ? quarter * 2 % 8 : Math.floor(phase * 4) * 2 + 1];
}

/** Tonight's moon */
export function MoonIcon({ size, phase = moonPhase() }: { size: number; phase?: number; }) {
    // The lit part is a half circle joined to an ellipse that narrows and widens through the month
    const width = Math.cos(phase * 2 * Math.PI) * 40;
    const growing = phase < 0.5;
    const outer = growing ? 1 : 0;
    const inner = width > 0 === growing ? 0 : 1;
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="#23263c" />
            <path d={`M50 10A40 40 0 0 ${outer} 50 90A${Math.abs(width)} 40 0 0 ${inner} 50 10Z`} fill="#f5f3e6" />
            <g fill="#000" opacity="0.08"><circle cx="38" cy="36" r="9" /><circle cx="63" cy="58" r="11" /><circle cx="42" cy="68" r="6" /></g>
        </svg>
    );
}
