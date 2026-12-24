/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

const NAV = 'nav[class*="guilds_"]';
const ROW = '[class*="channel_"] > [class*="interactive_"], [data-list-item-id^="channels___"]';
const MSG = 'li[id^="chat-messages-"]';
const PANELS = ':is([class*="sidebarList_"], [class*="page_"][data-collapsed])';
/** The box that holds the lists and the chat next to each other */
const BODY = '[class*="content_"]:has(> [class*="sidebar_"][data-collapsed])';
const DAY = '[class*="chatContent_"] [role="separator"]:not([id="---new-messages-bar"])';
const CATEGORY = '[data-list-item-id^="channels___"][aria-expanded]';
const BOX = '[class*="channelTextArea_"]';
const HOVER = "color-mix(in srgb, var(--lunar-a) 12%, transparent)";

/** One thing in Discord with a few looks to choose from. Each look is a name, what it does, and the CSS that does it */
export interface Part { title: string; about: string; page: "Layout" | "Details"; looks: [string, string, string, string][]; }

export const PARTS: Record<string, Part> = {
    // ---------- Layout ----------
    arrange: {
        title: "Whole layout", about: "One choice that moves and resizes the big parts of Discord", page: "Layout", looks: [
            ["mirror", "Mirrored", "Moves servers and channels to the right of the chat", `${BODY}, ${BODY} > [class*="sidebar_"] { direction: rtl; } ${BODY} > :not([class*="sidebar_"]), ${BODY} > [class*="sidebar_"] > * { direction: ltr; }`],
            ["compact", "Compact", "Shrinks rows, pictures and gaps so more fits", `${MSG} { zoom: 0.92; } :is(${ROW}) { min-height: 26px !important; padding-block: 0 !important; } ${NAV} [class*="listItem_"] { zoom: 0.84; } [class*="channelTextArea_"] { zoom: 0.94; }`],
            ["spacious", "Spacious", "Adds room between messages and around panels", `${MSG}[id] > [class*="message_"] { padding-block: 9px !important; } [class*="channelTextArea_"] { margin-inline: 10px; } ${PANELS} { margin-inline: 4px 10px !important; } [class*="page_"][data-collapsed] { width: calc(100% - 14px) !important; height: calc(100% - 12px) !important; } :is(${ROW}) { min-height: 38px !important; }`],
            ["focus", "Focus", "Fades both lists until you point at them. Nothing moves", `${NAV}, [class*="sidebarList_"], [class*="membersWrap_"] { opacity: 0.16; transition: opacity 0.18s ease-out; } :is(${NAV}, [class*="sidebarList_"], [class*="membersWrap_"]):is(:hover, :focus-within) { opacity: 1; }`],
            ["reader", "Reader", "Centers the chat in one narrow column", `${MSG}, [class*="chatContent_"] > form { width: 100%; max-width: 820px; margin-inline: auto; box-sizing: border-box; }`],
            ["minimal", "Minimal", "Hides channel signs, header borders and the member list", `[class*="linkTop_"] > [class*="iconContainer_"], [class*="membersWrap_"] { display: none !important; } [class*="page_"] section[class*="themed_"] { border-bottom-color: transparent !important; }`]
        ]
    },
    gaps: {
        title: "Space between panels", about: "Around the channel list and the chat", page: "Layout", looks: [
            ["none", "None", "Panels touch each other", `html:not(#_) ${PANELS} { margin-inline: 0 !important; margin-top: 0 !important; border-radius: 0 !important; } [class*="page_"][data-collapsed] { width: 100% !important; height: 100% !important; }`],
            ["wide", "Wide", "12 pixels all around", `html:not(#_) ${PANELS} { margin-right: 12px !important; } [class*="page_"][data-collapsed] { width: calc(100% - 12px) !important; height: calc(100% - 12px) !important; }`]
        ]
    },
    servers: {
        title: "Server list", about: "Size of the icons on the left", page: "Layout", looks: [
            ["small", "Small", "More servers at once", `${NAV} [class*="listItem_"] { zoom: 0.8; }`],
            ["large", "Large", "Easier to hit", `${NAV} [class*="listItem_"] { zoom: 1.14; }`],
            ["faded", "Faded", "Full color when you point at the list", `${NAV} [class*="listItem_"] { opacity: 0.45; transition: opacity 0.15s; } ${NAV}:is(:hover, :focus-within) [class*="listItem_"] { opacity: 1; }`]
        ]
    },
    icons: {
        title: "Server icon shape", about: "Pictures, letters and folders", page: "Layout", looks: [
            ["circle", "Circle", "Fully round", `${NAV} foreignObject { mask: none !important; } ${NAV} foreignObject :is(img, [class*="childWrapper_"], [class*="wrapper_"]) { border-radius: 50% !important; }`],
            ["square", "Square", "Hard corners", `${NAV} foreignObject { mask: none !important; } ${NAV} foreignObject :is(img, [class*="childWrapper_"], [class*="wrapper_"]) { border-radius: 2px !important; }`],
            ["leaf", "Leaf", "Two round corners", `${NAV} foreignObject { mask: none !important; } ${NAV} foreignObject :is(img, [class*="childWrapper_"], [class*="wrapper_"]) { border-radius: 60% 6px !important; }`]
        ]
    },
    channels: {
        title: "Channel and DM list", about: "How each row looks", page: "Layout", looks: [
            ["tight", "Tight", "Fits more rows", `:is(${ROW}) { min-height: 26px !important; height: auto; padding-block: 0 !important; font-size: 14px; } [class*="privateChannels_"] [class*="interactive_"] { height: 32px !important; } [class*="privateChannels_"] [class*="avatar_"][class*="wrapper_"] { zoom: 0.75; }`],
            ["cards", "Cards", "A thin outline around each", `:is([class*="channel_"] > [class*="interactive_"], [class*="link_"]:has(> [class*="linkTop_"])) { margin-block: 2px !important; border-radius: 10px !important; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lunar-a) 24%, transparent); }`],
            ["bar", "Side line", "A colored line marks what's open", `:is([class*="interactiveSelected_"], [class*="modeSelected_"] [class*="link_"]) { border-radius: 0 8px 8px 0 !important; box-shadow: inset 3px 0 0 var(--lunar-a) !important; }`],
            ["plain", "No icons", "Hides the # and speaker signs", '[class*="linkTop_"] > [class*="iconContainer_"] { display: none !important; }']
        ]
    },
    members: {
        title: "Member list", about: "On the right in servers", page: "Layout", looks: [
            ["slim", "Slim", "Pictures only until you point at it", '[class*="membersWrap_"] { width: 68px !important; min-width: 68px !important; transition: width 0.16s, min-width 0.16s; } [class*="membersWrap_"]:is(:hover, :focus-within) { width: 264px !important; min-width: 264px !important; } [class*="membersWrap_"]:not(:hover, :focus-within) > * { overflow-x: hidden !important; }'],
            ["names", "Names only", "No statuses or activities", '[class*="membersWrap_"] :is([class*="subText_"], [class*="activity_"]) { display: none !important; }'],
            ["none", "Hidden", "More room for chat", '[class*="membersWrap_"] { display: none !important; }']
        ]
    },
    messages: {
        title: "Messages", about: "Works with every theme", page: "Layout", looks: [
            ["cards", "Cards", "Each message in its own box", `${MSG} > [class*="message_"] { margin: 4px 12px !important; border-radius: 14px; background: color-mix(in srgb, var(--t-back, #111) 46%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--lunar-a) 20%, transparent); }`],
            ["focus", "Focus", "Dims the rest while you point at one", `ol:has(${MSG}:hover) ${MSG}:not(:hover) { opacity: 0.42; } ${MSG} { transition: opacity 0.14s; }`],
            ["bar", "Colored bar", "A line down the side", `${MSG} > [class*="message_"] { box-shadow: inset 3px 0 0 color-mix(in srgb, var(--lunar-a) 60%, transparent); }`],
            ["line", "Zebra", "Every other message is tinted", `${MSG}:nth-of-type(even) > [class*="message_"] { background: ${HOVER}; }`]
        ]
    },
    profiles: {
        title: "Profiles", about: "The card when you click someone", page: "Layout", looks: [
            ["quiet", "Quiet", "No profile effects or picture decorations", '[class*="profileEffects_"], .custom-user-profile-theme [class*="avatarDecoration"] { display: none !important; }'],
            ["center", "Centered", "Name and details in the middle", '.custom-user-profile-theme :is([class*="body_"], [class*="usernameRow_"], [class*="tags_"]) { text-align: center; justify-content: center; }'],
            ["glass", "Frosted", "See-through with a soft blur", '.custom-user-profile-theme { --profile-gradient-overlay-color: color-mix(in srgb, var(--t-back, #111) 42%, transparent) !important; backdrop-filter: blur(16px); }']
        ]
    },
    // ---------- Details ----------
    select: {
        title: "What's open", about: "The channel, chat or page you're on. Every theme picks one, and this overrides it", page: "Details", looks: [
            ["pill", "Pill", "A soft filled capsule", ""], ["ring", "Ring", "A line all the way around", ""], ["bracket", "Brackets", "Only the four corners", ""], ["underline", "Underline", "One line below", ""], ["double", "Double rule", "Two fine lines", ""],
            ["notch", "Notch", "Filled, with cut corners", ""], ["invert", "Inverted", "Filled with your main color", ""], ["fade", "Fade", "Runs out to the right", ""], ["plate", "Plate", "Raised, with a lit top edge", ""]
        ]
    },
    hover: {
        title: "Pointing at a row", about: "Channels, chats and members", page: "Details", looks: [
            ["tint", "Tint", "A light wash of color", `:is(${ROW}, [data-list-item-id^="members-"]):hover { background: color-mix(in srgb, var(--lunar-a) 16%, transparent) !important; } :is(${ROW}, [data-list-item-id^="members-"]):hover::after { opacity: 0 !important; }`],
            ["nudge", "Nudge", "It slides over a little", `:is(${ROW}) { transition: transform 0.14s ease-out; } :is(${ROW}):hover { transform: translateX(4px); } :is(${ROW}):hover::after { opacity: 0 !important; }`],
            ["rule", "Rule", "A line below", `:is(${ROW}):hover { border-radius: 0 !important; background: linear-gradient(var(--lunar-a) 0 0) 8px 100% / calc(100% - 16px) 1px no-repeat !important; } :is(${ROW}):hover::after { opacity: 0 !important; }`],
            ["none", "Nothing", "Rows stay as they are", `:is(${ROW}, [data-list-item-id^="members-"]):hover { background: none !important; } :is(${ROW}, [data-list-item-id^="members-"]):hover::after { opacity: 0 !important; }`]
        ]
    },
    dividers: {
        title: "Day dividers", about: "The line with the date between messages", page: "Details", looks: [
            ["fade", "Fade", "Strong in the middle, gone at the ends", `${DAY} { border-top-color: transparent !important; background: linear-gradient(90deg, transparent, var(--lunar-a), transparent) 0 0 / 100% 1px no-repeat; }`],
            ["double", "Double", "Two fine rules", `${DAY} { border-top: 3px double var(--lunar-a) !important; }`],
            ["dots", "Dotted", "A row of small dots", `${DAY} { border-top: 0 !important; background: radial-gradient(circle at 4px 2px, var(--lunar-a) 1.2px, transparent 1.6px) 0 -1px / 9px 4px repeat-x; }`],
            ["none", "Date only", "No line at all", `${DAY} { border-top-color: transparent !important; }`]
        ]
    },
    headers: {
        title: "Category names", about: "Above groups of channels", page: "Details", looks: [
            ["rule", "Ruled", "A thin line below each", `${CATEGORY} { border-bottom: 1px solid color-mix(in srgb, var(--lunar-a) 45%, transparent); }`],
            ["caps", "Spaced capitals", "Small, wide letters", `${CATEGORY} [class*="name_"] { text-transform: uppercase; letter-spacing: 0.09em; font-size: 11px !important; }`],
            ["color", "In your color", "And a little bolder", `${CATEGORY} [class*="name_"] { color: var(--lunar-a) !important; font-weight: 700; }`]
        ]
    },
    input: {
        title: "Message box", about: "Where you type", page: "Details", looks: [
            ["line", "Line", "Only a line below", `html:not(#_):not(#_) ${BOX} { border-radius: 0 !important; background: none !important; box-shadow: inset 0 -2px 0 var(--lunar-a) !important; border-color: transparent !important; } ${BOX} > .lunar-frame { display: none; }`],
            ["pill", "Pill", "Fully round ends", `html:not(#_):not(#_) ${BOX} { border-radius: 28px !important; }`],
            ["inset", "Inset", "Pressed into the page", `html:not(#_):not(#_) ${BOX} { background: color-mix(in srgb, var(--t-back, #000) 62%, transparent) !important; box-shadow: inset 0 2px 7px rgb(0 0 0 / 45%) !important; }`]
        ]
    },
    badges: {
        title: "Ping numbers", about: "On servers and channels", page: "Details", looks: [
            ["square", "Square", "Almost no rounding", '[class*="numberBadge"] { border-radius: 4px !important; }'],
            ["outline", "Outlined", "Hollow, with a colored edge", 'html:not(#_):not(#_) [class*="numberBadge"] { color: var(--t-text, #fff) !important; background: var(--t-back, #111) !important; box-shadow: inset 0 0 0 1.5px var(--lunar-ping, #ff2e4c) !important; }'],
            ["dot", "Dot", "No number, only a dot", 'html:not(#_):not(#_) [class*="numberBadge"] { width: 11px !important; min-width: 11px !important; height: 11px !important; font-size: 0 !important; }']
        ]
    },
    window: {
        title: "Window buttons", about: "Minimize, maximize and close", page: "Details", looks: [
            ["dots", "Dots", "Three colored circles. The signs show when you point at them", '[class*="winButton_"] { position: relative; } [class*="winButton_"] svg { opacity: 0; transition: opacity 0.12s; } [class*="winButton_"]:hover svg { opacity: 1; } [class*="winButton_"]::before { content: ""; position: absolute; inset: 0; width: 12px; height: 12px; margin: auto; border-radius: 50%; background: #e0a93c; } [class*="winButton_"]:nth-child(2)::before { background: #54b36a; } [class*="winButtonClose_"]:is(*, :nth-child(n))::before { background: #e2605a; } [class*="winButton_"]:hover { background: none !important; } [class*="winButton_"] svg { position: relative; color: #1a1a1a; scale: 0.6; }'],
            ["quiet", "Quiet", "Faint until you point at them", '[class*="winButtons_"] { opacity: 0.3; transition: opacity 0.14s; } [class*="winButtons_"]:hover { opacity: 1; }']
        ]
    },
    menus: {
        title: "Right-click menus", about: "And every other menu", page: "Details", looks: [
            ["tight", "Tight", "Shorter rows", '[role="menu"] :is([role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]) { min-height: 24px !important; padding-block: 3px !important; font-size: 13px; }'],
            ["roomy", "Roomy", "Bigger rows", '[role="menu"] :is([role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]) { min-height: 40px !important; font-size: 15px; }'],
            ["bar", "Side line", "A colored line marks the row", '[role="menu"] :is([role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]):is(:hover, [class*="focused_"]) { border-radius: 0 6px 6px 0 !important; box-shadow: inset 3px 0 0 var(--lunar-a); }']
        ]
    },
    tips: {
        title: "Tooltips", about: "The little labels when you point at things", page: "Details", looks: [
            ["color", "Colored", "Filled with your main color", '[class*="tooltip_"] { background: var(--lunar-a) !important; color: var(--lu-on, #111) !important; } [class*="tooltip_"] * { color: inherit !important; } [class*="tooltipPointer_"] { border-top-color: var(--lunar-a) !important; }'],
            ["small", "Small", "Shorter and quieter", '[class*="tooltip_"] { font-size: 12px !important; border-radius: 5px !important; } [class*="tooltip_"] [class*="tooltipContent_"] { padding: 3px 7px !important; } [class*="tooltipPointer_"] { display: none !important; }'],
            ["pill", "Pill", "Round ends", '[class*="tooltip_"] { border-radius: 99px !important; } [class*="tooltipPointer_"] { display: none !important; }']
        ]
    },
    scroll: {
        title: "Scrollbars", about: "Everywhere in Discord", page: "Details", looks: [
            ["thin", "Thin", "A fine line", "::-webkit-scrollbar { width: 5px !important; height: 5px !important; } ::-webkit-scrollbar-thumb { border: 0 !important; border-radius: 5px !important; background: var(--lunar-a) !important; } ::-webkit-scrollbar-track { background: none !important; border: 0 !important; }"],
            ["blend", "Gradient", "Your two colors", "::-webkit-scrollbar { width: 10px !important; } ::-webkit-scrollbar-thumb { border: 0 !important; border-radius: 10px !important; background: linear-gradient(var(--lunar-a), var(--lunar-b)) !important; } ::-webkit-scrollbar-track { background: none !important; border: 0 !important; }"],
            ["block", "Block", "Wide with hard corners", "::-webkit-scrollbar { width: 15px !important; } ::-webkit-scrollbar-thumb { border: 0 !important; border-radius: 0 !important; background: var(--lunar-a) !important; } ::-webkit-scrollbar-track { border: 0 !important; border-radius: 0 !important; background: color-mix(in srgb, var(--lunar-a) 16%, transparent) !important; }"]
        ]
    },
    status: {
        title: "Status dots", about: "On profile pictures", page: "Details", looks: [
            ["pulse", "Breathing", "They slowly fade in and out", 'svg[class*="mask_"] rect[mask*="status"] { animation: lunar-status 2.6s steps(6) infinite alternate; } @keyframes lunar-status { to { opacity: 0.35; } } [data-lunar-now~="settings-open"] svg[class*="mask_"] rect { animation: none !important; } @media (prefers-reduced-motion: reduce) { svg[class*="mask_"] rect[mask*="status"] { animation: none; } }'],
            ["none", "Hidden", "Just the picture", 'svg[class*="mask_"] rect[mask*="status"] { display: none; }']
        ]
    },
    emoji: {
        title: "Emoji in messages", about: "Next to text, and on their own", page: "Details", looks: [
            ["small", "Small", "Same height as text, never huge", `${MSG} img[class*="emoji"] { width: 1.2em !important; height: 1.2em !important; }`],
            ["big", "Big", "Twice the size", `${MSG} img[class*="emoji"] { width: 2.2em !important; height: 2.2em !important; } ${MSG} img[class*="jumboable"] { width: 4.6rem !important; height: 4.6rem !important; }`],
            ["pop", "Pop", "They grow when you point at them", `${MSG} img[class*="emoji"] { transition: transform 0.14s; } ${MSG} img[class*="emoji"]:hover { transform: scale(1.7); }`]
        ]
    },
    notes: {
        title: "Pop-up notices", about: "The ones Fatal shows inside Discord", page: "Details", looks: [
            ["slim", "Slim", "One line high", '.vc-notification-root { min-height: 0 !important; width: 280px !important; } .vc-notification { padding: 8px 12px !important; } .vc-notification-icon { width: 24px !important; height: 24px !important; }'],
            ["glow", "Outlined", "A line in your main color", ".vc-notification-root { border-radius: 14px !important; box-shadow: inset 0 0 0 1.5px var(--lunar-a), 0 12px 30px rgb(0 0 0 / 40%) !important; }"]
        ]
    },
    motion: {
        title: "Discord's own animations", about: "Menus, windows and buttons", page: "Details", looks: [
            ["quick", "Quick", "Twice as fast", '#app-mount :is([class*="layer_"], [role="menu"], [role="dialog"]), #app-mount button { animation-duration: 0.08s !important; transition-duration: 0.06s !important; }'],
            ["none", "None", "Everything changes at once", '#app-mount :is([class*="layer_"], [role="menu"], [role="dialog"], button, a, [class*="interactive_"]) { animation-duration: 0.001s !important; transition-duration: 0s !important; }']
        ]
    }
};

