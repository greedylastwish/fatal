/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { BuiltIn, LOOK_PLUGINS } from "@components/lunar/extras";
import { addEntries, Entry } from "@components/lunar/finder";
import { LunarIcon } from "@components/lunar/icons";
import { Fold, openPage, usePlace } from "@components/lunar/places";
import { openNotificationLogModal } from "@api/Notifications/notificationLog";
import { isPluginEnabled, plugins } from "@api/PluginManager";
import { Settings, useSettings } from "@api/Settings";
import { FormSwitch } from "@components/FormSwitch";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import NoTrack from "@plugins/_core/noTrack";
import { byId } from "@plugins/lunarThemes/themes";
import { pictureUrl, usePictures } from "@plugins/lunarThemes/wall";
import { relaunch } from "@utils/native";
import { promptToRestart } from "@utils/promptToRestart";
import { useEffect, useState } from "@webpack/common";

import { openNotificationSettingsModal } from "./NotificationSettings";
import { WindowsMaterialSettings } from "./WindowsMaterialSettings";

const HOME = { page: "vencord_main" };
const WINDOW = [
    ["useQuickCss", "Use my QuickCSS", "Applies the CSS you write in the QuickCSS editor", false],
    ["transparent", "See-through window", "Your desktop shows behind Discord. Uses more graphics power, and needs a restart", true],
    ["nativeTitleBar", "Windows title bar", "Adds the normal title bar above Discord's own. Needs a restart", true],
    ["disableMinSize", "Any window size", "Lets you make the window smaller than Discord allows. Needs a restart", true],
    ["winCtrlQ", "Ctrl+Q closes Discord", "Another way to quit, besides Alt+F4. Needs a restart", true]
] as const;
const personal = () => Settings.plugins.LunarPersonal as any, look = () => Settings.plugins.LunarThemes as any;
addEntries(() => [
    ["Block Discord's tracking", "Stops analytics and crash reports being sent", "Home, Privacy", { ...HOME, text: "Block Discord's tracking" }, "privacy analytics telemetry"],
    ...WINDOW.map(([, name, about]): Entry => [name, about, "Home, Window", { ...HOME, text: name }, "window app"]),
    ["Calm mode", "Stops all of Fatal's animations. The lightest way to run it", "Home, Speed and memory", { ...HOME, text: "Calm mode" }, "performance fps lag memory animation"],
    ["Sharpen small pictures and videos", "Uses your graphics card. Turn it off on a slow PC", "Home, Speed and memory", { ...HOME, text: "Sharpen small pictures and videos" }, "performance gpu quality enhance fps"],
    ["Fatal's notifications", "Where they show up, and for how long", "Home", { ...HOME, text: "Fatal's notifications" }, "popup toast position"],
    ["Notification log", "Notifications you missed", "Home", HOME, "history"],
    ["Restart Discord", "Applies changes that need it", "Home", HOME, "relaunch reload"]
]);

