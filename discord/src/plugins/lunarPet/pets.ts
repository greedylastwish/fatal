/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/** What each pet looks like. Everything is drawn from these few parts on a 100 by 100 grid */
export interface Species {
    name: string;
    icon: string;
    /** Body, belly and detail colors */
    colors: [string, string, string];
    ears?: "cat" | "bunny" | "bear" | "fox" | "floppy" | "mouse";
    /** Replaces the round body */
    body?: string;
    /** Drawn behind and in front of the body */
    back?: string;
    front?: string;
    beak?: boolean;
    snack: string;
    says: string[];
}

const wings = (color: string) => `<path class="lunar-wing" fill="${color}" d="M22 58C4 44 0 62 6 74c8-2 14-6 18-10ZM78 58c18-14 22 4 16 16-8-2-14-6-18-10Z"/>`;
const tail = (color: string, d = "M78 74c18 2 20-18 10-24 4 10-4 14-12 14Z") => `<path class="lunar-tail" fill="${color}" d="${d}"/>`;

export const PETS: Record<string, Species> = {
    bunny: { name: "Bunny", icon: "🐰", colors: ["#fff7fb", "#ffffff", "#f9a8c9"], ears: "bunny", back: '<circle cx="82" cy="78" r="8" fill="#fff"/>', snack: "🥕", says: ["*nose wiggle*", "binky!", "got carrots?"] },
    cat: { name: "Cat", icon: "🐱", colors: ["#fbbf77", "#fff3df", "#e08a3c"], ears: "cat", back: tail("#f0a24f"), front: '<g stroke="#e08a3c" stroke-width="3" stroke-linecap="round"><path d="M50 32v8M42 34l1 6M58 34l-1 6"/></g>', snack: "🐟", says: ["mrrp", "prrr", "*knocks something over*"] },
    voidcat: { name: "Void Cat", icon: "🐈‍⬛", colors: ["#34344a", "#45455f", "#8b8bb0"], ears: "cat", back: tail("#34344a"), snack: "🐟", says: ["i am the night", "mew", "*stares at nothing*"] },
    shiba: { name: "Shiba", icon: "🐕", colors: ["#f2a65a", "#fff4e4", "#c9742c"], ears: "cat", back: '<path class="lunar-tail" fill="#f2a65a" d="M78 70c16-2 18-22 4-22 6 6 0 12-8 12Z"/>', snack: "🦴", says: ["bork", "much chat", "very wow"] },
    puppy: { name: "Puppy", icon: "🐶", colors: ["#e8c39e", "#fff6ea", "#a56b3f"], ears: "floppy", back: tail("#e8c39e"), snack: "🦴", says: ["arf!", "throw it again!", "you're home!!"] },
    fox: { name: "Fox", icon: "🦊", colors: ["#fb8b4b", "#fff5ec", "#4a2b22"], ears: "fox", back: tail("#fb8b4b", "M76 78c24 4 26-26 14-34 2 14-8 18-16 20Z") + '<path class="lunar-tail" fill="#fff5ec" d="M94 54c0-5-2-8-4-10 1 6-1 10-4 13Z"/>', snack: "🫐", says: ["yip!", "*sly grin*", "what does it say"] },
    bear: { name: "Bear", icon: "🐻", colors: ["#b98058", "#ecd0b3", "#7d4f31"], ears: "bear", snack: "🍯", says: ["bear hug?", "is it winter yet", "rawr (soft)"] },
    polarbear: { name: "Polar Bear", icon: "🐻‍❄️", colors: ["#f4f9fd", "#ffffff", "#a9c4d8"], ears: "bear", snack: "🐟", says: ["brr", "nice and chilly", "snow day!"] },
    panda: { name: "Panda", icon: "🐼", colors: ["#fdfdfd", "#ffffff", "#2f2f3a"], ears: "bear", front: '<g fill="#2f2f3a"><ellipse cx="36" cy="57" rx="10" ry="11" transform="rotate(18 36 57)"/><ellipse cx="64" cy="57" rx="10" ry="11" transform="rotate(-18 64 57)"/></g>', snack: "🎋", says: ["*rolls over*", "bamboo time", "snack?"] },
    hamster: { name: "Hamster", icon: "🐹", colors: ["#f6c58f", "#fffaf2", "#d18f55"], ears: "mouse", front: '<g fill="#fffaf2"><circle cx="30" cy="68" r="11"/><circle cx="70" cy="68" r="11"/></g>', snack: "🌻", says: ["*stuffs cheeks*", "squeak", "wheel?"] },
    frog: { name: "Frog", icon: "🐸", colors: ["#8fdc7c", "#e4fbd8", "#5bab4c"], back: '<g fill="#8fdc7c"><circle cx="35" cy="38" r="13"/><circle cx="65" cy="38" r="13"/></g>', snack: "🪰", says: ["ribbit", "it is wednesday", "*boing*"] },
    duck: { name: "Duckling", icon: "🐥", colors: ["#ffe066", "#fff3b8", "#ff9f43"], beak: true, back: wings("#ffd23f"), front: '<path d="M50 30c-2-8 4-12 8-9-4 1-5 5-4 9Z" fill="#ffd23f"/>', snack: "🍞", says: ["quack", "peep peep", "follow me!"] },
    penguin: { name: "Penguin", icon: "🐧", colors: ["#3d4b68", "#ffffff", "#ff9f43"], beak: true, back: wings("#33405a"), front: "", snack: "🐟", says: ["*waddle*", "noot", "slide!"] },
    owl: { name: "Owl", icon: "🦉", colors: ["#a98467", "#f0dfca", "#6f4e37"], ears: "cat", beak: true, back: wings("#8d6b51"), front: '<g fill="#fff8ee"><circle cx="37" cy="58" r="13"/><circle cx="63" cy="58" r="13"/></g>', snack: "🫐", says: ["hoo", "you're up late", "who?"] },
    axolotl: { name: "Axolotl", icon: "🩷", colors: ["#ffb7d5", "#ffe6f1", "#f06fa4"], back: '<g class="lunar-tail" stroke="#f06fa4" stroke-width="5" stroke-linecap="round"><path d="M20 50 6 40M18 60H4M20 68 7 76M80 50l14-10M82 60h14M80 68l13 8"/></g>', snack: "🦐", says: ["blub", ":D", "*happy gills*"] },
    bat: { name: "Bat", icon: "🦇", colors: ["#6b5b8e", "#a497c4", "#44386180"], ears: "fox", back: '<path class="lunar-wing" fill="#4a3d6b" d="M24 60C8 38-2 52 0 70c6-4 8-3 10 2 4-5 8-4 10 1ZM76 60c16-22 26-8 24 10-6-4-8-3-10 2-4-5-8-4-10 1Z"/>', front: '<path fill="#fff" d="m45 71 2 5 2-5Zm6 0 2 5 2-5Z"/>', snack: "🍓", says: ["eep!", "hang out?", "night shift"] },
    dragon: { name: "Baby Dragon", icon: "🐲", colors: ["#7dd3a8", "#e3fbe9", "#f6a03d"], back: wings("#4fae82") + tail("#7dd3a8"), front: '<g fill="#f6a03d"><path d="m36 36-5-14 13 9ZM64 36l5-14-13 9Z"/></g>', snack: "🌶️", says: ["*tiny roar*", "smol fire", "this is my hoard"] },
    reindeer: { name: "Reindeer", icon: "🦌", colors: ["#b98058", "#f3dfc6", "#7a4e30"], ears: "floppy", back: '<g fill="none" stroke="#7a4e30" stroke-width="4" stroke-linecap="round"><path d="M38 34 28 14M33 24l-11-2M62 34l10-20M67 24l11-2"/></g>', front: '<circle cx="50" cy="66" r="6" fill="#ef4444"/><circle cx="48" cy="64" r="2" fill="#fff" opacity=".7"/>', snack: "🥕", says: ["*jingles*", "is it christmas?", "up up and away"] },
    snowman: { name: "Snowman", icon: "⛄", colors: ["#ffffff", "#ffffff", "#8fb3cc"], back: '<g stroke="#7a4e30" stroke-width="3" stroke-linecap="round"><path d="M18 62 4 50M8 53l-5 2M82 62l14-12M92 53l5 2"/></g>', front: '<path fill="#fb8b3c" d="M50 62 66 67 50 69Z"/><path d="M22 80q28 12 56 0l-2 9q-26 10-52 0Z" fill="#ef4444"/>', snack: "🍦", says: ["stay cool", "don't hug too long", "brrrilliant"] },
    pumpkin: { name: "Pumpkin", icon: "🎃", colors: ["#fb923c", "#fdba74", "#c2570c"], back: '<path fill="#4d7c0f" d="M46 34c0-10 2-14 9-15l3 5c-4 1-4 5-4 10Z"/>', front: '<g fill="none" stroke="#c2570c" stroke-width="2.500" opacity=".5"><path d="M34 38q-10 26 0 50M66 38q10 26 0 50"/></g>'.replace(".500", ".5"), snack: "🍬", says: ["boo?", "trick or treat", "i'm gourd"] },
    ghost: { name: "Ghost", icon: "👻", colors: ["#f5f3ff", "#ffffff", "#c4b5fd"], body: "M50 24c20 0 32 14 32 34v32l-11-7-10 8-11-8-11 8-10-8-11 7V58c0-20 12-34 32-34Z", snack: "🍬", says: ["boo!", "*floats*", "i'm new at this"] },
    mushroom: { name: "Mushroom", icon: "🍄", colors: ["#fff3e2", "#fffaf2", "#ef4444"], front: '<path fill="#ef4444" d="M8 46C10 22 28 12 50 12s40 10 42 34c-20 8-64 8-84 0Z"/><g fill="#fff"><circle cx="30" cy="32" r="6"/><circle cx="54" cy="22" r="5"/><circle cx="72" cy="36" r="6"/></g>', snack: "💧", says: ["fun guy here", "*spores*", "shady spot"] },
    strawberry: { name: "Strawberry", icon: "🍓", colors: ["#fb6f84", "#ff9aa9", "#16a34a"], body: "M50 32c24-6 36 8 30 28-5 17-20 32-30 34-10-2-25-17-30-34-6-20 6-34 30-28Z", front: '<path fill="#22a350" d="M50 36c-6 6-16 6-22 0 6-2 10-6 12-6-2-4 0-8 4-10l6 6 6-6c4 2 6 6 4 10 2 0 6 4 12 6-6 6-16 6-22 0Z"/><g fill="#ffe08a"><circle cx="30" cy="72" r="1.6"/><circle cx="70" cy="72" r="1.6"/><circle cx="50" cy="84" r="1.6"/><circle cx="40" cy="80" r="1.6"/><circle cx="60" cy="80" r="1.6"/></g>', snack: "🥛", says: ["berry nice", "sweet!", "don't eat me"] },
    slime: { name: "Slime", icon: "🟢", colors: ["#7ee8b5", "#b9f7d8", "#34b37c"], body: "M50 34c26 0 36 24 36 42 0 11-10 14-36 14S14 87 14 76c0-18 10-42 36-42Z", front: '<ellipse cx="34" cy="48" rx="8" ry="5" fill="#fff" opacity=".6" transform="rotate(-28 34 48)"/>', snack: "🍮", says: ["*blorp*", "squish", "jiggle jiggle"] },
    bee: { name: "Bumblebee", icon: "🐝", colors: ["#ffd34d", "#ffeaa0", "#3b2f1a"], back: '<g class="lunar-wing" fill="#e0f2fe" opacity=".9"><ellipse cx="22" cy="42" rx="17" ry="12" transform="rotate(28 22 42)"/><ellipse cx="78" cy="42" rx="17" ry="12" transform="rotate(-28 78 42)"/></g><path d="M40 34 34 20M60 34l6-14" stroke="#3b2f1a" stroke-width="3" stroke-linecap="round"/>', front: '<g stroke="#3b2f1a" stroke-width="6" stroke-linecap="round" opacity=".85"><path d="M33 41q17-7 34 0M29 86q21 7 42 0"/></g>', snack: "🌼", says: ["bzz", "bee kind", "pollen break"] },
    cloud: { name: "Cloud", icon: "☁️", colors: ["#f3f9ff", "#ffffff", "#a9cdec"], body: "M28 88a18 18 0 0 1-4-35 20 20 0 0 1 32-17 17 17 0 0 1 24 19 17 17 0 0 1-4 33Z", snack: "💧", says: ["*drifts*", "sunny in here", "chance of cuddles"] },
    moon: { name: "Little Moon", icon: "🌙", colors: ["#fdf3c7", "#fffbe6", "#d9c88a"], front: '<g fill="#d9c88a" opacity=".5"><circle cx="28" cy="50" r="5"/><circle cx="72" cy="46" r="4"/><circle cx="66" cy="82" r="5"/></g>', snack: "✨", says: ["*glows*", "goodnight", "one small step"] },
    star: { name: "Star", icon: "⭐", colors: ["#ffe27a", "#fff3bf", "#f2b632"], body: "M50 14c5 0 8 15 13 20s22 5 24 11-12 15-15 21 5 22 0 26-17-7-22-7-17 11-22 7 3-20 0-26S11 51 13 45s19-6 24-11 8-20 13-20Z", snack: "🍯", says: ["make a wish", "twinkle", "you're the star"] },
    alien: { name: "Alien", icon: "👽", colors: ["#a5f3a0", "#d5fbd2", "#4f9d5b"], back: '<g stroke="#4f9d5b" stroke-width="3" stroke-linecap="round"><path d="M38 34 30 16M62 34l8-18"/></g><g fill="#f9a8d4"><circle cx="30" cy="15" r="5"/><circle cx="70" cy="15" r="5"/></g>', snack: "🛸", says: ["take me to your admin", "beep", "earth is loud"] },
    flame: { name: "Little Flame", icon: "🔥", colors: ["#ff9b54", "#ffe08a", "#ef5b3c"], body: "M52 8c8 16 32 28 32 56a34 34 0 0 1-68 0c0-15 9-21 13-31 4 6 6 9 11 11 0-14 4-26 12-36Z", snack: "🪵", says: ["crackle", "warm hugs", "it's lit"] }
};