export const partsCss = (chosen: Record<string, string> = {}) => Object.entries(chosen).map(([part, look]) => PARTS[part]?.looks.find(l => l[0] === look)?.[3] ?? "").filter(Boolean);

// ---------- Icons ----------
/** What Discord calls the button, and one line drawing on a 24 grid. The packs only change how the line is drawn, so every icon in a pack has the same weight */
export const LINES: [string, string][] = [
    ["Mute|Unmute", "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"],
    ["Deafen|Undeafen", "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H6a2 2 0 0 1-2-2ZM20 14h-3v6h1a2 2 0 0 0 2-2Z"],
    ["User Settings", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"],
    ["Inbox", "M4 13V5h16v8M4 13h5l1 3h4l1-3h5v6H4Z"],
    ["Pinned Messages", "M9 4h6l-1 6 3 3H7l3-3ZM12 13v7"],
    ["Threads", "M5 5h14v10h-7l-4 4v-4H5ZM8.5 9h7M8.5 12h4"],
    ["Notification Settings", "M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15ZM10 21h4"],
    ["Show Member List|Hide Member List|Show User Profile|Hide User Profile", "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.2M17.5 14.5A6 6 0 0 1 21 20"],
    ["Start Voice Call", "M6 3h4l1.5 5-2.5 1.5a12 12 0 0 0 5.5 5.5L16 12.5l5 1.5v4a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2Z"],
    ["Start Video Call|Turn On Camera|Turn Off Camera", "M3 7h12v10H3ZM15 11l6-3.5v9L15 13"],
    ["Add Friends to DM|Create Invite", "M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"],
    ["Select emoji|Open emoji picker", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 14.5a5 5 0 0 0 8 0M9 9.5v.1M15 9.5v.1"],
    ["Open GIF picker", "M4 5h16v14H4ZM10 10a2 2 0 1 0 0 4v-1.5M13 10v4M16 14v-4h2M16 12h1.5"],
    ["Open sticker picker", "M5 4h14v9l-6 7H5ZM13 20v-7h6"],
    ["Help", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.1"],
    ["Disconnect", "M3 14c5-5 13-5 18 0l-2.5 3-3.5-1.5V13a11 11 0 0 0-6 0v2.500L5.500 17Z"],
    ["Share Your Screen|Stop Streaming", "M4 5h16v11H4ZM9 20h6M12 16v4M12 13V8.500M9.500 10.500 12 8l2.500 2.500"],
    ["Open Soundboard", "M4 10v4h3.500l4.500 4V6L7.500 10ZM15.500 9.500a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"]
];
for (const l of LINES) l[1] = l[1].replace(/(\.\d)00\b/g, "$1");

/** Name, what it's like, and how a line is turned into a picture. `m` is the color, black for a mask */
type Draw = (d: string) => string;
const stroke = (width: number, cap = "round", join = "round", extra = "") => (d: string) => `<path d='${d}' fill='none' stroke='#000' stroke-width='${width}' stroke-linecap='${cap}' stroke-linejoin='${join}' ${extra}/>`;
/** A broad pen held at 45 degrees: thick one way, thin the other, like blackletter */
const nib = (width: number, reach: number): Draw => d => Array.from({ length: 9 }, (_, i) => `<g transform='translate(${((i / 8 - 0.5) * reach).toFixed(2)} ${((0.5 - i / 8) * reach).toFixed(2)})'>${stroke(width, "butt", "miter")(d)}</g>`).join("");
const STYLES: Record<string, [string, string, Draw, string?]> = {
    line: ["Hairline", "One thin line, lots of air", stroke(1.2)],
    regular: ["Outline", "An even two-pixel line", stroke(1.9)],
    bold: ["Heavy", "Thick and round, easy to see", stroke(2.8)],
    solid: ["Solid", "Filled shapes", d => `<path d='${d}' fill='#000' stroke='#000' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round' fill-opacity='.55'/>`],
    geometric: ["Geometric", "Square ends and sharp corners", stroke(2, "butt", "miter")],
    pixel: ["Blocky", "Heavy, square, no curves at the ends", stroke(2.8, "square", "miter")],
    gothic: ["Gothic", "Drawn with a broad pen, like blackletter", nib(0.9, 1.9)],
    ink: ["Manga ink", "A quick brush line with a dry second stroke", d => `${nib(0.7, 1.5)(d)}<g opacity='.45' transform='translate(1.1 .9)'>${stroke(0.7)(d)}</g>`],
    sketch: ["Pencil", "Two loose lines, slightly off", d => `<filter id='w'><feTurbulence baseFrequency='.09' numOctaves='2' seed='4'/><feDisplacementMap in='SourceGraphic' scale='1.7'/></filter><g filter='url(#w)'>${stroke(1.3)(d)}<g opacity='.55' transform='translate(.7 -.5)'>${stroke(0.9)(d)}</g></g>`],
    inline: ["Double line", "A thick line with a clear center", d => `<mask id='c'><rect width='24' height='24' fill='#fff'/><path d='${d}' fill='none' stroke='#000' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'/></mask><g mask='url(#c)'>${stroke(3.2)(d)}</g>`],
    stencil: ["Stencil", "Cut into short pieces, like a spray stencil", stroke(2.4, "butt", "round", "stroke-dasharray='5.500 1.300'".replace(/(\.\d)00/g, "$1"))],
    print: ["Misprint", "A second pale copy, a little to the side", d => `<g opacity='.4' transform='translate(1.6 1.4)'>${stroke(2.4)(d)}</g>${stroke(1.7)(d)}`],
    duo: ["Two colors", "Your gradient from corner to corner", stroke(2), "linear-gradient(135deg, var(--lunar-a), var(--lunar-b))"],
    metal: ["Metal", "Brushed steel with a bright edge", stroke(2.2), "linear-gradient(165deg, #fff 8%, #9aa3b2 34%, #eef1f6 48%, #6f7888 56%, #d5dae3 88%)"]
};
export const PACKS: Record<string, [string, string]> = Object.fromEntries(Object.entries(STYLES).map(([id, [name, about]]) => [id, [name, about]]));
const drawn = new Map<string, string>();
const drawing = (path: string, pack: string) => {
    const key = pack + path;
    let url = drawn.get(key);
    if (!url) drawn.set(key, url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>${STYLES[pack][2](path)}</svg>`)}")`);
    return url;
};
export const iconStyle = (i: number, pack: string): any => {
    const mask = `${drawing(LINES[i][1], pack)} center / contain no-repeat`;
    return { WebkitMask: mask, mask, background: STYLES[pack][3] ?? "currentColor" };
};

export function iconsCss(pack: string) {
    // Emoji used to be a pack. Solid is the closest one
    if (pack === "emoji") pack = "solid";
    if (!PACKS[pack]) return "";
    // Starting with [aria-label] lets the browser skip everything without one, which is nearly the whole page
    const button = (labels: string) => `[aria-label]:is(button, [role="button"], [role="switch"]):is(${labels.split("|").map(l => `[aria-label="${l}"]`).join(", ")})`;
    const every = `#app-mount :is(section, form, [data-window-chrome]) ${button(LINES.map(([l]) => l).join("|"))}`;
    return `${every} { position: relative; } ${every} > * { opacity: 0 !important; }
${every}::after { content: ""; position: absolute; inset: 0; width: 20px; height: 20px; margin: auto; pointer-events: none; background: ${STYLES[pack][3] ?? "currentColor"}; }
${LINES.map(([labels, path]) => `#app-mount ${button(labels)}::after { mask: ${drawing(path, pack)} center / contain no-repeat; }`).join("\n")}
/* A line through it while you're muted or deafened */
#app-mount [aria-label]:is(button, [role="switch"]):is([aria-label="Unmute"], [aria-label="Undeafen"], [aria-label="Mute"][aria-checked="true"], [aria-label="Deafen"][aria-checked="true"])::before { content: ""; position: absolute; z-index: 1; inset: 0; width: 24px; height: 2.5px; margin: auto; rotate: -45deg; border-radius: 2px; background: #f0505a; pointer-events: none; }`;
}
export const ICON_COUNT = LINES.length;
