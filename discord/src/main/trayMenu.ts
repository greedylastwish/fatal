/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { BrowserWindow, Menu, MenuItemConstructorOptions, shell } from "electron";
import { LOGO } from "@utils/fatalArt";
import aboutHtml from "file://about.html?minify";

import { SETTINGS_DIR, THEMES_DIR } from "./utils/constants";

const isTrayMenu = (template: MenuItemConstructorOptions[]) =>
    template.at(-1)?.role === "quit";

let aboutWindow: BrowserWindow | null = null;

function openAboutWindow() {
    if (aboutWindow) {
        aboutWindow.focus();
        return;
    }

    aboutWindow = new BrowserWindow({
        center: true,
        autoHideMenuBar: true,
        height: 420,
        width: 520
    });

    aboutWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: "deny" };
    });

    aboutWindow.webContents.on("will-navigate", (e, url) => {
        e.preventDefault();
        shell.openExternal(url);
    });

    const aboutParams = aboutHtml
        .replaceAll("{{VERSION}}", VERSION)
        .replace("{{LOGO}}", `<img src="${LOGO}" width="330" alt="Fatal">`);
    const base64Html = Buffer.from(aboutParams).toString("base64");
    aboutWindow.loadURL(`data:text/html;base64,${base64Html}`);
    aboutWindow.on("closed", () => {
        aboutWindow = null;
    });
}

function createVencordMenuItems(): MenuItemConstructorOptions[] {
    return [
        { type: "separator" },
        {
            id: "vencord",
            label: "Fatal",
            submenu: [
                {
                    label: "About Fatal",
                    click: () => openAboutWindow()
                },
                { type: "separator" },
                {
                    label: "Open Settings Folder",
                    click: () => shell.openPath(SETTINGS_DIR)
                },
                {
                    label: "Open Themes Folder",
                    click: () => shell.openPath(THEMES_DIR)
                }
            ]
        }
    ];
}

export function patchTrayMenu(): void {
    const originalBuildFromTemplate = Menu.buildFromTemplate;

    Menu.buildFromTemplate = function (template: MenuItemConstructorOptions[]) {
        if (isTrayMenu(template) && !template.some(item => item.id === "vencord")) {
            const separatorIndex = template.findIndex(item => item.type === "separator");
            const insertIndex = separatorIndex !== -1 ? separatorIndex : template.length - 1;
            template.splice(insertIndex, 0, ...createVencordMenuItems());
        }

        return originalBuildFromTemplate.call(this, template);
    };
}