const EARS: Record<string, (c: string, inner: string) => string> = {
    cat: (c, i) => `<path fill="${c}" d="M20 52 24 20 46 36ZM80 52 76 20 54 36Z"/><path fill="${i}" d="m27 42 1-14 11 9ZM73 42l-1-14-11 9Z"/>`,
    fox: (c, i) => `<path fill="${c}" d="M16 52 18 12 46 36ZM84 52 82 12 54 36Z"/><path fill="${i}" d="m18 24 0-12 10 9ZM82 24V12l-10 9Z"/>`,
    bunny: (c, i) => `<g class="lunar-ears"><ellipse cx="37" cy="22" rx="9" ry="22" fill="${c}" transform="rotate(-8 37 22)"/><ellipse cx="63" cy="22" rx="9" ry="22" fill="${c}" transform="rotate(8 63 22)"/><ellipse cx="37" cy="24" rx="4" ry="15" fill="${i}" transform="rotate(-8 37 24)"/><ellipse cx="63" cy="24" rx="4" ry="15" fill="${i}" transform="rotate(8 63 24)"/></g>`,
    bear: (c, i) => `<circle cx="26" cy="38" r="11" fill="${i}"/><circle cx="74" cy="38" r="11" fill="${i}"/><circle cx="26" cy="38" r="5" fill="${c}"/><circle cx="74" cy="38" r="5" fill="${c}"/>`,
    mouse: (c, i) => `<circle cx="26" cy="36" r="10" fill="${c}"/><circle cx="74" cy="36" r="10" fill="${c}"/><circle cx="26" cy="36" r="5" fill="${i}"/><circle cx="74" cy="36" r="5" fill="${i}"/>`,
    floppy: (_, i) => `<g class="lunar-ears"><path fill="${i}" d="M28 40C10 36 6 60 14 68c10-2 14-14 16-22ZM72 40c18-4 22 20 14 28-10-2-14-14-16-22Z"/></g>`
};

