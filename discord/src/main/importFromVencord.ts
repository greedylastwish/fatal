/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { app } from "electron";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

import { DATA_DIR, SETTINGS_DIR, SETTINGS_FILE, THEMES_DIR } from "./utils/constants";

const RENAMED = { EmberBoost: "LunarBoost", EmberLook: "LunarLook", EmberTheme: "LunarTheme", EmberPet: "LunarPet", EmberPalette: "LunarPalette" };

function readSettings(dir: string) {
    try {
        return JSON.parse(readFileSync(join(dir, "settings", "settings.json"), "utf-8"));
    } catch {
        return {};
    }
}

/** Tidies settings saved by older versions of Fatal */
export function migrate() {
    try {
        const settings = JSON.parse(readFileSync(SETTINGS_FILE, "utf-8"));
        settings.plugins ??= {};
        let changed = false;
        for (const [from, to] of [["CursorSparkles", "CursorTrails"], ["TypingEffects", "TypingAnimations"]])
            if (settings.plugins[from]) {
                settings.plugins[to] ??= settings.plugins[from];
                delete settings.plugins[from];
                changed = true;
            }

        if (settings.plugins.TypingAnimations?.effect === "drop") {
            settings.plugins.TypingAnimations.effect = "bounce";
            changed = true;
        }

        // Eclipse used to be a CSS file. It's built in now, and the old copy would override every other theme
        const quickCss = join(SETTINGS_DIR, "quickCss.css");
        const css = existsSync(quickCss) ? readFileSync(quickCss, "utf-8") : "";
        if (css.includes("@name Eclipse") && css.includes("@version 1.0.0")) {
            writeFileSync(join(SETTINGS_DIR, "quickCss.old.css"), css);
            writeFileSync(quickCss, "");
            settings.plugins.LunarThemes = { enabled: true, theme: "eclipse", ...settings.plugins.LunarThemes };
            changed = true;
        }
        // Gradients now follow the theme unless you pick one, and the edges replaced the older hover effects
        const look = settings.plugins.LunarLook;
        if (look && "messageHover" in look) {
            for (const key of ["messageHover", "messageHoverSpeed", "hover", "edges"]) delete look[key];
            if (look.colors === "eclipse" || look.colors === "lunar") look.colors = "theme";
            changed = true;
        }
        if (settings.enabledThemes?.includes("Eclipse.theme.css")) {
            settings.enabledThemes = settings.enabledThemes.filter((t: string) => t !== "Eclipse.theme.css");
            changed = true;
        }
        // Each theme has its own shape. An earlier choice would give all of them the same one
        if (!["3.1", "3.2", "4.0", "5.0", "6.0"].includes(settings.lunarVersion) && settings.plugins.LunarThemes?.layout)
            settings.plugins.LunarThemes.layout = "theme";
        if (!["5.0", "6.0"].includes(settings.lunarVersion)) {
            const { LunarThemes, AlwaysAnimate } = settings.plugins;
            if (LunarThemes) {
                // Clear panels with a faint tint. Pictures that came with a theme go back to that theme only
                LunarThemes.clear = 82;
                // There's a new opening animation
                LunarThemes.intro = true;
                LunarThemes.walls = Object.fromEntries(Object.entries(LunarThemes.walls ?? {}).filter(([, id]) => !String(id).startsWith("file:")));
                if (String(LunarThemes.wall).startsWith("file:")) LunarThemes.wall = "";
            }
            // It keeps every avatar, decoration and GIF on screen moving at once, which is a lot of work
            if (AlwaysAnimate) AlwaysAnimate.enabled = false;
        }
        if (settings.lunarVersion !== "6.0") {
            settings.lunarVersion = "6.0";
            // Windows draws see-through windows the slow way, and with a background on nobody can see through it anyway
            settings.transparent = false;
            // Both keep far more pictures big or moving than anyone looks at
            if (settings.plugins?.LunarPersonal) settings.plugins.LunarPersonal.calm = false;
            for (const name of ["AlwaysAnimate", "FixImagesQuality"]) if (settings.plugins[name]) settings.plugins[name].enabled = false;
            changed = true;
        }
        if (changed) writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 4));
    } catch (e) {
        console.error("[Fatal] Could not update settings", e);
    }
}

/** On first run, copies settings, QuickCSS, themes and the archive from Ember, or from Vencord. The old files aren't touched. */
export function importFromVencord() {
    if (existsSync(SETTINGS_FILE)) return;

    const parent = join(app.getPath("userData"), "..");
    const ember = join(parent, "EmberDesktop");
    const fromEmber = existsSync(join(ember, "settings", "settings.json"));
    const old = fromEmber ? ember : join(parent, "Vencord");
    mkdirSync(SETTINGS_DIR, { recursive: true });

    try {
        const settings = readSettings(old);
        settings.plugins ??= {};
        for (const [from, to] of Object.entries(RENAMED))
            if (settings.plugins[from]) {
                settings.plugins[to] = settings.plugins[from];
                delete settings.plugins[from];
            }

        const { LunarPet, LunarLook, MessageLogger } = settings.plugins;
        if (LunarPet?.name === "Cinder") delete LunarPet.name;
        if (LunarPet?.kind === "flame") delete LunarPet.kind;
        if (LunarLook?.colors === "ember") delete LunarLook.colors;
        if (MessageLogger?.deletedLook === "ember") MessageLogger.deletedLook = "theme";

        // Someone new starts with everything off, and turns on what they like
        if (!fromEmber) settings.lunarStart = "off";
        settings.lunarVersion = "6.0";
        delete settings.cloud;
        writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 4));

        for (const [from, to] of [
            [join(old, "settings", "quickCss.css"), join(SETTINGS_DIR, "quickCss.css")],
            [join(old, "settings", "native-settings.json"), join(SETTINGS_DIR, "native-settings.json")],
            [join(old, "themes"), THEMES_DIR],
            [join(old, "archive"), join(DATA_DIR, "archive")]
        ])
            if (existsSync(from)) cpSync(from, to, { recursive: true });
    } catch (e) {
        console.error("[Fatal] Could not import earlier settings", e);
    }
}
