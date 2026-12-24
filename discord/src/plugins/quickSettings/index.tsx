/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings, useSettings } from "@api/Settings";
import { FormSwitch } from "@components/FormSwitch";
import { Range } from "@components/lunar/colors";
import { byId } from "@plugins/lunarThemes/themes";
import { withUndo } from "@plugins/lunarThemes/undo";
import { addPanel, removePanel } from "@utils/lunarDock";
import { openFatal } from "@components/lunar/window";
import definePlugin, { OptionType } from "@utils/types";


type Row = [id: string, name: string, plugin: string, key: string, on?: any, off?: any];
const ROWS: Row[] = [
    ["calm", "Calm mode", "LunarPersonal", "calm"], ["clock", "Clock in the title bar", "LunarPersonal", "clock"], ["quiet", "Quieter message box", "LunarPersonal", "quiet"],
    ["floating", "Floating things", "LunarThemes", "drift", "few", "none"], ["fonts", "Theme fonts", "LunarThemes", "fonts"], ["profiles", "Themed profiles", "LunarThemes", "profiles"],
    ["effects", "Blur and shadows", "LunarBoost", "reduceEffects", false, true], ["icons", "Gradient icons", "LunarLook", "icons"], ["entrance", "New messages slide in", "LunarLook", "entrance"]
];
const settings = definePluginSettings({ shown: { type: OptionType.CUSTOM, default: ["calm", "floating", "effects", "clock"] as string[] } });

function Panel() {
    const { plugins } = useSettings(["plugins.LunarPersonal.*", "plugins.LunarThemes.*", "plugins.LunarBoost.*", "plugins.LunarLook.*"]) as any;
    const { shown } = settings.use(["shown"]);
    const theme = byId(plugins.LunarThemes.theme);
    return (
        <div className="lunar-stack">
            <div className="lunar-line"><span>{theme.name}</span><button className="lunar-chip" onClick={() => openFatal("lunar_themes")}>Change</button></div>
            <Range title="See-through panels" value={plugins.LunarThemes.clear ?? 82} min={0} max={100} show={v => `${v}%`} set={v => { plugins.LunarThemes.clear = v; }} />
            <Range title="Dim the background" value={plugins.LunarThemes.dim ?? 0} min={0} max={90} show={v => `${v}%`} set={v => { plugins.LunarThemes.dim = v; }} />
            <Range title="Message text size" value={plugins.LunarPersonal.textSize ?? 100} min={80} max={160} step={5} show={v => `${v}%`} set={v => { plugins.LunarPersonal.textSize = v; }} />
            {ROWS.filter(([id]) => shown.includes(id)).map(([id, name, plugin, key, on = true, off = false]) => <FormSwitch key={id} title={name} value={plugins[plugin]?.[key] === undefined ? on === true || on === "few" : plugins[plugin][key] !== off} hideBorder onChange={v => { withUndo(`${name} is ${v ? "on" : "off"}`, () => { plugins[plugin][key] = v ? on : off; }); }} />)}
            <details>
                <summary>Choose what's here</summary>
                <div className="lunar-chips" style={{ margin: "10px 0 0" }}>{ROWS.map(([id, name]) => <button key={id} className="lunar-chip" aria-pressed={shown.includes(id)} onClick={() => { settings.store.shown = shown.includes(id) ? shown.filter(s => s !== id) : [...shown, id]; }}>{name}</button>)}</div>
            </details>
        </div>
    );
}

export default definePlugin({
    name: "QuickSettings",
    description: "The settings you change most, in the dock: dimming, text size, calm mode and more. You choose which",
    tags: ["Shortcuts", "Utility"],
    authors: [{ name: "Fatal", id: 0n }],
    settings,
    start: () => addPanel({ id: "quicksettings", icon: "sliders", name: "Quick settings", Component: Panel }),
    stop: () => removePanel("quicksettings")
});
