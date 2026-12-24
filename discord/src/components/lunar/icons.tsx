/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** Fatal's interface icons. 24 by 24, two units of padding, one 1.8 line with round ends, nothing filled */
const LINE: Record<string, string> = {
    info: "M12 3.500a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 11v5M12 8v.1", play: "M9 6.500v11l8.500-5.500Z", chevron: "m6 9.5 6 6 6-6", home: "M4 11.5 12 4.500l8 7V20h-5.500v-5.500h-5V20H4Z", more: "M6 12v.1M12 12v.1M18 12v.1", window: "M4 5.500h16v13H4ZM4 9.500h16M7 7.500v.1M10 7.500v.1", gauge: "M4.500 17.500a8.5 8.5 0 1 1 15 0M12 14l3.500-4.500", shield: "M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6Z", type: "M5 7V5h14v2M12 5v14M9 19h6", panel: "M4 5h16v14H4ZM9.500 5v14", pointer: "M6 4l12.500 7-5.500 1.500L10 18Z", face: "M12 3.500a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM9 10v.1M15 10v.1M8.500 14.500c2 2 5 2 7 0", wand: "M5 19 15.500 8.500M14 4v3M12.500 5.500h3M19 10v3M17.500 11.500h3M18.500 4.500v2M17.500 5.500h2", share: "M7 10.500a2.500 2.500 0 1 0 0 3M7 10.500l9-4.500M7 13.500l9 4.500M18 3.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5ZM18 15.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z", image: "M4 5h16v14H4ZM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9v.1", power: "M12 4v8M7 7a7.500 7.500 0 1 0 10 0",
    headphones: "M4 15v-2a8 8 0 0 1 16 0v2M4 15v3a2 2 0 0 0 4 0v-3a2 2 0 0 0-4 0ZM16 15v3a2 2 0 0 0 4 0v-3a2 2 0 0 0-4 0Z", bookmark: "M7 4h10v16l-5-4-5 4Z", pulse: "M3 12h4l2.5-6 5 12 2.5-6h4",
    calendar: "M5 6h14v14H5ZM5 10.500h14M9 3.500V7M15 3.500V7", ticket: "M4 7h16v3.500a1.5 1.5 0 0 0 0 3V17H4v-3.500a1.5 1.5 0 0 0 0-3ZM14 7v2M14 11v2M14 15v2", hourglass: "M6.5 4h11M6.5 20h11M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16",
    hidden: "M4 4l16 16M10 6.300A9 9 0 0 1 21 12a14 14 0 0 1-2.5 3.200M6.3 7.800A14 14 0 0 0 3 12c2 4 5 6 9 6a9 9 0 0 0 4-1", brush: "M20 4 11 13M8 13a3.5 3.5 0 0 1 3 3c0 3-3 4-7 4 1.5-1 1.5-2 1.5-3.500A3 3 0 0 1 8 13Z", archive: "M4 5h16v4H4ZM5.5 9v10h13V9M10 13h4",
    person: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.500 20c.8-3.800 3.800-5.500 7.500-5.500s6.700 1.700 7.500 5.500", lamp: "M9.5 4h5l3.5 8H6ZM12 12v8M8 20h8", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5", compass: "M12 3.500a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM15.5 8.500l-2 5-5 2 2-5Z", note: "M6 4h12v12l-4 4H6ZM18 16h-4v4M9 8.500h6M9 12h4",
    sliders: "M5 4v7M5 15v5M12 4v2M12 10v10M19 4v9M19 17v3M3 13h4M10 8h4M17 15h4", alarm: "M12 6.500a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 10v3.500l2.5 1.500M4 6.5 7 4M20 6.5 17 4", inbox: "M4 13 6.5 5h11L20 13v6H4ZM4 13h4.500l1 2.500h5l1-2.500H20", chart: "M5 20V11M12 20V4M19 20v-6",
    gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 3.500v2.500M12 18v2.500M3.5 12H6M18 12h2.500M6 6l1.8 1.800M16.2 16.2 18 18M18 6l-1.8 1.800M7.8 16.2 6 18", palette: "M12 3.500a8.5 8.5 0 0 0 0 17c1.5 0 2-1 1.5-2.2-.6-1.5.3-2.8 2-2.800h2A3 3 0 0 0 20.5 12c0-5-4-8.5-8.5-8.500ZM8 11.500v.1M11 7.800v.1M15.5 8.500v.1",
    check: "m5 12.5 4.5 4.500L19 7.5", broom: "M19 4l-7.5 7.500M8.5 10.500l5 5L11 20H4c2-2 2-4 2-6.500ZM8 20c.5-1.5.8-2.5.8-4", target: "M12 3.500a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 12v.1", bell: "M6 17v-6a6 6 0 0 1 12 0v6l1.5 1h-15ZM10 21h4",
    puzzle: "M5 8h4a2.5 2.5 0 1 1 5 0h5v4.500a2.5 2.5 0 1 0 0 5V20H5Z", code: "m8.5 7-5 5 5 5M15.5 7l5 5-5 5", link: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1.2 1.200M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1.2-1.2", star: "m12 4 2.5 5.2 5.7.7-4.2 3.9 1.1 5.7-5.1-2.8-5.1 2.800L8 13.8 3.8 9.900l5.7-.7Z",
    calm: "M4 9c2.7-3 5.3-3 8 0s5.3 3 8 0M4 15c2.7-3 5.3-3 8 0s5.3 3 8 0", refresh: "M19.5 12a7.5 7.5 0 1 1-2.2-5.300L20 9M20 4v5h-5", sparkle: "M12 4c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z", paw: "M12 12c2.5 0 5 2.8 4.7 5-.3 2-2 1.8-3.2 1.500a6 6 0 0 0-3 0c-1.2.3-2.9.5-3.2-1.5-.3-2.2 2.2-5 4.7-5ZM5.5 10.500v.1M9.3 6.500v.1M14.7 6.500v.1M18.5 10.500v.1",
    moon: "M19.5 14.500A8 8 0 1 1 9.5 4.500a6.5 6.5 0 0 0 10 10Z", trash: "M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13", close: "M6 6l12 12M18 6 6 18", back: "M19 12H5M11 6l-6 6 6 6", undo: "M8 5 4 9l4 4M4 9h9.500a5.5 5.5 0 0 1 0 11H9", warn: "M12 4 21 19.500H3ZM12 10v4.500M12 17v.1"
};
for (const k in LINE) LINE[k] = LINE[k].replace(/(\.\d)00\b/g, "$1");
export const hasIcon = (name: string) => !!LINE[name];
/** Names not in the set are shown as text, so a plugin can still bring its own */
export const LunarIcon = ({ name, size = 20 }: { name: string; size?: number; }) => LINE[name]
    ? <svg className="lunar-icon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={LINE[name]} /></svg>
    : <>{name}</>;