const newer = (a: string, b: string) => { const [x, y] = [a, b].map(v => v.split(".").map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
let asked: Promise<any> | undefined;
/** Whether this is the newest Fatal, and what the newer one brings */
function Version() {
    const [found, setFound] = useState<{ version: string; notes: string[]; } | null>();
    const ask = () => { setFound(undefined); (asked ??= Promise.resolve((VencordNative.pluginHelpers.LunarTheme as any).newest?.() ?? null)).then(setFound, () => setFound(null)); };
    useEffect(ask, []);
    const ready = !!found && newer(found.version, VERSION);
    return (
        <div className="lunar-update" data-ready={ready || undefined}>
            <LunarIcon name={ready ? "sparkle" : "check"} />
            <div role="status"><b>{ready ? `Fatal ${found.version} is ready` : `Fatal ${VERSION}`}</b><small>{ready ? "Open Fatal.exe and press Update. Your settings stay" : found === undefined ? "Looking for updates" : found ? "You have the newest one" : "Couldn't reach GitHub to look for updates"}</small></div>
            {!ready && found !== undefined && <button className="lunar-mini" onClick={() => { asked = undefined; ask(); }}>Check again</button>}
            {ready && !!found.notes.length && <details><summary>What's new</summary><ul>{found.notes.map(n => <li key={n}>{n}</li>)}</ul></details>}
        </div>
    );
}

function HomeTab() {
    const settings = useSettings(["useQuickCss", "transparent", "nativeTitleBar", "disableMinSize", "winCtrlQ", "plugins.LunarThemes.*", "plugins.LunarPersonal.calm"] as any) as any;
    const { disableAnalytics } = NoTrack.settings.use(["disableAnalytics"]);
    usePlace("vencord_main", () => { });
    usePictures();
    const theme = byId(look().theme), [name, from] = theme.name.split(" — "), picture = pictureUrl(theme.id, { ...look(), backdrop: "own" });
    const on = Object.values(plugins).filter(p => !p.hidden && !LOOK_PLUGINS.includes(p.name) && !p.required && !p.name.endsWith("API") && isPluginEnabled(p.name)).length;

    return (
        <SettingsTab>
            <div className="lunar-now" style={{ "--ta": theme.accent[0], background: theme.surface[0] } as any}>
                {picture && !look().plain && <img src={picture} alt="" draggable={false} />}
                <div><small>{look().plain ? "Discord's own look is on" : "Your theme"}</small><h2>{look().plain ? "Plain Discord" : name}</h2><p>{look().plain ? `${name} and your other settings are kept for later.` : from ?? theme.blurb}</p><span><button className="lunar-button lunar-button-main" onClick={() => look().plain ? look().plain = false : openPage("lunar_themes")}>{look().plain ? "Use Fatal's look" : "Change theme"}</button>{!look().plain && <button className="lunar-button" onClick={() => { look().plain = true; }}>Discord's own look</button>}<button className="lunar-button" onClick={() => openPage("lunar_personal")}>Personalize</button></span></div>
            </div>
            <div className="lunar-quick">
                <button onClick={() => openPage("vencord_plugins")}><LunarIcon name="puzzle" /><span>{on} plugins on<small>Switch features on or off</small></span></button>
                <button onClick={openNotificationLogModal}><LunarIcon name="bell" /><span>Notification log<small>What you missed</small></span></button>
                <button onClick={relaunch}><LunarIcon name="power" /><span>Restart Discord<small>Applies changes that need it</small></span></button>
            </div>

            <Version />
            <Fold title="Speed and memory" icon="gauge" about="Turn these down on a slow PC">
                <FormSwitch title="Calm mode" description="Stops all of Fatal's animations. The lightest way to run it" value={!!personal().calm} hideBorder onChange={v => { personal().calm = v; }} />
                <FormSwitch title="Sharpen small pictures and videos" description="Uses your graphics card. Turn it off if Discord feels slow with a moving background" value={look().enhance ?? true} hideBorder onChange={v => { look().enhance = v; }} />
                <BuiltIn name="LunarBoost" />
                <p className="lunar-quiet">Moving backgrounds already pause when you switch to another window, and only the one you use is ever loaded.</p>
            </Fold>
            <Fold title="Window" icon="window" about="Title bar, size and see-through">
                {WINDOW.map(([key, title, about, restart]) => <FormSwitch key={key} title={title} description={about} value={settings[key]} hideBorder onChange={v => { settings[key] = v; if (restart) promptToRestart("relaunch"); }} />)}
                <WindowsMaterialSettings />
            </Fold>
            <Fold title="Privacy" icon="shield" about="What Discord can send about you">
                <FormSwitch
                    title="Block Discord's tracking" description="Stops analytics and crash reports being sent. Needs a restart" value={disableAnalytics} hideBorder
                    onChange={v => { NoTrack.settings.store.disableAnalytics = v; promptToRestart("relaunch"); }}
                />
                <BuiltIn name="LunarTheme" skip={["menus", "chat", "scrollbars", "appIcon"]} />
                <p className="lunar-quiet">To blur chats, pictures or names while you share your screen, see Personalize, then Hide, blur and extras.</p>
            </Fold>
            <Fold title="Fatal's notifications" icon="bell" about="Where they show up, and for how long">
                <div><button className="lunar-button" onClick={openNotificationSettingsModal}>Change how they look</button></div>
            </Fold>
        </SettingsTab>
    );
}

export default wrapTab(HomeTab, "Home");