export const HATS: Record<string, [string, string]> = {
    none: ["No hat", ""],
    santa: ["🎅 Santa hat", '<path fill="#ef4444" d="M28 36C32 14 54 8 78 24c-8-2-10 2-10 12Z"/><rect x="24" y="31" width="50" height="9" rx="4.500" fill="#fff"/><circle cx="79" cy="25" r="6" fill="#fff"/>'.replace(".500", ".5")],
    bow: ["🎀 Bow", '<path fill="#f472b6" d="M50 30 30 18v24ZM50 30l20-12v24Z"/><circle cx="50" cy="30" r="6" fill="#ec4899"/>'],
    crown: ["👑 Crown", '<path fill="#fbbf24" d="m28 36-4-22 14 11 12-15 12 15 14-11-4 22Z"/><circle cx="50" cy="28" r="3" fill="#ef4444"/>'],
    witch: ["🧙 Witch hat", '<ellipse cx="50" cy="36" rx="36" ry="7" fill="#3b2a5c"/><path fill="#4c3575" d="M32 35C40 26 44 8 62 4c-5 7 2 20 6 31Z"/><path d="M33 31q17 7 34 0" stroke="#fb923c" stroke-width="5" fill="none"/>'],
    flower: ["🌸 Flower", '<g transform="translate(70 32)"><g fill="#fbcfe8"><circle cy="-8" r="6"/><circle cx="8" cy="-2" r="6"/><circle cx="5" cy="7" r="6"/><circle cx="-5" cy="7" r="6"/><circle cx="-8" cy="-2" r="6"/></g><circle r="5" fill="#fbbf24"/></g>'],
    party: ["🥳 Party hat", '<path fill="#67e8f9" d="M34 37 52 4l16 33Z"/><path d="m42 22 18 3M38 31l27 2" stroke="#f472b6" stroke-width="4"/><circle cx="52" cy="5" r="5" fill="#fde047"/>'],
    beanie: ["🧣 Beanie", '<path fill="#60a5fa" d="M26 36c0-32 48-32 48 0Z"/><rect x="22" y="31" width="56" height="10" rx="5" fill="#bfdbfe"/><circle cx="50" cy="10" r="6" fill="#fff"/>'],
    headphones: ["🎧 Headphones", '<path d="M18 56C16 14 84 14 82 56" fill="none" stroke="#475569" stroke-width="6"/><rect x="10" y="50" width="14" height="20" rx="7" fill="#f472b6"/><rect x="76" y="50" width="14" height="20" rx="7" fill="#f472b6"/>'],
    halo: ["😇 Halo", '<ellipse cx="50" cy="12" rx="22" ry="6" fill="none" stroke="#fde68a" stroke-width="5"/>'],
    sprout: ["🌱 Sprout", '<path d="M50 36V22" stroke="#22a350" stroke-width="4" stroke-linecap="round"/><path fill="#4ade80" d="M50 24C36 24 32 12 34 8c12 0 17 6 16 16ZM50 24c12 0 17-8 16-14-10 0-16 5-16 14Z"/>']
};

const ROUND = "M50 32c24 0 36 15 36 33S72 92 50 92 14 83 14 65s12-33 36-33Z";

export function drawPet(kind: string, hat = "none", id = kind) {
    const pet = PETS[kind] ?? PETS.bunny;
    const [body, belly, detail] = pet.colors;
    const shape = pet.body ?? ROUND;
    return `<svg viewBox="-6 -12 112 112" aria-hidden="true"><defs><radialGradient id="pet-${id}" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></radialGradient></defs>
<ellipse class="lunar-shadow" cx="50" cy="94" rx="30" ry="4" fill="#000" opacity=".22"/>
<g class="lunar-body">${pet.back ?? ""}${pet.ears ? EARS[pet.ears](body, detail) : ""}
<g fill="${detail}"><ellipse cx="36" cy="91" rx="9" ry="5"/><ellipse cx="64" cy="91" rx="9" ry="5"/></g>
<path d="${shape}" fill="${body}"/>${pet.body ? "" : `<ellipse cx="50" cy="78" rx="20" ry="14" fill="${belly}"/>`}<path d="${shape}" fill="url(#pet-${id})"/>${pet.front ?? ""}
<g class="lunar-face"><g class="lunar-eyes"><g fill="#262335"><ellipse cx="37" cy="58" rx="5.6" ry="7"/><ellipse cx="63" cy="58" rx="5.6" ry="7"/></g><g fill="#fff"><circle cx="39" cy="55" r="2.4"/><circle cx="65" cy="55" r="2.4"/><circle cx="35.5" cy="61" r="1.1"/><circle cx="61.5" cy="61" r="1.1"/></g></g>
<g class="lunar-happy" fill="none" stroke="#262335" stroke-width="3" stroke-linecap="round"><path d="M31 60q6-8 12 0M57 60q6-8 12 0"/></g>
<g fill="#ff7fa8" opacity=".5"><ellipse cx="27" cy="68" rx="5" ry="3.2"/><ellipse cx="73" cy="68" rx="5" ry="3.2"/></g>
${pet.beak ? '<path fill="#ff9f43" d="M43 65q7-4 14 0-7 9-14 0Z"/>' : '<path d="M44 66q3 4 6 0 3 4 6 0" fill="none" stroke="#262335" stroke-width="2.2" stroke-linecap="round"/>'}</g>
<g class="lunar-hat">${HATS[hat]?.[1] ?? ""}</g></g></svg>`;
}
