/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { allRows, isLater, isMoving, isOpen, onClose, rowOf } from "./later";
import { SOURCES } from "./sources.data";
import type { Scene } from "./scenes";

export type Group = "Fatal" | "Made by me" | "Dark" | "Crimson" | "Melancholic" | "Fantasy" | "Celestial" | "Dreamy" | "Cinematic" | "Cyberpunk" | "Winter" | "Scenery" | "Animals" | "Cute" | "Abstract" | "Minimal";
export interface Theme {
    id: string;
    name: string;
    /** The shape that stands for it, from lunarMotifs. It's on the home button and in the startup animation */
    mark: string;
    group: Group;
    blurb: string;
    /** Three accent colors. The first two make every gradient, the third is a highlight */
    accent: [string, string, string];
    /** Behind everything, panels, raised parts */
    surface: [string, string, string];
    text: string;
    muted: string;
    light?: true;
    /** Shows its drawn scene when it has no picture */
    drawn?: true;
    layout: "islands" | "glass" | "outline" | "pixel" | "bubbles" | "paper" | "neon" | "velvet" | "gilded" | "crystal" | "brutal" | "terminal" | "chrome";
    /** How whatever is open or selected is marked */
    select: "pill" | "ring" | "bracket" | "underline" | "double" | "notch" | "invert" | "fade" | "plate";
    /** Decoration along the top edge of the chat panel */
    trim: "none" | "scallop" | "drip" | "icicle" | "stripe" | "stitch" | "zigzag" | "lace" | "blooms" | "thorns" | "beads" | "arches";
    pattern: "stars" | "dots" | "hearts" | "waves" | "clouds" | "snow" | "plain";
    /** The picture or video this theme was made to match */
    picture?: string;
    /** The drawn picture behind everything, if you turn those on */
    scene: Scene;
    edge: string;
    /** What floats by, from lunarMotifs, and how it moves */
    drift: [string[], "fall" | "rise" | "float" | "twinkle"];
    intro: "eclipse" | "bloom" | "curtain" | "fall" | "glitch" | "rise";
    font?: string;
}

const t = (
    id: string, name: string, mark: string, group: Group, blurb: string,
    accent: string, surface: string, text: string, muted: string,
    layout: Theme["layout"], trim: Theme["trim"], pattern: Theme["pattern"], scene: Scene, edge: string,
    motifs: string, move: Theme["drift"][1], intro: Theme["intro"], extra: Partial<Theme> = {}
): Theme => ({
    id, name, mark, group, blurb,
    accent: accent.split(" ") as Theme["accent"], surface: surface.split(" ") as Theme["surface"],
    text, muted, layout, select: "pill", trim, pattern, scene, edge, drift: [motifs.split(" "), move], intro, ...extra
});

/** Backgrounds that move. Every other picture is a still */
const MOVING = new Set("wgarou521 kazumasatov2 vladilenamilizev4 thesuperpeacebusv10 shov12 arriettyv13 astav15 sayakisaragiv16 seishironagiv19 seishironagiv20 brolyv22 atsushiandkyokav26 tuesdayv29 caroleandtuesdayv31 carolev32 chikafujiwarav34 honamiichinosev36 kiyotakaayanokojv40 kiyotakaayanokojv41 hirov45 zerotwov46 gokuv51 natsudragneelv54 natsudragneelv180 shoyohinatav55 shoyohinatav70 gintokisakatav61 mafuyusatov62 mafuyusatov63 goblinslayerv64 kirukov71 kyokohoriv73 eruchitandav74 yuihirasawav81 azusanakanov83 kaguyashinomiyav85 kafkahibinov87 tohruv89 shoukokomiv90 meguminv91 kleinmorettiv93 chisatonishikigiv100 chisatonishikigiv101 madokaandhomurav102 meliodasv104 michikov107 roxymigurdiav108 nyankosenseiv115 schwidolav117 roronoazorov122 roronoazorov124 monkeydluffyv123 monkeydluffyv184 portgasdacev125 trafalgarlawv127 whitebeardv130 charizardv135 ponyoandsosukev136 osaragiv144 escanorv145 anyaandbondv148 mahirushiinav149 jinshiv150 vanitasv151 thegardenintherav155 elizabethlionesv159 ichigomomomiyav161 taigaaisakav165 takitachibanav172 meiandtotorov185 meiandtotorov187 windowtabby graydrops highfloor citytide toyroom desklamp farfireworks wisteriatree paintedclouds twomoons slowjellies fogbranches fireflywoods bamboolantern snowtemple quietpond moonfence latesunflowers owlhouse roseshadow redroses greenaurora bunnyfactory heavysnow moonsnow smallmoon whiteforest sakuraline neonblocks undertree redlake cloudmoon bluebells koicrowd stormcourt pinerain autumnlight farwolf snowfox bluebutterfly snowcabin autumnroom fallenleaves yellowlane lavender sunflowersky petaltrain bluenebula desertstars openstars rakka ginko phos meadowsword midnightblade nightsmoke rainwindow petalpond mossgarden raindistrict sunshower redtrain platform oldcrossing trainwindow lasttram blueroom quietroom moonroom mistwood ruralstation rainbench pavilion noodlestand autumnumbrella ashlilies nightblossoms moonclouds blossomcanal bluebellhill fireflydock mapleleaf koipond clearstream eaves raincabin undersea clearwater gothicdoll abovemoon moonblossoms higanbana moonsea endofeva purplerain hibana yoruichi nelliel tsaritsa fishwindow skywhales fireworks starryeyes letterwriter hoodedshade nightdrive fatalmoon pumpkinwitch catpaw circlewitch fireflygrass autumntemple nightblossom spiral wetcrossing lanternrise meteorfall starsilhouette".split(" "));
export const kindOf = ({ picture }: Theme) => !picture ? "plain" : MOVING.has(picture) || isMoving(picture) ? "moving" : "still";

// Fonts that come with Windows, so nothing has to be downloaded
export const ROUND = "'Nunito','Quicksand','Segoe UI Rounded','Segoe UI',sans-serif";
export const MONO = "'Cascadia Mono','Consolas',monospace";
export const SERIF = "'Georgia','Cambria',serif";
export const BOOK = "'Constantia','Cambria',serif";
export const ENGRAVED = "'Palatino Linotype','Book Antiqua','Georgia',serif";
export const NARROW = "'Bahnschrift','Segoe UI',sans-serif";
export const HUMANIST = "'Candara','Segoe UI',sans-serif";
export const CLASSIC = "'Tahoma','Verdana',sans-serif";

export const THEMES: Theme[] = [
    // Fatal
    t("fatal", "Fatal", "katana", "Fatal", "The house theme. A girl on dark water under a broken red moon, with stars, petals and ripples that never stop moving. Coal black, bone white and one arterial red, thorns along the chat and a hard, narrow typeface.", "#e0233f #8c8387 #efe9e4", "#070607 #100e10 #1c191c", "#f3efec", "#a59ea1", "outline", "thorns", "plain", "wire", "", "petal thorn slash", "fall", "glitch", { font: NARROW, picture: "fatalmoon", drawn: true, select: "notch" }),
    // Dark
    t("whitelilies", "Ken Kaneki — Tokyo Ghoul", "lily", "Dark", "Kaneki stands in a field of white lilies under a black sky. The interface keeps to bone white, ash green and near-black, with soft velvet panels, a serif face and lilies falling slowly behind the chat.", "#f3f4f1 #8fa08a #dfe6da", "#040504 #0d0f0d #1b1e1b", "#eceeea", "#969c93", "velvet", "none", "plain", "meadow", "breathe", "lily dot spark", "fall", "fall", { font: SERIF, picture: "lilies", select: "fade" }),
    // Crimson
    t("spiderlilies", "Rize and Kaneki — Tokyo Ghoul", "lily", "Crimson", "A red spider lily field that runs to the horizon. Faded crimson and dusty violet sit on dark wine, with see-through panels and petals that drift down like the ones in the scene.", "#e2564a #8b6bb1 #f6d9d5", "#170b0b #241313 #3a1f1e", "#f9ebe8", "#b99591", "glass", "none", "plain", "blossom", "wave", "petal dot", "fall", "fall", { font: BOOK, picture: "spiderlilies", select: "underline" }),
    // Celestial
    t("starryeyes", "Ai Hoshino — Oshi no Ko", "star", "Celestial", "Ai's star-shaped pupils, framed by her hands in stage violet. Pink and purple light, very round message bubbles, a string of beads over the chat and small stars rising. The background moves.", "#f0a6f5 #8b6cf0 #ffd9f7", "#160a2c #221242 #361f62", "#f8eaff", "#b195d3", "bubbles", "beads", "stars", "stage", "rainbow", "star spark", "rise", "bloom", { font: ROUND, picture: "starryeyes", select: "pill" }),
    // Cinematic
    t("fireworksfortwo", "Marin and Gojo — My Dress-Up Darling", "spark", "Cinematic", "Two people in yukata watching summer fireworks. Warm gold and burnt orange on a night-blue black, double gold frames and sparks that rise the way the fireworks do. The background moves.", "#ffc27a #d9772f #fff0d2", "#0a0a10 #14141d #24232f", "#fdf1e2", "#ab9d8d", "gilded", "none", "stars", "fireworks", "twin", "spark dot", "rise", "bloom", { font: BOOK, picture: "fireworks", select: "plate" }),
    // Winter
    t("kimono", "Koyuki and Akaza — Demon Slayer", "flake", "Winter", "Koyuki holds Akaza in rose-colored light. Everything outside that light is nearly black plum, so pink is saved for what matters: links, buttons and whatever is open.", "#f373ae #a93468 #ffd3e6", "#12040c #210a17 #3a142a", "#ffe9f3", "#c48ca8", "velvet", "none", "plain", "blossom", "flow", "petal flake", "fall", "bloom", { font: SERIF, picture: "kimono", select: "fade" }),
    // Fantasy
    t("wonderland", "Alice Liddell — Alice: Madness Returns", "key", "Fantasy", "A pencil-grey castle and Alice in her striped stockings. A light theme with no color at all, thin drawn outlines and a storybook serif. The Vorpal Blade in the corner is part of the picture.", "#5c6069 #8d929c #2a2c31", "#dfe1e4 #eff0f2 #ffffff", "#26282c", "#656971", "outline", "none", "plain", "castle", "draw", "heart diamond dot", "float", "curtain", { light: true, font: SERIF, picture: "wonderland", select: "underline" }),
    // Crimson
    t("allin", "Yumeko Jabami — Kakegurui", "spade", "Crimson", "Yumeko leans over Ryota as the bet is called. Card-table red and black with bright white, double frames like the back of a playing card, and the four suits falling behind the panels.", "#ec3b40 #8d131b #ffffff", "#0b0203 #1a0608 #330d11", "#ffeceb", "#c08786", "gilded", "none", "plain", "silk", "draw", "spade heart club diamond", "fall", "curtain", { font: ENGRAVED, picture: "allin", select: "double" }),
    // Dreamy
    t("springspread", "Kaori Miyazono — Your Lie in April", "note", "Dreamy", "Kaori with her arms wide under the cherry trees. Blossom pink, straw gold and school-uniform blue on warm white, hanging blossoms along the chat, and petals mixed with notes from her violin.", "#c07982 #eab84f #9fc7e8", "#ffe9e6 #fff6f3 #ffffff", "#523a3c", "#83646c", "glass", "blooms", "plain", "blossom", "wave", "petal note", "fall", "fall", { light: true, font: HUMANIST, picture: "spring", select: "ring" }),
    // Scenery
    t("lilypond", "Frieren — Frieren: Beyond Journey's End", "lily", "Scenery", "Frieren floats among koi and water lilies. Deep pond teal with a little lotus pink, panels with cut corners like still glass, and bubbles rising past them.", "#5fd0c8 #3f8f9f #f3a5cf", "#04191c #0a2529 #15383d", "#dff6f4", "#84acad", "crystal", "none", "waves", "waves", "flow", "lily bubble", "float", "rise", { font: BOOK, picture: "lilypond", select: "notch" }),
    // Dark
    t("goldchain", "Misa Amane — Death Note", "cross", "Dark", "Misa in candle colors with her cross on its chain. Amber, dried-blood red and warm brown, a lace edge on the chat and double gilt frames. The most gothic of the character themes.", "#e0a45c #c2272d #f6dcb8", "#110705 #1d0e0a #321b13", "#f8e8d8", "#b08d78", "gilded", "lace", "plain", "castle", "draw", "cross rose", "float", "curtain", { font: SERIF, picture: "goldchain", select: "double" }),
    // Cinematic
    t("letterwriter", "Violet Evergarden — Violet Evergarden", "quill", "Cinematic", "Violet rests in the forest light with her emerald brooch. Moss, brass and one clear green taken from the brooch, framed like stationery, with leaves drifting by. The background moves.", "#b9d66b #d9c27a #5fbf9a", "#10160a #1a2211 #2a351c", "#f3f6e2", "#a3ad85", "gilded", "none", "plain", "forest", "run", "leaf feather", "float", "rise", { font: ENGRAVED, picture: "letterwriter", select: "plate" }),
    // Dark
    t("hoodedshade", "Shadow — The Eminence in Shadow", "eye", "Dark", "Cid as Shadow, hood up, gold trim on black. Cold blue does the lighting and gold marks what is important. Tight corners, a condensed typeface and almost no decoration. The background moves.", "#2fc3e8 #e0a93f #a8f0ff", "#020a12 #071521 #112738", "#dff5fc", "#7699ab", "neon", "none", "plain", "circuit", "twin", "dot spark", "rise", "glitch", { font: NARROW, picture: "hoodedshade", select: "bracket" }),
    // Fantasy
    t("rainfox", "Ahri in the Rain — League of Legends", "drop", "Fantasy", "Ahri crouched in a storm with her orb burning blue. Midnight blue and spirit-fire with a single coral accent, faceted panels, and thin rain falling behind them.", "#7fa8ff #3a55c9 #ff6a5a", "#050817 #0c1129 #182046", "#e6ecff", "#8c9acb", "crystal", "none", "plain", "rainy", "run", "streak drop", "fall", "eclipse", { font: NARROW, picture: "rainfox", select: "notch" }),
    // Crimson
    t("redleaffox", "Ahri in Autumn — League of Legends", "maple", "Crimson", "Ahri's white tails among crimson maples. Dusty rose and deep garnet with one ice-blue note from her orb, soft velvet shading and maple leaves coming down.", "#f0a7ad #a3283c #bfe4ff", "#13060a #230d14 #3b1821", "#ffeef0", "#c3969d", "velvet", "none", "plain", "leaves", "wave", "maple leaf", "fall", "fall", { font: SERIF, picture: "redleaffox", select: "fade" }),
    // Fantasy
    t("goldfox", "K/DA Ahri — League of Legends", "butterfly", "Fantasy", "Ahri's gold K/DA look, all silk and firelight. Champagne and bronze on dark umber with a cool mint highlight, gilded double frames and butterflies drifting through.", "#f5d08a #b97a35 #a8efe0", "#0f0b06 #1c150c #322617", "#fff4de", "#b8a27d", "gilded", "none", "plain", "butterflies", "twin", "butterfly spark", "float", "bloom", { font: ENGRAVED, picture: "goldfox", select: "plate" }),
    // Abstract
    t("shattered", "Three Ahris — League of Legends", "gem", "Abstract", "Three versions of Ahri behind a pane of broken glass. Violet, electric blue and stage gold, with corners cut at an angle to match the shards.", "#b58cff #4fb6e8 #f3cf7d", "#070814 #10122a #1f2247", "#f0edff", "#9c9ac8", "crystal", "none", "stars", "stage", "rainbow", "spark heart", "twinkle", "glitch", { font: NARROW, picture: "shattered", select: "notch" }),
    // Dreamy
    t("lilybed", "Kafka — Honkai: Star Rail", "lily", "Dreamy", "Kafka asleep in red spider lilies. Plum and orchid with petals in the same red as the flowers, heavy velvet panels and a quiet serif.", "#e66a86 #7d3f86 #ffc2c8", "#120811 #210f1f #391b35", "#ffecf1", "#bb94ab", "velvet", "none", "plain", "blossom", "flow", "petal lily", "fall", "fall", { font: SERIF, picture: "lilybed", select: "fade" }),
    // Fantasy
    t("streamfox", "Fugue — Honkai: Star Rail", "wave", "Fantasy", "Fugue beside rushing water, all red ribbon and pale tails. Coral and river blue on a dark mulberry base, floating panels, and blossoms carried downstream.", "#ef6a72 #7fcbe6 #f6b9d3", "#110a12 #1f131f #352335", "#fff0f1", "#b89ba6", "islands", "none", "plain", "waves", "run", "petal drop", "fall", "bloom", { font: HUMANIST, picture: "streamfox", select: "ring" }),
    // Cinematic
    t("poolside", "Reze — Chainsaw Man", "wave", "Cinematic", "Reze reaching out of the school pool at night. One color family, from ink to pool-light blue, on glass panels that let the water glow through. Bubbles rise slowly behind them.", "#5cc4ff #1c6fd6 #d6f1ff", "#020814 #071327 #0f2447", "#e4f3ff", "#7e9dc4", "glass", "none", "waves", "waves", "wave", "bubble dot", "rise", "eclipse", { font: NARROW, picture: "poolside", select: "ring" }),
    // Cyberpunk
    t("nightdrive", "Night Drive", "drop", "Cyberpunk", "A red sports car stopped on a wet street. Tail-light red against cold teal, tight neon-edged panels and thin rain. The background moves.", "#f0574e #57b3b8 #ffd6c9", "#060a0e #0e151b #1a242d", "#e8eef1", "#8b9ba5", "neon", "none", "plain", "city", "twin", "streak drop", "fall", "glitch", { font: NARROW, picture: "nightdrive", select: "bracket" }),
    // Dark
    t("swords", "Field of Swords", "blade", "Dark", "Rows of planted swords on a road at night, drawn in black and white. Steel greys only, hairline outlines, and nothing floating past but the odd glint.", "#d5dbe6 #7d879a #ffffff", "#050506 #0e0f12 #1b1d22", "#e6e9ef", "#8d93a0", "outline", "none", "plain", "silk", "draw", "dot spark", "twinkle", "eclipse", { font: NARROW, picture: "swords", select: "bracket" }),
    // Dreamy
    t("cloudblue", "Cloud Pigtails", "cloud", "Dreamy", "Baby-blue pigtails, white bows and two small rabbits. A light theme in powder blue and lilac with one pink accent, a lace edge and very round bubbles.", "#6a8dc0 #b7a6ef #f6b6d2", "#dfeafb #f2f7ff #ffffff", "#34486b", "#5a6f92", "bubbles", "lace", "hearts", "clouds", "flow", "cloud heart", "float", "bloom", { light: true, font: ROUND, picture: "cloudblue", select: "pill" }),
    // Cute
    t("kittennap", "Kitten Nap", "cat", "Cute", "Fast asleep under a pile of plush cats. Pale periwinkle and butter yellow on white, scalloped edges, and slow paw prints and moons.", "#648ed3 #c3a9ee #fbd38d", "#e3eafa #f5f8ff #ffffff", "#354468", "#5e6d91", "bubbles", "scallop", "clouds", "paws", "breathe", "paw moon", "rise", "bloom", { light: true, font: ROUND, picture: "kittennap", select: "pill" }),
    // Minimal
    t("silhouettes", "Silhouettes", "spark", "Minimal", "Two shadows against falling light. Blue-grey from end to end, clear panels with a bright edge, and streaks that fall in the same direction as the picture.", "#c2cede #5f7187 #eef3f8", "#040608 #0b0f14 #181e27", "#e4eaf1", "#8795a6", "glass", "none", "stars", "rainy", "breathe", "streak spark", "fall", "eclipse", { font: HUMANIST, picture: "silhouette", select: "fade" }),
    // Celestial
    t("moontree", "Moon Tree", "moon", "Celestial", "A pale blue tree standing in water in front of a full moon. Moonlit blues on navy, cut-corner panels and small lights that come and go like reflections.", "#93c2ff #4a77cf #eaf3ff", "#060d1f #0d1733 #1a2850", "#e8f1ff", "#8ea6d0", "crystal", "none", "stars", "waves", "breathe", "spark flake", "twinkle", "eclipse", { font: BOOK, picture: "moontree", select: "notch" }),
    // Melancholic
    t("violetglasses", "Violet Glasses", "book", "Melancholic", "Purple hair and glasses in warm afternoon light. A light theme on cream paper, grape for actions and caramel for small touches, flat and quiet.", "#8558b3 #c98852 #d9b8ee", "#f3e9dc #fbf5ec #ffffff", "#3a2d46", "#75667c", "paper", "none", "plain", "silk", "run", "dot spark", "float", "rise", { light: true, font: HUMANIST, picture: "violetglasses", select: "underline" }),
    // Animals
    t("foxspring", "Fox Spring", "feather", "Animals", "A white fox beside a still forest pool while a crane lands. Sage and pale straw on deep moss, glass panels, and a feather now and then.", "#cfe3c4 #7f9f8c #f1e3b4", "#0b110e #141d18 #243029", "#eff5ec", "#9fb0a2", "glass", "none", "plain", "forest", "breathe", "feather dot", "float", "fall", { font: BOOK, picture: "foxspring", select: "fade" }),
    // Fantasy
    t("crystaldemon", "Vermeil — Vermeil in Gold", "gem", "Fantasy", "Vermeil with crystal horns, violet hair and a study full of books. Amethyst with a hot pink edge and lamplight gold, on clear glass with crystals drifting up.", "#b79bff #ff7ed0 #f2c879", "#130d1e #211733 #372854", "#f6efff", "#ab9bc9", "glass", "none", "plain", "silk", "flow", "gem spark", "rise", "bloom", { font: HUMANIST, picture: "crystaldemon", select: "ring" }),
    // Dreamy
    t("bluesky", "Elfaria in Blue — Wistoria: Wand and Sword", "sun", "Dreamy", "Elfaria in white robes and gold bands against an empty sky. A bright light theme with one deep sky blue and one gold, and plenty of air around everything.", "#3f8fcf #c9992e #ffe9a8", "#cfe6f7 #ebf5fc #ffffff", "#23405a", "#516f87", "glass", "none", "plain", "clouds", "wave", "feather cloud", "float", "rise", { light: true, font: HUMANIST, picture: "bluesky", select: "ring" }),
    // Fantasy
    t("balcony", "Freya — DanMachi", "crown", "Fantasy", "Freya in a gown of roses above carved screens and crimson curtains. Antique gold, garnet and dark violet, with double frames borrowed from the woodwork.", "#e0b568 #b52a43 #bfe3da", "#0c0a16 #171327 #282140", "#f7efe2", "#a89db0", "gilded", "none", "plain", "castle", "draw", "rose dot", "fall", "curtain", { font: ENGRAVED, picture: "balcony", select: "double" }),
    // Cyberpunk
    t("androidsleep", "Sleeping Android", "gear", "Cyberpunk", "Pale hair among cables and machine arms. Machine grey-green with lichen and one copper light, thin engineered outlines and corner brackets around what is open.", "#d3e0b0 #7e99a8 #f0b27d", "#0a0f12 #131b20 #223038", "#edf3ec", "#95a5a9", "outline", "none", "plain", "circuit", "dash", "bit dot", "float", "glitch", { font: NARROW, picture: "androidsleep", select: "bracket" }),
    // Fantasy
    t("marblesteps", "Elfaria — Wistoria: Wand and Sword", "star", "Fantasy", "Elfaria in gold bands, in a quiet moonlit hall. Glacier blue on royal navy with a small amount of gold, faceted panels and a hard, narrow typeface.", "#9fe3ff #4a86dc #f0c65a", "#06112a #0d1c40 #1a2f60", "#eaf6ff", "#8fabd3", "crystal", "none", "plain", "halo", "flow", "spark dot", "float", "rise", { font: ENGRAVED, picture: "marblesteps", select: "notch" }),
    // Dreamy
    t("lavenderhair", "Quinella — Sword Art Online", "feather", "Dreamy", "Quinella with long violet hair, white feathers and dark stone. Pale lavender on blue-black, deep velvet panels, a serif face and feathers falling past.", "#c9b4ff #7d6fd0 #f4ecff", "#0d0c1c #181631 #2a2650", "#f2eeff", "#a29cc9", "velvet", "none", "plain", "arches", "breathe", "feather spark", "fall", "curtain", { font: SERIF, picture: "lavenderhair", select: "fade" }),
    // Dark
    t("fallencaptain", "Shunsui Kyoraku — Bleach", "blade", "Dark", "Kyoraku rests after the fight with Katen Kyokotsu behind him. Violet and orchid on ink, soft velvet panels, and petals that fall as slowly as the smoke rises.", "#c06be0 #7a5bd6 #f0a9d8", "#07060f #100d1d #1d1833", "#f3eefb", "#a99fc4", "velvet", "none", "plain", "blossom", "run", "petal dot", "fall", "fall", { font: ENGRAVED, picture: "fallencaptain", select: "fade" }),
    // Fantasy
    t("chainlightning", "Medusa — Fate/stay night", "bolt", "Fantasy", "Rider crouched with her chain daggers under a violet storm. Electric magenta against deep blue, glowing edges and bracket corners on whatever is open.", "#d64bff #5a5cff #bfe0ff", "#05041a #0b0929 #171347", "#f0eeff", "#a29fd6", "neon", "none", "plain", "aurora", "run", "spark dot", "rise", "glitch", { font: NARROW, picture: "chainlightning", select: "bracket" }),
    // Cute
    t("dreamlittle", "Marin Kitagawa — My Dress-Up Darling", "bow", "Cute", "Marin waves from a scrapbook of pink polaroids. A light theme in rose and warm blonde, with a lace edge over the chat and round message bubbles.", "#d9608c #e8a93f #f3b8cc", "#fde9ee #fff4f6 #ffffff", "#4b2f3a", "#80606d", "bubbles", "lace", "plain", "bows", "run", "heart bow", "rise", "bloom", { light: true, font: ROUND, picture: "dreamlittle", select: "pill" }),
    // Dreamy
    t("lettersinwind", "Kousei and Kaori — Your Lie in April", "note", "Dreamy", "The two of them playing back to back in the clouds while sheet music blows past. A light theme in open-sky blue with a touch of violin gold.", "#1f7fb8 #e0a030 #bfe4f5", "#dff1fa #eff9fd #ffffff", "#143a52", "#4b6f84", "glass", "none", "plain", "clouds", "run", "note feather", "float", "bloom", { light: true, font: HUMANIST, picture: "lettersinwind", select: "underline" }),
    // Celestial
    t("tomori", "Nao Tomori — Charlotte", "comet", "Celestial", "Nao with her camera under a sky full of nebula. Clear cyan on midnight, her blazer's red for highlights, and small stars that twinkle in place.", "#5cc8ff #d9606e #c9f0ff", "#040a1c #09132b #132145", "#eef6ff", "#98adce", "islands", "none", "plain", "galaxy", "run", "star spark", "twinkle", "bloom", { font: HUMANIST, picture: "tomori", select: "ring" }),
    // Dark
    t("pumpkinwitch", "Blair — Soul Eater", "pumpkin", "Dark", "Blair laughs between two pumpkins under a purple sky. Pumpkin orange on deep violet, with round message bubbles. The background moves.", "#ff8b2e #a45cf0 #ffd48a", "#110720 #1a0d30 #2b184b", "#f8f0ff", "#b5a0d0", "bubbles", "none", "plain", "haunted", "run", "pumpkin star", "float", "curtain", { font: ROUND, picture: "pumpkinwitch", select: "plate" }),
    // Cute
    t("catpaw", "Blair the Cat — Soul Eater", "paw", "Cute", "Blair on the cobbles, batting at you with a paw. Lavender and cat-eye yellow on cool grey, very round. The background moves.", "#a98bff #e8c84a #d9ccff", "#0c0b10 #15141b #23212d", "#f3f1f8", "#a8a4b6", "bubbles", "none", "plain", "haunted", "run", "paw dot", "float", "bloom", { font: ROUND, picture: "catpaw", select: "pill" }),
    // Fantasy
    t("fireflygrass", "Emilia — Re:Zero", "spark", "Fantasy", "Emilia in the tall grass with a spirit in her hand. Firefly gold and a little violet on warm black, a classic serif and slow lights rising. The background moves.", "#e6cf8a #b79bf0 #fff0c4", "#0c0a06 #15120b #242015", "#fbf6e8", "#b8ae95", "velvet", "none", "plain", "meadow", "run", "dot spark", "rise", "rise", { font: SERIF, picture: "fireflygrass", select: "fade" }),
    // Crimson
    t("crimsoncourt", "Yukime and Elisabeth — The Eminence in Shadow", "torii", "Crimson", "Yukime behind her mask and Elisabeth with her trident in a torchlit crypt. Crimson and old gold on black cherry, double frames and an engraved serif.", "#e3455f #a3263c #e9c27a", "#10060a #1a0b11 #2a131c", "#fbeef0", "#c39ea8", "gilded", "none", "plain", "haunted", "run", "flame petal", "fall", "curtain", { font: ENGRAVED, picture: "crimsoncourt", select: "double" }),
    // Abstract
    t("neoncrosses", "Ame — Needy Girl Overdose", "cross", "Abstract", "Ame falls upside down through pink light and crosses. Hot pink on true black, glowing edges, and streaks that run upward.", "#ff5fae #c81e74 #ffc4e0", "#0a0408 #140810 #25101d", "#fff0f7", "#c99ab2", "neon", "none", "plain", "silk", "run", "streak cross", "fall", "glitch", { font: NARROW, picture: "neoncrosses", select: "bracket" }),
    // Dark
    t("goldenstare", "Hell — Takt Op. Destiny", "gem", "Dark", "Hell's yellow eye, a crooked smile and magenta velvet. Gold is saved for what matters, on wine-dark panels with thin outlines.", "#e8c23a #d11a78 #f3d9c0", "#0e070b #180d14 #281623", "#f9eff3", "#b99fac", "outline", "none", "plain", "silk", "run", "dot spark", "float", "glitch", { font: NARROW, picture: "goldenstare", select: "invert" }),
    // Cute
    t("velvetbunny", "Michica Gokubara — Needy Girl Overdose", "bunny", "Cute", "Michica in black bunny ears and a red bow among pastel stars. Orchid and cherry on plum, soft round bubbles.", "#c77bff #c42343 #ffd07a", "#120a1f #1b1130 #2c1d4a", "#f6efff", "#b3a2cf", "bubbles", "none", "plain", "bubbles", "run", "star heart", "rise", "bloom", { font: ROUND, picture: "velvetbunny", select: "pill" }),
    // Cinematic
    t("lastfireworks", "Shoko Nishimiya — A Silent Voice", "spark", "Cinematic", "Shoko in a yukata at the railing for the finale. Firework orange and violet on blue-black, with sparks going up.", "#ff9a5c #d77bff #ffe0a8", "#090a16 #111326 #1d203d", "#f7f2f6", "#a8a8c6", "islands", "none", "plain", "fireworks", "run", "spark dot", "rise", "rise", { font: HUMANIST, picture: "lastfireworks", select: "ring" }),
    // Celestial
    t("moonfan", "Yukime — The Eminence in Shadow", "moon", "Celestial", "Yukime opening her fan under a full moon, all nine tails lit up. Pale blue and foxfire gold on midnight, clear glass panels and an engraved serif.", "#f2d45a #6fa8ff #e6f0ff", "#070a1c #0e132b #1b2347", "#f2f5ff", "#a5afd2", "glass", "none", "plain", "crescent", "run", "flame spark", "rise", "rise", { font: ENGRAVED, picture: "moonfan", select: "fade" }),
    // Crimson
    t("hibana", "Princess Hibana — Fire Force", "flame", "Crimson", "Hibana behind her fan while flame flowers bloom around her. Burning orange and ice blue on black, glowing edges. The background moves.", "#ff7a2a #58c8f0 #ffd76a", "#080609 #120d12 #241a22", "#fbf3ef", "#b9a6a3", "neon", "none", "plain", "burst", "run", "flame petal", "rise", "glitch", { font: BOOK, picture: "hibana", select: "notch" }),
    // Abstract
    t("yoruichi", "Yoruichi Shihoin — Bleach", "bolt", "Abstract", "Yoruichi with her arm raised in the middle of the lightning. Electric yellow on scorched brown, tight and sharp. The background moves.", "#ffd12e #ff8a1f #fff2a8", "#0e0803 #191006 #2d1e0c", "#fff8e6", "#c7b48c", "outline", "none", "plain", "storm", "run", "bolt spark", "fall", "glitch", { font: NARROW, picture: "yoruichi", select: "notch" }),
    // Scenery
    t("nelliel", "Nelliel — Bleach", "cloud", "Scenery", "Nelliel seen from behind, hair in the wind, with the 3 on her back. Seafoam and sky on deep blue. The background moves.", "#5fe0c8 #4aa3e8 #e9f7c8", "#04121f #0a1e30 #153450", "#eefbff", "#9bb9c9", "islands", "none", "plain", "clouds", "run", "cloud feather", "float", "bloom", { font: HUMANIST, picture: "nelliel", select: "underline" }),
    // Celestial
    t("tsaritsa", "Tsaritsa — Genshin Impact", "crown", "Celestial", "The Tsaritsa turning in cold light with her hair drifting. Frost blue and silver on black ice, engraved serif. The background moves.", "#7fb4ff #5a6cff #dcebff", "#04050f #0a0d1e #161c3a", "#f1f5ff", "#a0abcf", "crystal", "none", "plain", "frost", "run", "flake diamond", "fall", "bloom", { font: ENGRAVED, picture: "tsaritsa", select: "ring" }),
    // Crimson
    t("redfield", "Red Field Moon", "moon", "Crimson", "One black tree, one white moon and a field of red. Strictly three colors: black, white and that red, which appears only on links, alerts and what is open.", "#f2f2f2 #c4212b #ff8a8a", "#060606 #101010 #1e1e1e", "#f0f0f0", "#9a9a9a", "outline", "none", "stars", "bloodmoon", "draw", "petal spark", "twinkle", "eclipse", { font: SERIF, picture: "redfield", select: "bracket" }),
    // Animals
    t("twinfox", "Nine Tails by Moonlight", "moon", "Animals", "A white nine-tailed fox and a girl in red across a field of spider lilies. Lily red and moon-pale blue on night indigo, with petals falling.", "#e8453f #b9c8f0 #ffe1dc", "#080a18 #0f1226 #1b1f3a", "#f3f1f8", "#a9aac6", "velvet", "none", "plain", "crescent", "run", "petal lily", "fall", "bloom", { font: SERIF, picture: "twinfox", select: "underline" }),
    // Crimson
    t("redtorii", "Infrared Gate", "torii", "Crimson", "A shrine gate photographed so the leaves turn white and blood red. Quiet flat panels in dark wine, with muted stone grey.", "#d9364f #c9b8bd #f2e9ea", "#0d0507 #180b0e #281418", "#f8eff0", "#b89fa4", "paper", "none", "plain", "pines", "run", "leaf dot", "fall", "fall", { font: BOOK, picture: "redtorii", select: "underline" }),
    // Animals
    t("whitekitsune", "White Kitsune", "flame", "Animals", "A white fox sitting still while its tails burn. Peach firelight on slate, see-through panels and sparks drifting up.", "#ff9c7a #f1d7c4 #ffd9c0", "#0d0d11 #16161c #24242d", "#f8f2ee", "#aea7a8", "glass", "none", "plain", "frost", "run", "flame dot", "rise", "rise", { font: BOOK, picture: "whitekitsune", select: "fade" }),
    // Cinematic
    t("burningshore", "Burning Shore", "butterfly", "Cinematic", "She reaches for a glowing butterfly while the shrine burns by the sea. Amber and brick red on dark maroon, with sparks rising.", "#ffb04a #d8443a #ffe6c0", "#170708 #230c0e #38161a", "#fff2ea", "#cfa79c", "islands", "none", "plain", "waves", "run", "butterfly flame", "rise", "rise", { font: BOOK, picture: "burningshore", select: "plate" }),
    // Scenery
    t("shrineapproach", "Shrine Approach", "lantern", "Scenery", "Lanterns and paper fans on the way up to the shrine, all in one red. Rose and garnet with an engraved serif.", "#ef6a78 #a92c40 #ffd2d2", "#16060a #210b11 #351620", "#ffeff0", "#cda2a9", "paper", "none", "plain", "blossom", "run", "petal lantern", "fall", "fall", { font: ENGRAVED, picture: "shrineapproach", select: "double" }),
    // Fantasy
    t("circlewitch", "Spell Circle", "eclipse", "Fantasy", "A witch in black turns her casting circle in neon violet. Bright magenta light on plum black, rings around whatever is open. The background moves.", "#f06bff #a03cf0 #ffc9ff", "#100615 #1a0b22 #2c1538", "#fbeeff", "#bd9ecb", "neon", "none", "plain", "silk", "run", "spark ring", "rise", "glitch", { font: NARROW, picture: "circlewitch", select: "ring" }),
    // Scenery
    t("autumntemple", "Autumn Temple", "maple", "Scenery", "Low sun and red maples blowing past an old temple. Burnt orange and vermilion on dark bark, with leaves falling. The background moves.", "#ff7a2e #d8341f #ffc46b", "#140704 #1f0c06 #33170c", "#fff1e6", "#cda58f", "paper", "none", "plain", "leaves", "run", "maple leaf", "fall", "fall", { font: BOOK, picture: "autumntemple", select: "underline" }),
    t("nightblossom", "Blossom After Dark", "blossom", "Scenery", "A cherry tree lit white-blue by the water at night. Pale periwinkle on navy, with petals drifting down. The background moves.", "#a8bcff #6b7fe0 #e6ecff", "#04061a #090d27 #141a40", "#eef1ff", "#9ba5cf", "islands", "none", "plain", "blossom", "run", "blossom petal", "fall", "bloom", { font: HUMANIST, picture: "nightblossom", select: "pill" }),
    // Celestial
    t("starequation", "Written in the Stars", "triangle", "Celestial", "Someone drawing equations across the night sky with a glowing hand. Soft orchid and white lines on deep indigo.", "#d9a6f0 #8f8cff #f7e6ff", "#080716 #100e24 #1f1b3d", "#f7f3ff", "#aca5cc", "outline", "none", "plain", "galaxy", "run", "star spark", "twinkle", "bloom", { font: SERIF, picture: "starequation", select: "bracket" }),
    // Melancholic
    t("fishwindow", "The Aquarium Window", "fish", "Melancholic", "A kid on the floor watching fish circle past the window at 12:05. Bright aqua on deep-sea blue. The background moves.", "#2fc3ff #1a7fe0 #9be8ff", "#010812 #04101f #0a1d36", "#e6f6ff", "#8fb2cc", "glass", "none", "plain", "deep", "run", "bubble fish", "float", "rise", { font: HUMANIST, picture: "fishwindow", select: "pill" }),
    // Dreamy
    t("skywhales", "Chalk Whales", "fish", "Dreamy", "A whale and a manta drawn in light, circling over the rooftops at dusk. Warm chalk white and dusk blue. The background moves.", "#ffd9a0 #7fa8d9 #fff1d9", "#0a1220 #111b2e #1f2d48", "#f7f4ee", "#a9b4c6", "velvet", "none", "plain", "deep", "run", "star bubble", "float", "rise", { font: ROUND, picture: "skywhales", select: "ring" }),
    // Celestial
    t("spiral", "Spiral Galaxy", "disc", "Celestial", "A turning galaxy with a bright core. Icy teal on near black, clear glass panels and stars that twinkle. The background moves.", "#5fe0f0 #2f86d8 #d4fbff", "#02060c #060d18 #0e1a2c", "#e9f8fc", "#90aebd", "glass", "none", "plain", "galaxy", "run", "star dot", "twinkle", "eclipse", { font: NARROW, picture: "spiral", select: "bracket" }),
    // Cyberpunk
    t("wetcrossing", "Crossing in the Rain", "drop", "Cyberpunk", "Shibuya's billboards mirrored in wet asphalt. Signal pink and teal on wet black, with rain coming down. The background moves.", "#ff4f8a #38d6d0 #ffb3cd", "#07080d #0f1118 #1b1e2a", "#f4f4f8", "#a3a7b6", "neon", "none", "plain", "city", "run", "drop streak", "fall", "glitch", { font: NARROW, picture: "wetcrossing", select: "notch" }),
    // Cinematic
    t("lanternrise", "A Thousand Lanterns", "lantern", "Cinematic", "Paper lanterns let go all at once. Warm orange on brown black, velvet panels and more lanterns rising past. The background moves.", "#ffa04a #e2622a #ffd79a", "#0d0603 #170b06 #28150c", "#fff3e8", "#c7a68f", "velvet", "none", "plain", "lanterns", "run", "lantern dot", "rise", "rise", { font: SERIF, picture: "lanternrise", select: "fade" }),
    // Celestial
    t("meteorfall", "Meteor Night", "comet", "Celestial", "A sky with more falling stars than you can wish on. Cold blue on midnight, glassy panels and streaks falling. The background moves.", "#8fb8ff #4f78d8 #e0ecff", "#030714 #081024 #111d3b", "#edf3ff", "#96a8cc", "glass", "none", "plain", "galaxy", "run", "comet streak", "fall", "fall", { font: HUMANIST, picture: "meteorfall", select: "fade" }),
    t("starsilhouette", "Under the Milky Way", "star", "Celestial", "Her hair in the wind, black against a violet Milky Way. Soft periwinkle on deep indigo with a book serif. The background moves.", "#8f8cff #5b56c8 #d8d6ff", "#050418 #0b0926 #17143f", "#f0efff", "#a3a0ce", "islands", "none", "plain", "galaxy", "run", "star dot", "twinkle", "bloom", { font: BOOK, picture: "starsilhouette", select: "underline" }),
    // Dreamy
    t("wyachiyorunami2", "Yachiyo Runami — Cosmic Princess Kaguya!", "star", "Dreamy", "Yachiyo reaching out through the neon lights. With clear glass panels.", "#64b4ff #db8da4 #d0e8ff", "#07070e #0c0e18 #181a2a", "#edf3f7", "#a0acb8", "glass", "none", "plain", "clouds", "run", "spark star", "twinkle", "bloom", { font: ROUND, picture: "wyachiyorunami2", select: "notch" }),
    // Fantasy
    t("wyachiyorunami14", "Yachiyo Runami II — Cosmic Princess Kaguya!", "fish", "Fantasy", "Yachiyo in a sky full of glowing fish. With double frames.", "#a2e7ff #d6db9e #e3f8ff", "#0b090e #131118 #231e2a", "#edf5f7", "#a0b1b8", "gilded", "none", "plain", "gilded", "run", "star fish", "float", "bloom", { font: BOOK, picture: "wyachiyorunami14", select: "pill" }),
    // Cute
    t("wkaguya7", "Kaguya — Cosmic Princess Kaguya!", "petal", "Cute", "Kaguya kneeling in pink stage light. With floating panels.", "#9e6587 #7d658c #d9c1cf", "#f0dfe9 #f9f0f5 #ffffff", "#381f2e", "#735667", "islands", "none", "plain", "bubbles", "run", "star petal", "fall", "rise", { light: true, font: ROUND, picture: "wkaguya7", select: "plate" }),
    // Melancholic
    t("wyukinoyukinoshit21", "Yukino Yukinoshita — Oregairu", "drop", "Melancholic", "Yukino looking up into the rain at night. With thin lines.", "#7ec2ff #8ddbd6 #d8edff", "#06090e #0c1118 #181f2a", "#edf3f7", "#a0acb8", "outline", "none", "plain", "storm", "run", "cloud drop", "fall", "fall", { font: BOOK, picture: "wyukinoyukinoshit21", select: "invert" }),
    // Dreamy
    t("wyukinoyukinoshit20", "Yukino Yukinoshita II — Oregairu", "petal", "Dreamy", "Yukino catching cherry petals. With round bubbles.", "#ff8e8a #ad9cdb #ffdddc", "#0c080e #150f18 #261d2a", "#f7eeed", "#b8a1a0", "bubbles", "none", "plain", "clouds", "run", "bow petal", "rise", "bloom", { font: HUMANIST, picture: "wyukinoyukinoshit20", select: "plate" }),
    // Scenery
    t("wriasgremory30", "Rias Gremory — High School DxD", "rose", "Scenery", "Rias on a street under a blue sky. With floating panels.", "#ff4b65 #9eb1db #ffc9d1", "#080b0e #0f1318 #1c222a", "#f7edef", "#b8a0a3", "islands", "none", "plain", "forest", "run", "cloud rose", "rise", "glitch", { font: HUMANIST, picture: "wriasgremory30", select: "notch" }),
    // Crimson
    t("wisseiandrias24", "Issei and Rias — High School DxD", "gem", "Crimson", "Issei with the Boosted Gear, Rias at his back. With thin lines.", "#ff3838 #db5ba0 #ffc3c3", "#0e0605 #180b0a #2a1615", "#f7eded", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "flame gem", "fall", "glitch", { font: NARROW, picture: "wisseiandrias24", select: "double" }),
    // Dark
    t("wmaple54", "Maple — Bofuri", "gear", "Dark", "Maple aiming a cannon bigger than she is. With soft velvet panels.", "#3e8fff #db6781 #c5ddff", "#05080e #0a0e18 #151b2a", "#edf2f7", "#a0aab8", "velvet", "none", "plain", "crescent", "run", "spark gear", "float", "curtain", { font: ENGRAVED, picture: "wmaple54", select: "double" }),
    // Fantasy
    t("wmaple56", "Maple II — Bofuri", "feather", "Fantasy", "Maple with her white wings open. With clear glass panels.", "#a3a6ff #db6a9c #e3e4ff", "#07070e #0d0d18 #19192a", "#edeef7", "#a0a0b8", "glass", "none", "plain", "gilded", "run", "ring feather", "rise", "fall", { font: SERIF, picture: "wmaple56", select: "ring" }),
    // Minimal
    t("wkorosensei59", "Koro-sensei — Assassination Classroom", "dot", "Minimal", "That smile, on plain yellow. With thin lines.", "#faee37 #98db50 #fffbc3", "#0e0e0d #181817 #2a2a28", "#f7f7ed", "#b8b6a0", "outline", "none", "plain", "silk", "run", "moon dot", "twinkle", "fall", { font: HUMANIST, picture: "wkorosensei59", select: "fade" }),
    // Cinematic
    t("wkayanonagisaandk60", "Kayano, Nagisa and Karma — Assassination Classroom", "spark", "Cinematic", "Watching the sparks fly from behind. With clear glass panels.", "#ffc498 #d393db #ffede0", "#0e090c #181016 #2a1e26", "#f7f2ed", "#b8aaa0", "glass", "none", "plain", "horizon", "run", "star spark", "fall", "curtain", { font: NARROW, picture: "wkayanonagisaandk60", select: "invert" }),
    // Cute
    t("wclasse65", "Class 3-E — Assassination Classroom", "sun", "Cute", "The whole class jumping at once. With round bubbles.", "#56729e #658c8c #bbc6d9", "#dfe5f0 #f0f3f9 #ffffff", "#1f2838", "#566173", "bubbles", "none", "plain", "bubbles", "run", "cloud sun", "float", "fall", { light: true, font: ROUND, picture: "wclasse65", select: "double" }),
    // Dreamy
    t("wmegumikato73", "Megumi Kato — Saekano", "blossom", "Dreamy", "Megumi on a street of cherry trees. With soft velvet panels.", "#9e657d #82658c #d9c1cb", "#f0dfe6 #f9f0f4 #ffffff", "#381f2a", "#735662", "velvet", "none", "plain", "clouds", "run", "petal blossom", "fall", "bloom", { light: true, font: ROUND, picture: "wmegumikato73", select: "double" }),
    // Cute
    t("wmegumikato71", "Megumi Kato II — Saekano", "blossom", "Cute", "Megumi with her hair up under the blossoms. With floating panels.", "#a3bcff #db9ea5 #e3ebff", "#090a0e #111118 #1f202a", "#edf0f7", "#a0a6b8", "islands", "none", "plain", "bubbles", "run", "petal blossom", "rise", "bloom", { font: ROUND, picture: "wmegumikato71", select: "fade" }),
    // Scenery
    t("wrutiaandhiraku80", "Ru, Tia and Hiraku — Farming Life in Another World", "leaf", "Scenery", "Ru, Tia and Hiraku in front of the big tree. With clear glass panels.", "#a3e8ff #98dbb7 #e3f8ff", "#090d0e #101618 #1d272a", "#edf5f7", "#a0b2b8", "glass", "none", "plain", "forest", "run", "sun leaf", "rise", "curtain", { font: SERIF, picture: "wrutiaandhiraku80", select: "pill" }),
    // Fantasy
    t("wkeyaruandfreia92", "Keyaru and Freia — Redo of Healer", "star", "Fantasy", "Keyaru and Freia under violet stars. With soft velvet panels.", "#6758ff #db886f #d1cdff", "#0b050e #140a18 #24152a", "#eeedf7", "#a2a0b8", "velvet", "none", "plain", "gilded", "run", "spark star", "rise", "fall", { font: BOOK, picture: "wkeyaruandfreia92", select: "ring" }),
    // Scenery
    t("wfreiakeyaruandse93", "Freia, Keyaru and Setsuna — Redo of Healer", "cloud", "Scenery", "Three travelers under an open sky. With flat, quiet panels.", "#5c849e #8c6460 #beced9", "#dfe9f0 #f0f5f9 #ffffff", "#1f2e38", "#566773", "paper", "none", "plain", "forest", "run", "leaf cloud", "twinkle", "rise", { light: true, font: BOOK, picture: "wfreiakeyaruandse93", select: "notch" }),
    t("wshinandsizilien94", "Shin and Sizilien — Wise Man's Grandchild", "cloud", "Scenery", "Back to back in front of the mountains. With floating panels.", "#65bcff #7d80db #d1ebff", "#070e0e #0d1818 #192a2a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "forest", "run", "bubble cloud", "twinkle", "curtain", { font: SERIF, picture: "wshinandsizilien94", select: "double" }),
    // Animals
    t("wcainvonsilford108", "Cain von Silford — The Aristocrat's Otherworldly Adventure", "paw", "Animals", "Cain between a white wolf and a dragon. With floating panels.", "#9e795e #595e8c #d9c9bf", "#f0e6df #f9f4f0 #ffffff", "#38291f", "#736256", "islands", "none", "plain", "meadow", "run", "cloud paw", "rise", "rise", { light: true, font: HUMANIST, picture: "wcainvonsilford108", select: "plate" }),
    // Cute
    t("wcainvonsilford107", "Cain von Silford II — The Aristocrat's Otherworldly Adventure", "crown", "Cute", "Cain having a hard time at a party. With round bubbles.", "#fae196 #db747c #fff7e0", "#0e080c #180e15 #2a1b26", "#f7f5ed", "#b8b2a0", "bubbles", "none", "plain", "bubbles", "run", "gem crown", "fall", "bloom", { font: ROUND, picture: "wcainvonsilford107", select: "notch" }),
    // Cinematic
    t("wmiyosasaki111", "Miyo Sasaki — A Whisker Away", "cat", "Cinematic", "Miyo with a cat mask among the lanterns. With flat, quiet panels.", "#ffac68 #dbdb7f #ffe6d2", "#0e0908 #18110e #2a1f1b", "#f7f2ed", "#b8aba0", "paper", "none", "plain", "horizon", "run", "lantern cat", "rise", "glitch", { font: NARROW, picture: "wmiyosasaki111", select: "ring" }),
    // Melancholic
    t("wtaro112", "Taro — A Whisker Away", "cat", "Melancholic", "Taro on a wall, watching the evening clouds. With clear glass panels.", "#ffd098 #db9d9c #fff1e0", "#0e0a07 #18120c #2a2018", "#f7f3ed", "#b8ada0", "glass", "none", "plain", "storm", "run", "cloud cat", "fall", "rise", { font: HUMANIST, picture: "wtaro112", select: "invert" }),
    // Fantasy
    t("wthecatisland115", "The Cat Island — A Whisker Away", "lantern", "Fantasy", "The giant tree with its lanterns lit. With cut-glass corners.", "#ffb271 #90d4db #ffe8d4", "#090e0d #111816 #1e2a27", "#f7f2ed", "#b8aba0", "crystal", "none", "plain", "gilded", "run", "leaf lantern", "float", "rise", { font: ENGRAVED, picture: "wthecatisland115", select: "ring" }),
    // Crimson
    t("wlichtbach125", "Licht Bach — Plunderer", "star", "Crimson", "Licht pulling his red cape around him. With glowing edges.", "#ff587e #db9575 #ffcdd8", "#0e080a #180f12 #2a1d21", "#f7edf0", "#b8a0a5", "neon", "none", "plain", "bloodmoon", "run", "blade star", "rise", "bloom", { font: SERIF, picture: "wlichtbach125", select: "notch" }),
    // Cinematic
    t("wikkiandstella132", "Ikki and Stella — Chivalry of a Failed Knight", "blade", "Cinematic", "A fist bump in front of a bright window. With floating panels.", "#ff8382 #dbb98f #ffdad9", "#0e0708 #180d0e #2a191b", "#f7eeed", "#b8a0a0", "islands", "none", "plain", "horizon", "run", "sun blade", "rise", "glitch", { font: NARROW, picture: "wikkiandstella132", select: "plate" }),
    // Dark
    t("wanosvoldigoad140", "Anos Voldigoad — The Misfit of Demon King Academy", "crown", "Dark", "Anos on his throne, face in shadow. With double frames.", "#ff74f9 #db597f #ffd5fd", "#0e070e #180c18 #2a1829", "#f7edf7", "#b8a0b7", "gilded", "none", "plain", "crescent", "run", "eye crown", "rise", "rise", { font: SERIF, picture: "wanosvoldigoad140", select: "double" }),
    // Celestial
    t("wanosandmisha143", "Anos and Misha — The Misfit of Demon King Academy", "blade", "Celestial", "White flowers between old swords at night. With floating panels.", "#665cff #8bbfdb #d1ceff", "#06080e #0b0f18 #171c2a", "#eeedf7", "#a1a0b8", "islands", "none", "plain", "galaxy", "run", "petal blade", "rise", "bloom", { font: NARROW, picture: "wanosandmisha143", select: "ring" }),
    // Cute
    t("wryomatakebayashi150", "Ryoma Takebayashi — By the Grace of the Gods", "leaf", "Cute", "Ryoma smiling in the old town. With floating panels.", "#ffc0a3 #dbd795 #ffece3", "#0e0d0a #181612 #2a2721", "#f7f1ed", "#b8a7a0", "islands", "none", "plain", "bubbles", "run", "bubble leaf", "fall", "curtain", { font: ROUND, picture: "wryomatakebayashi150", select: "bracket" }),
    // Scenery
    t("wryomatakebayashi149", "Ryoma Takebayashi II — By the Grace of the Gods", "bubble", "Scenery", "Ryoma and far too many slimes. With clear glass panels.", "#c6fa70 #dbc29e #efffd5", "#0b0e09 #131811 #222a1f", "#f4f7ed", "#afb8a0", "glass", "none", "plain", "forest", "run", "leaf bubble", "fall", "rise", { font: SERIF, picture: "wryomatakebayashi149", select: "notch" }),
    // Fantasy
    t("wangelwhite161", "Angel White — Demon Lord, Retry!", "spark", "Fantasy", "Angel White praying in golden light. With double frames.", "#ffb389 #db9eaf #ffe8dc", "#0e0605 #180c0a #2a1815", "#f7f1ed", "#b8a8a0", "gilded", "none", "plain", "gilded", "run", "cross spark", "float", "bloom", { font: SERIF, picture: "wangelwhite161", select: "notch" }),
    // Crimson
    t("wangelwhite156", "Angel White II — Demon Lord, Retry!", "flame", "Crimson", "Angel White in a panic. With soft velvet panels.", "#ff3849 #db5eac #ffc3c8", "#0e0507 #180a0d #2a1519", "#f7edee", "#b8a0a2", "velvet", "none", "plain", "bloodmoon", "run", "spark flame", "float", "fall", { font: SERIF, picture: "wangelwhite156", select: "plate" }),
    // Cinematic
    t("wryotakise167", "Ryota Kise — Kuroko's Basketball", "flame", "Cinematic", "Kise with the ball against his forehead. With clear glass panels.", "#facf52 #db6365 #fff2cc", "#0e0705 #180e0a #2a1a15", "#f7f5ed", "#b8b2a0", "glass", "none", "plain", "horizon", "run", "dot flame", "float", "bloom", { font: BOOK, picture: "wryotakise167", select: "double" }),
    // Abstract
    t("wdaikiaomine169", "Daiki Aomine — Kuroko's Basketball", "triangle", "Abstract", "Aomine shattering the air behind him. With thick borders.", "#3842ff #61a9db #c3c6ff", "#06050e #0b0a18 #17152a", "#edeef7", "#a0a1b8", "brutal", "none", "plain", "silk", "run", "streak triangle", "fall", "curtain", { font: MONO, picture: "wdaikiaomine169", select: "pill" }),
    // Scenery
    t("wthegenerationofm174", "The Generation of Miracles — Kuroko's Basketball", "leaf", "Scenery", "Everyone at the street court. With flat, quiet panels.", "#ffa48a #bedb8f #ffe4dc", "#0c0e09 #151811 #252a1f", "#f7f0ed", "#b8a5a0", "paper", "none", "plain", "forest", "run", "dot leaf", "float", "rise", { font: HUMANIST, picture: "wthegenerationofm174", select: "double" }),
    // Cinematic
    t("wbakihanma178", "Baki Hanma — Baki", "cloud", "Cinematic", "Baki with red eyes under a burning sky. With flat, quiet panels.", "#9e7960 #61798c #d9cabf", "#f0e6df #f9f3f0 #ffffff", "#38291f", "#736256", "paper", "none", "plain", "horizon", "run", "flame cloud", "float", "rise", { light: true, font: BOOK, picture: "wbakihanma178", select: "plate" }),
    // Cyberpunk
    t("wtatsuyashiba191", "Tatsuya Shiba — The Irregular at Magic High School", "bit", "Cyberpunk", "Tatsuya and a CAD full of blue light. With thin lines.", "#849fff #7acedb #dae2ff", "#06070e #0c0e18 #181a2a", "#edf0f7", "#a0a5b8", "outline", "none", "plain", "circuit", "run", "streak bit", "fall", "rise", { font: MONO, picture: "wtatsuyashiba191", select: "underline" }),
    // Dark
    t("wtatsuyashiba192", "Tatsuya Shiba II — The Irregular at Magic High School", "bit", "Dark", "Tatsuya in the dark, two CADs glowing. With thin lines.", "#7880ff #c077db #d6d9ff", "#09060e #110c18 #1f172a", "#edeef7", "#a0a1b8", "outline", "none", "plain", "crescent", "run", "star bit", "twinkle", "glitch", { font: SERIF, picture: "wtatsuyashiba192", select: "double" }),
    // Minimal
    t("wfalmademedicis199", "Falma de Medicis — Parallel World Pharmacy", "drop", "Minimal", "Falma in white gloves. With flat, quiet panels.", "#ffbe89 #9eaadb #ffecdc", "#0e0a08 #18130f #2a221c", "#f7f2ed", "#b8aaa0", "paper", "none", "plain", "silk", "run", "star drop", "fall", "rise", { font: NARROW, picture: "wfalmademedicis199", select: "double" }),
    // Dark
    t("wkelvin200", "Kelvin — Black Summoner", "gem", "Dark", "Kelvin with his staff in a dark forest. With flat, quiet panels.", "#6ec8ff #db9eac #d3eeff", "#090b0e #111418 #1f232a", "#edf4f7", "#a0afb8", "paper", "none", "plain", "crescent", "run", "blade gem", "fall", "rise", { font: ENGRAVED, picture: "wkelvin200", select: "invert" }),
    t("wkelvin202", "Kelvin II — Black Summoner", "book", "Dark", "Kelvin in front of the bookshelves. With soft velvet panels.", "#fff8f4 #dadbd3 #fffdfc", "#0e0d0d #181716 #2a2927", "#f7f2ed", "#b8aaa0", "velvet", "none", "plain", "crescent", "run", "gem book", "float", "rise", { font: HUMANIST, picture: "wkelvin202", select: "bracket" }),
    // Scenery
    t("wtouyaandthegirls207", "Touya and the Girls — In Another World With My Smartphone", "cloud", "Scenery", "Touya looking something up. With floating panels.", "#5da9ff #dbd79e #cfe5ff", "#0a0c0e #111418 #20242a", "#edf2f7", "#a0abb8", "islands", "none", "plain", "forest", "run", "bow cloud", "rise", "glitch", { font: HUMANIST, picture: "wtouyaandthegirls207", select: "ring" }),
    t("wirisandmathias211", "Iris and Mathias — The Strongest Sage with the Weakest Crest", "leaf", "Scenery", "Iris and Mathias ready for a fight. With clear glass panels.", "#ffb393 #b8db8b #ffe8de", "#0e0c0b #181513 #2a2622", "#f7f0ed", "#b8a7a0", "glass", "none", "plain", "forest", "run", "star leaf", "fall", "rise", { font: SERIF, picture: "wirisandmathias211", select: "bracket" }),
    t("wtaichirinmyuraan217", "Taichi, Rin, Myura and Lemia — Isekai Cheat Magician", "cloud", "Scenery", "Four faces turned to the wind. With flat, quiet panels.", "#72acff #dbab83 #d5e6ff", "#0e0b0a #181411 #2a2320", "#edf1f7", "#a0a9b8", "paper", "none", "plain", "forest", "run", "feather cloud", "float", "fall", { font: HUMANIST, picture: "wtaichirinmyuraan217", select: "bracket" }),
    // Crimson
    t("wmionaruse224", "Mio Naruse — The Testament of Sister New Devil", "eye", "Crimson", "Mio up close, red on red. With floating panels.", "#ff9d91 #dbc79e #ffe1de", "#0e0709 #180e10 #2a1a1d", "#f7efed", "#b8a2a0", "islands", "none", "plain", "bloodmoon", "run", "flame eye", "fall", "bloom", { font: ENGRAVED, picture: "wmionaruse224", select: "fade" }),
    // Cute
    t("wshikimori232", "Shikimori — Shikimori's Not Just a Cutie", "petal", "Cute", "Shikimori smiling across the table. With round bubbles.", "#ffc088 #db9eaa #ffecdb", "#0e0907 #18100d #2a1e19", "#f7f2ed", "#b8aba0", "bubbles", "none", "plain", "bubbles", "run", "star petal", "twinkle", "rise", { font: ROUND, picture: "wshikimori232", select: "notch" }),
    // Scenery
    t("wshikimoriandizum235", "Shikimori and Izumi — Shikimori's Not Just a Cutie", "blossom", "Scenery", "Two people under a cherry tree. With floating panels.", "#5c859e #76658c #beced9", "#dfe9f0 #f0f5f9 #ffffff", "#1f2e38", "#566873", "islands", "none", "plain", "forest", "run", "petal blossom", "twinkle", "glitch", { light: true, font: SERIF, picture: "wshikimoriandizum235", select: "invert" }),
    // Dark
    t("wseiyaryuuguuin244", "Seiya Ryuuguuin — Cautious Hero", "flame", "Dark", "Seiya in front of a cracked demon. With double frames.", "#ea5bff #db5b7c #f9ceff", "#0e050e #180b18 #2a1629", "#f6edf7", "#b5a0b8", "gilded", "none", "plain", "crescent", "run", "blade flame", "twinkle", "glitch", { font: SERIF, picture: "wseiyaryuuguuin244", select: "pill" }),
    // Minimal
    t("wseiyaryuuguuin247", "Seiya Ryuuguuin II — Cautious Hero", "blade", "Minimal", "Seiya with his eyes closed. With thin lines.", "#a3beff #dbbf9e #e3ebff", "#0b0c0e #131518 #23252a", "#edf0f7", "#a0a7b8", "outline", "none", "plain", "silk", "run", "cloud blade", "float", "fall", { font: NARROW, picture: "wseiyaryuuguuin247", select: "pill" }),
    // Scenery
    t("wseiyaandristarte248", "Seiya and Ristarte — Cautious Hero", "cloud", "Scenery", "Seiya being Seiya, Ristarte in tears. With clear glass panels.", "#a3dcff #dbcf9e #e3f4ff", "#0c0d0e #151718 #25292a", "#edf4f7", "#a0aeb8", "glass", "none", "plain", "forest", "run", "feather cloud", "twinkle", "bloom", { font: SERIF, picture: "wseiyaandristarte248", select: "double" }),
    // Crimson
    t("wfategraphite251", "Fate Graphite — Berserk of Gluttony", "blade", "Crimson", "Fate turning around in dark red light. With thin lines.", "#ff5a43 #dbb568 #ffcec7", "#0e0605 #180c0a #2a1715", "#f7efed", "#b8a3a0", "outline", "none", "plain", "bloodmoon", "run", "spark blade", "twinkle", "fall", { font: NARROW, picture: "wfategraphite251", select: "ring" }),
    // Winter
    t("wraywhite263", "Ray White — The Iceblade Sorcerer Shall Rule the World", "flake", "Winter", "Ray surrounded by blue light. With cut-glass corners.", "#43669e #8c3d41 #b3c2d9", "#dfe5f0 #f0f3f9 #ffffff", "#1f2938", "#566173", "crystal", "none", "plain", "frost", "run", "gem flake", "float", "glitch", { light: true, font: BOOK, picture: "wraywhite263", select: "fade" }),
    // Crimson
    t("wameliarose264", "Amelia Rose — The Iceblade Sorcerer Shall Rule the World", "rose", "Crimson", "Amelia looking straight at you. With glowing edges.", "#ff5366 #db72b7 #ffcbd1", "#0e080a #180e13 #2a1b21", "#f7edef", "#b8a0a2", "neon", "none", "plain", "bloodmoon", "run", "bow rose", "fall", "glitch", { font: SERIF, picture: "wameliarose264", select: "pill" }),
    // Cinematic
    t("wkirishimaandyaek268", "Kirishima and Yaeka — The Yakuza's Guide to Babysitting", "lantern", "Cinematic", "Kirishima carrying Yaeka past the lanterns. With floating panels.", "#ff9972 #dbd36f #ffe0d5", "#0e0807 #180f0d #2a1c19", "#f7f0ed", "#b8a6a0", "islands", "none", "plain", "horizon", "run", "petal lantern", "fall", "rise", { font: BOOK, picture: "wkirishimaandyaek268", select: "notch" }),
    // Scenery
    t("wtorukirishima278", "Toru Kirishima — The Yakuza's Guide to Babysitting", "cloud", "Scenery", "Kirishima on a sunny day. With flat, quiet panels.", "#65899e #8c7965 #c1d0d9", "#dfe9f0 #f0f5f9 #ffffff", "#1f2f38", "#566873", "paper", "none", "plain", "forest", "run", "sun cloud", "fall", "curtain", { light: true, font: HUMANIST, picture: "wtorukirishima278", select: "notch" }),
    // Dreamy
    t("wsistinefibel288", "Sistine Fibel — Akashic Records of Bastard Magic Instructor", "ring", "Dreamy", "Sistine next to a violet spell circle. With clear glass panels.", "#8c659e #6b658c #d1c1d9", "#eadff0 #f6f0f9 #ffffff", "#301f38", "#6a5673", "glass", "none", "plain", "clouds", "run", "star ring", "float", "curtain", { light: true, font: SERIF, picture: "wsistinefibel288", select: "fade" }),
    // Fantasy
    t("wglennandalbert286", "Glenn and Albert — Akashic Records of Bastard Magic Instructor", "flame", "Fantasy", "Fire on one side, ice on the other. With clear glass panels.", "#ffab61 #9cb6db #ffe6d0", "#0e080a #180f11 #2a1c1f", "#f7f2ed", "#b8aba0", "glass", "none", "plain", "gilded", "run", "gem flame", "fall", "bloom", { font: BOOK, picture: "wglennandalbert286", select: "plate" }),
    // Dark
    t("wcelicaarfonia292", "Celica Arfonia — Akashic Records of Bastard Magic Instructor", "book", "Dark", "Celica reading in the library. With thin lines.", "#ffc8a0 #d2db7e #ffefe2", "#0e0c09 #181410 #2a241e", "#f7f2ed", "#b8aaa0", "outline", "none", "plain", "crescent", "run", "rose book", "fall", "bloom", { font: SERIF, picture: "wcelicaarfonia292", select: "bracket" }),
    t("wmakototomoeandmi299", "Makoto, Tomoe and Mio — Tsukimichi: Moonlit Fantasy", "moon", "Dark", "A dragon, a spider and Makoto in between. With flat, quiet panels.", "#6ca6ff #a694db #d3e4ff", "#07080e #0d0f18 #191c2a", "#edf1f7", "#a0a9b8", "paper", "none", "plain", "crescent", "run", "flame moon", "float", "bloom", { font: SERIF, picture: "wmakototomoeandmi299", select: "double" }),
    // Fantasy
    t("wtomoe302", "Tomoe — Tsukimichi: Moonlit Fantasy", "moon", "Fantasy", "Tomoe and her dragon form in blue. With soft velvet panels.", "#6dc9ff #828adb #d3efff", "#060a0e #0c1218 #18212a", "#edf4f7", "#a0afb8", "velvet", "none", "plain", "gilded", "run", "wave moon", "twinkle", "bloom", { font: SERIF, picture: "wtomoe302", select: "fade" }),
    // Cute
    t("wmio307", "Mio — Tsukimichi: Moonlit Fantasy", "spark", "Cute", "Mio thinking about food. With floating panels.", "#9e657e #8c7165 #d9c1cc", "#f0dfe6 #f9f0f4 #ffffff", "#381f2a", "#735663", "islands", "none", "plain", "bubbles", "run", "heart spark", "rise", "fall", { light: true, font: ROUND, picture: "wmio307", select: "underline" }),
    // Dreamy
    t("wmira314", "Mira — She Professed Herself Pupil of the Wise Man", "star", "Dreamy", "Mira up close, half in shadow. With round bubbles.", "#9e656b #8c6587 #d9c1c4", "#f0dfe1 #f9f0f1 #ffffff", "#381f22", "#735659", "bubbles", "none", "plain", "clouds", "run", "eye star", "fall", "curtain", { light: true, font: ROUND, picture: "wmira314", select: "pill" }),
    // Celestial
    t("wtsukasatsukuyomi321", "Tsukasa Tsukuyomi — Tonikawa", "moon", "Celestial", "Tsukasa in front of the moon and the blossoms. With clear glass panels.", "#7759ff #db7088 #d6cdff", "#07050e #0d0a18 #1a152a", "#efedf7", "#a4a0b8", "glass", "none", "plain", "galaxy", "run", "blossom moon", "rise", "fall", { font: SERIF, picture: "wtsukasatsukuyomi321", select: "fade" }),
    t("wnasaandtsukasa318", "Nasa and Tsukasa — Tonikawa", "star", "Celestial", "Nasa and Tsukasa under the Milky Way. With cut-glass corners.", "#507dff #63d3db #cad8ff", "#05080e #0a0f18 #151d2a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "moon star", "fall", "glitch", { font: NARROW, picture: "wnasaandtsukasa318", select: "bracket" }),
    // Cute
    t("whayasenagatoro326", "Hayase Nagatoro — Don't Toy with Me, Miss Nagatoro", "spark", "Cute", "Nagatoro up to something. With round bubbles.", "#647f9e #8c6568 #c1ccd9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2a38", "#566373", "bubbles", "none", "plain", "bubbles", "run", "heart spark", "fall", "bloom", { light: true, font: ROUND, picture: "whayasenagatoro326", select: "ring" }),
    // Scenery
    t("whayasenagatoro333", "Hayase Nagatoro II — Don't Toy with Me, Miss Nagatoro", "sun", "Scenery", "Nagatoro on a warm winter road. With floating panels.", "#ffbfa3 #a39edb #ffece3", "#0d0b0e #161418 #27242a", "#f7f0ed", "#b8a7a0", "islands", "none", "plain", "forest", "run", "leaf sun", "twinkle", "rise", { font: BOOK, picture: "whayasenagatoro333", select: "bracket" }),
    // Cute
    t("wnagisaandsaki343", "Nagisa and Saki — Girlfriend, Girlfriend", "bow", "Cute", "Nagisa and Saki, both very loud. With floating panels.", "#4a869e #8c535a #b6cfd9", "#dfebf0 #f0f6f9 #ffffff", "#1f3138", "#566a73", "islands", "none", "plain", "bubbles", "run", "cloud bow", "twinkle", "glitch", { light: true, font: ROUND, picture: "wnagisaandsaki343", select: "fade" }),
    // Melancholic
    t("wiskaandalice350", "Iska and Alice — Our Last Crusade or the Rise of a New World", "butterfly", "Melancholic", "Iska, Alice and one white butterfly. With flat, quiet panels.", "#83b1ff #9d90db #dae8ff", "#07090e #0c1018 #181d2a", "#edf1f7", "#a0a9b8", "paper", "none", "plain", "storm", "run", "flake butterfly", "twinkle", "bloom", { font: BOOK, picture: "wiskaandalice350", select: "bracket" }),
    // Winter
    t("wiska351", "Iska — Our Last Crusade or the Rise of a New World", "blade", "Winter", "Iska with both swords in a frozen forest. With clear glass panels.", "#50bdff #7079db #caebff", "#070a0e #0d1218 #19212a", "#edf4f7", "#a0afb8", "glass", "none", "plain", "frost", "run", "leaf blade", "rise", "rise", { font: ENGRAVED, picture: "wiska351", select: "fade" }),
    // Scenery
    t("wmizutoandyume358", "Mizuto and Yume — My Stepmom's Daughter Is My Ex", "book", "Scenery", "Staring each other down in the bookstore. With clear glass panels.", "#ffd5a3 #9ec3db #fff2e3", "#0e0b0a #181412 #2a2321", "#f7f3ed", "#b8ada0", "glass", "none", "plain", "forest", "run", "heart book", "fall", "bloom", { font: SERIF, picture: "wmizutoandyume358", select: "fade" }),
    // Crimson
    t("wdesirherrman365", "Desir Herrman — A Returner's Magic Should Be Special", "star", "Crimson", "Desir and a red spell circle. With soft velvet panels.", "#ff6284 #77bedb #ffd0da", "#09090e #111118 #1f1f2a", "#f7edf0", "#b8a0a5", "velvet", "none", "plain", "bloodmoon", "run", "ring star", "twinkle", "fall", { font: SERIF, picture: "wdesirherrman365", select: "double" }),
    // Cinematic
    t("wfran368", "Fran — Reincarnated as a Sword", "flame", "Cinematic", "Fran walking along a burning horizon. With clear glass panels.", "#ffa257 #dbda75 #ffe3cd", "#0e0905 #18110b #2a1f16", "#f7f2ed", "#b8aaa0", "glass", "none", "plain", "horizon", "run", "blade flame", "twinkle", "bloom", { font: BOOK, picture: "wfran368", select: "underline" }),
    // Fantasy
    t("wfran372", "Fran II — Reincarnated as a Sword", "blade", "Fantasy", "Fran and her sword, light in every direction. With cut-glass corners.", "#78acff #dbcb9e #d7e6ff", "#090b0e #101318 #1e232a", "#edf1f7", "#a0a9b8", "crystal", "none", "plain", "gilded", "run", "spark blade", "twinkle", "fall", { font: SERIF, picture: "wfran372", select: "notch" }),
    // Cute
    t("wharutoandtheothe384", "Haruto and the Others — Am I Actually the Strongest?", "cloud", "Cute", "All hands in, seen from below. With round bubbles.", "#9fd4ff #62dba9 #e2f2ff", "#0e0809 #180f10 #2a1c1d", "#edf3f7", "#a0adb8", "bubbles", "none", "plain", "bubbles", "run", "leaf cloud", "twinkle", "bloom", { font: ROUND, picture: "wharutoandtheothe384", select: "notch" }),
    // Scenery
    t("wseikalamprogue387", "Seika Lamprogue — The Reincarnation of the Strongest Exorcist", "leaf", "Scenery", "Seika with his paper charms. With flat, quiet panels.", "#b6a3ff #8bb7db #e9e3ff", "#090b0e #101418 #1e242a", "#efedf7", "#a5a0b8", "paper", "none", "plain", "forest", "run", "ghost leaf", "float", "curtain", { font: HUMANIST, picture: "wseikalamprogue387", select: "double" }),
    // Fantasy
    t("wyifaseikaandamyu391", "Yifa, Seika and Amyu — The Reincarnation of the Strongest Exorcist", "leaf", "Fantasy", "Yifa, Seika and Amyu mid-spell. With double frames.", "#ffaa95 #98b6db #ffe5df", "#0e0c0b #181514 #2a2524", "#f7efed", "#b8a4a0", "gilded", "none", "plain", "gilded", "run", "blade leaf", "rise", "rise", { font: BOOK, picture: "wyifaseikaandamyu391", select: "invert" }),
    // Dark
    t("wthecorpsegod396", "The Corpse God — Dead Mount Death Play", "skull", "Dark", "The Corpse God holding on to who he is now. With soft velvet panels.", "#f489ff #6b58db #fcdbff", "#0d070e #170d18 #29192a", "#f6edf7", "#b5a0b8", "velvet", "none", "plain", "crescent", "run", "ghost skull", "fall", "bloom", { font: HUMANIST, picture: "wthecorpsegod396", select: "double" }),
    t("wpolkashinoyama403", "Polka Shinoyama — Dead Mount Death Play", "ghost", "Dark", "Polka with violet shadows around him. With double frames.", "#bb8aff #9eb6db #ebdcff", "#09090e #111118 #1f1f2a", "#f2edf7", "#aaa0b8", "gilded", "none", "plain", "crescent", "run", "eye ghost", "fall", "fall", { font: ENGRAVED, picture: "wpolkashinoyama403", select: "plate" }),
    // Scenery
    t("wireenaandard408", "Ireena and Ard — The Greatest Demon Lord Is Reborn as a Typical Nobody", "blossom", "Scenery", "Ireena and Ard in front of the hills. With floating panels.", "#38b4ff #9c8cdb #c3e8ff", "#05090e #0b0f18 #161d2a", "#edf4f7", "#a0afb8", "islands", "none", "plain", "forest", "run", "cloud blossom", "twinkle", "fall", { font: SERIF, picture: "wireenaandard408", select: "ring" }),
    t("wryotaandhisparty413", "Ryota and His Party — My Unique Skill Makes Me OP Even at Level 1", "cloud", "Scenery", "Ryota and everyone who followed him. With clear glass panels.", "#55a2ff #db957f #cce3ff", "#090b0e #111418 #1e232a", "#edf2f7", "#a0abb8", "glass", "none", "plain", "forest", "run", "bunny cloud", "rise", "curtain", { font: HUMANIST, picture: "wryotaandhisparty413", select: "double" }),
    // Cute
    t("wseiichiandfriend415", "Seiichi and Friends — The Fruit of Evolution", "leaf", "Cute", "Five people, all equally surprised. With floating panels.", "#ff6073 #dbae53 #ffcfd5", "#0e070a #180e11 #2a1a1f", "#f7edef", "#b8a0a3", "islands", "none", "plain", "bubbles", "run", "star leaf", "rise", "rise", { font: ROUND, picture: "wseiichiandfriend415", select: "notch" }),
    // Cinematic
    t("wsatou424", "Satou — Death March to the Parallel World Rhapsody", "star", "Cinematic", "Satou in the middle of a fight. With flat, quiet panels.", "#a3a6ff #dbb99e #e3e4ff", "#09090e #101018 #1e1e2a", "#edeef7", "#a0a0b8", "paper", "none", "plain", "horizon", "run", "streak star", "fall", "curtain", { font: NARROW, picture: "wsatou424", select: "pill" }),
    // Scenery
    t("wsatouandhisparty426", "Satou and His Party — Death March to the Parallel World Rhapsody", "cloud", "Scenery", "Everyone squeezed into one gondola. With flat, quiet panels.", "#a3b7ff #dbb09e #e3e9ff", "#0a0a0e #111218 #20212a", "#edf0f7", "#a0a5b8", "paper", "none", "plain", "forest", "run", "leaf cloud", "rise", "fall", { font: BOOK, picture: "wsatouandhisparty426", select: "double" }),
    // Cute
    t("wfenrys431", "Fenrys — Chillin' in Another World with Level 2 Super Cheat Powers", "paw", "Cute", "Fenrys peeking over the edge. With round bubbles.", "#9e7665 #65788c #d9c8c1", "#f0e4df #f9f2f0 #ffffff", "#38261f", "#735f56", "bubbles", "none", "plain", "bubbles", "run", "flake paw", "fall", "glitch", { light: true, font: ROUND, picture: "wfenrys431", select: "notch" }),
    // Dark
    t("wluxarcadia454", "Lux Arcadia — Undefeated Bahamut Chronicle", "gear", "Dark", "Lux in Bahamut in front of the moon. With thin lines.", "#a3b8ff #db8cad #e3eaff", "#0a0a0e #111118 #1f202a", "#edf0f7", "#a0a5b8", "outline", "none", "plain", "crescent", "run", "moon gear", "float", "fall", { font: ENGRAVED, picture: "wluxarcadia454", select: "ring" }),
    // Crimson
    t("wluxarcadia456", "Lux Arcadia II — Undefeated Bahamut Chronicle", "eye", "Crimson", "Two red eyes in the dark. With floating panels.", "#ff3843 #db9757 #ffc3c7", "#0e0707 #180e0e #2a1a1a", "#f7edee", "#b8a0a1", "islands", "none", "plain", "bloodmoon", "run", "flame eye", "rise", "glitch", { font: NARROW, picture: "wluxarcadia456", select: "double" }),
    // Fantasy
    t("wmamakooosuki467", "Mamako Oosuki — Do You Love Your Mom and Her Two-Hit Multi-Target Attacks?", "flame", "Fantasy", "Mamako with fire in one hand, water in the other. With clear glass panels.", "#3d7e9e #4f8c80 #b1cbd9", "#dfeaf0 #f0f6f9 #ffffff", "#1f3038", "#566973", "glass", "none", "plain", "gilded", "run", "drop flame", "float", "curtain", { light: true, font: SERIF, picture: "wmamakooosuki467", select: "ring" }),
    // Scenery
    t("wmamakooosuki473", "Mamako Oosuki II — Do You Love Your Mom and Her Two-Hit Multi-Target Attacks?", "cloud", "Scenery", "Mamako under a very blue sky. With floating panels.", "#3d829e #8c6e65 #b1cdd9", "#dfebf0 #f0f6f9 #ffffff", "#1f3138", "#566a73", "islands", "none", "plain", "forest", "run", "bow cloud", "rise", "rise", { light: true, font: SERIF, picture: "wmamakooosuki473", select: "ring" }),
    // Crimson
    t("wleonisandriselia475", "Leonis and Riselia — The Demon Sword Master of Excalibur Academy", "rose", "Crimson", "Riselia in red behind Leonis. With thin lines.", "#ff6a72 #db9dd4 #ffd2d5", "#0e0809 #180f11 #2a1c1f", "#f7edee", "#b8a0a1", "outline", "none", "plain", "bloodmoon", "run", "bat rose", "rise", "glitch", { font: SERIF, picture: "wleonisandriselia475", select: "notch" }),
    // Scenery
    t("wruitachibana481", "Rui Tachibana — Domestic Girlfriend", "leaf", "Scenery", "Rui with a coffee by the lake. With clear glass panels.", "#ffbba3 #a493db #ffebe3", "#0e090c #181015 #2a1e26", "#f7f0ed", "#b8a6a0", "glass", "none", "plain", "forest", "run", "wave leaf", "twinkle", "glitch", { font: HUMANIST, picture: "wruitachibana481", select: "bracket" }),
    // Melancholic
    t("wruitachibana488", "Rui Tachibana II — Domestic Girlfriend", "book", "Melancholic", "Rui by the library window. With thin lines.", "#a3afff #dbc29e #e3e7ff", "#0a090e #111118 #1f1f2a", "#edeff7", "#a0a3b8", "outline", "none", "plain", "storm", "run", "drop book", "fall", "glitch", { font: NARROW, picture: "wruitachibana488", select: "ring" }),
    // Cinematic
    t("wakiandmasamune493", "Aki and Masamune — Masamune-kun's Revenge", "bow", "Cinematic", "Aki has him by the tie. With floating panels.", "#64cdff #dbb883 #d1f0ff", "#070d0e #0d1718 #1a282a", "#edf4f7", "#a0b0b8", "islands", "none", "plain", "horizon", "run", "heart bow", "float", "fall", { font: NARROW, picture: "wakiandmasamune493", select: "invert" }),
    // Dreamy
    t("wakiandmasamune497", "Aki and Masamune II — Masamune-kun's Revenge", "petal", "Dreamy", "Aki and Masamune in washed-out light. With soft velvet panels.", "#8e8c5a #69658c #d9d8c1", "#f0efdf #f9f8f0 #ffffff", "#38371f", "#706f53", "velvet", "none", "plain", "clouds", "run", "sun petal", "rise", "curtain", { light: true, font: SERIF, picture: "wakiandmasamune497", select: "invert" }),
    // Cinematic
    t("wlughdiaandtarte505", "Lugh, Dia and Tarte — The World's Finest Assassin", "blade", "Cinematic", "Lugh with a gun, Dia and Tarte behind him. With clear glass panels.", "#ffbaa3 #9790db #ffeae3", "#0a080e #130f18 #211c2a", "#f7f0ed", "#b8a6a0", "glass", "none", "plain", "horizon", "run", "rose blade", "fall", "bloom", { font: HUMANIST, picture: "wlughdiaandtarte505", select: "notch" }),
    // Cute
    t("wlughandmaha509", "Lugh and Maha — The World's Finest Assassin", "bow", "Cute", "Lugh and Maha in the back of a carriage. With floating panels.", "#ffa5a3 #9cbddb #ffe4e3", "#0e080a #180f12 #2a1d20", "#f7eeed", "#b8a0a0", "islands", "none", "plain", "bubbles", "run", "cloud bow", "float", "bloom", { font: ROUND, picture: "wlughandmaha509", select: "double" }),
    // Dreamy
    t("wceliaclaire511", "Celia Claire — Seirei Gensouki: Spirit Chronicles", "ring", "Dreamy", "Celia in white, held by chains. With clear glass panels.", "#556c9e #5e858c #bbc4d9", "#dfe4f0 #f0f3f9 #ffffff", "#1f2738", "#565f73", "glass", "none", "plain", "clouds", "run", "rose ring", "float", "curtain", { light: true, font: ROUND, picture: "wceliaclaire511", select: "invert" }),
    // Winter
    t("wrioandlatifa510", "Rio and Latifa — Seirei Gensouki: Spirit Chronicles", "blade", "Winter", "Rio with his sword, Latifa hanging on. With flat, quiet panels.", "#51a1ff #db8987 #cbe3ff", "#05090e #0a1118 #151f2a", "#edf2f7", "#a0abb8", "paper", "none", "plain", "frost", "run", "flake blade", "fall", "curtain", { font: HUMANIST, picture: "wrioandlatifa510", select: "underline" }),
    // Cinematic
    t("wyuyatenjo514", "Yuya Tenjo — I Got a Cheat Skill in Another World", "blade", "Cinematic", "Yuya in front of a white castle. With flat, quiet panels.", "#a3cdff #db8296 #e3f0ff", "#0c0a0e #151218 #25212a", "#edf2f7", "#a0abb8", "paper", "none", "plain", "horizon", "run", "cloud blade", "fall", "curtain", { font: HUMANIST, picture: "wyuyatenjo514", select: "pill" }),
    // Dark
    t("wyuyalexiaandluna218", "Yuya, Lexia and Luna — I Got a Cheat Skill in Another World", "leaf", "Dark", "Yuya, Lexia and Luna in the forest. With flat, quiet panels.", "#ffa78b #85dbd4 #ffe5dc", "#0e0e0a #181811 #2a2a1f", "#f7f0ed", "#b8a6a0", "paper", "none", "plain", "crescent", "run", "blade leaf", "rise", "curtain", { font: ENGRAVED, picture: "wyuyalexiaandluna218", select: "bracket" }),
    // Celestial
    t("wsaitamaandgarou520", "Saitama and Garou — One Punch Man", "moon", "Celestial", "Two tiny figures and one enormous eye. With floating panels.", "#9fc3ff #9ed6db #e2edff", "#07090e #0d1118 #191f2a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "galaxy", "run", "star moon", "float", "bloom", { font: HUMANIST, picture: "wsaitamaandgarou520", select: "notch" }),
    // Minimal
    t("wsaitama529", "Saitama — One Punch Man", "dot", "Minimal", "Saitama, not impressed. With flat, quiet panels.", "#8664ff #db987e #dbd0ff", "#07050e #0d0a18 #1a152a", "#f0edf7", "#a5a0b8", "paper", "none", "plain", "silk", "run", "cloud dot", "float", "rise", { font: HUMANIST, picture: "wsaitama529", select: "underline" }),
    t("wsaitama537", "Saitama II — One Punch Man", "streak", "Minimal", "Saitama in ink, cape in the wind. With thin lines.", "#8c8786 #8c8787 #d9d6d6", "#f0e0df #f9f1f0 #ffffff", "#38211f", "#735856", "outline", "none", "plain", "silk", "run", "dot streak", "fall", "bloom", { light: true, font: NARROW, picture: "wsaitama537", select: "fade" }),
    // Celestial
    t("wgarou521", "Garou — One Punch Man", "star", "Celestial", "A galaxy moving inside Garou. With clear glass panels. The background moves.", "#3fccff #a65bdb #c5f0ff", "#050b0e #0a1318 #15232a", "#edf5f7", "#a0b1b8", "glass", "none", "plain", "galaxy", "run", "spark star", "fall", "bloom", { font: SERIF, picture: "wgarou521", select: "bracket" }),
    // Scenery
    t("takakitohno0", "Takaki Tohno — 5 Centimeters per Second", "blossom", "Scenery", "Cherry trees at the railway crossing where they promised to meet. With flat, quiet panels.", "#a3b9ff #c09edb #e3eaff", "#090a0e #111218 #1f202a", "#edf0f7", "#a0a5b8", "paper", "none", "plain", "forest", "run", "petal blossom", "float", "curtain", { font: HUMANIST, picture: "takakitohno0", select: "invert" }),
    // Winter
    t("takakiandakari1", "Takaki and Akari — 5 Centimeters per Second", "flake", "Winter", "Two people walking a snowed-in street at night. With cut-glass corners.", "#a3ccff #a49edb #e3f0ff", "#090b0e #101318 #1d222a", "#edf2f7", "#a0aab8", "crystal", "none", "plain", "frost", "run", "dot flake", "rise", "rise", { font: ENGRAVED, picture: "takakiandakari1", select: "ring" }),
    // Celestial
    t("takakiandkanae2", "Takaki and Kanae — 5 Centimeters per Second", "cloud", "Celestial", "Watching a rocket trail cross the evening sky. With cut-glass corners.", "#6f97ff #db9a92 #d4e0ff", "#06080e #0c0e18 #181b2a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "star cloud", "twinkle", "fall", { font: HUMANIST, picture: "takakiandkanae2", select: "ring" }),
    // Crimson
    t("shineinouzen4", "Shinei Nouzen — 86", "petal", "Crimson", "Shin and his worn-out Juggernaut in a field of red lilies. With glowing edges.", "#ff5752 #7480db #ffcccb", "#08050e #0f0a18 #1d152a", "#f7eeed", "#b8a0a0", "neon", "none", "plain", "bloodmoon", "run", "cloud petal", "twinkle", "glitch", { font: SERIF, picture: "shineinouzen4", select: "notch" }),
    // Cyberpunk
    t("shineinouzen5", "Shinei Nouzen II — 86", "bolt", "Cyberpunk", "Shin smiling in the blue light of the cockpit. With floating panels.", "#7198ff #9b84db #d4e0ff", "#05070e #0a0d18 #151a2a", "#edf0f7", "#a0a6b8", "islands", "none", "plain", "circuit", "run", "bit bolt", "rise", "fall", { font: NARROW, picture: "shineinouzen5", select: "notch" }),
    // Cute
    t("yukiitose6", "Yuki Itose — A Sign of Affection", "petal", "Cute", "Yuki, hands over her cheeks. With round bubbles.", "#9e7a65 #8c6573 #d9cac1", "#f0e5df #f9f3f0 #ffffff", "#38281f", "#736056", "bubbles", "none", "plain", "bubbles", "run", "dot petal", "rise", "glitch", { light: true, font: ROUND, picture: "yukiitose6", select: "underline" }),
    // Winter
    t("yukianditsuomi7", "Yuki and Itsuomi — A Sign of Affection", "flake", "Winter", "Two umbrellas in the snow, signing to each other. With clear glass panels.", "#72a0ff #b99edb #d5e3ff", "#07090e #0d1018 #191e2a", "#edf1f7", "#a0a8b8", "glass", "none", "plain", "frost", "run", "dot flake", "rise", "glitch", { font: ENGRAVED, picture: "yukianditsuomi7", select: "bracket" }),
    // Dreamy
    t("itsuominagi8", "Itsuomi Nagi — A Sign of Affection", "sun", "Dreamy", "Itsuomi holding Yuki's hands in warm light. With round bubbles.", "#ffd69b #97b6db #fff3e1", "#0a0a0e #111218 #1f212a", "#f7f3ed", "#b8aea0", "bubbles", "none", "plain", "clouds", "run", "petal sun", "fall", "bloom", { font: SERIF, picture: "itsuominagi8", select: "pill" }),
    // Fantasy
    t("lufasmaphaahl9", "Lufas Maphaahl — A Wild Last Boss Appeared!", "feather", "Fantasy", "The Black-Winged Supreme with her wings open. With soft velvet panels.", "#ff8174 #b79bdb #ffd9d5", "#0d090e #161018 #271e2a", "#f7eeed", "#b8a2a0", "velvet", "none", "plain", "gilded", "run", "crown feather", "fall", "fall", { font: SERIF, picture: "lufasmaphaahl9", select: "invert" }),
    // Celestial
    t("kuroyukihime10", "Kuroyukihime — Accel World", "butterfly", "Celestial", "Kuroyukihime at the festival, with a paper fan. With floating panels.", "#4d82ff #db6965 #cadaff", "#0a090e #111018 #1f1d2a", "#edf0f7", "#a0a7b8", "islands", "none", "plain", "galaxy", "run", "star butterfly", "fall", "glitch", { font: SERIF, picture: "kuroyukihime10", select: "notch" }),
    // Cyberpunk
    t("kuroyukihime11", "Kuroyukihime II — Accel World", "butterfly", "Cyberpunk", "Kuroyukihime in a storm of violet sparks. With glowing edges.", "#e66eff #8199db #f8d3ff", "#07090e #0e1018 #1a1d2a", "#f6edf7", "#b4a0b8", "neon", "none", "plain", "circuit", "run", "spark butterfly", "fall", "rise", { font: NARROW, picture: "kuroyukihime11", select: "plate" }),
    // Cute
    t("komichiakebi12", "Komichi Akebi — Akebi's Sailor Uniform", "sun", "Cute", "Komichi laughing under a straw hat. With floating panels.", "#ffd8a3 #9ebbdb #fff3e3", "#0c0b0e #151418 #25242a", "#f7f3ed", "#b8ada0", "islands", "none", "plain", "bubbles", "run", "petal sun", "fall", "bloom", { font: ROUND, picture: "komichiakebi12", select: "invert" }),
    t("komichiakebi13", "Komichi Akebi II — Akebi's Sailor Uniform", "star", "Cute", "Komichi mid-leap in her sailor uniform. With round bubbles.", "#6f93ff #db72a0 #d4dfff", "#07090e #0e1118 #1a1f2a", "#edf0f7", "#a0a6b8", "bubbles", "none", "plain", "bubbles", "run", "petal star", "float", "rise", { font: ROUND, picture: "komichiakebi13", select: "notch" }),
    t("mashakujou14", "Masha Kujou — Alya Sometimes Hides Her Feelings in Russian", "star", "Cute", "Masha with a finger to her lips. With floating panels.", "#fad397 #dba19e #fff3e1", "#0e0c08 #18150f #2a261c", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "bubbles", "run", "petal star", "float", "glitch", { font: ROUND, picture: "mashakujou14", select: "fade" }),
    // Dreamy
    t("mashakujou15", "Masha Kujou II — Alya Sometimes Hides Her Feelings in Russian", "sun", "Dreamy", "Masha looking back in soft morning light. With soft velvet panels.", "#9e8665 #888c65 #d9cfc1", "#f0e9df #f9f5f0 #ffffff", "#382d1f", "#736756", "velvet", "none", "plain", "clouds", "run", "dot sun", "rise", "rise", { light: true, font: HUMANIST, picture: "mashakujou15", select: "ring" }),
    // Dark
    t("kanadetachibana16", "Kanade Tachibana — Angel Beats!", "feather", "Dark", "Angel standing in falling blue light. With soft velvet panels.", "#6d85ff #82c1db #d3daff", "#05060e #0a0c18 #15182a", "#edeff7", "#a0a4b8", "velvet", "none", "plain", "crescent", "run", "streak feather", "fall", "curtain", { font: ENGRAVED, picture: "kanadetachibana16", select: "notch" }),
    // Fantasy
    t("kanadetachibana17", "Kanade Tachibana II — Angel Beats!", "note", "Fantasy", "Angel at a piano in the open field, one wing out. With cut-glass corners.", "#6382ff #dbc485 #d0daff", "#05070e #0a0c18 #15182a", "#edeff7", "#a0a5b8", "crystal", "none", "plain", "gilded", "run", "feather note", "float", "fall", { font: SERIF, picture: "kanadetachibana17", select: "invert" }),
    // Dark
    t("jintayadomi18", "Jinta Yadomi — Anohana", "dot", "Dark", "Jinta against pure black. With double frames.", "#ff77a4 #dbbd9e #ffd6e4", "#0e0d0e #181618 #29272a", "#f7edf1", "#b8a0a8", "gilded", "none", "plain", "crescent", "run", "spark dot", "rise", "curtain", { font: SERIF, picture: "jintayadomi18", select: "fade" }),
    // Dreamy
    t("menma20", "Menma — Anohana", "cloud", "Dreamy", "Menma looking up into a lilac sky. With clear glass panels.", "#3e5b9e #5e508c #b1bdd9", "#dfe4f0 #f0f3f9 #ffffff", "#1f2638", "#565f73", "glass", "none", "plain", "clouds", "run", "petal cloud", "rise", "rise", { light: true, font: ROUND, picture: "menma20", select: "plate" }),
    // Dark
    t("meimisaki21", "Mei Misaki — Another", "eye", "Dark", "Mei, her eyepatch and one red eye. With thin lines.", "#f4f5ff #dbd4d3 #fcfcff", "#0d0d0e #171618 #28272a", "#edeff7", "#a0a3b8", "outline", "none", "plain", "crescent", "run", "feather eye", "rise", "bloom", { font: HUMANIST, picture: "meimisaki21", select: "underline" }),
    // Cinematic
    t("meimisaki22", "Mei Misaki II — Another", "feather", "Cinematic", "Mei on the roof at dusk while the others stand apart. With floating panels.", "#fad595 #d0db9d #fff4e0", "#0e0b0a #181311 #2a2320", "#f7f4ed", "#b8afa0", "islands", "none", "plain", "horizon", "run", "feather", "rise", "fall", { font: HUMANIST, picture: "meimisaki22", select: "double" }),
    // Scenery
    t("sho24", "Sho — Arrietty", "leaf", "Scenery", "Sho reading in the wildflowers. With floating panels.", "#cffa8f #dbc19a #f2ffde", "#0b0e0a #141812 #242a20", "#f3f7ed", "#aeb8a0", "islands", "none", "plain", "forest", "run", "petal leaf", "fall", "rise", { font: BOOK, picture: "sho24", select: "underline" }),
    t("arriettyandsho25", "Arrietty and Sho — Arrietty", "petal", "Scenery", "A tiny girl and a boy among the poppies. With clear glass panels.", "#9bddff #b0db8d #e1f5ff", "#0a0e09 #121811 #202a1f", "#edf4f7", "#a0b0b8", "glass", "none", "plain", "forest", "run", "leaf petal", "float", "rise", { font: HUMANIST, picture: "arriettyandsho25", select: "ring" }),
    t("seishuhanda26", "Seishu Handa — Barakamon", "cloud", "Scenery", "Handa with an idea, against the island sky. With flat, quiet panels.", "#7ac2ff #dbbd99 #d7edff", "#0b0b0e #131418 #23242a", "#edf3f7", "#a0adb8", "paper", "none", "plain", "forest", "run", "leaf cloud", "float", "glitch", { font: BOOK, picture: "seishuhanda26", select: "pill" }),
    t("seishuhanda27", "Seishu Handa II — Barakamon", "leaf", "Scenery", "Handa just off the boat, already lost. With floating panels.", "#ffd7a3 #96c0db #fff3e3", "#0e0d0a #181612 #2a2720", "#f7f3ed", "#b8ada0", "islands", "none", "plain", "forest", "run", "cloud leaf", "rise", "fall", { font: BOOK, picture: "seishuhanda27", select: "fade" }),
    // Abstract
    t("akihitokanbara29", "Akihito Kanbara — Beyond the Boundary", "leaf", "Abstract", "Akihito breaking into green and violet. With thin lines.", "#9184ff #dbc09e #dedaff", "#09090e #101018 #1e1d2a", "#efedf7", "#a2a0b8", "outline", "none", "plain", "silk", "run", "spark leaf", "float", "glitch", { font: NARROW, picture: "akihitokanbara29", select: "ring" }),
    t("yuno30", "Yuno — Black Clover", "clover", "Abstract", "Yuno wrapped in green wind magic. With glowing edges.", "#b0fa6f #71acdb #e8ffd5", "#050c0e #0a1518 #15242a", "#f2f7ed", "#abb8a0", "neon", "none", "plain", "silk", "run", "bolt clover", "rise", "glitch", { font: MONO, picture: "yuno30", select: "plate" }),
    // Celestial
    t("asta31", "Asta — Black Clover", "cloud", "Celestial", "Asta flying far above the clouds. With clear glass panels.", "#48639e #62568c #b5c1d9", "#dfe4f0 #f0f3f9 #ffffff", "#1f2738", "#565f73", "glass", "none", "plain", "galaxy", "run", "feather cloud", "twinkle", "glitch", { light: true, font: NARROW, picture: "asta31", select: "invert" }),
    // Cinematic
    t("yamisukehiro32", "Yami Sukehiro — Black Clover", "cloud", "Cinematic", "Yami on the ridge after sunset. With clear glass panels.", "#ff919b #938ddb #ffdee1", "#0d080e #170f18 #281d2a", "#f7edee", "#b8a0a2", "glass", "none", "plain", "horizon", "run", "blade cloud", "float", "fall", { font: HUMANIST, picture: "yamisukehiro32", select: "fade" }),
    // Minimal
    t("sayakisaragi33", "Saya Kisaragi — Blood-C", "blade", "Minimal", "Saya in ink, her sword half drawn. With flat, quiet panels.", "#fff6f4 #dbd3d5 #fffcfc", "#0e0d0d #181716 #2a2827", "#f7f0ed", "#b8a6a0", "paper", "none", "plain", "silk", "run", "petal blade", "float", "curtain", { font: NARROW, picture: "sayakisaragi33", select: "double" }),
    // Dreamy
    t("hinachono35", "Hina Chono — Blue Box", "feather", "Dreamy", "Hina with blue wings behind her. With round bubbles.", "#53c0ff #727cdb #cbecff", "#07090e #0c1018 #181e2a", "#edf4f7", "#a0afb8", "bubbles", "none", "plain", "clouds", "run", "bubble feather", "twinkle", "fall", { font: SERIF, picture: "hinachono35", select: "plate" }),
    // Cinematic
    t("taikiandchinatsu36", "Taiki and Chinatsu — Blue Box", "sun", "Cinematic", "Ankle-deep in the sea at sunset. With flat, quiet panels.", "#ffb386 #db919e #ffe8db", "#0e0808 #180f0f #2a1c1d", "#f7f1ed", "#b8a9a0", "paper", "none", "plain", "horizon", "run", "wave sun", "fall", "glitch", { font: BOOK, picture: "taikiandchinatsu36", select: "invert" }),
    // Minimal
    t("taikiinomata37", "Taiki Inomata — Blue Box", "sun", "Minimal", "Taiki with the biggest smile he has. With thin lines.", "#9e7665 #65678c #d9c8c1", "#f0e4df #f9f2f0 #ffffff", "#38261f", "#735e56", "outline", "none", "plain", "silk", "run", "dot sun", "twinkle", "curtain", { light: true, font: HUMANIST, picture: "taikiinomata37", select: "pill" }),
    // Cyberpunk
    t("thetruecrosstrio38", "The True Cross Trio — Blue Exorcist", "flame", "Cyberpunk", "Yukio, Rin and Shiemi over a blue mechanism. With thin lines.", "#55b6ff #73dbd0 #cce9ff", "#05080e #0a0f18 #151d2a", "#edf3f7", "#a0adb8", "outline", "none", "plain", "circuit", "run", "gear flame", "float", "fall", { font: MONO, picture: "thetruecrosstrio38", select: "plate" }),
    // Abstract
    t("yoichiisagi41", "Yoichi Isagi — Blue Lock", "bolt", "Abstract", "Isagi roaring in the rain. With thick borders.", "#99b4ff #ae9ddb #e0e9ff", "#090a0e #101218 #1d212a", "#edf0f7", "#a0a6b8", "brutal", "none", "plain", "silk", "run", "streak bolt", "fall", "curtain", { font: NARROW, picture: "yoichiisagi41", select: "invert" }),
    // Cinematic
    t("hitorigotoh43", "Hitori Gotoh — Bocchi the Rock!", "note", "Cinematic", "Bocchi on her knees with the Les Paul. With floating panels.", "#ffa3b1 #dbca9e #ffe3e8", "#0e0c0e #181418 #2a242a", "#f7edef", "#b8a0a3", "islands", "none", "plain", "horizon", "run", "bolt note", "twinkle", "rise", { font: NARROW, picture: "hitorigotoh43", select: "fade" }),
    // Crimson
    t("ikuyokita44", "Ikuyo Kita — Bocchi the Rock!", "note", "Crimson", "Kita in red paint, headphones in. With soft velvet panels.", "#ff5153 #db71ab #ffcbcb", "#0e0807 #180e0e #2a1b1a", "#f7edee", "#b8a0a0", "velvet", "none", "plain", "bloodmoon", "run", "petal note", "fall", "rise", { font: NARROW, picture: "ikuyokita44", select: "pill" }),
    // Scenery
    t("hibiki45", "Hibiki — Bubble", "bubble", "Scenery", "Hibiki running over a floating Tokyo. With clear glass panels.", "#93f1ff #99dbc0 #dffbff", "#0a0e0e #121818 #212a2a", "#edf6f7", "#a0b4b8", "glass", "none", "plain", "forest", "run", "cloud bubble", "float", "curtain", { font: HUMANIST, picture: "hibiki45", select: "double" }),
    // Dreamy
    t("uta46", "Uta — Bubble", "bubble", "Dreamy", "Uta surrounded by glowing bubbles. With soft velvet panels.", "#6485ff #bf97db #d0daff", "#06070e #0b0d18 #16192a", "#edf0f7", "#a0a5b8", "velvet", "none", "plain", "clouds", "run", "wave bubble", "twinkle", "curtain", { font: ROUND, picture: "uta46", select: "ring" }),
    t("osamudazai48", "Osamu Dazai — Bungo Stray Dogs", "petal", "Dreamy", "Dazai in a street full of petals. With clear glass panels.", "#9e8065 #8c6568 #d9ccc1", "#f0e7df #f9f4f0 #ffffff", "#382b1f", "#736356", "glass", "none", "plain", "clouds", "run", "book petal", "float", "glitch", { light: true, font: SERIF, picture: "osamudazai48", select: "underline" }),
    // Cute
    t("sakurakinomoto49", "Sakura Kinomoto — Cardcaptor Sakura", "bow", "Cute", "Sakura with a ribbon and pale wings. With round bubbles.", "#9e7650 #8c6574 #d9c8b9", "#f0e7df #f9f4f0 #ffffff", "#382b1f", "#736456", "bubbles", "none", "plain", "bubbles", "run", "petal bow", "rise", "rise", { light: true, font: ROUND, picture: "sakurakinomoto49", select: "double" }),
    // Scenery
    t("caroleandtuesday51", "Carole and Tuesday — Carole & Tuesday", "note", "Scenery", "Playing by the lake with the city behind. With flat, quiet panels.", "#98fa88 #81cfdb #e1ffdc", "#080e07 #0e180d #1b2a19", "#eff7ed", "#a3b8a0", "paper", "none", "plain", "forest", "run", "leaf note", "fall", "fall", { font: SERIF, picture: "caroleandtuesday51", select: "fade" }),
    t("sheeta54", "Sheeta — Castle in the Sky", "cloud", "Scenery", "Sheeta surrounded by white doves. With floating panels.", "#7fe1ff #dbc49e #d8f6ff", "#0e0a08 #18120f #2a201c", "#edf5f7", "#a0b2b8", "islands", "none", "plain", "forest", "run", "feather cloud", "rise", "bloom", { font: BOOK, picture: "sheeta54", select: "underline" }),
    // Dreamy
    t("nagisafurukawa56", "Nagisa Furukawa — Clannad", "petal", "Dreamy", "Nagisa in a field of yellow flowers. With round bubbles.", "#9b8c57 #657b8c #d9d2bc", "#f0ecdf #f9f7f0 #ffffff", "#38321f", "#736c56", "bubbles", "none", "plain", "clouds", "run", "sun petal", "twinkle", "bloom", { light: true, font: HUMANIST, picture: "nagisafurukawa56", select: "ring" }),
    // Melancholic
    t("tomoyaokazaki57", "Tomoya Okazaki — Clannad", "drop", "Melancholic", "Tomoya with his head in his hands. With clear glass panels.", "#ff8bbb #9981db #ffdceb", "#0e080d #180e17 #2a1b28", "#f7edf2", "#b8a0aa", "glass", "none", "plain", "storm", "run", "dot drop", "rise", "bloom", { font: HUMANIST, picture: "tomoyaokazaki57", select: "notch" }),
    // Fantasy
    t("clare61", "Clare — Claymore", "blade", "Fantasy", "Clare at the window of a ruined keep. With double frames.", "#ffcea3 #93a9db #fff0e3", "#0a0b0e #121318 #20222a", "#f7f2ed", "#b8aba0", "gilded", "none", "plain", "gilded", "run", "feather blade", "float", "curtain", { font: SERIF, picture: "clare61", select: "plate" }),
    // Minimal
    t("allenwalker63", "Allen Walker — D.Gray-man", "star", "Minimal", "Allen in white, a red star over one eye. With flat, quiet panels.", "#fff5f4 #d3d9db #fffcfc", "#0d0e0e #161818 #272a2a", "#f7efed", "#b8a3a0", "paper", "none", "plain", "silk", "run", "feather star", "fall", "rise", { font: HUMANIST, picture: "allenwalker63", select: "fade" }),
    // Dreamy
    t("kyokokirigiri66", "Kyoko Kirigiri — Danganronpa", "eye", "Dreamy", "Kyoko in violet, already sure who did it. With soft velvet panels.", "#84bbff #b79edb #daeaff", "#06060e #0c0c18 #17182a", "#edf2f7", "#a0aab8", "velvet", "none", "plain", "clouds", "run", "petal eye", "rise", "rise", { font: HUMANIST, picture: "kyokokirigiri66", select: "double" }),
    // Dark
    t("nagitokomaeda68", "Nagito Komaeda — Danganronpa", "clover", "Dark", "Nagito and his very wide smile. With flat, quiet panels.", "#99f5ff #9eaddb #e0fcff", "#090e0e #101718 #1e292a", "#edf6f7", "#a0b5b8", "paper", "none", "plain", "crescent", "run", "spark clover", "twinkle", "fall", { font: HUMANIST, picture: "nagitokomaeda68", select: "notch" }),
    // Fantasy
    t("ichigo69", "Ichigo — Darling in the Franxx", "petal", "Fantasy", "Ichigo with a red hibiscus over one eye. With clear glass panels.", "#ff383d #77a4db #ffc3c5", "#0e060b #180c14 #2a1724", "#f7edee", "#b8a0a0", "glass", "none", "plain", "gilded", "run", "leaf petal", "twinkle", "rise", { font: ENGRAVED, picture: "ichigo69", select: "bracket" }),
    // Cute
    t("marcilledonato70", "Marcille Donato — Delicious in Dungeon", "leaf", "Cute", "Marcille about to try something from the pot. With floating panels.", "#ffd8a3 #d4db9e #fff3e3", "#0e0c0a #181611 #2a261f", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "bubbles", "run", "star leaf", "rise", "bloom", { font: ROUND, picture: "marcilledonato70", select: "notch" }),
    // Fantasy
    t("marcilledonato71", "Marcille Donato II — Delicious in Dungeon", "leaf", "Fantasy", "Marcille casting, hair tied back. With soft velvet panels.", "#6ec8ff #dbb499 #d3efff", "#090e09 #111811 #1f2a1f", "#edf4f7", "#a0afb8", "velvet", "none", "plain", "gilded", "run", "spark leaf", "fall", "bloom", { font: ENGRAVED, picture: "marcilledonato71", select: "underline" }),
    t("laiostouden72", "Laios Touden — Delicious in Dungeon", "leaf", "Fantasy", "Laios enjoying a meal nobody else wants. With cut-glass corners.", "#ffd5a3 #a89edb #fff2e3", "#0c0b0e #151318 #25222a", "#f7f3ed", "#b8ada0", "crystal", "none", "plain", "gilded", "run", "blade leaf", "twinkle", "bloom", { font: BOOK, picture: "laiostouden72", select: "invert" }),
    // Celestial
    t("vegeta73", "Vegeta — Dragon Ball", "bolt", "Celestial", "Vegeta in front of a blue moon and lightning. With cut-glass corners.", "#385fff #8558db #c3cfff", "#05060e #0a0c18 #15172a", "#edeff7", "#a0a4b8", "crystal", "none", "plain", "galaxy", "run", "moon bolt", "rise", "fall", { font: HUMANIST, picture: "vegeta73", select: "plate" }),
    t("goku75", "Goku — Dragon Ball", "star", "Celestial", "Goku watching a comet over the grass. With floating panels.", "#3883ff #5dd0db #c3daff", "#05080e #0a0f18 #151c2a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "galaxy", "run", "streak star", "fall", "glitch", { font: HUMANIST, picture: "goku75", select: "pill" }),
    // Fantasy
    t("gohan76", "Gohan — Dragon Ball", "bolt", "Fantasy", "Gohan with his power let go, under a purple sky. With double frames.", "#6c599e #466c8c #c4bcd9", "#e4dff0 #f2f0f9 #ffffff", "#261f38", "#5e5673", "gilded", "none", "plain", "gilded", "run", "cloud bolt", "twinkle", "fall", { light: true, font: SERIF, picture: "gohan76", select: "plate" }),
    // Minimal
    t("celtysturluson77", "Celty Sturluson — Durarara!!", "cat", "Minimal", "Celty and her yellow helmet. With thin lines.", "#9fdaff #9edbd2 #e2f4ff", "#090c0e #101518 #1d252a", "#edf4f7", "#a0aeb8", "outline", "none", "plain", "silk", "run", "dot cat", "fall", "curtain", { font: NARROW, picture: "celtysturluson77", select: "pill" }),
    // Celestial
    t("izayaorihara78", "Izaya Orihara — Durarara!!", "moon", "Celestial", "Izaya on a rooftop in front of the moon. With clear glass panels.", "#6eafff #8b83db #d4e7ff", "#05070e #0a0d18 #151a2a", "#edf2f7", "#a0aab8", "glass", "none", "plain", "galaxy", "run", "feather moon", "twinkle", "rise", { font: NARROW, picture: "izayaorihara78", select: "notch" }),
    // Crimson
    t("lucy82", "Lucy — Elfen Lied", "eye", "Crimson", "Lucy's eye through red hair. With floating panels.", "#ff383d #db9b57 #ffc3c5", "#0e0505 #180a0a #2a1515", "#f7edee", "#b8a0a0", "islands", "none", "plain", "bloodmoon", "run", "drop eye", "rise", "curtain", { font: SERIF, picture: "lucy82", select: "notch" }),
    // Winter
    t("satoruandkayo83", "Satoru and Kayo — Erased", "flake", "Winter", "Holding hands under the tree in the snow. With flat, quiet panels.", "#5bb6ff #77dbd2 #cee9ff", "#050a0e #0b1118 #16202a", "#edf3f7", "#a0adb8", "paper", "none", "plain", "frost", "run", "star flake", "fall", "bloom", { font: HUMANIST, picture: "satoruandkayo83", select: "double" }),
    t("kayohinazuki84", "Kayo Hinazuki — Erased", "flake", "Winter", "Kayo warming her hands. With cut-glass corners.", "#ff9e88 #7f95db #ffe2db", "#0e080e #180f18 #2a1c2a", "#f7efed", "#b8a4a0", "crystal", "none", "plain", "frost", "run", "dot flake", "rise", "fall", { font: ENGRAVED, picture: "kayohinazuki84", select: "ring" }),
    t("satoruandkayo85", "Satoru and Kayo II — Erased", "flake", "Winter", "The snow tree, lit up behind them. With clear glass panels.", "#a3f0ff #dbb69e #e3fbff", "#07080e #0d0f18 #191c2a", "#edf6f7", "#a0b4b8", "glass", "none", "plain", "frost", "run", "star flake", "rise", "glitch", { font: HUMANIST, picture: "satoruandkayo85", select: "underline" }),
    // Minimal
    t("harukoharuhara87", "Haruko Haruhara — FLCL", "star", "Minimal", "Haruko and her goggles, grinning. With flat, quiet panels.", "#9e7062 #8c6571 #d9c6c0", "#f0e3df #f9f2f0 #ffffff", "#38251f", "#735d56", "paper", "none", "plain", "silk", "run", "bolt star", "float", "curtain", { light: true, font: NARROW, picture: "harukoharuhara87", select: "notch" }),
    // Fantasy
    t("mavisvermillion89", "Mavis Vermillion — Fairy Tail", "feather", "Fantasy", "Mavis in black lace, not amused. With clear glass panels.", "#faf9ef #d3d8db #fffffc", "#0e0e0d #181816 #2a2a27", "#f7f7ed", "#b8b6a0", "glass", "none", "plain", "gilded", "run", "leaf feather", "fall", "curtain", { font: BOOK, picture: "mavisvermillion89", select: "underline" }),
    // Melancholic
    t("harukananase91", "Haruka Nanase — Free!", "drop", "Melancholic", "Haruka awake but not happy about it. With flat, quiet panels.", "#7cc2ff #8b8bdb #d8edff", "#05080e #0a0f18 #151d2a", "#edf3f7", "#a0acb8", "paper", "none", "plain", "storm", "run", "wave drop", "twinkle", "bloom", { font: NARROW, picture: "harukananase91", select: "plate" }),
    // Crimson
    t("rinmatsuoka92", "Rin Matsuoka — Free!", "drop", "Crimson", "Rin in the red of the locker room light. With thin lines.", "#ff4943 #db68a3 #ffc8c7", "#0e0506 #180a0b #2a1516", "#f7eeed", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "eye drop", "float", "bloom", { font: NARROW, picture: "rinmatsuoka92", select: "invert" }),
    // Dreamy
    t("yukisohma93", "Yuki Sohma — Fruits Basket", "petal", "Dreamy", "Yuki in white with a hydrangea. With clear glass panels.", "#8a868c #87898c #d8d6d9", "#e9dff0 #f5f0f9 #ffffff", "#2e1f38", "#675673", "glass", "none", "plain", "clouds", "run", "flake petal", "rise", "rise", { light: true, font: SERIF, picture: "yukisohma93", select: "notch" }),
    // Cinematic
    t("kyosohma94", "Kyo Sohma — Fruits Basket", "leaf", "Cinematic", "Kyo under the autumn trees. With clear glass panels.", "#ffa55d #db87a0 #ffe4ce", "#0e0706 #180e0c #2a1a17", "#f7f2ed", "#b8aaa0", "glass", "none", "plain", "horizon", "run", "sun leaf", "twinkle", "bloom", { font: BOOK, picture: "kyosohma94", select: "plate" }),
    // Dreamy
    t("tohruandkyo95", "Tohru and Kyo — Fruits Basket", "petal", "Dreamy", "Tohru and Kyo by the water, finally. With round bubbles.", "#63899e #608c65 #c0d0d9", "#dfeaf0 #f0f5f9 #ffffff", "#1f2f38", "#566873", "bubbles", "none", "plain", "clouds", "run", "cloud petal", "fall", "fall", { light: true, font: HUMANIST, picture: "tohruandkyo95", select: "invert" }),
    // Melancholic
    t("yunogasai96", "Yuno Gasai — Future Diary", "square", "Melancholic", "Yuno in the elevator, looking up at you. With thin lines.", "#9ce0ff #db959d #e1f6ff", "#090c0e #101618 #1d262a", "#edf4f7", "#a0b0b8", "outline", "none", "plain", "storm", "run", "heart square", "float", "curtain", { font: HUMANIST, picture: "yunogasai96", select: "ring" }),
    // Cyberpunk
    t("yunogasai98", "Yuno Gasai II — Future Diary", "square", "Cyberpunk", "Yuno in pink light from a window. With floating panels.", "#ff9cda #ba7adb #ffe1f4", "#0e080d #180f17 #2a1c29", "#f7edf4", "#b8a0af", "islands", "none", "plain", "circuit", "run", "heart square", "rise", "fall", { font: NARROW, picture: "yunogasai98", select: "double" }),
    // Dark
    t("gintokisakata100", "Gintoki Sakata — Gintama", "rose", "Dark", "Gintoki in a wall of roses. With soft velvet panels.", "#9ed4ff #db8782 #e2f2ff", "#080b0e #0f1318 #1c222a", "#edf3f7", "#a0adb8", "velvet", "none", "plain", "crescent", "run", "petal rose", "rise", "bloom", { font: SERIF, picture: "gintokisakata100", select: "bracket" }),
    // Cute
    t("kaguraandsadahar102", "Kagura and Sadaharu — Gintama", "paw", "Cute", "Kagura riding on Sadaharu. With round bubbles.", "#ff7c74 #dbb986 #ffd8d5", "#0e0a07 #18110c #2a1f18", "#f7eeed", "#b8a1a0", "bubbles", "none", "plain", "bubbles", "run", "heart paw", "twinkle", "rise", { font: ROUND, picture: "kaguraandsadahar102", select: "bracket" }),
    t("ninaiseri103", "Nina Iseri — Girls Band Cry", "note", "Cute", "Nina checking her phone, sweating a little. With floating panels.", "#ff7d6f #dbca9b #ffd8d4", "#0e0908 #18100f #2a1d1c", "#f7eeed", "#b8a2a0", "islands", "none", "plain", "bubbles", "run", "heart note", "rise", "fall", { font: ROUND, picture: "ninaiseri103", select: "notch" }),
    // Dark
    t("ninaiseri104", "Nina Iseri II — Girls Band Cry", "note", "Dark", "Nina's blue eyes in a dark hallway. With double frames.", "#ff98b8 #dbc39e #ffe0ea", "#0e0d09 #181610 #2a271d", "#f7edf1", "#b8a0a7", "gilded", "none", "plain", "crescent", "run", "spark note", "float", "rise", { font: SERIF, picture: "ninaiseri104", select: "underline" }),
    // Cyberpunk
    t("ritsukauenoyama106", "Ritsuka Uenoyama — Given", "note", "Cyberpunk", "Ritsuka on stage in blue light. With glowing edges.", "#4a78ff #8c6ddb #c9d6ff", "#05060e #0a0b18 #15172a", "#edf0f7", "#a0a6b8", "neon", "none", "plain", "circuit", "run", "spark note", "twinkle", "rise", { font: NARROW, picture: "ritsukauenoyama106", select: "double" }),
    // Dark
    t("goblinslayer109", "Goblin Slayer — Goblin Slayer", "blade", "Dark", "One red eye behind the visor. With thin lines.", "#ff4376 #938cdb #ffc6d6", "#0a070e #120d18 #21192a", "#f7edf0", "#b8a0a6", "outline", "none", "plain", "crescent", "run", "flame blade", "twinkle", "rise", { font: SERIF, picture: "goblinslayer109", select: "fade" }),
    t("victoriquedebloi111", "Victorique de Blois — Gosick", "crown", "Dark", "Victorique under a stained glass window. With flat, quiet panels.", "#3951ff #9563db #c4cbff", "#05060e #0a0c18 #15182a", "#edeff7", "#a0a3b8", "paper", "none", "plain", "crescent", "run", "rose crown", "twinkle", "curtain", { font: ENGRAVED, picture: "victoriquedebloi111", select: "ring" }),
    // Cute
    t("victoriquedebloi112", "Victorique de Blois II — Gosick", "crown", "Cute", "Victorique asleep in her ribbons. With round bubbles.", "#ffdaa3 #dba19e #fff4e3", "#0e0c0c #181615 #2a2625", "#f7f3ed", "#b8aea0", "bubbles", "none", "plain", "bubbles", "run", "rose crown", "float", "glitch", { font: ROUND, picture: "victoriquedebloi112", select: "underline" }),
    // Minimal
    t("inoriyuzuriha115", "Inori Yuzuriha — Guilty Crown", "triangle", "Minimal", "Inori resting beside the great sword. With thin lines.", "#9e504c #72568c #d9b9b7", "#f0e0df #f9f0f0 #ffffff", "#38201f", "#735856", "outline", "none", "plain", "silk", "run", "bow triangle", "float", "rise", { light: true, font: NARROW, picture: "inoriyuzuriha115", select: "notch" }),
    // Dark
    t("tobiokageyama116", "Tobio Kageyama — Haikyuu!!", "feather", "Dark", "Kageyama in front of an eclipse, crows around him. With soft velvet panels.", "#ff8c82 #92bbdb #ffdcda", "#0e0908 #18100f #2a1d1c", "#f7eeed", "#b8a2a0", "velvet", "none", "plain", "crescent", "run", "feather", "rise", "glitch", { font: HUMANIST, picture: "tobiokageyama116", select: "pill" }),
    // Minimal
    t("tobiokageyama119", "Tobio Kageyama II — Haikyuu!!", "note", "Minimal", "Kageyama in a scarf with his headphones on. With flat, quiet panels.", "#445e9e #8c7a63 #b4bed9", "#dfe4f0 #f0f2f9 #ffffff", "#1f2638", "#565e73", "paper", "none", "plain", "silk", "run", "dot note", "float", "fall", { light: true, font: NARROW, picture: "tobiokageyama119", select: "invert" }),
    // Celestial
    t("xielian122", "Xie Lian — Heaven Official's Blessing", "moon", "Celestial", "Xie Lian and a red umbrella far off in the clouds. With cut-glass corners.", "#8ca9ff #95cddb #dce5ff", "#05060e #0a0c18 #15182a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "petal moon", "float", "glitch", { font: HUMANIST, picture: "xielian122", select: "pill" }),
    // Crimson
    t("huacheng123", "Hua Cheng — Heaven Official's Blessing", "butterfly", "Crimson", "Hua Cheng in the blood rain with his umbrella. With glowing edges.", "#ff7075 #9b95db #ffd4d6", "#0e090d #181016 #2a1d27", "#f7edee", "#b8a0a1", "neon", "none", "plain", "bloodmoon", "run", "drop butterfly", "twinkle", "fall", { font: ENGRAVED, picture: "huacheng123", select: "double" }),
    // Scenery
    t("maruandkiruko124", "Maru and Kiruko — Heavenly Delusion", "leaf", "Scenery", "Two travelers and a map that's out of date. With clear glass panels.", "#a3f7ff #dbb99e #e3fdff", "#090d0e #111618 #1e272a", "#edf6f7", "#a0b5b8", "glass", "none", "plain", "forest", "run", "dot leaf", "fall", "glitch", { font: HUMANIST, picture: "maruandkiruko124", select: "ring" }),
    // Cinematic
    t("maru125", "Maru — Heavenly Delusion", "cloud", "Cinematic", "Maru at dusk with his pack on. With flat, quiet panels.", "#5e8dff #79cbdb #cfddff", "#08090e #0e1118 #1b1f2a", "#edf0f7", "#a0a7b8", "paper", "none", "plain", "horizon", "run", "star cloud", "fall", "curtain", { font: NARROW, picture: "maru125", select: "underline" }),
    // Scenery
    t("kiruko126", "Kiruko — Heavenly Delusion", "leaf", "Scenery", "Kiruko lying against her pack. With flat, quiet panels.", "#fad9a0 #d0db9e #fff5e3", "#0e0c0a #181511 #2a2520", "#f7f4ed", "#b8afa0", "paper", "none", "plain", "forest", "run", "dot leaf", "rise", "glitch", { font: HUMANIST, picture: "kiruko126", select: "bracket" }),
    // Dark
    t("aienma127", "Ai Enma — Hell Girl", "eye", "Dark", "Ai Enma's red eyes, on black. With double frames.", "#fff4f5 #dbd6d3 #fffcfc", "#0e0d0d #181617 #2a2728", "#f7edee", "#b8a0a2", "gilded", "none", "plain", "crescent", "run", "candle eye", "twinkle", "rise", { font: SERIF, picture: "aienma127", select: "ring" }),
    // Melancholic
    t("izumiandkyoko128", "Izumi and Kyoko — Horimiya", "heart", "Melancholic", "Miyamura and Hori after school, holding on. With clear glass panels.", "#a3bbff #dbb69d #e3ebff", "#0a0b0e #121418 #21232a", "#edf0f7", "#a0a6b8", "glass", "none", "plain", "storm", "run", "dot heart", "fall", "fall", { font: HUMANIST, picture: "izumiandkyoko128", select: "notch" }),
    // Cinematic
    t("kyokohori129", "Kyoko Hori — Horimiya", "sun", "Cinematic", "Hori turning around in golden light. With floating panels.", "#ffa85f #db7981 #ffe5cf", "#0e0905 #18110a #2a1f15", "#f7f2ed", "#b8aba0", "islands", "none", "plain", "horizon", "run", "petal sun", "float", "fall", { font: NARROW, picture: "kyokohori129", select: "invert" }),
    // Scenery
    t("houtarouoreki131", "Houtarou Oreki — Hyouka", "blossom", "Scenery", "Oreki in the crowd while petals fall. With floating panels.", "#ffd0a3 #cadb9e #fff1e3", "#0d0b0e #171318 #28232a", "#f7f2ed", "#b8aba0", "islands", "none", "plain", "forest", "run", "petal blossom", "rise", "fall", { font: HUMANIST, picture: "houtarouoreki131", select: "pill" }),
    // Dreamy
    t("eruchitanda132", "Eru Chitanda — Hyouka", "drop", "Dreamy", "Chitanda with her eyes closed in green light. With soft velvet panels.", "#85dcff #dba89e #dbf5ff", "#0b0d0e #141718 #24282a", "#edf5f7", "#a0b1b8", "velvet", "none", "plain", "clouds", "run", "bubble drop", "twinkle", "curtain", { font: ROUND, picture: "eruchitanda132", select: "pill" }),
    t("sakurayamauchi133", "Sakura Yamauchi — I Want to Eat Your Pancreas", "petal", "Dreamy", "Sakura throwing her arms up to the sky. With clear glass panels.", "#65899e #8c8265 #c1d0d9", "#dfe9f0 #f0f5f9 #ffffff", "#1f2f38", "#566873", "glass", "none", "plain", "clouds", "run", "cloud petal", "rise", "bloom", { light: true, font: ROUND, picture: "sakurayamauchi133", select: "double" }),
    t("sakurayamauchi134", "Sakura Yamauchi II — I Want to Eat Your Pancreas", "wave", "Dreamy", "Sakura's outline by the sea. With round bubbles.", "#71659e #8c658b #c6c1d9", "#e3dff0 #f2f0f9 #ffffff", "#241f38", "#5c5673", "bubbles", "none", "plain", "clouds", "run", "petal wave", "fall", "curtain", { light: true, font: HUMANIST, picture: "sakurayamauchi134", select: "fade" }),
    // Scenery
    t("harukiandsakura135", "Haruki and Sakura — I Want to Eat Your Pancreas", "blossom", "Scenery", "Under the cherry trees, a few steps apart. With clear glass panels.", "#9e6575 #8c7465 #d9c1c8", "#f0dfe3 #f9f0f2 #ffffff", "#381f26", "#73565e", "glass", "none", "plain", "forest", "run", "petal blossom", "fall", "fall", { light: true, font: HUMANIST, picture: "harukiandsakura135", select: "double" }),
    // Celestial
    t("isakiandganta136", "Isaki and Ganta — Insomniacs After School", "star", "Celestial", "Under star trails with their uniforms on. With floating panels.", "#a396ff #d29edb #e3dfff", "#07090e #0d1018 #191d2a", "#efedf7", "#a3a0b8", "islands", "none", "plain", "galaxy", "run", "streak star", "fall", "rise", { font: NARROW, picture: "isakiandganta136", select: "plate" }),
    // Dreamy
    t("isakiandganta137", "Isaki and Ganta II — Insomniacs After School", "star", "Dreamy", "On the pier as the sun goes down. With soft velvet panels.", "#877bff #db9eb9 #dbd7ff", "#07070e #0c0d18 #18192a", "#eeedf7", "#a2a0b8", "velvet", "none", "plain", "clouds", "run", "wave star", "float", "bloom", { font: SERIF, picture: "isakiandganta137", select: "fade" }),
    // Fantasy
    t("josee139", "Josee — Josee, the Tiger and the Fish", "fish", "Fantasy", "Josee as the mermaid from her own picture. With soft velvet panels.", "#7cceff #db968d #d8f0ff", "#080b0e #0f1318 #1c222a", "#edf4f7", "#a0afb8", "velvet", "none", "plain", "gilded", "run", "bubble fish", "float", "glitch", { font: BOOK, picture: "josee139", select: "pill" }),
    // Dreamy
    t("tsuneosuzukawa140", "Tsuneo Suzukawa — Josee, the Tiger and the Fish", "petal", "Dreamy", "Tsuneo carrying Josee along the beach. With clear glass panels.", "#9e7565 #8c657e #d9c8c1", "#f0e3df #f9f2f0 #ffffff", "#38261f", "#735e56", "glass", "none", "plain", "clouds", "run", "cloud petal", "float", "fall", { light: true, font: SERIF, picture: "tsuneosuzukawa140", select: "invert" }),
    t("joseeandtsuneo141", "Josee and Tsuneo — Josee, the Tiger and the Fish", "petal", "Dreamy", "Falling together in a pink sky. With round bubbles.", "#9e665f #8c657f #d9c2bf", "#f0e1df #f9f1f0 #ffffff", "#38221f", "#735956", "bubbles", "none", "plain", "clouds", "run", "cloud petal", "rise", "glitch", { light: true, font: HUMANIST, picture: "joseeandtsuneo141", select: "ring" }),
    // Crimson
    t("yuihirasawa143", "Yui Hirasawa — K-On!", "flame", "Crimson", "Yui in a very wrong place for Yui. With soft velvet panels.", "#ff584f #db70a4 #ffcdca", "#0e0605 #180b0a #2a1715", "#f7eeed", "#b8a1a0", "velvet", "none", "plain", "bloodmoon", "run", "note flame", "float", "fall", { font: ENGRAVED, picture: "yuihirasawa143", select: "plate" }),
    // Cute
    t("chikafujiwara145", "Chika Fujiwara — Kaguya-sama: Love Is War", "heart", "Cute", "Chika making a heart at the camera. With floating panels.", "#38589e #8c6865 #afbcd9", "#dfe4f0 #f0f3f9 #ffffff", "#1f2738", "#565f73", "islands", "none", "plain", "bubbles", "run", "star heart", "rise", "fall", { light: true, font: ROUND, picture: "chikafujiwara145", select: "double" }),
    // Dark
    t("kaguyashinomiya146", "Kaguya Shinomiya — Kaguya-sama: Love Is War", "heart", "Dark", "Kaguya hugging a heart in the dark. With thin lines.", "#ff7694 #80a2db #ffd6df", "#080a0e #0f1118 #1c1f2a", "#f7edf0", "#b8a0a5", "outline", "none", "plain", "crescent", "run", "bow heart", "rise", "glitch", { font: HUMANIST, picture: "kaguyashinomiya146", select: "double" }),
    // Cyberpunk
    t("kikorushinomiya149", "Kikoru Shinomiya — Kaiju No. 8", "bolt", "Cyberpunk", "Kikoru in her combat suit, delighted. With thin lines.", "#fadb8f #9edba3 #fff6de", "#0c0e0a #141812 #242a20", "#f7f4ed", "#b8b1a0", "outline", "none", "plain", "circuit", "run", "star bolt", "fall", "bloom", { font: MONO, picture: "kikorushinomiya149", select: "invert" }),
    // Crimson
    t("kafkahibino150", "Kafka Hibino — Kaiju No. 8", "bolt", "Crimson", "Kaiju No. 8 on solid red. With floating panels.", "#ff3838 #42c8db #ffc3c3", "#050c0e #0a1518 #15262a", "#f7eded", "#b8a0a0", "islands", "none", "plain", "bloodmoon", "run", "bolt", "float", "fall", { font: NARROW, picture: "kafkahibino150", select: "ring" }),
    // Winter
    t("tomoe152", "Tomoe — Kamisama Kiss", "flake", "Winter", "Tomoe in the snow, hair in the wind. With flat, quiet panels.", "#ff888b #db93bc #ffdbdc", "#0e090a #181011 #2a1d20", "#f7edee", "#b8a0a0", "paper", "none", "plain", "frost", "run", "flame flake", "float", "rise", { font: BOOK, picture: "tomoe152", select: "fade" }),
    // Cute
    t("tomoeandnanami153", "Tomoe and Nanami — Kamisama Kiss", "blossom", "Cute", "Tomoe pretending he doesn't like it. With round bubbles.", "#ffa3ce #d59edb #ffe3f0", "#0e090b #181013 #2a1d22", "#f7edf2", "#b8a0ab", "bubbles", "none", "plain", "bubbles", "run", "petal blossom", "rise", "rise", { font: ROUND, picture: "tomoeandnanami153", select: "invert" }),
    // Abstract
    t("satsukikiryuin154", "Satsuki Kiryuin — Kill la Kill", "blade", "Abstract", "Satsuki with Bakuzan pointed at you. With thin lines.", "#95beff #dba795 #dfecff", "#0a0b0e #111318 #20222a", "#edf1f7", "#a0a9b8", "outline", "none", "plain", "silk", "run", "slash blade", "twinkle", "curtain", { font: NARROW, picture: "satsukikiryuin154", select: "double" }),
    // Crimson
    t("ryukomatoi156", "Ryuko Matoi — Kill la Kill", "slash", "Crimson", "Ryuko tearing the red in half. With thin lines.", "#ff3838 #db519c #ffc3c3", "#0e0505 #180a0a #2a1515", "#f7eded", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "blade slash", "fall", "bloom", { font: ENGRAVED, picture: "ryukomatoi156", select: "pill" }),
    // Dark
    t("kino158", "Kino — Kino's Journey", "gear", "Dark", "Kino under the brim of a hat. With flat, quiet panels.", "#bda3ff #d29edb #ebe3ff", "#0a090e #121018 #211e2a", "#f0edf7", "#a6a0b8", "paper", "none", "plain", "crescent", "run", "feather gear", "float", "curtain", { font: HUMANIST, picture: "kino158", select: "underline" }),
    // Scenery
    t("kinoandhermes159", "Kino and Hermes — Kino's Journey", "gear", "Scenery", "A rest beside the motorrad. With flat, quiet panels.", "#92cdff #c4db9d #def0ff", "#0a0d0e #121618 #20272a", "#edf3f7", "#a0adb8", "paper", "none", "plain", "forest", "run", "leaf gear", "fall", "bloom", { font: SERIF, picture: "kinoandhermes159", select: "pill" }),
    // Minimal
    t("norikosonozaki160", "Noriko Sonozaki — Kiznaiver", "feather", "Minimal", "Noriko in pale blue. With thin lines.", "#65809e #8c7b65 #c1cdd9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2b38", "#566473", "outline", "none", "plain", "silk", "run", "dot feather", "float", "glitch", { light: true, font: NARROW, picture: "norikosonozaki160", select: "ring" }),
    // Crimson
    t("norikosonozaki161", "Noriko Sonozaki II — Kiznaiver", "feather", "Crimson", "Noriko alone against a red sky. With glowing edges.", "#ff3845 #db57a7 #ffc3c7", "#0e0506 #180a0c #2a1517", "#f7edee", "#b8a0a1", "neon", "none", "plain", "bloodmoon", "run", "star feather", "float", "fall", { font: NARROW, picture: "norikosonozaki161", select: "ring" }),
    // Cinematic
    t("tohru162", "Tohru — Kobayashi-san's Dragon Maid", "sun", "Cinematic", "Tohru amazed at the view from a train. With clear glass panels.", "#ffc377 #d3db88 #ffedd6", "#0e0b0a #181311 #2a231f", "#f7f3ed", "#b8ada0", "glass", "none", "plain", "horizon", "run", "leaf sun", "rise", "curtain", { font: HUMANIST, picture: "tohru162", select: "fade" }),
    // Melancholic
    t("shoukokomi164", "Shouko Komi — Komi Can't Communicate", "drop", "Melancholic", "Komi at a rainy window over the city. With flat, quiet panels.", "#7594ff #a287db #d6dfff", "#07090e #0c1018 #181d2a", "#edf0f7", "#a0a5b8", "paper", "none", "plain", "storm", "run", "star drop", "twinkle", "glitch", { font: NARROW, picture: "shoukokomi164", select: "notch" }),
    // Fantasy
    t("megumin166", "Megumin — KonoSuba", "flame", "Fantasy", "Megumin right before the explosion. With cut-glass corners.", "#ff38ed #48a4db #ffc3fa", "#0d050e #160a18 #27152a", "#f7edf6", "#b8a0b5", "crystal", "none", "plain", "gilded", "run", "star flame", "rise", "fall", { font: ENGRAVED, picture: "megumin166", select: "plate" }),
    // Celestial
    t("aqua168", "Aqua — KonoSuba", "drop", "Celestial", "Aqua throwing water across the dark. With clear glass panels.", "#a3d9ff #a29edb #e3f3ff", "#0b0b0e #131418 #22242a", "#edf3f7", "#a0aeb8", "glass", "none", "plain", "galaxy", "run", "bubble drop", "rise", "bloom", { font: HUMANIST, picture: "aqua168", select: "bracket" }),
    // Fantasy
    t("shiroe169", "Shiroe — Log Horizon", "eye", "Fantasy", "Shiroe pushing up his glasses. With double frames.", "#ffd7a3 #9eafdb #fff3e3", "#0b0d0e #131618 #22272a", "#f7f3ed", "#b8ada0", "gilded", "none", "plain", "gilded", "run", "book eye", "twinkle", "curtain", { font: BOOK, picture: "shiroe169", select: "invert" }),
    t("shiroeandakatsuk170", "Shiroe and Akatsuki — Log Horizon", "moon", "Fantasy", "The guild master and his ninja in the wind. With clear glass panels.", "#4e5b9e #6d5a8c #b8bdd9", "#dfe2f0 #f0f1f9 #ffffff", "#1f2338", "#565b73", "glass", "none", "plain", "gilded", "run", "petal moon", "rise", "rise", { light: true, font: BOOK, picture: "shiroeandakatsuk170", select: "invert" }),
    // Celestial
    t("kleinmoretti171", "Klein Moretti — Lord of Mysteries", "crown", "Celestial", "The Fool on his throne above the gray fog. With cut-glass corners.", "#a3ccff #9edadb #e3f0ff", "#090b0e #111318 #1f232a", "#edf2f7", "#a0aab8", "crystal", "none", "plain", "galaxy", "run", "gear crown", "fall", "curtain", { font: NARROW, picture: "kleinmoretti171", select: "notch" }),
    // Dark
    t("rikkatakanashi174", "Rikka Takanashi — Love, Chunibyo & Other Delusions", "eye", "Dark", "Rikka and her eyepatch, in full costume. With soft velvet panels.", "#9599ff #8dc2db #dfe1ff", "#08090e #0e1018 #1b1d2a", "#edeef7", "#a0a1b8", "velvet", "none", "plain", "crescent", "run", "ring eye", "float", "bloom", { font: HUMANIST, picture: "rikkatakanashi174", select: "underline" }),
    // Celestial
    t("mamitomoe179", "Mami Tomoe — Madoka Magica", "bow", "Celestial", "Mami and her ribbons, in gold. With floating panels.", "#ffb179 #bc94db #ffe7d7", "#0e080c #180f14 #2a1c24", "#f7f2ed", "#b8aaa0", "islands", "none", "plain", "galaxy", "run", "star bow", "rise", "glitch", { font: NARROW, picture: "mamitomoe179", select: "underline" }),
    // Fantasy
    t("homuraakemi180", "Homura Akemi — Madoka Magica", "feather", "Fantasy", "Homura after she rewrote the world. With soft velvet panels.", "#ff9588 #7bc0db #ffdfdb", "#0e0708 #180e0f #2a1a1c", "#f7efed", "#b8a2a0", "velvet", "none", "plain", "gilded", "run", "moon feather", "rise", "fall", { font: BOOK, picture: "homuraakemi180", select: "ring" }),
    // Abstract
    t("sinbad181", "Sinbad — Magi", "crown", "Abstract", "Sinbad on hot pink. With glowing edges.", "#ff52a8 #ac65db #ffcbe5", "#0c050e #160a18 #26152a", "#f7edf2", "#b8a0ac", "neon", "none", "plain", "silk", "run", "bolt crown", "fall", "fall", { font: MONO, picture: "sinbad181", select: "bracket" }),
    // Melancholic
    t("reikiriyama182", "Rei Kiriyama — March Comes In like a Lion", "wave", "Melancholic", "Rei by the river at night. With thin lines.", "#4a9cff #766cdb #c9e1ff", "#05090e #0a1018 #151d2a", "#edf2f7", "#a0abb8", "outline", "none", "plain", "storm", "run", "star wave", "rise", "bloom", { font: BOOK, picture: "reikiriyama182", select: "pill" }),
    // Cute
    t("reikiriyama183", "Rei Kiriyama II — March Comes In like a Lion", "blossom", "Cute", "Rei actually smiling. With floating panels.", "#9e8665 #8c5b62 #d9cfc1", "#f0e9df #f9f5f0 #ffffff", "#382d1f", "#736756", "islands", "none", "plain", "bubbles", "run", "petal blossom", "fall", "rise", { light: true, font: ROUND, picture: "reikiriyama183", select: "double" }),
    // Dark
    t("mashburnedead184", "Mash Burnedead — Mashle", "bolt", "Dark", "Mash in black and white with yellow eyes. With double frames.", "#fafaef #d7dbd3 #fffffc", "#0e0e0d #181816 #2a2a27", "#f7f7ed", "#b8b7a0", "gilded", "none", "plain", "crescent", "run", "moon bolt", "rise", "fall", { font: SERIF, picture: "mashburnedead184", select: "underline" }),
    // Winter
    t("lancecrown185", "Lance Crown — Mashle", "eye", "Winter", "Lance's blue eye. With cut-glass corners.", "#4c739e #603e8c #b7c7d9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2b38", "#566373", "crystal", "none", "plain", "frost", "run", "flake eye", "fall", "curtain", { light: true, font: BOOK, picture: "lancecrown185", select: "double" }),
    // Scenery
    t("mashandfriends186", "Mash and Friends — Mashle", "leaf", "Scenery", "Everybody flying except Mash. With floating panels.", "#5e919e #65668c #bed4d9", "#dfecf0 #f0f7f9 #ffffff", "#1f3338", "#566d73", "islands", "none", "plain", "forest", "run", "cloud leaf", "float", "curtain", { light: true, font: BOOK, picture: "mashandfriends186", select: "underline" }),
    // Cute
    t("inoriyuitsuka187", "Inori Yuitsuka — Medalist", "flake", "Cute", "Inori reaching for the ice. With round bubbles.", "#ffa3d6 #9eaddb #ffe3f3", "#0b0b0e #131418 #22242a", "#f7edf3", "#b8a0ad", "bubbles", "none", "plain", "bubbles", "run", "star flake", "fall", "curtain", { font: ROUND, picture: "inoriyuitsuka187", select: "double" }),
    // Celestial
    t("inoriyuitsuka188", "Inori Yuitsuka II — Medalist", "flake", "Celestial", "Inori in the middle of her program. With clear glass panels.", "#3e78ff #dbaf9b #c5d6ff", "#06050e #0b0a18 #17152a", "#edf0f7", "#a0a7b8", "glass", "none", "plain", "galaxy", "run", "star flake", "twinkle", "fall", { font: NARROW, picture: "inoriyuitsuka188", select: "plate" }),
    // Crimson
    t("erisboreasgreyra190", "Eris Boreas Greyrat — Mushoku Tensei", "blade", "Crimson", "Eris drawing, hair everywhere. With soft velvet panels.", "#ff8e95 #db96c0 #ffdddf", "#0e0a0b #181113 #2a2023", "#f7edee", "#b8a0a1", "velvet", "none", "plain", "bloodmoon", "run", "slash blade", "fall", "curtain", { font: ENGRAVED, picture: "erisboreasgreyra190", select: "double" }),
    // Dark
    t("erisboreasgreyra191", "Eris Boreas Greyrat II — Mushoku Tensei", "blade", "Dark", "Eris cracking her knuckles. With thin lines.", "#ff7c53 #9cc5db #ffd8cb", "#0e0c06 #18150b #2a2616", "#f7f0ed", "#b8a5a0", "outline", "none", "plain", "crescent", "run", "flame blade", "rise", "glitch", { font: SERIF, picture: "erisboreasgreyra191", select: "invert" }),
    // Melancholic
    t("miyosaimori192", "Miyo Saimori — My Happy Marriage", "petal", "Melancholic", "Miyo hiding under the blanket. With clear glass panels.", "#a3bcff #ba9edb #e3ebff", "#0b0a0e #131218 #23212a", "#edf0f7", "#a0a6b8", "glass", "none", "plain", "storm", "run", "dot petal", "fall", "bloom", { font: NARROW, picture: "miyosaimori192", select: "ring" }),
    // Dreamy
    t("kiyokaandmiyo194", "Kiyoka and Miyo — My Happy Marriage", "bow", "Dreamy", "Miyo tying Kiyoka's hair. With soft velvet panels.", "#bba3ff #db9ec2 #ebe3ff", "#0b090e #131018 #221e2a", "#f0edf7", "#a6a0b8", "velvet", "none", "plain", "clouds", "run", "petal bow", "float", "fall", { font: HUMANIST, picture: "kiyokaandmiyo194", select: "underline" }),
    // Scenery
    t("kiyokaandmiyo195", "Kiyoka and Miyo II — My Happy Marriage", "maple", "Scenery", "A walk under the red maples. With clear glass panels.", "#9e7946 #808c56 #d9cab4", "#f0e9df #f9f5f0 #ffffff", "#382e1f", "#736756", "glass", "none", "plain", "forest", "run", "leaf maple", "fall", "fall", { light: true, font: HUMANIST, picture: "kiyokaandmiyo195", select: "pill" }),
    // Cute
    t("akanekinoshita197", "Akane Kinoshita — My Love Story with Yamada-kun at Lv999", "heart", "Cute", "Akane with her magazines and her bear. With floating panels.", "#9e8565 #8c555d #d9cfc1", "#f0e8df #f9f5f0 #ffffff", "#382d1f", "#736656", "islands", "none", "plain", "bubbles", "run", "star heart", "twinkle", "bloom", { light: true, font: ROUND, picture: "akanekinoshita197", select: "ring" }),
    // Scenery
    t("totoro199", "Totoro — My Neighbor Totoro", "leaf", "Scenery", "Totoro and the little ones in the clearing. With flat, quiet panels.", "#f5fa79 #6bdbbf #fdffd8", "#060e0d #0c1817 #172a28", "#f7f7ed", "#b7b8a0", "paper", "none", "plain", "forest", "run", "spark leaf", "twinkle", "curtain", { font: HUMANIST, picture: "totoro199", select: "underline" }),
    // Melancholic
    t("nanaandren200", "Nana and Ren — Nana", "wave", "Melancholic", "Two people at a window over the water. With flat, quiet panels.", "#657f9e #7d8c65 #c1ccd9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2a38", "#566373", "paper", "none", "plain", "storm", "run", "dot wave", "twinkle", "rise", { light: true, font: NARROW, picture: "nanaandren200", select: "underline" }),
    // Dark
    t("nanaandhachi201", "Nana and Hachi — Nana", "spark", "Dark", "Fireworks on the last night. With flat, quiet panels.", "#3895ff #5edbdb #c3dfff", "#050a0e #0a1118 #15202a", "#edf2f7", "#a0abb8", "paper", "none", "plain", "crescent", "run", "star spark", "fall", "bloom", { font: HUMANIST, picture: "nanaandhachi201", select: "bracket" }),
    // Melancholic
    t("nanaandren202", "Nana and Ren II — Nana", "flake", "Melancholic", "Black and white, with a cake in the snow. With thin lines.", "#f4fcff #d3d3db #fcfeff", "#0d0e0e #161718 #27292a", "#edf5f7", "#a0b2b8", "outline", "none", "plain", "storm", "run", "rose flake", "float", "curtain", { font: HUMANIST, picture: "nanaandren202", select: "plate" }),
    // Winter
    t("natsumeandmadara203", "Natsume and Madara — Natsume's Book of Friends", "flake", "Winter", "Natsume asleep against Madara while it snows. With clear glass panels.", "#a2adff #9ec7db #e3e7ff", "#08080e #0e0f18 #1b1c2a", "#edeff7", "#a0a3b8", "glass", "none", "plain", "frost", "run", "lantern flake", "float", "fall", { font: ENGRAVED, picture: "natsumeandmadara203", select: "ring" }),
    // Cinematic
    t("takashinatsume204", "Takashi Natsume — Natsume's Book of Friends", "sun", "Cinematic", "Natsume at sunset. With flat, quiet panels.", "#ffa367 #dbd57f #ffe3d1", "#0e0706 #180e0c #2a1a17", "#f7f1ed", "#b8a9a0", "paper", "none", "plain", "horizon", "run", "leaf sun", "twinkle", "fall", { font: HUMANIST, picture: "takashinatsume204", select: "ring" }),
    // Dreamy
    t("natsumeandmadara205", "Natsume and Madara II — Natsume's Book of Friends", "petal", "Dreamy", "Resting under a very large friend. With clear glass panels.", "#9e7c65 #8c656a #d9cbc1", "#f0e6df #f9f3f0 #ffffff", "#38291f", "#736256", "glass", "none", "plain", "clouds", "run", "feather petal", "fall", "glitch", { light: true, font: SERIF, picture: "natsumeandmadara205", select: "plate" }),
    // Cute
    t("nanoshinonome206", "Nano Shinonome — Nichijou", "star", "Cute", "Nano under a cardboard moon. With round bubbles.", "#fada6d #839edb #fff5d4", "#090b0e #101418 #1e242a", "#f7f5ed", "#b8b2a0", "bubbles", "none", "plain", "bubbles", "run", "moon star", "fall", "rise", { font: ROUND, picture: "nanoshinonome206", select: "pill" }),
    // Dark
    t("sora208", "Sora — No Game No Life", "diamond", "Dark", "Sora when he's already won. With soft velvet panels.", "#8959ff #db64d2 #dccdff", "#08050e #0e0a18 #1b152a", "#f0edf7", "#a7a0b8", "velvet", "none", "plain", "crescent", "run", "crown diamond", "fall", "curtain", { font: HUMANIST, picture: "sora208", select: "underline" }),
    // Crimson
    t("shanks211", "Shanks — One Piece", "bolt", "Crimson", "Shanks and the crack of his haki. With floating panels.", "#ff5e68 #79dbc8 #ffcfd2", "#0e070d #180d17 #2a1928", "#f7edee", "#b8a0a1", "islands", "none", "plain", "bloodmoon", "run", "blade bolt", "fall", "rise", { font: SERIF, picture: "shanks211", select: "pill" }),
    // Fantasy
    t("shanks212", "Shanks II — One Piece", "flame", "Fantasy", "Shanks with a hand over his scar. With cut-glass corners.", "#ff5951 #dbc286 #ffcdcb", "#0e0506 #180a0c #2a1517", "#f7eeed", "#b8a1a0", "crystal", "none", "plain", "gilded", "run", "eye flame", "rise", "rise", { font: BOOK, picture: "shanks212", select: "pill" }),
    // Melancholic
    t("nahotakamiya215", "Naho Takamiya — Orange", "lantern", "Melancholic", "Naho in a yukata at the festival. With clear glass panels.", "#ffb67e #dbd98d #ffe9d8", "#0e0b09 #181310 #2a221e", "#f7f2ed", "#b8aaa0", "glass", "none", "plain", "storm", "run", "dot lantern", "rise", "rise", { font: HUMANIST, picture: "nahotakamiya215", select: "underline" }),
    // Dark
    t("xerxesbreak217", "Xerxes Break — Pandora Hearts", "ring", "Dark", "Break behind the bars, smiling. With double frames.", "#a3bfff #ac9edb #e3ecff", "#06070e #0c0d18 #18192a", "#edf0f7", "#a0a7b8", "gilded", "none", "plain", "crescent", "run", "eye ring", "rise", "glitch", { font: SERIF, picture: "xerxesbreak217", select: "double" }),
    // Minimal
    t("shinichiizumi219", "Shinichi Izumi — Parasyte", "eye", "Minimal", "Shinichi before any of it happened. With flat, quiet panels.", "#657c9e #658a8c #c1cbd9", "#dfe6f0 #f0f3f9 #ffffff", "#1f2938", "#566173", "paper", "none", "plain", "silk", "run", "dot eye", "fall", "glitch", { light: true, font: NARROW, picture: "shinichiizumi219", select: "invert" }),
    // Dreamy
    t("isla221", "Isla — Plastic Memories", "feather", "Dreamy", "Isla curled up by the wall. With round bubbles.", "#ffd7a3 #d5db9e #fff3e3", "#0e0b09 #181310 #2a221e", "#f7f3ed", "#b8ada0", "bubbles", "none", "plain", "clouds", "run", "dot feather", "twinkle", "rise", { font: HUMANIST, picture: "isla221", select: "bracket" }),
    // Melancholic
    t("isla222", "Isla II — Plastic Memories", "spark", "Melancholic", "Isla and the fireworks. With flat, quiet panels.", "#bba3ff #db9c9f #ebe3ff", "#0c0c0e #151418 #25242a", "#f0edf7", "#a6a0b8", "paper", "none", "plain", "storm", "run", "star spark", "fall", "bloom", { font: NARROW, picture: "isla222", select: "pill" }),
    // Cyberpunk
    t("gengar223", "Gengar — Pokémon", "ghost", "Cyberpunk", "Gengar as a purple glitch. With floating panels.", "#ff54d4 #4d48db #ffccf2", "#07050e #0c0a18 #18152a", "#f7edf5", "#b8a0b2", "islands", "none", "plain", "circuit", "run", "eye ghost", "fall", "curtain", { font: MONO, picture: "gengar223", select: "ring" }),
    // Cute
    t("theeeveelutions225", "The Eeveelutions — Pokémon", "star", "Cute", "All of them, by color. With floating panels.", "#9e714e #4f7b8c #d9c6b8", "#f0e6df #f9f4f0 #ffffff", "#382a1f", "#736256", "islands", "none", "plain", "bubbles", "run", "leaf star", "fall", "fall", { light: true, font: ROUND, picture: "theeeveelutions225", select: "pill" }),
    t("sosuke228", "Sosuke — Ponyo", "fish", "Cute", "Sosuke and his sandwich. With round bubbles.", "#ffca88 #46d4db #ffefdb", "#0e0d0b #181614 #2a2724", "#f7f3ed", "#b8ada0", "bubbles", "none", "plain", "bubbles", "run", "bubble fish", "rise", "bloom", { font: ROUND, picture: "sosuke228", select: "pill" }),
    t("ponyoandsosuke229", "Ponyo and Sosuke — Ponyo", "fish", "Cute", "Faces in the water. With floating panels.", "#3dcbff #db8b8c #c5efff", "#050b0e #0a1318 #15222a", "#edf5f7", "#a0b1b8", "islands", "none", "plain", "bubbles", "run", "bubble fish", "fall", "rise", { font: ROUND, picture: "ponyoandsosuke229", select: "notch" }),
    // Fantasy
    t("granmamare231", "Gran Mamare — Ponyo", "fish", "Fantasy", "The sea herself, under a ship. With double frames.", "#ff7870 #434fdb #ffd6d4", "#07060e #0e0b18 #1a162a", "#f7eeed", "#b8a1a0", "gilded", "none", "plain", "gilded", "run", "wave fish", "rise", "bloom", { font: ENGRAVED, picture: "granmamare231", select: "pill" }),
    // Minimal
    t("angeandcharlotte233", "Ange and Charlotte — Princess Principal", "crown", "Minimal", "The spy and the princess. With thin lines.", "#ffcc9b #db69c1 #fff0e1", "#0d0a0e #161218 #27212a", "#f7f2ed", "#b8aca0", "outline", "none", "plain", "silk", "run", "gear crown", "twinkle", "glitch", { font: HUMANIST, picture: "angeandcharlotte233", select: "ring" }),
    // Cute
    t("bojji234", "Bojji — Ranking of Kings", "crown", "Cute", "Bojji with his tiny sword. With round bubbles.", "#ffc88b #db9495 #ffefdc", "#0e0905 #18100a #2a1d15", "#f7f3ed", "#b8aca0", "bubbles", "none", "plain", "bubbles", "run", "blade crown", "fall", "curtain", { font: ROUND, picture: "bojji234", select: "ring" }),
    // Dark
    t("maisakurajima235", "Mai Sakurajima — Rascal Does Not Dream of Bunny Girl Senpai", "bunny", "Dark", "Mai in grey, only her eyes in color. With thin lines.", "#f6f4ff #dbd3d3 #fcfcff", "#0d0d0e #171618 #29272a", "#f0edf7", "#a5a0b8", "outline", "none", "plain", "crescent", "run", "eye bunny", "fall", "curtain", { font: ENGRAVED, picture: "maisakurajima235", select: "fade" }),
    // Scenery
    t("theinnerpalace236", "The Inner Palace — Raven of the Inner Palace", "blossom", "Scenery", "Everyone under one old cherry tree. With floating panels.", "#a3c9ff #b69edb #e3efff", "#0b0e0e #131818 #222a2a", "#edf2f7", "#a0aab8", "islands", "none", "plain", "forest", "run", "petal blossom", "fall", "glitch", { font: SERIF, picture: "theinnerpalace236", select: "plate" }),
    // Cute
    t("chizurumizuhara237", "Chizuru Mizuhara — Rent-a-Girlfriend", "heart", "Cute", "Chizuru up close. With floating panels.", "#ffaba3 #dbc49e #ffe6e3", "#0e0809 #180f10 #2a1d1e", "#f7eeed", "#b8a2a0", "islands", "none", "plain", "bubbles", "run", "petal heart", "rise", "glitch", { font: ROUND, picture: "chizurumizuhara237", select: "underline" }),
    // Dreamy
    t("chizurumizuhara238", "Chizuru Mizuhara II — Rent-a-Girlfriend", "heart", "Dreamy", "Chizuru with a cup of tea. With soft velvet panels.", "#ffb6a1 #dbcc9e #ffe9e3", "#0e0707 #180d0d #2a1a19", "#f7f0ed", "#b8a5a0", "velvet", "none", "plain", "clouds", "run", "sun heart", "twinkle", "fall", { font: SERIF, picture: "chizurumizuhara238", select: "ring" }),
    // Crimson
    t("kenshinhimura239", "Kenshin Himura — Rurouni Kenshin", "blade", "Crimson", "Kenshin facing the gate. With thin lines.", "#ff6f77 #dbc89e #ffd4d6", "#0e0c0e #181518 #2a242a", "#f7edee", "#b8a0a1", "outline", "none", "plain", "bloodmoon", "run", "petal blade", "fall", "bloom", { font: NARROW, picture: "kenshinhimura239", select: "plate" }),
    t("kenshinhimura240", "Kenshin Himura II — Rurouni Kenshin", "eye", "Crimson", "Battousai, one eye lit. With glowing edges.", "#ff7061 #db58b8 #ffd4cf", "#0e050d #180a17 #2a1528", "#f7eeed", "#b8a2a0", "neon", "none", "plain", "bloodmoon", "run", "blade eye", "rise", "curtain", { font: SERIF, picture: "kenshinhimura240", select: "underline" }),
    // Cinematic
    t("rikkatakarada243", "Rikka Takarada — SSSS.Gridman", "square", "Cinematic", "Rikka on the roof at sunset. With floating panels.", "#ffa98c #db9ab9 #ffe5dc", "#0e090d #181017 #2a1e28", "#f7f0ed", "#b8a6a0", "islands", "none", "plain", "horizon", "run", "cloud square", "fall", "curtain", { font: NARROW, picture: "rikkatakarada243", select: "pill" }),
    // Celestial
    t("sailorsaturn245", "Sailor Saturn — Sailor Moon", "star", "Celestial", "Hotaru and her planet. With cut-glass corners.", "#b867ff #db7ed4 #ead1ff", "#0a050e #110a18 #20152a", "#f3edf7", "#ada0b8", "crystal", "none", "plain", "galaxy", "run", "moon star", "twinkle", "bloom", { font: HUMANIST, picture: "sailorsaturn245", select: "fade" }),
    // Crimson
    t("sailormars246", "Sailor Mars — Sailor Moon", "flame", "Crimson", "Rei, mid pose. With soft velvet panels.", "#ff595a #db75ad #ffcdcd", "#0e0808 #180f0f #2a1c1c", "#f7edee", "#b8a0a0", "velvet", "none", "plain", "bloodmoon", "run", "star flame", "float", "bloom", { font: ENGRAVED, picture: "sailormars246", select: "pill" }),
    // Dreamy
    t("yoichinagumo247", "Yoichi Nagumo — Sakamoto Days", "petal", "Dreamy", "Nagumo with a borrowed sword. With clear glass panels.", "#657a9e #65888c #c1cad9", "#dfe5f0 #f0f3f9 #ffffff", "#1f2838", "#566073", "glass", "none", "plain", "clouds", "run", "moon petal", "float", "bloom", { light: true, font: SERIF, picture: "yoichinagumo247", select: "plate" }),
    // Dark
    t("shadowofseven249", "Shadow of Seven — Scissor Seven", "blade", "Dark", "Seven after the fight. With flat, quiet panels.", "#e07bff #9d8bdb #f6d7ff", "#0c060e #150b18 #25172a", "#f5edf7", "#b2a0b8", "paper", "none", "plain", "crescent", "run", "skull blade", "fall", "rise", { font: ENGRAVED, picture: "shadowofseven249", select: "bracket" }),
    // Dreamy
    t("seven250", "Seven — Scissor Seven", "triangle", "Dreamy", "Seven and flying glass. With round bubbles.", "#a3b1ff #bc8cdb #e3e8ff", "#09070e #110d18 #1e1a2a", "#edeff7", "#a0a3b8", "bubbles", "none", "plain", "clouds", "run", "bolt triangle", "twinkle", "rise", { font: SERIF, picture: "seven250", select: "pill" }),
    // Dark
    t("thirteen251", "Thirteen — Scissor Seven", "triangle", "Dark", "Thirteen asleep on broken glass. With soft velvet panels.", "#b57eff #8797db #e9d8ff", "#0a060e #120c18 #20182a", "#f2edf7", "#aaa0b8", "velvet", "none", "plain", "crescent", "run", "petal triangle", "float", "fall", { font: SERIF, picture: "thirteen251", select: "ring" }),
    // Minimal
    t("sunraku252", "Sunraku — Shangri-La Frontier", "blade", "Minimal", "Sunraku in ink with cyan sparks. With flat, quiet panels.", "#658f9e #656d8c #c1d3d9", "#dfebf0 #f0f6f9 #ffffff", "#1f3238", "#566b73", "paper", "none", "plain", "silk", "run", "spark blade", "rise", "bloom", { light: true, font: NARROW, picture: "sunraku252", select: "invert" }),
    // Scenery
    t("sunraku253", "Sunraku II — Shangri-La Frontier", "leaf", "Scenery", "Sunraku and the size of the map. With clear glass panels.", "#a3ddff #9edbac #e3f5ff", "#0b0e0a #141812 #242a20", "#edf4f7", "#a0afb8", "glass", "none", "plain", "forest", "run", "cloud leaf", "rise", "glitch", { font: SERIF, picture: "sunraku253", select: "double" }),
    // Dark
    t("sunakokirishiki254", "Sunako Kirishiki — Shiki", "eye", "Dark", "Sunako in the woods at night. With double frames.", "#cfa3ff #db9aa7 #f1e3ff", "#0d0b0e #171318 #28222a", "#f2edf7", "#aba0b8", "gilded", "none", "plain", "crescent", "run", "bow eye", "float", "glitch", { font: SERIF, picture: "sunakokirishiki254", select: "fade" }),
    // Minimal
    t("ikutotsukiyomi255", "Ikuto Tsukiyomi — Shugo Chara!", "cat", "Minimal", "Ikuto and Yoru. With thin lines.", "#8985ff #dbad9e #dcdbff", "#0a080e #110f18 #201c2a", "#eeedf7", "#a0a0b8", "outline", "none", "plain", "silk", "run", "cross cat", "twinkle", "glitch", { font: NARROW, picture: "ikutotsukiyomi255", select: "bracket" }),
    // Scenery
    t("mitsumiandshima256", "Mitsumi and Shima — Skip and Loafer", "sun", "Scenery", "Running down the coast road. With flat, quiet panels.", "#9b8c59 #5f8c87 #d9d2bd", "#f0ecdf #f9f7f0 #ffffff", "#38321f", "#736c56", "paper", "none", "plain", "forest", "run", "leaf sun", "twinkle", "fall", { light: true, font: SERIF, picture: "mitsumiandshima256", select: "double" }),
    // Celestial
    t("kumikoandreina258", "Kumiko and Reina — Sound! Euphonium", "star", "Celestial", "The night on Mount Daikichi. With floating panels.", "#38a3ff #5bdbd1 #c3e3ff", "#05090e #0a1118 #151f2a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "galaxy", "run", "note star", "fall", "glitch", { font: NARROW, picture: "kumikoandreina258", select: "pill" }),
    // Cinematic
    t("kumikooumae260", "Kumiko Oumae — Sound! Euphonium", "note", "Cinematic", "Kumiko behind the brass. With clear glass panels.", "#ffb175 #db8790 #ffe8d6", "#0e0906 #18110b #2a1f17", "#f7f2ed", "#b8aaa0", "glass", "none", "plain", "horizon", "run", "sun note", "fall", "bloom", { font: BOOK, picture: "kumikooumae260", select: "plate" }),
    // Minimal
    t("holo261", "Holo — Spice and Wolf", "leaf", "Minimal", "Holo in flat color. With flat, quiet panels.", "#ff8ec8 #db8e6d #ffddee", "#0e0808 #180f0f #2a1c1c", "#f7edf3", "#b8a0ac", "paper", "none", "plain", "silk", "run", "leaf", "float", "fall", { font: NARROW, picture: "holo261", select: "notch" }),
    // Dark
    t("holo262", "Holo II — Spice and Wolf", "leaf", "Dark", "Holo in the forest at night. With thin lines.", "#48bbff #dbb29a #c8ebff", "#050c0e #0a1418 #15242a", "#edf4f7", "#a0afb8", "outline", "none", "plain", "crescent", "run", "moon leaf", "twinkle", "bloom", { font: ENGRAVED, picture: "holo262", select: "ring" }),
    // Scenery
    t("lawrenceandholo263", "Lawrence and Holo — Spice and Wolf", "cloud", "Scenery", "Holo teasing him in the back of the cart. With floating panels.", "#a0d0ff #dbc49e #e3f1ff", "#0d0e0c #171815 #282a25", "#edf2f7", "#a0acb8", "islands", "none", "plain", "forest", "run", "leaf cloud", "rise", "fall", { font: BOOK, picture: "lawrenceandholo263", select: "bracket" }),
    // Melancholic
    t("loidforger265", "Loid Forger — Spy x Family", "dot", "Melancholic", "Loid on the sofa after a long mission. With thin lines.", "#ffcda3 #9eafdb #fff0e3", "#0b0c0e #141518 #24252a", "#f7f2ed", "#b8aba0", "outline", "none", "plain", "storm", "run", "square dot", "twinkle", "bloom", { font: BOOK, picture: "loidforger265", select: "plate" }),
    // Crimson
    t("yorforger266", "Yor Forger — Spy x Family", "flame", "Crimson", "Thorn Princess in the firelight. With floating panels.", "#ff9a56 #db7483 #ffe1cc", "#0e0805 #180e0a #2a1b15", "#f7f1ed", "#b8a9a0", "islands", "none", "plain", "bloodmoon", "run", "blade flame", "fall", "bloom", { font: SERIF, picture: "yorforger266", select: "notch" }),
    // Melancholic
    t("shizukakuze268", "Shizuka Kuze — Takopi's Original Sin", "cloud", "Melancholic", "Shizuka in front of a summer cloud. With clear glass panels.", "#55c7ff #73dbc5 #cceeff", "#0a0d0e #121618 #21272a", "#edf4f7", "#a0b0b8", "glass", "none", "plain", "storm", "run", "drop cloud", "fall", "curtain", { font: NARROW, picture: "shizukakuze268", select: "notch" }),
    // Cute
    t("takagi269", "Takagi — Teasing Master Takagi-san", "heart", "Cute", "Takagi thinking up the next one. With round bubbles.", "#9e7959 #8c8c60 #d9c9bc", "#f0e7df #f9f4f0 #ffffff", "#382a1f", "#736356", "bubbles", "none", "plain", "bubbles", "run", "dot heart", "twinkle", "fall", { light: true, font: ROUND, picture: "takagi269", select: "double" }),
    t("takagiandnishika270", "Takagi and Nishikata — Teasing Master Takagi-san", "blossom", "Cute", "Face to face under the cherry trees. With floating panels.", "#9e705f #8c657d #d9c6bf", "#f0e3df #f9f2f0 #ffffff", "#38261f", "#735e56", "islands", "none", "plain", "bubbles", "run", "petal blossom", "twinkle", "rise", { light: true, font: ROUND, picture: "takagiandnishika270", select: "fade" }),
    // Celestial
    t("takagiandnishika271", "Takagi and Nishikata II — Teasing Master Takagi-san", "star", "Celestial", "One torch under all those stars. With clear glass panels.", "#ffb476 #93c0db #ffe9d6", "#090e09 #101810 #1e2a1e", "#f7f2ed", "#b8aba0", "glass", "none", "plain", "galaxy", "run", "spark star", "twinkle", "bloom", { font: NARROW, picture: "takagiandnishika271", select: "pill" }),
    // Melancholic
    t("rimurutempest272", "Rimuru Tempest — That Time I Got Reincarnated as a Slime", "drop", "Melancholic", "Rimuru with a hand to his face. With flat, quiet panels.", "#a3ceff #dbb89e #e3f0ff", "#0b0c0e #131518 #22262a", "#edf2f7", "#a0abb8", "paper", "none", "plain", "storm", "run", "eye drop", "rise", "bloom", { font: NARROW, picture: "rimurutempest272", select: "plate" }),
    // Dark
    t("rimurutempest273", "Rimuru Tempest II — That Time I Got Reincarnated as a Slime", "bat", "Dark", "Rimuru on the cliff with his wings out. With flat, quiet panels.", "#7194ff #dbdb9e #d4dfff", "#0a0b0e #111318 #20222a", "#edf0f7", "#a0a6b8", "paper", "none", "plain", "crescent", "run", "moon bat", "rise", "fall", { font: ENGRAVED, picture: "rimurutempest273", select: "ring" }),
    t("diablo274", "Diablo — That Time I Got Reincarnated as a Slime", "feather", "Dark", "Diablo offering his hand. With soft velvet panels.", "#8bbbff #dbae9e #dcebff", "#06080e #0b0e18 #171b2a", "#edf2f7", "#a0aab8", "velvet", "none", "plain", "crescent", "run", "bolt feather", "fall", "rise", { font: ENGRAVED, picture: "diablo274", select: "double" }),
    t("diablo275", "Diablo II — That Time I Got Reincarnated as a Slime", "flame", "Dark", "Diablo amused by all of it. With double frames.", "#ff8245 #db6a82 #ffdac7", "#0e0806 #180f0c #2a1d17", "#f7f1ed", "#b8a8a0", "gilded", "none", "plain", "crescent", "run", "bat flame", "float", "fall", { font: ENGRAVED, picture: "diablo275", select: "underline" }),
    // Dreamy
    t("mahirushiina277", "Mahiru Shiina — The Angel Next Door Spoils Me Rotten", "blossom", "Dreamy", "Mahiru under the cherry branches. With soft velvet panels.", "#9e7e65 #8c6573 #d9ccc1", "#f0e6df #f9f4f0 #ffffff", "#382a1f", "#736356", "velvet", "none", "plain", "clouds", "run", "petal blossom", "twinkle", "glitch", { light: true, font: ROUND, picture: "mahirushiina277", select: "plate" }),
    // Cute
    t("mahiruandamane278", "Mahiru and Amane — The Angel Next Door Spoils Me Rotten", "note", "Cute", "The walk home, and she's humming. With round bubbles.", "#ffa887 #db92a6 #ffe5db", "#0e0807 #180e0d #2a1b18", "#f7f0ed", "#b8a6a0", "bubbles", "none", "plain", "bubbles", "run", "heart note", "fall", "fall", { font: ROUND, picture: "mahiruandamane278", select: "fade" }),
    // Dark
    t("jinshi280", "Jinshi — The Apothecary Diaries", "petal", "Dark", "Jinshi in profile on green. With thin lines.", "#ffbea3 #80a8db #ffece3", "#080b0e #0f1318 #1c222a", "#f7f0ed", "#b8a7a0", "outline", "none", "plain", "crescent", "run", "feather petal", "float", "rise", { font: SERIF, picture: "jinshi280", select: "double" }),
    // Celestial
    t("thewhaleofshibuy283", "The Whale of Shibuya — The Boy and the Beast", "butterfly", "Celestial", "The night the city filled with light. With cut-glass corners.", "#7584ff #ab87db #d6daff", "#08090e #0f1018 #1c1d2a", "#edeff7", "#a0a2b8", "crystal", "none", "plain", "galaxy", "run", "wave butterfly", "rise", "fall", { font: NARROW, picture: "thewhaleofshibuy283", select: "pill" }),
    // Scenery
    t("kumatetsu284", "Kumatetsu — The Boy and the Beast", "cloud", "Scenery", "Kumatetsu's back, coat and all. With clear glass panels.", "#56c7ff #db4a5c #cceeff", "#0e0609 #180c10 #2a171e", "#edf4f7", "#a0b0b8", "glass", "none", "plain", "forest", "run", "sun cloud", "float", "rise", { font: BOOK, picture: "kumatetsu284", select: "invert" }),
    // Fantasy
    t("vanitas285", "Vanitas — The Case Study of Vanitas", "ring", "Fantasy", "Vanitas and the book on its chain. With clear glass panels.", "#81a2ff #b78edb #d9e3ff", "#06060e #0b0b18 #17162a", "#edf0f7", "#a0a6b8", "glass", "none", "plain", "gilded", "run", "book ring", "rise", "glitch", { font: SERIF, picture: "vanitas285", select: "bracket" }),
    // Dreamy
    t("jeanne286", "Jeanne — The Case Study of Vanitas", "moon", "Dreamy", "Jeanne under a pink moon. With clear glass panels.", "#d696ff #db9dc1 #f3e0ff", "#0c070e #160d18 #26192a", "#f3edf7", "#aea0b8", "glass", "none", "plain", "clouds", "run", "rose moon", "twinkle", "bloom", { font: HUMANIST, picture: "jeanne286", select: "underline" }),
    t("annayamada287", "Anna Yamada — The Dangers in My Heart", "dot", "Dreamy", "Yamada by the bright window. With round bubbles.", "#60789e #6d658c #bfc9d9", "#dfe5f0 #f0f3f9 #ffffff", "#1f2938", "#566173", "bubbles", "none", "plain", "clouds", "run", "petal dot", "fall", "bloom", { light: true, font: ROUND, picture: "annayamada287", select: "bracket" }),
    // Fantasy
    t("annayamada288", "Anna Yamada II — The Dangers in My Heart", "butterfly", "Fantasy", "Yamada caught by surprise. With soft velvet panels.", "#85a1ff #6dcfdb #dae3ff", "#07090e #0c1018 #181e2a", "#edf0f7", "#a0a5b8", "velvet", "none", "plain", "gilded", "run", "petal butterfly", "rise", "bloom", { font: ENGRAVED, picture: "annayamada288", select: "invert" }),
    // Cinematic
    t("yamadaandichikaw289", "Yamada and Ichikawa — The Dangers in My Heart", "sun", "Cinematic", "The two of them against the whole sunset. With flat, quiet panels.", "#ffa057 #db747f #ffe3cd", "#0e0705 #180e0a #2a1a15", "#f7f2ed", "#b8aaa0", "paper", "none", "plain", "horizon", "run", "leaf sun", "float", "rise", { font: HUMANIST, picture: "yamadaandichikaw289", select: "ring" }),
    // Winter
    t("kyotaroichikawa290", "Kyotaro Ichikawa — The Dangers in My Heart", "rose", "Winter", "Ichikawa in a suit, one rose ready. With flat, quiet panels.", "#70adff #db9d7d #d4e6ff", "#090a0e #101218 #1d212a", "#edf2f7", "#a0aab8", "paper", "none", "plain", "frost", "run", "dot rose", "rise", "fall", { font: HUMANIST, picture: "kyotaroichikawa290", select: "underline" }),
    // Cute
    t("kaorukowaguri291", "Kaoruko Waguri — The Fragrant Flower Blooms with Dignity", "heart", "Cute", "Kaoruko and that smile. With floating panels.", "#9e7565 #8c6584 #d9c8c1", "#f0e4df #f9f2f0 #ffffff", "#38261f", "#735e56", "islands", "none", "plain", "bubbles", "run", "petal heart", "float", "fall", { light: true, font: ROUND, picture: "kaorukowaguri291", select: "underline" }),
    // Dreamy
    t("kaorukowaguri292", "Kaoruko Waguri II — The Fragrant Flower Blooms with Dignity", "petal", "Dreamy", "Kaoruko in a red headscarf with flowers in her hair. With soft velvet panels.", "#ff5d57 #5bcfdb #ffcecd", "#080b0e #0e1418 #1b232a", "#f7eeed", "#b8a1a0", "velvet", "none", "plain", "clouds", "run", "rose petal", "float", "fall", { font: SERIF, picture: "kaorukowaguri292", select: "double" }),
    // Scenery
    t("takaoakizuki294", "Takao Akizuki — The Garden of Words", "drop", "Scenery", "Takao under a clear umbrella. With flat, quiet panels.", "#a7faa0 #9ed6db #e6ffe3", "#0b0e0c #131815 #232a25", "#eef7ed", "#a2b8a0", "paper", "none", "plain", "forest", "run", "leaf drop", "twinkle", "rise", { font: BOOK, picture: "takaoakizuki294", select: "underline" }),
    // Cute
    t("mashiroshiina296", "Mashiro Shiina — The Pet Girl of Sakurasou", "petal", "Cute", "Mashiro on the way to school. With round bubbles.", "#5a6a9e #4c8c51 #bdc3d9", "#dfe3f0 #f0f2f9 #ffffff", "#1f2538", "#565d73", "bubbles", "none", "plain", "bubbles", "run", "star petal", "rise", "rise", { light: true, font: ROUND, picture: "mashiroshiina296", select: "double" }),
    // Crimson
    t("emma299", "Emma — The Promised Neverland", "flame", "Crimson", "Emma in front of the fire. With thin lines.", "#ff613a #dbbc63 #ffd0c4", "#0e0606 #180b0c #2a1618", "#f7efed", "#b8a4a0", "outline", "none", "plain", "bloodmoon", "run", "spark flame", "rise", "fall", { font: ENGRAVED, picture: "emma299", select: "ring" }),
    // Celestial
    t("mikunakano302", "Miku Nakano — The Quintessential Quintuplets", "star", "Celestial", "Miku in a room made of stars. With floating panels.", "#3a8aff #63d5db #c4dcff", "#060a0e #0c1118 #181f2a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "galaxy", "run", "note star", "float", "bloom", { font: SERIF, picture: "mikunakano302", select: "plate" }),
    // Cute
    t("itsukinakano303", "Itsuki Nakano — The Quintessential Quintuplets", "star", "Cute", "Itsuki with one meat bun in each hand. With floating panels.", "#ff9284 #dbc190 #ffdeda", "#0e0908 #18100e #2a1d1b", "#f7efed", "#b8a2a0", "islands", "none", "plain", "bubbles", "run", "heart star", "rise", "fall", { font: ROUND, picture: "itsukinakano303", select: "underline" }),
    t("ninonakano305", "Nino Nakano — The Quintessential Quintuplets", "rose", "Cute", "Nino in a wedding dress, throwing the bouquet. With round bubbles.", "#9e575f #5e798c #d9bcbf", "#f0dfe1 #f9f0f1 #ffffff", "#381f22", "#735659", "bubbles", "none", "plain", "bubbles", "run", "petal rose", "rise", "glitch", { light: true, font: ROUND, picture: "ninonakano305", select: "fade" }),
    // Dreamy
    t("filo306", "Filo — The Rising of the Shield Hero", "feather", "Dreamy", "Filo wrapped in a green coat. With clear glass panels.", "#fadfa0 #83dbb6 #fff7e3", "#080e0b #0f1814 #1c2a24", "#f7f4ed", "#b8b0a0", "glass", "none", "plain", "clouds", "run", "petal feather", "rise", "curtain", { font: SERIF, picture: "filo306", select: "fade" }),
    // Celestial
    t("raphtalia309", "Raphtalia — The Rising of the Shield Hero", "star", "Celestial", "Raphtalia on a swing under a falling star. With clear glass panels.", "#7d8aff #db9d96 #d8dcff", "#08080e #0e0e18 #1b1b2a", "#edeef7", "#a0a2b8", "glass", "none", "plain", "galaxy", "run", "leaf star", "twinkle", "bloom", { font: SERIF, picture: "raphtalia309", select: "invert" }),
    // Cinematic
    t("tanyadegurechaff310", "Tanya Degurechaff — The Saga of Tanya the Evil", "candle", "Cinematic", "Tanya and a real cup of coffee. With floating panels.", "#ffa974 #db8794 #ffe5d5", "#0e0906 #18100c #2a1e17", "#f7f1ed", "#b8a9a0", "islands", "none", "plain", "horizon", "run", "dot candle", "float", "glitch", { font: NARROW, picture: "tanyadegurechaff310", select: "bracket" }),
    // Minimal
    t("tanyadegurechaff311", "Tanya Degurechaff II — The Saga of Tanya the Evil", "eye", "Minimal", "Tanya peeking over the trench. With thin lines.", "#faeaa0 #5ebfdb #fffae3", "#0b0e0b #141814 #242a23", "#f7f6ed", "#b8b3a0", "outline", "none", "plain", "silk", "run", "dot eye", "fall", "fall", { font: HUMANIST, picture: "tanyadegurechaff311", select: "fade" }),
    // Scenery
    t("meliodas314", "Meliodas — The Seven Deadly Sins", "cloud", "Scenery", "Meliodas over the mountains. With floating panels.", "#a3b8ff #dbc19e #e3eaff", "#0e0b0a #181413 #2a2321", "#edf0f7", "#a0a5b8", "islands", "none", "plain", "forest", "run", "flake cloud", "float", "rise", { font: BOOK, picture: "meliodas314", select: "notch" }),
    t("hikaruandyoshiki315", "Hikaru and Yoshiki — The Summer Hikaru Died", "cloud", "Scenery", "Two bikes and a big summer sky. With clear glass panels.", "#55889e #5e8c81 #bbd0d9", "#dfebf0 #f0f6f9 #ffffff", "#1f3038", "#566a73", "glass", "none", "plain", "forest", "run", "leaf cloud", "float", "curtain", { light: true, font: SERIF, picture: "hikaruandyoshiki315", select: "bracket" }),
    // Crimson
    t("hikaruandyoshiki316", "Hikaru and Yoshiki II — The Summer Hikaru Died", "sun", "Crimson", "The way home at sunset. With glowing edges.", "#ff7a68 #dbbc7f #ffd7d2", "#0e0505 #180b0a #2a1615", "#f7efed", "#b8a3a0", "neon", "none", "plain", "bloodmoon", "run", "cloud sun", "twinkle", "glitch", { font: ENGRAVED, picture: "hikaruandyoshiki316", select: "notch" }),
    // Melancholic
    t("manjirosano317", "Manjiro Sano — Tokyo Revengers", "drop", "Melancholic", "Mikey in the rain, fist ready. With thin lines.", "#fad288 #9ec0db #fff3dc", "#0a0e0d #121817 #212a28", "#f7f4ed", "#b8afa0", "outline", "none", "plain", "storm", "run", "streak drop", "fall", "bloom", { font: NARROW, picture: "manjirosano317", select: "double" }),
    // Cyberpunk
    t("kenryuguji318", "Ken Ryuguji — Tokyo Revengers", "flame", "Cyberpunk", "Draken by the road at night. With glowing edges.", "#74b3ff #dbae9e #d5e8ff", "#08090e #0f1118 #1d1f2a", "#edf2f7", "#a0abb8", "neon", "none", "plain", "circuit", "run", "streak flame", "fall", "rise", { font: NARROW, picture: "kenryuguji318", select: "fade" }),
    // Cinematic
    t("takemichihanagak319", "Takemichi Hanagaki — Tokyo Revengers", "sun", "Cinematic", "Takemichi, bandaged and still going. With clear glass panels.", "#fac770 #ccdb85 #fff0d5", "#0e0906 #18100c #2a1e17", "#f7f4ed", "#b8afa0", "glass", "none", "plain", "horizon", "run", "dot sun", "twinkle", "bloom", { font: HUMANIST, picture: "takemichihanagak319", select: "pill" }),
    // Winter
    t("manjirosano320", "Manjiro Sano II — Tokyo Revengers", "flake", "Winter", "Mikey on a snowy path. With cut-glass corners.", "#a3cbff #dbca9e #e3efff", "#090b0e #101418 #1e242a", "#edf2f7", "#a0aab8", "crystal", "none", "plain", "frost", "run", "tree flake", "rise", "fall", { font: ENGRAVED, picture: "manjirosano320", select: "invert" }),
    // Dreamy
    t("annayanami321", "Anna Yanami — Too Many Losing Heroines!", "rose", "Dreamy", "Yanami with a bouquet that isn't hers. With round bubbles.", "#5b869e #628c74 #bdcfd9", "#dfeaf0 #f0f6f9 #ffffff", "#1f2f38", "#566973", "bubbles", "none", "plain", "clouds", "run", "petal rose", "fall", "rise", { light: true, font: ROUND, picture: "annayanami321", select: "plate" }),
    // Scenery
    t("annayanami322", "Anna Yanami II — Too Many Losing Heroines!", "cloud", "Scenery", "Yanami on the roof. With flat, quiet panels.", "#60b3ff #7c7adb #cfe8ff", "#06090e #0b1118 #161e2a", "#edf3f7", "#a0acb8", "paper", "none", "plain", "forest", "run", "sun cloud", "twinkle", "curtain", { font: BOOK, picture: "annayanami322", select: "fade" }),
    // Cute
    t("minorikushieda324", "Minori Kushieda — Toradora!", "cat", "Cute", "Minori sharing her umbrella with a kitten. With floating panels.", "#5f9294 #8c636e #c1d8d9", "#dfeff0 #f0f8f9 #ffffff", "#1f3738", "#567273", "islands", "none", "plain", "bubbles", "run", "drop cat", "rise", "fall", { light: true, font: ROUND, picture: "minorikushieda324", select: "double" }),
    // Dreamy
    t("taigaaisaka325", "Taiga Aisaka — Toradora!", "feather", "Dreamy", "Taiga with angel wings. With soft velvet panels.", "#a6a3ff #db9ea6 #e4e3ff", "#0d0b0e #171318 #28222a", "#eeedf7", "#a0a0b8", "velvet", "none", "plain", "clouds", "run", "bow feather", "float", "curtain", { font: HUMANIST, picture: "taigaaisaka325", select: "fade" }),
    // Cute
    t("akanemizuno326", "Akane Mizuno — Tsuki ga Kirei", "petal", "Cute", "Akane, shy as ever. With round bubbles.", "#ffcba3 #9ec4db #ffefe3", "#0d0e0b #161814 #272a23", "#f7f2ed", "#b8aaa0", "bubbles", "none", "plain", "bubbles", "run", "dot petal", "twinkle", "bloom", { font: ROUND, picture: "akanemizuno326", select: "fade" }),
    // Cinematic
    t("fuukoizumo328", "Fuuko Izumo — Undead Unluck", "clover", "Cinematic", "Fuuko at sundown in her red hat. With flat, quiet panels.", "#ff8187 #95b0db #ffd9db", "#0e0707 #180d0d #2a1918", "#f7edee", "#b8a0a1", "paper", "none", "plain", "horizon", "run", "cloud clover", "float", "rise", { font: BOOK, picture: "fuukoizumo328", select: "notch" }),
    // Dark
    t("andy329", "Andy — Undead Unluck", "blade", "Dark", "Andy, who can't be killed, laughing. With flat, quiet panels.", "#6e97ff #9983db #d4e0ff", "#06080e #0b0e18 #161b2a", "#edf0f7", "#a0a7b8", "paper", "none", "plain", "crescent", "run", "skull blade", "rise", "fall", { font: HUMANIST, picture: "andy329", select: "double" }),
    // Dreamy
    t("hinaamano330", "Hina Amano — Weathering with You", "petal", "Dreamy", "Hina with petals in the wind. With clear glass panels.", "#a3dcff #dbba9e #e3f5ff", "#0b0b0e #131418 #22242a", "#edf4f7", "#a0afb8", "glass", "none", "plain", "clouds", "run", "cloud petal", "twinkle", "curtain", { font: ROUND, picture: "hinaamano330", select: "invert" }),
    // Scenery
    t("hinaandhodaka331", "Hina and Hodaka — Weathering with You", "cloud", "Scenery", "One beam of sun over the whole city. With floating panels.", "#a3d5ff #dbb89e #e3f2ff", "#0a0e0e #121718 #21292a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "forest", "run", "sun cloud", "float", "bloom", { font: BOOK, picture: "hinaandhodaka331", select: "notch" }),
    t("hinaandhodaka332", "Hina and Hodaka II — Weathering with You", "sun", "Scenery", "On the roof with the grass and the light. With clear glass panels.", "#fae492 #db9f9e #fff8df", "#0d0e0a #171812 #292a20", "#f7f5ed", "#b8b2a0", "glass", "none", "plain", "forest", "run", "leaf sun", "fall", "curtain", { font: BOOK, picture: "hinaandhodaka332", select: "pill" }),
    // Dark
    t("harukasakura333", "Haruka Sakura — Wind Breaker", "drop", "Dark", "Sakura with his head down. With soft velvet panels.", "#9cc3ff #9ed7db #e1edff", "#090a0e #101218 #1d212a", "#edf1f7", "#a0a9b8", "velvet", "none", "plain", "crescent", "run", "leaf drop", "float", "glitch", { font: SERIF, picture: "harukasakura333", select: "bracket" }),
    // Scenery
    t("yuki336", "Yuki — Wolf Children", "leaf", "Scenery", "Alone in a field of white flowers. With flat, quiet panels.", "#8e8e56 #778c65 #d9d9c0", "#f0f0df #f9f9f0 #ffffff", "#38381f", "#707053", "paper", "none", "plain", "forest", "run", "petal leaf", "rise", "rise", { light: true, font: HUMANIST, picture: "yuki336", select: "bracket" }),
    t("hanayukiandame337", "Hana, Yuki and Ame — Wolf Children", "cloud", "Scenery", "A mother and two small wolves. With floating panels.", "#64919e #5f8c53 #c1d3d9", "#dfecf0 #f0f7f9 #ffffff", "#1f3238", "#566c73", "islands", "none", "plain", "forest", "run", "leaf cloud", "twinkle", "rise", { light: true, font: SERIF, picture: "hanayukiandame337", select: "notch" }),
    // Dark
    t("yona339", "Yona — Yona of the Dawn", "flame", "Dark", "Yona, eyes like a dragon. With double frames.", "#ff5ca3 #dbce9e #ffcee3", "#0e0a08 #18110f #2a1f1c", "#f7edf2", "#b8a0aa", "gilded", "none", "plain", "crescent", "run", "leaf flame", "fall", "fall", { font: SERIF, picture: "yona339", select: "invert" }),
    // Cinematic
    t("yonaandhak340", "Yona and Hak — Yona of the Dawn", "sun", "Cinematic", "Hand in hand at sunset. With floating panels.", "#ff6776 #dbc48f #ffd1d6", "#0e0506 #180a0b #2a1516", "#f7edee", "#b8a0a2", "islands", "none", "plain", "horizon", "run", "spark sun", "float", "curtain", { font: NARROW, picture: "yonaandhak340", select: "underline" }),
    // Minimal
    t("takiandmitsuha341", "Taki and Mitsuha — Your Name", "bow", "Minimal", "Back to back, tied by a red thread. With flat, quiet panels.", "#65809e #8c7165 #c1cdd9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2b38", "#566473", "paper", "none", "plain", "silk", "run", "star bow", "float", "curtain", { light: true, font: NARROW, picture: "takiandmitsuha341", select: "plate" }),
    // Celestial
    t("thecometoveritom343", "The Comet over Itomori — Your Name", "star", "Celestial", "The comet splitting above the clouds. With cut-glass corners.", "#568bff #dba28d #ccdcff", "#0c090e #151018 #261e2a", "#edf1f7", "#a0a7b8", "crystal", "none", "plain", "galaxy", "run", "streak star", "fall", "curtain", { font: SERIF, picture: "thecometoveritom343", select: "double" }),
    t("yuriandvictor344", "Yuri and Victor — Yuri on Ice", "flake", "Celestial", "Skating together at the end. With floating panels.", "#7bc2ff #b76fdb #d7edff", "#09060e #100c18 #1d172a", "#edf3f7", "#a0acb8", "islands", "none", "plain", "galaxy", "run", "star flake", "rise", "curtain", { font: HUMANIST, picture: "yuriandvictor344", select: "underline" }),
    // Scenery
    t("rinshima345", "Rin Shima — Yuru Camp", "cloud", "Scenery", "Rin's scooter in front of Mount Fuji. With clear glass panels.", "#59759e #66608c #bcc8d9", "#dfe6f0 #f0f3f9 #ffffff", "#1f2938", "#566273", "glass", "none", "plain", "forest", "run", "leaf cloud", "twinkle", "glitch", { light: true, font: SERIF, picture: "rinshima345", select: "double" }),
    // Cute
    t("rinshima346", "Rin Shima II — Yuru Camp", "blossom", "Cute", "Rin waving under the cherry trees. With floating panels.", "#79acff #c19edb #d7e6ff", "#090a0e #111218 #1f202a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "bubbles", "run", "petal blossom", "float", "glitch", { font: ROUND, picture: "rinshima346", select: "invert" }),
    t("nadeshikokagamih347", "Nadeshiko Kagamihara — Yuru Camp", "star", "Cute", "Nadeshiko and the hot pot. With round bubbles.", "#ffa689 #97a1db #ffe4dc", "#09090e #101118 #1d1f2a", "#f7f0ed", "#b8a6a0", "bubbles", "none", "plain", "bubbles", "run", "leaf star", "rise", "fall", { font: ROUND, picture: "nadeshikokagamih347", select: "bracket" }),
    t("natsukohirose348", "Natsuko Hirose — Zenshu", "star", "Cute", "Natsuko's eyes when an idea arrives. With floating panels.", "#9e6c65 #8c6575 #d9c4c1", "#f0e1df #f9f1f0 #ffffff", "#38221f", "#735a56", "islands", "none", "plain", "bubbles", "run", "petal star", "float", "bloom", { light: true, font: ROUND, picture: "natsukohirose348", select: "invert" }),
    // Crimson
    t("akiratendo349", "Akira Tendo — Zom 100", "flame", "Crimson", "Akira with his fist up, finally free. With soft velvet panels.", "#ffa738 #db6361 #ffe5c3", "#0e0b08 #18130e #2a221b", "#f7f3ed", "#b8ada0", "velvet", "none", "plain", "bloodmoon", "run", "spark flame", "fall", "bloom", { font: ENGRAVED, picture: "akiratendo349", select: "fade" }),
    // Abstract
    t("akiratendo350", "Akira Tendo II — Zom 100", "star", "Abstract", "Akira going through the window. With thick borders.", "#ffa487 #74a6db #ffe4db", "#0e0606 #180c0c #2a1818", "#f7f0ed", "#b8a6a0", "brutal", "none", "plain", "silk", "run", "spark star", "twinkle", "rise", { font: NARROW, picture: "akiratendo350", select: "notch" }),
    // Cinematic
    t("kazumasatov2", "Kazuma Sato — KonoSuba", "spark", "Cinematic", "Kazuma getting a terrible idea. With clear glass panels. The background moves.", "#ffc5a3 #7cdbda #ffeee3", "#0e0a0a #181112 #2a2021", "#f7f1ed", "#b8a9a0", "glass", "none", "plain", "horizon", "run", "dot spark", "float", "rise", { font: NARROW, picture: "kazumasatov2", select: "bracket" }),
    // Melancholic
    t("vladilenamilizev4", "Vladilena Milize — 86", "cloud", "Melancholic", "Lena in a ruined city, her hair moving in the wind. With clear glass panels. The background moves.", "#85b1ff #9e91db #dae8ff", "#080a0e #0e1218 #1b202a", "#edf1f7", "#a0a8b8", "glass", "none", "plain", "storm", "run", "petal cloud", "twinkle", "glitch", { font: BOOK, picture: "vladilenamilizev4", select: "ring" }),
    t("thesuperpeacebusv10", "The Super Peace Busters — Anohana", "star", "Melancholic", "Five friends in the evening woods. With flat, quiet panels. The background moves.", "#529cff #50dbc4 #cbe1ff", "#050c0e #0a1418 #15242a", "#edf2f7", "#a0aab8", "paper", "none", "plain", "storm", "run", "leaf star", "twinkle", "rise", { font: BOOK, picture: "thesuperpeacebusv10", select: "plate" }),
    // Scenery
    t("shov12", "Sho II — Arrietty", "leaf", "Scenery", "Sho sitting up in the garden. With flat, quiet panels. The background moves.", "#d8fa7d #dba564 #f5ffd9", "#0b0e08 #14180e #232a1b", "#f5f7ed", "#b1b8a0", "paper", "none", "plain", "forest", "run", "petal leaf", "float", "fall", { font: HUMANIST, picture: "shov12", select: "ring" }),
    t("arriettyv13", "Arrietty — Arrietty", "petal", "Scenery", "Arrietty between the poppies. With floating panels. The background moves.", "#fab54b #addb73 #ffeac9", "#0a0e06 #12180c #202a17", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "forest", "run", "leaf petal", "float", "fall", { font: SERIF, picture: "arriettyv13", select: "fade" }),
    // Crimson
    t("astav15", "Asta II — Black Clover", "feather", "Crimson", "Asta in his devil form, one wing out. With floating panels. The background moves.", "#ff6273 #db7bba #ffd0d5", "#0e0809 #180e10 #2a1b1e", "#f7edef", "#b8a0a2", "islands", "none", "plain", "bloodmoon", "run", "flame feather", "fall", "fall", { font: ENGRAVED, picture: "astav15", select: "invert" }),
    // Dark
    t("sayakisaragiv16", "Saya Kisaragi II — Blood-C", "moon", "Dark", "Saya by a blue window. With thin lines. The background moves.", "#72cfff #85dbca #d5f0ff", "#06090e #0b1118 #161f2a", "#edf4f7", "#a0afb8", "outline", "none", "plain", "crescent", "run", "drop moon", "float", "curtain", { font: ENGRAVED, picture: "sayakisaragiv16", select: "plate" }),
    // Dreamy
    t("seishironagiv19", "Seishiro Nagi — Blue Lock", "spark", "Dreamy", "Nagi pulling his hair back in violet light. With round bubbles. The background moves.", "#6a659e #83658c #c3c1d9", "#e0dff0 #f1f0f9 #ffffff", "#211f38", "#595673", "bubbles", "none", "plain", "clouds", "run", "feather spark", "fall", "curtain", { light: true, font: ROUND, picture: "seishironagiv19", select: "double" }),
    // Minimal
    t("seishironagiv20", "Seishiro Nagi II — Blue Lock", "star", "Minimal", "Nagi with the ball on his heel. With thin lines. The background moves.", "#91beff #b49edb #deecff", "#0a0a0e #121218 #21212a", "#edf2f7", "#a0aab8", "outline", "none", "plain", "silk", "run", "streak star", "fall", "fall", { font: HUMANIST, picture: "seishironagiv20", select: "notch" }),
    // Abstract
    t("brolyv22", "Broly — Dragon Ball", "bolt", "Abstract", "Broly and all that green energy. With thin lines. The background moves.", "#42fa38 #62db9d #c7ffc4", "#060e05 #0b180a #172a15", "#eef7ed", "#a1b8a0", "outline", "none", "plain", "silk", "run", "spark bolt", "twinkle", "fall", { font: MONO, picture: "brolyv22", select: "double" }),
    // Cute
    t("atsushiandkyokav26", "Atsushi and Kyoka — Bungo Stray Dogs", "paw", "Cute", "Atsushi and Kyoka having a chat. With round bubbles. The background moves.", "#f1fa98 #db5c56 #fcffe1", "#0e0e08 #18180f #292a1c", "#f6f7ed", "#b5b8a0", "bubbles", "none", "plain", "bubbles", "run", "petal paw", "rise", "glitch", { font: ROUND, picture: "atsushiandkyokav26", select: "plate" }),
    t("tuesdayv29", "Tuesday — Carole & Tuesday", "note", "Cute", "Tuesday playing in the morning light. With floating panels. The background moves.", "#fadc79 #db9d8b #fff6d8", "#0e0a06 #18130c #2a2217", "#f7f5ed", "#b8b2a0", "islands", "none", "plain", "bubbles", "run", "sun note", "fall", "glitch", { font: ROUND, picture: "tuesdayv29", select: "pill" }),
    // Crimson
    t("caroleandtuesdayv31", "Carole and Tuesday II — Carole & Tuesday", "note", "Crimson", "Side by side in red light. With thin lines. The background moves.", "#ff7e5b #dbc277 #ffd8ce", "#0e0706 #180d0b #2a1a16", "#f7f0ed", "#b8a5a0", "outline", "none", "plain", "bloodmoon", "run", "star note", "twinkle", "glitch", { font: ENGRAVED, picture: "caroleandtuesdayv31", select: "double" }),
    // Cyberpunk
    t("carolev32", "Carole — Carole & Tuesday", "note", "Cyberpunk", "Carole at the microphone. With thin lines. The background moves.", "#ffb98b #db92bd #ffeadc", "#070e0e #0e1818 #1a2a29", "#f7f1ed", "#b8a9a0", "outline", "none", "plain", "circuit", "run", "star note", "float", "curtain", { font: MONO, picture: "carolev32", select: "bracket" }),
    // Cute
    t("chikafujiwarav34", "Chika Fujiwara II — Kaguya-sama: Love Is War", "heart", "Cute", "Chika dancing between cherry branches. With round bubbles. The background moves.", "#9e575d #8c745f #d9bcbe", "#f0dfe0 #f9f0f1 #ffffff", "#381f21", "#735658", "bubbles", "none", "plain", "bubbles", "run", "blossom heart", "twinkle", "rise", { light: true, font: ROUND, picture: "chikafujiwarav34", select: "invert" }),
    // Dreamy
    t("honamiichinosev36", "Honami Ichinose — Classroom of the Elite", "petal", "Dreamy", "Ichinose with the sun in her hair. With soft velvet panels. The background moves.", "#9e7065 #8c6578 #d9c6c1", "#f0e2df #f9f2f0 #ffffff", "#38241f", "#735b56", "velvet", "none", "plain", "clouds", "run", "cloud petal", "fall", "glitch", { light: true, font: ROUND, picture: "honamiichinosev36", select: "plate" }),
    // Crimson
    t("kiyotakaayanokojv40", "Kiyotaka Ayanokoji — Classroom of the Elite", "dot", "Crimson", "Ayanokoji opening his eyes. With glowing edges. The background moves.", "#ff6b3b #dbc263 #ffd3c4", "#0e0605 #180b0a #2a1615", "#f7f0ed", "#b8a6a0", "neon", "none", "plain", "bloodmoon", "run", "streak dot", "fall", "bloom", { font: SERIF, picture: "kiyotakaayanokojv40", select: "fade" }),
    // Dark
    t("kiyotakaayanokojv41", "Kiyotaka Ayanokoji II — Classroom of the Elite", "eye", "Dark", "Ayanokoji in shadow, two bright eyes. With flat, quiet panels. The background moves.", "#ff6e51 #428cdb #ffd4cb", "#0e0506 #180a0c #2a1517", "#f7efed", "#b8a4a0", "paper", "none", "plain", "crescent", "run", "dot eye", "twinkle", "glitch", { font: SERIF, picture: "kiyotakaayanokojv41", select: "ring" }),
    // Scenery
    t("hirov45", "Hiro — Darling in the Franxx", "leaf", "Scenery", "Hiro upside down in the leaves. With clear glass panels. The background moves.", "#61faa1 #9ecfdb #d0ffe4", "#070e0c #0e1815 #1a2a25", "#edf7f2", "#a0b8aa", "glass", "none", "plain", "forest", "run", "dot leaf", "fall", "rise", { font: BOOK, picture: "hirov45", select: "double" }),
    // Dark
    t("zerotwov46", "Zero Two — Darling in the Franxx", "petal", "Dark", "Zero Two in a white dress, on black. With soft velvet panels. The background moves.", "#ffa3b9 #d59edb #ffe3ea", "#0e0c0d #181516 #2a2627", "#f7edf0", "#b8a0a5", "velvet", "none", "plain", "crescent", "run", "feather petal", "rise", "curtain", { font: HUMANIST, picture: "zerotwov46", select: "underline" }),
    // Celestial
    t("gokuv51", "Goku II — Dragon Ball", "star", "Celestial", "Goku in Ultra Instinct among the stars. With clear glass panels. The background moves.", "#6657ff #c166db #d1ccff", "#07050e #0d0a18 #1a152a", "#eeedf7", "#a2a0b8", "glass", "none", "plain", "galaxy", "run", "bolt star", "float", "bloom", { font: HUMANIST, picture: "gokuv51", select: "invert" }),
    // Crimson
    t("natsudragneelv54", "Natsu Dragneel — Fairy Tail", "flame", "Crimson", "Natsu against a burning sky. With soft velvet panels. The background moves.", "#ff5242 #dbd073 #ffcbc6", "#0e0508 #180a0f #2a151c", "#f7eeed", "#b8a2a0", "velvet", "none", "plain", "bloodmoon", "run", "sun flame", "rise", "bloom", { font: SERIF, picture: "natsudragneelv54", select: "bracket" }),
    // Dark
    t("natsudragneelv180", "Natsu Dragneel II — Fairy Tail", "flame", "Dark", "Natsu turning around in the guild hall. With double frames. The background moves.", "#ffa3b3 #dbc695 #ffe3e8", "#0e090b #181113 #2a1f22", "#f7edef", "#b8a0a4", "gilded", "none", "plain", "crescent", "run", "dot flame", "float", "rise", { font: SERIF, picture: "natsudragneelv180", select: "double" }),
    // Abstract
    t("shoyohinatav55", "Shoyo Hinata — Haikyuu!!", "eye", "Abstract", "Hinata's eye, very awake. With floating panels. The background moves.", "#9e633c #8c884f #d9c0b1", "#f0e6df #f9f3f0 #ffffff", "#38291f", "#736156", "islands", "none", "plain", "silk", "run", "sun eye", "rise", "fall", { light: true, font: NARROW, picture: "shoyohinatav55", select: "bracket" }),
    // Minimal
    t("shoyohinatav70", "Shoyo Hinata II — Haikyuu!!", "dot", "Minimal", "Hinata drawn in pencil and color. With flat, quiet panels. The background moves.", "#9e7f65 #8c6568 #d9ccc1", "#f0e7df #f9f4f0 #ffffff", "#382a1f", "#736356", "paper", "none", "plain", "silk", "run", "feather dot", "fall", "fall", { light: true, font: HUMANIST, picture: "shoyohinatav70", select: "plate" }),
    t("gintokisakatav61", "Gintoki Sakata II — Gintama", "blade", "Minimal", "Gintoki in ink, coat flying. With thin lines. The background moves.", "#f4f9ff #dbdbd3 #fcfdff", "#0e0e0d #171816 #292a27", "#edf3f7", "#a0acb8", "outline", "none", "plain", "silk", "run", "streak blade", "fall", "bloom", { font: HUMANIST, picture: "gintokisakatav61", select: "bracket" }),
    // Cinematic
    t("mafuyusatov62", "Mafuyu Sato — Given", "note", "Cinematic", "Mafuyu singing for the first time. With flat, quiet panels. The background moves.", "#9b8a51 #8c685d #d9d2ba", "#f0ecdf #f9f7f0 #ffffff", "#38321f", "#736c56", "paper", "none", "plain", "horizon", "run", "sun note", "float", "fall", { light: true, font: BOOK, picture: "mafuyusatov62", select: "fade" }),
    // Dreamy
    t("mafuyusatov63", "Mafuyu Sato II — Given", "blossom", "Dreamy", "Mafuyu waving under a cherry tree. With clear glass panels. The background moves.", "#ffb5a3 #a7db7f #ffe9e3", "#0b0e0b #131813 #222a23", "#f7efed", "#b8a4a0", "glass", "none", "plain", "clouds", "run", "petal blossom", "float", "rise", { font: HUMANIST, picture: "mafuyusatov63", select: "underline" }),
    // Dark
    t("goblinslayerv64", "Goblin Slayer II — Goblin Slayer", "blade", "Dark", "Goblin Slayer standing in the dark. With thin lines. The background moves.", "#fff4f4 #d3d9db #fffcfc", "#0e0d0d #181617 #2a2728", "#f7edee", "#b8a0a0", "outline", "none", "plain", "crescent", "run", "flame blade", "twinkle", "glitch", { font: SERIF, picture: "goblinslayerv64", select: "pill" }),
    // Scenery
    t("kirukov71", "Kiruko II — Heavenly Delusion", "cloud", "Scenery", "Kiruko lying in the grass. With flat, quiet panels. The background moves.", "#7bb5ff #dbc89e #d7e9ff", "#090b0e #111318 #1f222a", "#edf2f7", "#a0aab8", "paper", "none", "plain", "forest", "run", "leaf cloud", "float", "rise", { font: HUMANIST, picture: "kirukov71", select: "fade" }),
    // Cinematic
    t("kyokohoriv73", "Kyoko Hori II — Horimiya", "heart", "Cinematic", "Hori looking away. With floating panels. The background moves.", "#ffc088 #dbdb92 #ffecdb", "#0e0a07 #18120c #2a2018", "#f7f2ed", "#b8aba0", "islands", "none", "plain", "horizon", "run", "leaf heart", "rise", "curtain", { font: HUMANIST, picture: "kyokohoriv73", select: "fade" }),
    // Dreamy
    t("eruchitandav74", "Eru Chitanda II — Hyouka", "sun", "Dreamy", "Chitanda at the bright window. With round bubbles. The background moves.", "#928e5d #658c6c #d9d7c1", "#f0efdf #f9f8f0 #ffffff", "#38361f", "#706e53", "bubbles", "none", "plain", "clouds", "run", "petal sun", "twinkle", "bloom", { light: true, font: ROUND, picture: "eruchitandav74", select: "ring" }),
    // Cute
    t("yuihirasawav81", "Yui Hirasawa II — K-On!", "note", "Cute", "Yui under a blue sky. With floating panels. The background moves.", "#5fbbff #dba774 #cfeaff", "#080a0e #0e1218 #1b202a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "bubbles", "run", "cloud note", "fall", "rise", { font: ROUND, picture: "yuihirasawav81", select: "notch" }),
    t("azusanakanov83", "Azusa Nakano — K-On!", "cat", "Cute", "Azusa trying on the cat ears. With round bubbles. The background moves.", "#ffc9a3 #9eb6db #ffefe3", "#0e0a0a #181313 #2a2122", "#f7f2ed", "#b8aaa0", "bubbles", "none", "plain", "bubbles", "run", "note cat", "rise", "glitch", { font: ROUND, picture: "azusanakanov83", select: "bracket" }),
    // Minimal
    t("kaguyashinomiyav85", "Kaguya Shinomiya II — Kaguya-sama: Love Is War", "heart", "Minimal", "Kaguya and her heartbeat. With flat, quiet panels. The background moves.", "#8c8786 #8c8b87 #d9d6d6", "#f0e2df #f9f1f0 #ffffff", "#38231f", "#735b56", "paper", "none", "plain", "silk", "run", "streak heart", "fall", "rise", { light: true, font: HUMANIST, picture: "kaguyashinomiyav85", select: "notch" }),
    // Cinematic
    t("kafkahibinov87", "Kafka Hibino II — Kaiju No. 8", "bolt", "Cinematic", "Kafka in the locker room. With clear glass panels. The background moves.", "#a3ffea #dbd99e #e3fff9", "#090e0d #101817 #1e2a28", "#edf7f5", "#a0b8b2", "glass", "none", "plain", "horizon", "run", "dot bolt", "rise", "curtain", { font: BOOK, picture: "kafkahibinov87", select: "ring" }),
    // Fantasy
    t("tohruv89", "Tohru II — Kobayashi-san's Dragon Maid", "cloud", "Fantasy", "Tohru with ice cream in both hands. With cut-glass corners. The background moves.", "#52939e #8c6255 #bad4d9", "#dfedf0 #f0f7f9 #ffffff", "#1f3438", "#566e73", "crystal", "none", "plain", "gilded", "run", "flame cloud", "fall", "curtain", { light: true, font: ENGRAVED, picture: "tohruv89", select: "ring" }),
    // Cute
    t("shoukokomiv90", "Shouko Komi II — Komi Can't Communicate", "bubble", "Cute", "Komi with her notebook against the sky. With floating panels. The background moves.", "#4abcff #6c76db #c9ebff", "#0a090e #121118 #211f2a", "#edf4f7", "#a0afb8", "islands", "none", "plain", "bubbles", "run", "petal bubble", "rise", "fall", { font: ROUND, picture: "shoukokomiv90", select: "notch" }),
    // Crimson
    t("meguminv91", "Megumin II — KonoSuba", "flame", "Crimson", "Megumin in front of her own explosion circle. With floating panels. The background moves.", "#ff3c65 #db8b64 #ffc4d1", "#0e0507 #180a0d #2a151a", "#f7edf0", "#b8a0a5", "islands", "none", "plain", "bloodmoon", "run", "star flame", "twinkle", "glitch", { font: ENGRAVED, picture: "meguminv91", select: "invert" }),
    // Celestial
    t("kleinmorettiv93", "Klein Moretti II — Lord of Mysteries", "star", "Celestial", "Klein holding a small moon. With cut-glass corners. The background moves.", "#f4f9ff #d5d3db #fcfdff", "#0d0d0e #161718 #27282a", "#edf2f7", "#a0aab8", "crystal", "none", "plain", "galaxy", "run", "moon star", "fall", "bloom", { font: SERIF, picture: "kleinmorettiv93", select: "bracket" }),
    // Scenery
    t("chisatonishikigiv100", "Chisato Nishikigi — Lycoris Recoil", "wave", "Scenery", "Chisato at the harbor in her hat. With floating panels. The background moves.", "#5db8ff #787adb #ceeaff", "#050b0e #0a1318 #15232a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "forest", "run", "cloud wave", "rise", "rise", { font: SERIF, picture: "chisatonishikigiv100", select: "fade" }),
    // Cute
    t("chisatonishikigiv101", "Chisato Nishikigi II — Lycoris Recoil", "bow", "Cute", "Chisato blinking at you. With round bubbles. The background moves.", "#9e7e65 #8c6569 #d9ccc1", "#f0e6df #f9f4f0 #ffffff", "#382a1f", "#736356", "bubbles", "none", "plain", "bubbles", "run", "dot bow", "fall", "fall", { light: true, font: ROUND, picture: "chisatonishikigiv101", select: "ring" }),
    // Cinematic
    t("madokaandhomurav102", "Madoka and Homura — Madoka Magica", "petal", "Cinematic", "Face to face in a field of flowers. With flat, quiet panels. The background moves.", "#fac369 #db7a8d #ffeed3", "#0e0607 #180c0e #2a171a", "#f7f4ed", "#b8afa0", "paper", "none", "plain", "horizon", "run", "rose petal", "fall", "curtain", { font: HUMANIST, picture: "madokaandhomurav102", select: "bracket" }),
    // Dark
    t("meliodasv104", "Meliodas II — The Seven Deadly Sins", "flame", "Dark", "Meliodas with purple fire in his hand. With flat, quiet panels. The background moves.", "#944bff #dba982 #dfc9ff", "#0a050e #110b18 #20162a", "#f1edf7", "#a9a0b8", "paper", "none", "plain", "crescent", "run", "flame", "float", "fall", { font: SERIF, picture: "meliodasv104", select: "plate" }),
    // Cinematic
    t("michikov107", "Michiko — Michiko & Hatchin", "sun", "Cinematic", "Michiko lowering her sunglasses. With floating panels. The background moves.", "#ffc578 #db7c80 #ffedd7", "#0e0c0a #181412 #2a2421", "#f7f3ed", "#b8ada0", "islands", "none", "plain", "horizon", "run", "rose sun", "twinkle", "glitch", { font: NARROW, picture: "michikov107", select: "double" }),
    // Winter
    t("roxymigurdiav108", "Roxy Migurdia — Mushoku Tensei", "drop", "Winter", "Roxy with her staff in the rain. With clear glass panels. The background moves.", "#f4f8ff #d4d3db #fcfdff", "#0d0d0e #161718 #27282a", "#edf1f7", "#a0a9b8", "glass", "none", "plain", "frost", "run", "flake drop", "twinkle", "glitch", { font: HUMANIST, picture: "roxymigurdiav108", select: "plate" }),
    // Animals
    t("nyankosenseiv115", "Nyanko-sensei — Natsume's Book of Friends", "cat", "Animals", "Nyanko-sensei in the tall grass. With soft velvet panels. The background moves.", "#fae695 #dbad9d #fff9e0", "#0e0d08 #18170f #2a291b", "#f7f5ed", "#b8b3a0", "velvet", "none", "plain", "meadow", "run", "leaf cat", "fall", "glitch", { font: HUMANIST, picture: "nyankosenseiv115", select: "plate" }),
    // Dreamy
    t("schwidolav117", "Schwi Dola — No Game No Life", "ring", "Dreamy", "Schwi holding a ring. With soft velvet panels. The background moves.", "#8e64ff #db83d7 #ddd1ff", "#09050e #100a18 #1e152a", "#f0edf7", "#a6a0b8", "velvet", "none", "plain", "clouds", "run", "star ring", "rise", "bloom", { font: SERIF, picture: "schwidolav117", select: "notch" }),
    // Fantasy
    t("roronoazorov122", "Roronoa Zoro — One Piece", "blade", "Fantasy", "Zoro in green fire. With double frames. The background moves.", "#40ffeb #4282db #c6fff9", "#050c0e #0a1518 #15262a", "#edf7f6", "#a0b8b5", "gilded", "none", "plain", "gilded", "run", "wave blade", "fall", "glitch", { font: ENGRAVED, picture: "roronoazorov122", select: "fade" }),
    // Dark
    t("roronoazorov124", "Roronoa Zoro II — One Piece", "blade", "Dark", "Zoro sitting in violet light. With soft velvet panels. The background moves.", "#8a38ff #6271db #dcc3ff", "#09050e #100a18 #1d152a", "#f2edf7", "#aaa0b8", "velvet", "none", "plain", "crescent", "run", "star blade", "fall", "curtain", { font: HUMANIST, picture: "roronoazorov124", select: "fade" }),
    // Crimson
    t("monkeydluffyv123", "Monkey D. Luffy — One Piece", "cloud", "Crimson", "Luffy crouched in Gear Second. With thin lines. The background moves.", "#ff8575 #dbbe87 #ffdad5", "#0e0a0a #181312 #2a2220", "#f7efed", "#b8a3a0", "outline", "none", "plain", "bloodmoon", "run", "bolt cloud", "rise", "rise", { font: NARROW, picture: "monkeydluffyv123", select: "fade" }),
    // Scenery
    t("monkeydluffyv184", "Monkey D. Luffy II — One Piece", "leaf", "Scenery", "A straw hat, a cave mouth and the sea. With clear glass panels. The background moves.", "#a3f2ff #dbbc8f #e3fbff", "#0b0e09 #141810 #232a1e", "#edf6f7", "#a0b4b8", "glass", "none", "plain", "forest", "run", "wave leaf", "fall", "fall", { font: SERIF, picture: "monkeydluffyv184", select: "bracket" }),
    // Crimson
    t("portgasdacev125", "Portgas D. Ace — One Piece", "flame", "Crimson", "Ace sitting in the middle of his own fire. With glowing edges. The background moves.", "#ff7d4e #db6f8d #ffd8ca", "#0e0908 #18100f #2a1e1c", "#f7f0ed", "#b8a6a0", "neon", "none", "plain", "bloodmoon", "run", "sun flame", "fall", "glitch", { font: NARROW, picture: "portgasdacev125", select: "double" }),
    // Winter
    t("trafalgarlawv127", "Trafalgar Law — One Piece", "feather", "Winter", "Law with his sword over his shoulder. With flat, quiet panels. The background moves.", "#9e6a65 #8c6581 #d9c3c1", "#f0e0df #f9f1f0 #ffffff", "#38211f", "#735956", "paper", "none", "plain", "frost", "run", "flake feather", "float", "fall", { light: true, font: ENGRAVED, picture: "trafalgarlawv127", select: "plate" }),
    // Crimson
    t("whitebeardv130", "Whitebeard — One Piece", "wave", "Crimson", "Whitebeard cracking the air. With soft velvet panels. The background moves.", "#ff726a #9abedb #ffd5d2", "#0e0707 #180d0d #2a1a19", "#f7eeed", "#b8a1a0", "velvet", "none", "plain", "bloodmoon", "run", "bolt wave", "rise", "fall", { font: ENGRAVED, picture: "whitebeardv130", select: "notch" }),
    // Cinematic
    t("charizardv135", "Charizard — Pokémon", "flame", "Cinematic", "Charizard breathing fire. With clear glass panels. The background moves.", "#ff814f #66d7db #ffd9ca", "#060b0e #0b1318 #17232a", "#f7f0ed", "#b8a7a0", "glass", "none", "plain", "horizon", "run", "sun flame", "fall", "bloom", { font: BOOK, picture: "charizardv135", select: "invert" }),
    // Cute
    t("ponyoandsosukev136", "Ponyo and Sosuke II — Ponyo", "fish", "Cute", "Ramen with ham, finally. With floating panels. The background moves.", "#fac063 #acdb43 #ffedd1", "#0e0e06 #17180b #292a16", "#f7f4ed", "#b8afa0", "islands", "none", "plain", "bubbles", "run", "bubble fish", "rise", "rise", { font: ROUND, picture: "ponyoandsosukev136", select: "double" }),
    // Dark
    t("osaragiv144", "Osaragi — Sakamoto Days", "cross", "Dark", "Osaragi in the driver's seat. With double frames. The background moves.", "#a5a3ff #dbb09e #e4e3ff", "#0b090e #131118 #221e2a", "#eeedf7", "#a0a0b8", "gilded", "none", "plain", "crescent", "run", "rose cross", "rise", "curtain", { font: SERIF, picture: "osaragiv144", select: "invert" }),
    // Crimson
    t("escanorv145", "Escanor — The Seven Deadly Sins", "sun", "Crimson", "Escanor holding up the sun. With floating panels. The background moves.", "#faee57 #db7e7c #fffbcd", "#0e0909 #180f11 #2a1d1f", "#f7f7ed", "#b8b6a0", "islands", "none", "plain", "bloodmoon", "run", "flame sun", "float", "glitch", { font: ENGRAVED, picture: "escanorv145", select: "underline" }),
    // Cute
    t("anyaandbondv148", "Anya and Bond — Spy x Family", "paw", "Cute", "Anya sharing her ice cream. With round bubbles. The background moves.", "#ffa28b #a8db65 #ffe3dc", "#0e0e06 #18180c #292a18", "#f7efed", "#b8a5a0", "bubbles", "none", "plain", "bubbles", "run", "heart paw", "float", "rise", { font: ROUND, picture: "anyaandbondv148", select: "notch" }),
    // Scenery
    t("mahirushiinav149", "Mahiru Shiina II — The Angel Next Door Spoils Me Rotten", "cloud", "Scenery", "Mahiru in a white hat under summer clouds. With flat, quiet panels. The background moves.", "#467a9e #8c7365 #b5cad9", "#dfe9f0 #f0f5f9 #ffffff", "#1f2e38", "#566773", "paper", "none", "plain", "forest", "run", "petal cloud", "rise", "rise", { light: true, font: HUMANIST, picture: "mahirushiinav149", select: "ring" }),
    // Dark
    t("jinshiv150", "Jinshi II — The Apothecary Diaries", "petal", "Dark", "Jinshi with his hair down. With thin lines. The background moves.", "#75b1ff #8d76db #d6e8ff", "#07080e #0d0f18 #191c2a", "#edf2f7", "#a0aab8", "outline", "none", "plain", "crescent", "run", "moon petal", "rise", "glitch", { font: SERIF, picture: "jinshiv150", select: "notch" }),
    // Fantasy
    t("vanitasv151", "Vanitas II — The Case Study of Vanitas", "gem", "Fantasy", "Vanitas in front of stained glass. With clear glass panels. The background moves.", "#5b3f9e #505f8c #bdb2d9", "#e4dff0 #f2f0f9 #ffffff", "#261f38", "#5e5673", "glass", "none", "plain", "gilded", "run", "moon gem", "fall", "fall", { light: true, font: ENGRAVED, picture: "vanitasv151", select: "invert" }),
    // Scenery
    t("thegardenintherav155", "The Garden in the Rain — The Garden of Words", "leaf", "Scenery", "Water, stones and wet grass in the park. With floating panels. The background moves.", "#a3caff #9edbca #e3efff", "#0a0d0e #121718 #20282a", "#edf2f7", "#a0aab8", "islands", "none", "plain", "forest", "run", "drop leaf", "fall", "rise", { font: BOOK, picture: "thegardenintherav155", select: "double" }),
    // Dreamy
    t("elizabethlionesv159", "Elizabeth Liones — The Seven Deadly Sins", "feather", "Dreamy", "Elizabeth with her goddess eyes. With clear glass panels. The background moves.", "#8c8886 #87888c #d9d7d6", "#f0e4df #f9f3f0 #ffffff", "#38261f", "#735f56", "glass", "none", "plain", "clouds", "run", "star feather", "fall", "glitch", { light: true, font: ROUND, picture: "elizabethlionesv159", select: "plate" }),
    // Cute
    t("ichigomomomiyav161", "Ichigo Momomiya — Tokyo Mew Mew", "cat", "Cute", "Mew Ichigo between cherry blossoms. With floating panels. The background moves.", "#638c9e #8c5c5d #c0d1d9", "#dfeaf0 #f0f6f9 #ffffff", "#1f3038", "#566a73", "islands", "none", "plain", "bubbles", "run", "berry cat", "twinkle", "glitch", { light: true, font: ROUND, picture: "ichigomomomiyav161", select: "fade" }),
    t("taigaaisakav165", "Taiga Aisaka II — Toradora!", "paw", "Cute", "Taiga hiding her face. With round bubbles. The background moves.", "#ffcea3 #9ebcdb #fff0e3", "#0e0b0a #181412 #2a2420", "#f7f2ed", "#b8aba0", "bubbles", "none", "plain", "bubbles", "run", "star paw", "fall", "bloom", { font: ROUND, picture: "taigaaisakav165", select: "pill" }),
    // Celestial
    t("takitachibanav172", "Taki Tachibana — Your Name", "star", "Celestial", "Watching the comet from the hill. With floating panels. The background moves.", "#6faeff #83d9db #d4e7ff", "#06090e #0b1118 #161f2a", "#edf2f7", "#a0aab8", "islands", "none", "plain", "galaxy", "run", "streak star", "fall", "bloom", { font: NARROW, picture: "takitachibanav172", select: "invert" }),
    // Scenery
    t("meiandtotorov185", "Mei and Totoro — My Neighbor Totoro", "leaf", "Scenery", "Mei meets something large. With clear glass panels. The background moves.", "#8bfaa8 #b7db97 #ddffe6", "#0a0e0b #111814 #202a24", "#edf7f0", "#a0b8a6", "glass", "none", "plain", "forest", "run", "dot leaf", "rise", "rise", { font: BOOK, picture: "meiandtotorov185", select: "underline" }),
    t("meiandtotorov187", "Mei and Totoro II — My Neighbor Totoro", "leaf", "Scenery", "Mei climbing onto Totoro's belly. With flat, quiet panels. The background moves.", "#5dffeb #dbc49e #cffff9", "#070e0d #0d1817 #192a28", "#edf7f6", "#a0b8b5", "paper", "none", "plain", "forest", "run", "dot leaf", "rise", "curtain", { font: BOOK, picture: "meiandtotorov187", select: "bracket" }),
    // Animals
    t("windowtabby", "Snow Outside", "cat", "Animals", "A tabby on the window sill while it snows. With round bubbles. The background moves.", "#fad398 #9ec6db #fff3e1", "#0e0d0a #181711 #2a2820", "#f7f3ed", "#b8aea0", "bubbles", "none", "plain", "meadow", "run", "flake cat", "twinkle", "glitch", { font: ROUND, picture: "windowtabby", select: "ring" }),
    // Minimal
    t("graydrops", "Gray Window", "drop", "Minimal", "Raindrops running down a window, no color at all. With thin lines. The background moves.", "#fff4f4 #dbd3d3 #fffcfc", "#0e0d0d #181716 #2a2827", "#f7eeed", "#b8a2a0", "outline", "none", "plain", "silk", "run", "cloud drop", "float", "bloom", { font: HUMANIST, picture: "graydrops", select: "underline" }),
    // Cyberpunk
    t("highfloor", "Forty Floors Up", "drop", "Cyberpunk", "A dark room high above a rainy city. With floating panels. The background moves.", "#9cb2ff #bf9edb #e1e8ff", "#0a0a0e #121118 #211f2a", "#edf0f7", "#a0a5b8", "islands", "none", "plain", "circuit", "run", "square drop", "float", "bloom", { font: NARROW, picture: "highfloor", select: "bracket" }),
    // Scenery
    t("citytide", "City Tide", "wave", "Scenery", "Small waves in front of a city that is still awake. With floating panels. The background moves.", "#51c9ff #71dbc3 #cbefff", "#050b0e #0a1318 #15232a", "#edf4f7", "#a0b0b8", "islands", "none", "plain", "forest", "run", "star wave", "fall", "fall", { font: SERIF, picture: "citytide", select: "plate" }),
    // Cute
    t("toyroom", "The Blue Playroom", "controller", "Cute", "A blue room full of toys, the television still on. With floating panels. The background moves.", "#4962ff #986cdb #c8d0ff", "#06050e #0c0a18 #18152a", "#edeff7", "#a0a3b8", "islands", "none", "plain", "bubbles", "run", "star controller", "rise", "glitch", { font: ROUND, picture: "toyroom", select: "invert" }),
    // Minimal
    t("desklamp", "One Lamp On", "flame", "Minimal", "A desk, one lamp, and rain behind the window. With flat, quiet panels. The background moves.", "#5b83ff #db9272 #cedaff", "#06080e #0c0f18 #171c2a", "#edf0f7", "#a0a6b8", "paper", "none", "plain", "silk", "run", "drop flame", "float", "rise", { font: NARROW, picture: "desklamp", select: "invert" }),
    // Celestial
    t("farfireworks", "Fireworks Far Away", "spark", "Celestial", "Fireworks over the city, seen from a quiet bench. With clear glass panels. The background moves.", "#3961ff #62bcdb #c3cfff", "#05080e #0a0e18 #151b2a", "#edeff7", "#a0a5b8", "glass", "none", "plain", "galaxy", "run", "star spark", "float", "glitch", { font: HUMANIST, picture: "farfireworks", select: "fade" }),
    // Dreamy
    t("wisteriatree", "The Wisteria Tree", "blossom", "Dreamy", "Pink wisteria hanging down to the ground at dusk. With round bubbles. The background moves.", "#ff98c6 #cd92db #ffe0ee", "#0e080e #180f18 #291c2a", "#f7edf2", "#b8a0aa", "bubbles", "none", "plain", "clouds", "run", "petal blossom", "twinkle", "bloom", { font: SERIF, picture: "wisteriatree", select: "invert" }),
    // Celestial
    t("paintedclouds", "Moon Behind Clouds", "moon", "Celestial", "Torn clouds and a thin moon over a dark lake. With cut-glass corners. The background moves.", "#38baff #59dbc3 #c3eaff", "#050b0e #0a1318 #15232a", "#edf4f7", "#a0afb8", "crystal", "none", "plain", "galaxy", "run", "cloud moon", "fall", "bloom", { font: SERIF, picture: "paintedclouds", select: "underline" }),
    t("twomoons", "Two Moons", "moon", "Celestial", "A full moon and its twin in still water. With floating panels. The background moves.", "#4a7eff #886cdb #c9d8ff", "#05080e #0a0e18 #151b2a", "#edf0f7", "#a0a7b8", "islands", "none", "plain", "galaxy", "run", "wave moon", "rise", "rise", { font: SERIF, picture: "twomoons", select: "double" }),
    // Animals
    t("slowjellies", "Slow Jellyfish", "bubble", "Animals", "Jellyfish drifting through deep blue. With floating panels. The background moves.", "#3c52ff #9764db #c5cbff", "#05060e #0a0c18 #15172a", "#edeff7", "#a0a2b8", "islands", "none", "plain", "meadow", "run", "drop bubble", "rise", "glitch", { font: ROUND, picture: "slowjellies", select: "ring" }),
    // Dark
    t("fogbranches", "Fog in the Branches", "leaf", "Dark", "Bare trees with fog moving between them. With flat, quiet panels. The background moves.", "#a0d4ff #9edbd6 #e2f2ff", "#070a0e #0e1218 #1a202a", "#edf3f7", "#a0adb8", "paper", "none", "plain", "crescent", "run", "cloud leaf", "fall", "glitch", { font: HUMANIST, picture: "fogbranches", select: "plate" }),
    // Scenery
    t("fireflywoods", "Firefly Woods", "dot", "Scenery", "Tall trunks, blue fog and a few fireflies. With clear glass panels. The background moves.", "#5bc8ff #77dbc7 #ceefff", "#050b0e #0a1318 #15232a", "#edf4f7", "#a0b0b8", "glass", "none", "plain", "forest", "run", "leaf dot", "fall", "fall", { font: BOOK, picture: "fireflywoods", select: "underline" }),
    t("bamboolantern", "The Bamboo Path", "lantern", "Scenery", "A lantern swinging between bamboo in the mist. With flat, quiet panels. The background moves.", "#a3c3ff #aa9edb #e3edff", "#0b0b0e #141318 #23222a", "#edf1f7", "#a0a8b8", "paper", "none", "plain", "forest", "run", "leaf lantern", "rise", "bloom", { font: HUMANIST, picture: "bamboolantern", select: "invert" }),
    // Winter
    t("snowtemple", "Snow on the Roof", "lantern", "Winter", "A temple roof with lanterns, snow and red leaves. With cut-glass corners. The background moves.", "#caa3ff #db879e #efe3ff", "#0d090e #171018 #291e2a", "#f2edf7", "#aaa0b8", "crystal", "none", "plain", "frost", "run", "flake lantern", "twinkle", "bloom", { font: ENGRAVED, picture: "snowtemple", select: "double" }),
    // Scenery
    t("quietpond", "Rain on the Pond", "drop", "Scenery", "An old house, a pond, and steady rain. With floating panels. The background moves.", "#8afbff #94dbb7 #dcfeff", "#080e0e #0e1818 #1b2a2a", "#edf7f7", "#a0b7b8", "islands", "none", "plain", "forest", "run", "leaf drop", "float", "rise", { font: HUMANIST, picture: "quietpond", select: "double" }),
    // Fantasy
    t("moonfence", "The Garden Fence", "moon", "Fantasy", "A big moon over blue flowers and a crooked fence. With soft velvet panels. The background moves.", "#3fb3ff #66dbca #c5e8ff", "#050a0e #0a1218 #15202a", "#edf3f7", "#a0aeb8", "velvet", "none", "plain", "gilded", "run", "petal moon", "float", "glitch", { font: SERIF, picture: "moonfence", select: "ring" }),
    // Scenery
    t("latesunflowers", "Late Sunflowers", "sun", "Scenery", "Sunflowers under an orange evening sky. With clear glass panels. The background moves.", "#ffa738 #59b6db #ffe5c3", "#0e0d06 #18170b #2a2916", "#f7f3ed", "#b8ada0", "glass", "none", "plain", "forest", "run", "petal sun", "fall", "rise", { font: HUMANIST, picture: "latesunflowers", select: "notch" }),
    // Fantasy
    t("owlhouse", "The Crooked House", "eye", "Fantasy", "A leaning little house with one big round window. With cut-glass corners. The background moves.", "#63d9ff #db9991 #d0f3ff", "#070c0e #0e1618 #1a262a", "#edf5f7", "#a0b2b8", "crystal", "none", "plain", "gilded", "run", "star eye", "fall", "bloom", { font: ENGRAVED, picture: "owlhouse", select: "pill" }),
    // Dark
    t("roseshadow", "Roses After Dark", "rose", "Dark", "Climbing roses you can only just see. With soft velvet panels. The background moves.", "#4dccff #6edbbf #caf0ff", "#050c0e #0a1518 #15252a", "#edf5f7", "#a0b1b8", "velvet", "none", "plain", "crescent", "run", "thorn rose", "fall", "bloom", { font: HUMANIST, picture: "roseshadow", select: "plate" }),
    // Crimson
    t("redroses", "Only Roses", "rose", "Crimson", "Red roses on black with drops on the petals. With thin lines. The background moves.", "#ff3838 #db559d #ffc3c3", "#0e0505 #180a0b #2a1515", "#f7eded", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "drop rose", "fall", "curtain", { font: NARROW, picture: "redroses", select: "invert" }),
    // Celestial
    t("greenaurora", "Green Night", "streak", "Celestial", "An aurora twisting above one small hut. With clear glass panels. The background moves.", "#7ffa50 #c8db71 #d9ffcb", "#060e05 #0b180a #172a15", "#f0f7ed", "#a6b8a0", "glass", "none", "plain", "galaxy", "run", "star streak", "fall", "rise", { font: NARROW, picture: "greenaurora", select: "double" }),
    // Cute
    t("bunnyfactory", "The Bunny Factory", "bunny", "Cute", "Bunnies on the assembly line, all very busy. With round bubbles. The background moves.", "#a3d8ff #dbbb8f #e3f3ff", "#090b0e #101318 #1e232a", "#edf3f7", "#a0aeb8", "bubbles", "none", "plain", "bubbles", "run", "berry bunny", "twinkle", "rise", { font: ROUND, picture: "bunnyfactory", select: "pill" }),
    // Winter
    t("heavysnow", "Heavy Snow", "flake", "Winter", "Snow falling thick and slow between bare trees. With clear glass panels. The background moves.", "#a3d1ff #9edbd9 #e3f1ff", "#080b0e #0f1418 #1c232a", "#edf2f7", "#a0acb8", "glass", "none", "plain", "frost", "run", "cloud flake", "float", "bloom", { font: HUMANIST, picture: "heavysnow", select: "notch" }),
    t("moonsnow", "Moonlit Snow", "moon", "Winter", "A frozen stream in the woods under the moon. With flat, quiet panels. The background moves.", "#6d84ff #82c0db #d3daff", "#05060e #0a0c18 #15172a", "#edeff7", "#a0a3b8", "paper", "none", "plain", "frost", "run", "flake moon", "float", "curtain", { font: HUMANIST, picture: "moonsnow", select: "plate" }),
    // Celestial
    t("smallmoon", "The Small Moon", "moon", "Celestial", "A tiny crescent in a very big sky. With cut-glass corners. The background moves.", "#54bdff #72dbcb #ccebff", "#050b0e #0a1318 #15232a", "#edf4f7", "#a0aeb8", "crystal", "none", "plain", "galaxy", "run", "star moon", "float", "fall", { font: HUMANIST, picture: "smallmoon", select: "notch" }),
    // Winter
    t("whiteforest", "White Forest", "flake", "Winter", "Snow on every branch and more on the way. With cut-glass corners. The background moves.", "#a3d8ff #9edbd4 #e3f3ff", "#070b0e #0e1418 #1a232a", "#edf3f7", "#a0adb8", "crystal", "none", "plain", "frost", "run", "leaf flake", "fall", "glitch", { font: ENGRAVED, picture: "whiteforest", select: "notch" }),
    // Cyberpunk
    t("sakuraline", "Sakura Line", "blossom", "Cyberpunk", "A pixel train passing between purple cherry trees. With glowing edges. The background moves.", "#789fff #b287db #d6e2ff", "#07090e #0d1118 #191f2a", "#edf0f7", "#a0a7b8", "neon", "none", "plain", "circuit", "run", "square blossom", "float", "rise", { font: NARROW, picture: "sakuraline", select: "double" }),
    t("neonblocks", "Endless Neon", "bit", "Cyberpunk", "Tower after tower of neon signs in the smog. With thin lines. The background moves.", "#a3b2ff #db969d #e3e8ff", "#0c0b0e #161418 #26232a", "#edeff7", "#a0a4b8", "outline", "none", "plain", "circuit", "run", "square bit", "rise", "glitch", { font: NARROW, picture: "neonblocks", select: "ring" }),
    // Dreamy
    t("undertree", "Asleep Under the Tree", "blossom", "Dreamy", "Someone resting under a glowing cherry tree. With soft velvet panels. The background moves.", "#ffa3bc #80dbd0 #ffe3eb", "#0e090d #181117 #2a1f29", "#f7edf0", "#b8a0a6", "velvet", "none", "plain", "clouds", "run", "petal blossom", "rise", "rise", { font: HUMANIST, picture: "undertree", select: "invert" }),
    // Scenery
    t("redlake", "The Red Tree", "maple", "Scenery", "A red tree over a lake, leaves on the water. With flat, quiet panels. The background moves.", "#ffcca3 #9098db #fff0e3", "#0d080e #160f18 #271d2a", "#f7f2ed", "#b8aaa0", "paper", "none", "plain", "forest", "run", "leaf maple", "rise", "glitch", { font: BOOK, picture: "redlake", select: "double" }),
    // Dark
    t("cloudmoon", "Clouds Over the Moon", "moon", "Dark", "Night clouds sliding past a full moon. With double frames. The background moves.", "#faf7ef #d3d6db #fffefc", "#0e0e0d #181816 #2a2a27", "#f7f4ed", "#b8b1a0", "gilded", "none", "plain", "crescent", "run", "cloud moon", "twinkle", "rise", { font: SERIF, picture: "cloudmoon", select: "underline" }),
    // Celestial
    t("bluebells", "Bluebells at Midnight", "moon", "Celestial", "Blue flowers under a pale blue moon. With floating panels. The background moves.", "#5dd5ff #78dbbf #cef2ff", "#050d0e #0a1618 #15272a", "#edf5f7", "#a0b1b8", "islands", "none", "plain", "galaxy", "run", "petal moon", "float", "fall", { font: HUMANIST, picture: "bluebells", select: "invert" }),
    // Animals
    t("koicrowd", "Koi Pond", "fish", "Animals", "Koi turning over each other in clear water. With soft velvet panels. The background moves.", "#ff8762 #9ec1db #ffdbd0", "#0c0d0e #141718 #24282a", "#f7f0ed", "#b8a5a0", "velvet", "none", "plain", "meadow", "run", "wave fish", "twinkle", "fall", { font: HUMANIST, picture: "koicrowd", select: "bracket" }),
    // Dark
    t("stormcourt", "The Storm Courtyard", "bolt", "Dark", "Black gothic roofs under pouring rain. With thin lines. The background moves.", "#a3dbff #9edbd2 #e3f4ff", "#0a0d0e #121618 #20272a", "#edf3f7", "#a0aeb8", "outline", "none", "plain", "crescent", "run", "drop bolt", "fall", "glitch", { font: SERIF, picture: "stormcourt", select: "bracket" }),
    // Scenery
    t("pinerain", "Rainy Woods", "drop", "Scenery", "Tall pines in soft gray rain. With floating panels. The background moves.", "#a3fff7 #88db7c #e3fffd", "#090e0b #111813 #1f2a22", "#edf7f6", "#a0b8b5", "islands", "none", "plain", "forest", "run", "leaf drop", "fall", "rise", { font: HUMANIST, picture: "pinerain", select: "underline" }),
    t("autumnlight", "Last Light of Autumn", "maple", "Scenery", "Low sun through a red tree by the water. With clear glass panels. The background moves.", "#ff6e76 #dbb47e #ffd3d6", "#0e080b #180f14 #2a1b23", "#f7edee", "#b8a0a1", "glass", "none", "plain", "forest", "run", "sun maple", "twinkle", "bloom", { font: BOOK, picture: "autumnlight", select: "bracket" }),
    // Fantasy
    t("farwolf", "The Wolf on the Cliff", "moon", "Fantasy", "A wolf calling to a huge moon as stars fall. With double frames. The background moves.", "#4572ff #c159db #c7d5ff", "#07050e #0d0a18 #19152a", "#edf0f7", "#a0a6b8", "gilded", "none", "plain", "gilded", "run", "star moon", "rise", "glitch", { font: ENGRAVED, picture: "farwolf", select: "underline" }),
    // Animals
    t("snowfox", "Fox in the Snow", "paw", "Animals", "A red fox walking through white woods. With round bubbles. The background moves.", "#ffaa91 #9ea4db #ffe5de", "#0e0b0d #181316 #2a2327", "#f7f0ed", "#b8a5a0", "bubbles", "none", "plain", "meadow", "run", "flake paw", "fall", "curtain", { font: HUMANIST, picture: "snowfox", select: "invert" }),
    t("bluebutterfly", "The Glowing Butterfly", "butterfly", "Animals", "One bright blue butterfly in the dark. With floating panels. The background moves.", "#8adfff #94a1db #dcf5ff", "#080c0e #0e1618 #1b262a", "#edf5f7", "#a0b1b8", "islands", "none", "plain", "meadow", "run", "dot butterfly", "twinkle", "glitch", { font: ROUND, picture: "bluebutterfly", select: "pill" }),
    // Winter
    t("snowcabin", "The Winter Cabin", "flame", "Winter", "A fire inside, snow and little lights outside. With clear glass panels. The background moves.", "#ff3f4b #6e77db #ffc6c9", "#0e0509 #180a11 #2a151f", "#f7edee", "#b8a0a1", "glass", "none", "plain", "frost", "run", "gift flame", "twinkle", "glitch", { font: HUMANIST, picture: "snowcabin", select: "invert" }),
    // Dark
    t("autumnroom", "The Autumn Room", "candle", "Dark", "Candles, a cup of tea and red leaves at the window. With flat, quiet panels. The background moves.", "#ff7943 #db6886 #ffd7c7", "#0e0705 #180d0a #2a1915", "#f7f0ed", "#b8a7a0", "paper", "none", "plain", "crescent", "run", "leaf candle", "fall", "rise", { font: ENGRAVED, picture: "autumnroom", select: "fade" }),
    // Scenery
    t("fallenleaves", "Fallen Leaves", "maple", "Scenery", "Maple leaves on the ground, sun behind the trees. With flat, quiet panels. The background moves.", "#ffa558 #dbdb75 #ffe4cd", "#0e0a07 #18120c #2a2118", "#f7f2ed", "#b8aba0", "paper", "none", "plain", "forest", "run", "sun maple", "rise", "fall", { font: HUMANIST, picture: "fallenleaves", select: "invert" }),
    t("yellowlane", "The Yellow Lane", "leaf", "Scenery", "A park lane that turned completely yellow. With floating panels. The background moves.", "#faba44 #db766a #ffecc7", "#0e0b05 #18130a #2a2215", "#f7f4ed", "#b8afa0", "islands", "none", "plain", "forest", "run", "sun leaf", "fall", "bloom", { font: BOOK, picture: "yellowlane", select: "underline" }),
    t("lavender", "Lavender Field", "petal", "Scenery", "A walk through lavender under a wall of clouds. With clear glass panels. The background moves.", "#5bc9ff #cedb95 #ceefff", "#0d0e09 #161810 #272a1e", "#edf4f7", "#a0b0b8", "glass", "none", "plain", "forest", "run", "cloud petal", "float", "fall", { font: SERIF, picture: "lavender", select: "notch" }),
    // Dreamy
    t("sunflowersky", "Sunflower Morning", "petal", "Dreamy", "Sunflowers in the haze of an early morning. With clear glass panels. The background moves.", "#faeb79 #9ea7db #fffad8", "#090e08 #10180e #1e2a1b", "#f7f6ed", "#b8b5a0", "glass", "none", "plain", "clouds", "run", "sun petal", "rise", "curtain", { font: SERIF, picture: "sunflowersky", select: "fade" }),
    t("petaltrain", "Petals on the Train", "petal", "Dreamy", "A train window full of purple sky and petals. With round bubbles. The background moves.", "#b857ff #db7ac4 #eaccff", "#0a050e #120a18 #20152a", "#f3edf7", "#aea0b8", "bubbles", "none", "plain", "clouds", "run", "cloud petal", "float", "glitch", { font: SERIF, picture: "petaltrain", select: "pill" }),
    // Celestial
    t("bluenebula", "Blue Nebula", "star", "Celestial", "Blue and pink clouds of stars. With clear glass panels. The background moves.", "#3f77ff #c67bdb #c5d6ff", "#05080e #0a0e18 #151b2a", "#edf0f7", "#a0a7b8", "glass", "none", "plain", "galaxy", "run", "spark star", "float", "rise", { font: NARROW, picture: "bluenebula", select: "ring" }),
    t("desertstars", "Before Sunrise", "star", "Celestial", "The Milky Way while the horizon starts to glow. With cut-glass corners. The background moves.", "#b389ff #db9ea2 #e8dcff", "#0c090e #151018 #261d2a", "#f1edf7", "#a8a0b8", "crystal", "none", "plain", "galaxy", "run", "streak star", "fall", "rise", { font: HUMANIST, picture: "desertstars", select: "invert" }),
    t("openstars", "Lying Under Stars", "star", "Celestial", "Straight up into the Milky Way between dark trees. With floating panels. The background moves.", "#83a5ff #90cddb #dae4ff", "#050e0b #0a1813 #152a23", "#edf0f7", "#a0a6b8", "islands", "none", "plain", "galaxy", "run", "dot star", "fall", "curtain", { font: HUMANIST, picture: "openstars", select: "double" }),
    // Animals
    t("blanketcat", "The Black Cat", "cat", "Animals", "A black cat halfway under a red blanket. With soft velvet panels.", "#ff3b38 #dba45f #ffc4c3", "#0e0705 #180d0a #2a1815", "#f7eeed", "#b8a0a0", "velvet", "none", "plain", "meadow", "run", "eye cat", "twinkle", "bloom", { font: HUMANIST, picture: "blanketcat", select: "plate" }),
    // Crimson
    t("whitehot", "The White-Hot Sky", "flame", "Crimson", "One figure standing at the foot of an enormous blast. With glowing edges.", "#ff7555 #db7499 #ffd5cc", "#0e0705 #180d0a #2a1915", "#f7efed", "#b8a4a0", "neon", "none", "plain", "bloodmoon", "run", "sun flame", "fall", "fall", { font: NARROW, picture: "whitehot", select: "double" }),
    t("akame", "Akame — Akame ga Kill!", "blade", "Crimson", "Akame with Murasame drawn, her hair filling the sky. With soft velvet panels.", "#ff3f41 #dba466 #ffc5c6", "#0e0605 #180b0a #2a1615", "#f7edee", "#b8a0a0", "velvet", "none", "plain", "bloodmoon", "run", "slash blade", "twinkle", "rise", { font: ENGRAVED, picture: "akame", select: "fade" }),
    // Celestial
    t("antlers", "The Antlers — Beastars", "moon", "Celestial", "A black stag with white eyes, and a rabbit and a wolf in his antlers. With clear glass panels.", "#38a3ff #59dbd1 #c3e3ff", "#080a0e #0e1218 #1b202a", "#edf3f7", "#a0adb8", "glass", "none", "plain", "galaxy", "run", "star moon", "fall", "glitch", { font: SERIF, picture: "antlers", select: "underline" }),
    // Cinematic
    t("legoshi", "Legoshi and Haru — Beastars", "paw", "Cinematic", "A wolf and a rabbit watching the same sunset. With flat, quiet panels.", "#ffcb89 #7bbedb #fff0dc", "#0c0a0e #151218 #26212a", "#f7f3ed", "#b8ada0", "paper", "none", "plain", "horizon", "run", "sun paw", "float", "bloom", { font: BOOK, picture: "legoshi", select: "invert" }),
    // Scenery
    t("senku", "Senku Ishigami — Dr. Stone", "gear", "Scenery", "Senku holds up a flask like it's the sun. Ten billion percent. With flat, quiet panels.", "#ffc196 #dbd89b #ffece0", "#0e0a07 #18120d #2a201a", "#f7f1ed", "#b8a9a0", "paper", "none", "plain", "forest", "run", "spark gear", "rise", "fall", { font: SERIF, picture: "senku", select: "invert" }),
    // Dark
    t("nightqueen", "The Night Queen", "crown", "Dark", "A crowned figure with a comet in her hand, dressed in the dark. With soft velvet panels.", "#677aff #b056db #d2d7ff", "#0a050e #120a18 #20152a", "#edeff7", "#a0a3b8", "velvet", "none", "plain", "crescent", "run", "moon crown", "fall", "rise", { font: ENGRAVED, picture: "nightqueen", select: "invert" }),
    // Crimson
    t("zagreus", "Zagreus — Hades", "flame", "Crimson", "Zagreus standing in the river he always wakes up in. With floating panels.", "#ff3953 #db62b4 #ffc4cb", "#0e080a #180e12 #2a1b21", "#f7edef", "#b8a0a3", "islands", "none", "plain", "bloodmoon", "run", "drop flame", "fall", "bloom", { font: SERIF, picture: "zagreus", select: "double" }),
    // Dark
    t("sebastian", "Sebastian Michaelis — Black Butler", "rose", "Dark", "Sebastian in white gloves, one hell of a butler. With double frames.", "#caa3ff #d99edb #efe3ff", "#0b0a0e #141218 #24202a", "#f2edf7", "#aaa0b8", "gilded", "none", "plain", "crescent", "run", "feather rose", "twinkle", "fall", { font: HUMANIST, picture: "sebastian", select: "fade" }),
    // Crimson
    t("moriarty", "William James Moriarty — Moriarty the Patriot", "diamond", "Crimson", "Moriarty with a blood-orange moon behind him. With thin lines.", "#ff5957 #dbad74 #ffcdcc", "#0e0909 #181011 #2a1e1f", "#f7eeed", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "moon diamond", "twinkle", "curtain", { font: ENGRAVED, picture: "moriarty", select: "pill" }),
    // Abstract
    t("foghill", "The Strike — Fog Hill of Five Elements", "flame", "Abstract", "Two silhouettes and one line of fire. With thick borders.", "#ff7138 #dbc661 #ffd4c3", "#0e0805 #180e0a #2a1b15", "#f7f0ed", "#b8a7a0", "brutal", "none", "plain", "silk", "run", "streak flame", "fall", "curtain", { font: NARROW, picture: "foghill", select: "pill" }),
    // Melancholic
    t("violetsmoke", "Violet Smoke", "star", "Melancholic", "Painted lashes, silver rings and a slow cigarette in purple. With thin lines.", "#8252ff #db9ed4 #dacbff", "#08050e #0e0a18 #1b152a", "#f0edf7", "#a6a0b8", "outline", "none", "plain", "storm", "run", "dot star", "twinkle", "bloom", { font: HUMANIST, picture: "violetsmoke", select: "invert" }),
    // Minimal
    t("gabimaru", "Gabimaru — Hell's Paradise", "petal", "Minimal", "Gabimaru the Hollow in ink on old paper. With thin lines.", "#ffd0a3 #db9ea1 #fff1e3", "#0e0d0c #181715 #2a2826", "#f7f2ed", "#b8aba0", "outline", "none", "plain", "silk", "run", "flame petal", "fall", "rise", { font: HUMANIST, picture: "gabimaru", select: "underline" }),
    // Fantasy
    t("whiteblade", "The White Blade — Hell's Paradise", "blade", "Fantasy", "A white-robed swordsman wrapped in light. With clear glass panels.", "#aaa3ff #9ebadb #e6e3ff", "#0c0a0e #141318 #24212a", "#eeedf7", "#a2a0b8", "glass", "none", "plain", "gilded", "run", "spark blade", "fall", "bloom", { font: BOOK, picture: "whiteblade", select: "double" }),
    // Crimson
    t("rudo", "Rudo — Gachiakuta", "gear", "Crimson", "Rudo, teeth bared, against red graffiti. With glowing edges.", "#ff384b #db5eae #ffc3c9", "#0e090a #181111 #2a1f20", "#f7edee", "#b8a0a2", "neon", "none", "plain", "bloodmoon", "run", "slash gear", "float", "glitch", { font: SERIF, picture: "rudo", select: "ring" }),
    // Dreamy
    t("skychildren", "The Cloud Isles — Sky: Children of the Light", "cloud", "Dreamy", "Small figures flying between islands in a peach-colored sky. With soft velvet panels.", "#65809e #8c7765 #c1ccd9", "#dfe7f0 #f0f4f9 #ffffff", "#1f2b38", "#566373", "velvet", "none", "plain", "clouds", "run", "feather cloud", "float", "bloom", { light: true, font: ROUND, picture: "skychildren", select: "invert" }),
    // Celestial
    t("doorlight", "The Door of Light", "star", "Celestial", "A caped figure in front of a glowing door in deep space. With cut-glass corners.", "#4777ff #6bc5db #c8d6ff", "#06050e #0b0b18 #17162a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "square star", "float", "curtain", { font: NARROW, picture: "doorlight", select: "underline" }),
    // Fantasy
    t("frisk", "Frisk — Undertale", "petal", "Fantasy", "Frisk holding one glowing golden flower. With soft velvet panels.", "#6a8cff #db9076 #d2dcff", "#0a070e #130d18 #22192a", "#edf0f7", "#a0a5b8", "velvet", "none", "plain", "gilded", "run", "heart petal", "float", "rise", { font: ENGRAVED, picture: "frisk", select: "notch" }),
    // Dark
    t("kissshot", "Kiss-Shot — Monogatari", "bat", "Dark", "Kiss-Shot kneeling in black and red, gold hair to the floor. With thin lines.", "#ff8963 #db7c98 #ffdcd0", "#0e0706 #180e0b #2a1a16", "#f7f0ed", "#b8a6a0", "outline", "none", "plain", "crescent", "run", "drop bat", "float", "curtain", { font: HUMANIST, picture: "kissshot", select: "plate" }),
    // Abstract
    t("medicineseller", "The Medicine Seller — Mononoke", "eye", "Abstract", "The Medicine Seller's other face, drawn like an old print. With thin lines.", "#9e5b5a #69658c #d9bdbd", "#f0dfdf #f9f0f0 #ffffff", "#381f1f", "#735756", "outline", "none", "plain", "silk", "run", "wave eye", "rise", "fall", { light: true, font: MONO, picture: "medicineseller", select: "ring" }),
    // Crimson
    t("vash", "Vash the Stampede — Trigun", "sun", "Crimson", "Vash's coat coming apart into the red. With soft velvet panels.", "#ff383e #db9b58 #ffc3c5", "#0e0506 #180a0c #2a1517", "#f7edee", "#b8a0a0", "velvet", "none", "plain", "bloodmoon", "run", "streak sun", "fall", "fall", { font: ENGRAVED, picture: "vash", select: "underline" }),
    // Celestial
    t("comet", "The Comet", "star", "Celestial", "A comet splits above the clouds. With floating panels.", "#519dff #71d9db #cbe2ff", "#06090e #0b1118 #161e2a", "#edf2f7", "#a0aab8", "islands", "none", "plain", "galaxy", "run", "streak star", "fall", "glitch", { font: NARROW, picture: "comet", select: "invert" }),
    // Dreamy
    t("howl", "Howl and Sophie — Howl's Moving Castle", "petal", "Dreamy", "Howl and Sophie in the secret meadow. With clear glass panels.", "#65739e #8c8a57 #c1c7d9", "#dfe3f0 #f0f2f9 #ffffff", "#1f2538", "#565d73", "glass", "none", "plain", "clouds", "run", "star petal", "twinkle", "bloom", { light: true, font: SERIF, picture: "howl", select: "plate" }),
    // Animals
    t("violetcat", "The Cat with Blue Eyes", "cat", "Animals", "A black cat hiding in violet flowers. With round bubbles.", "#5a62ff #a876db #cdd0ff", "#07050e #0c0a18 #18152a", "#edeef7", "#a0a1b8", "bubbles", "none", "plain", "meadow", "run", "petal cat", "rise", "curtain", { font: ROUND, picture: "violetcat", select: "pill" }),
    t("windowcat", "The Cat outside the Mansion", "cat", "Animals", "A black cat in the garden, every window lit. With floating panels.", "#6b8eff #9c81db #d3ddff", "#05070e #0a0c18 #15182a", "#edf0f7", "#a0a5b8", "islands", "none", "plain", "meadow", "run", "star cat", "rise", "fall", { font: ROUND, picture: "windowcat", select: "invert" }),
    // Crimson
    t("alucard", "Alucard — Hellsing", "bat", "Crimson", "The count raises his gun while his coat comes apart into bats. With floating panels.", "#ff788d #dbc89e #ffd6dd", "#0e0809 #180f11 #2a1c1f", "#f7edef", "#b8a0a4", "islands", "none", "plain", "bloodmoon", "run", "flame bat", "rise", "glitch", { font: NARROW, picture: "alucard", select: "invert" }),
    t("devilman", "Devilman — Devilman Crybaby", "bat", "Crimson", "Black wings cross a blood red moon. With thin lines.", "#ff3838 #db529c #ffc3c3", "#0e0b0c #181415 #2a2425", "#f7eded", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "flame bat", "fall", "curtain", { font: SERIF, picture: "devilman", select: "invert" }),
    // Celestial
    t("elrics", "Edward and Alphonse Elric — Fullmetal Alchemist", "star", "Celestial", "The brothers on a hill, counting constellations. With clear glass panels.", "#6296ff #7bcfdb #d0dfff", "#070b0e #0d1318 #19222a", "#edf1f7", "#a0a8b8", "glass", "none", "plain", "galaxy", "run", "spark star", "float", "bloom", { font: SERIF, picture: "elrics", select: "ring" }),
    // Dark
    t("sekirosword", "The Sword in the Grass — Sekiro", "leaf", "Dark", "A lone katana standing in silver grass under storm clouds. With flat, quiet panels.", "#a3feff #addb9e #e3ffff", "#0b0e0e #131818 #222a29", "#edf7f7", "#a0b7b8", "paper", "none", "plain", "crescent", "run", "spark leaf", "fall", "bloom", { font: ENGRAVED, picture: "sekirosword", select: "fade" }),
    t("wolf", "Wolf — Sekiro", "leaf", "Dark", "The shinobi waits in the moonlit silvergrass. With soft velvet panels.", "#a3f1ff #9edbb3 #e3fbff", "#090e0e #111818 #1f2a2a", "#edf6f7", "#a0b4b8", "velvet", "none", "plain", "crescent", "run", "spark leaf", "fall", "bloom", { font: ENGRAVED, picture: "wolf", select: "ring" }),
    // Melancholic
    t("makoto", "Makoto Yuki — Persona 3", "feather", "Melancholic", "An empty train, a blue sky and one tired passenger. With clear glass panels.", "#38a8ff #5edbcf #c3e5ff", "#05080e #0a0e18 #151a2a", "#edf3f7", "#a0adb8", "glass", "none", "plain", "storm", "run", "bubble feather", "float", "glitch", { font: BOOK, picture: "makoto", select: "invert" }),
    // Cinematic
    t("musashi", "Miyamoto Musashi — Vagabond", "drop", "Cinematic", "One clean thrust, and the river goes with it. With floating panels.", "#598b9e #61698c #bdd1d9", "#dfebf0 #f0f6f9 #ffffff", "#1f3138", "#566b73", "islands", "none", "plain", "horizon", "run", "spark drop", "rise", "curtain", { light: true, font: NARROW, picture: "musashi", select: "double" }),
    // Fantasy
    t("moro", "San and Moro — Princess Mononoke", "leaf", "Fantasy", "San rides out of the trees on the wolf god's back. With cut-glass corners.", "#47ffee #9ebadb #c8fffa", "#050e0e #0a1818 #152a29", "#edf7f6", "#a0b8b5", "crystal", "none", "plain", "gilded", "run", "spark leaf", "rise", "fall", { font: ENGRAVED, picture: "moro", select: "pill" }),
    t("haku", "Haku — Spirited Away", "bubble", "Fantasy", "The river dragon comes down through a violet sky. With double frames.", "#a98cff #db9ed9 #e5ddff", "#0a070e #120c18 #20182a", "#f0edf7", "#a6a0b8", "gilded", "none", "plain", "gilded", "run", "star bubble", "float", "curtain", { font: BOOK, picture: "haku", select: "notch" }),
    // Dreamy
    t("kikinight", "Kiki and Jiji — Kiki's Delivery Service", "star", "Dreamy", "A broom, a black cat and a city waking up below. With round bubbles.", "#3881ff #715bdb #c3d9ff", "#05080e #0a0e18 #151a2a", "#edf1f7", "#a0a8b8", "bubbles", "none", "plain", "clouds", "run", "feather star", "twinkle", "fall", { font: HUMANIST, picture: "kikinight", select: "double" }),
    // Dark
    t("revy", "Revy — Black Lagoon", "flame", "Dark", "A lit cigarette and a purple night. With double frames.", "#ce5dff #db76a4 #f0ceff", "#0e060e #180b18 #2a1629", "#f4edf7", "#b0a0b8", "gilded", "none", "plain", "crescent", "run", "spark flame", "fall", "rise", { font: ENGRAVED, picture: "revy", select: "double" }),
    // Melancholic
    t("ergo", "Vincent Law — Ergo Proxy", "feather", "Melancholic", "Two shapes above the clouds, where the sun still gets in. With flat, quiet panels.", "#faf5ef #dadbd3 #fffefc", "#0e0e0d #181816 #2a2927", "#f7f3ed", "#b8aea0", "paper", "none", "plain", "storm", "run", "spark feather", "twinkle", "bloom", { font: NARROW, picture: "ergo", select: "notch" }),
    // Dark
    t("rel", "Re-l Mayer — Ergo Proxy", "spark", "Dark", "Blue eyeshadow and a steady hand on the stairs. With thin lines.", "#ffc9a0 #dbda9e #ffefe2", "#0e0c0b #181513 #2a2522", "#f7f2ed", "#b8aaa0", "outline", "none", "plain", "crescent", "run", "feather spark", "rise", "rise", { font: SERIF, picture: "rel", select: "fade" }),
    // Abstract
    t("paprika", "Paprika — Paprika", "diamond", "Abstract", "Every mirror has a different opinion. With glowing edges.", "#ff3938 #dbbe7c #ffc4c3", "#0e0705 #180c0a #2a1815", "#f7eeed", "#b8a0a0", "neon", "none", "plain", "silk", "run", "spark diamond", "rise", "fall", { font: NARROW, picture: "paprika", select: "double" }),
    // Cinematic
    t("journey", "The Traveler — Journey", "flake", "Cinematic", "A small red cloak on the long walk toward the light. With clear glass panels.", "#a3dfff #9ea5db #e3f5ff", "#060b0e #0b1318 #17222a", "#edf4f7", "#a0afb8", "glass", "none", "plain", "horizon", "run", "spark flake", "twinkle", "bloom", { font: NARROW, picture: "journey", select: "notch" }),
    // Scenery
    t("morningforest", "The Morning Forest", "leaf", "Scenery", "Two figures hold hands between trees the size of towers. With floating panels.", "#faca83 #db7286 #fff0db", "#0e070c #180d14 #2a1924", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "forest", "run", "petal leaf", "twinkle", "bloom", { font: HUMANIST, picture: "morningforest", select: "plate" }),
    // Dreamy
    t("celeste", "Madeline and Badeline — Celeste", "star", "Dreamy", "A fall through pink clouds, and someone reaching back. With soft velvet panels.", "#ff87c1 #da92db #ffdbec", "#0e060b #180b14 #2a1724", "#f7edf2", "#b8a0ab", "velvet", "none", "plain", "clouds", "run", "cloud star", "fall", "rise", { font: ROUND, picture: "celeste", select: "plate" }),
    // Melancholic
    t("possumpond", "Mae and Gregg — Night in the Woods", "leaf", "Melancholic", "Two friends at the edge of an orange pond. With thin lines.", "#ff9572 #dbc985 #ffdfd5", "#0e0605 #180c0b #2a1716", "#f7f0ed", "#b8a6a0", "outline", "none", "plain", "storm", "run", "fish leaf", "twinkle", "bloom", { font: HUMANIST, picture: "possumpond", select: "underline" }),
    t("traintrestle", "Mae Borowski — Night in the Woods", "leaf", "Melancholic", "Mae on the bridge while the sun goes down behind it. With clear glass panels.", "#ff8e65 #dbd999 #ffddd1", "#0e0605 #180b0a #2a1715", "#f7f0ed", "#b8a6a0", "glass", "none", "plain", "storm", "run", "spark leaf", "fall", "glitch", { font: HUMANIST, picture: "traintrestle", select: "underline" }),
    // Dark
    t("ashen", "Soul of Cinder — Dark Souls", "flame", "Dark", "A burned knight reaches for the last of the fire. With flat, quiet panels.", "#fff4f7 #dbd3da #fffcfd", "#0e0d0d #181617 #2a2729", "#f7edf1", "#b8a0a7", "paper", "none", "plain", "crescent", "run", "spark flame", "float", "rise", { font: ENGRAVED, picture: "ashen", select: "double" }),
    t("ldn", "L Lawliet — Death Note", "petal", "Dark", "L sits among black lace and lilies, thinking. With soft velvet panels.", "#f4f9ff #dbd7d3 #fcfdff", "#0d0d0e #161718 #27282a", "#edf2f7", "#a0aab8", "velvet", "none", "plain", "crescent", "run", "spark petal", "twinkle", "rise", { font: ENGRAVED, picture: "ldn", select: "notch" }),
    // Abstract
    t("blackmore", "Blackmore — JoJo's Bizarre Adventure", "drop", "Abstract", "A mask made of rainbow, walking on the rain. With thick borders.", "#7e72ff #db9072 #d8d5ff", "#0d050e #170a18 #28152a", "#eeedf7", "#a2a0b8", "brutal", "none", "plain", "silk", "run", "spark drop", "fall", "rise", { font: MONO, picture: "blackmore", select: "bracket" }),
    // Celestial
    t("hunters", "Gon, Killua, Kurapika and Leorio — Hunter x Hunter", "star", "Celestial", "Four shadows in front of the moon. With cut-glass corners.", "#a3baff #db9cd5 #e3eaff", "#0e0a0e #181118 #2a202a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "spark star", "rise", "glitch", { font: NARROW, picture: "hunters", select: "bracket" }),
    // Dark
    t("gojo", "Satoru Gojo — Jujutsu Kaisen", "star", "Dark", "A single point of light at the end of his hand. With double frames.", "#f4f5ff #d3d8db #fcfcff", "#0d0d0e #161718 #27282a", "#edeff7", "#a0a3b8", "gilded", "none", "plain", "crescent", "run", "spark star", "fall", "rise", { font: SERIF, picture: "gojo", select: "plate" }),
    // Fantasy
    t("saberlily", "Saber Lily — Fate/unlimited codes", "petal", "Fantasy", "White armor and a gold blade over dark water. With clear glass panels.", "#aa85ff #dba59e #e6daff", "#0a070e #110d18 #1f1a2a", "#f0edf7", "#a7a0b8", "glass", "none", "plain", "gilded", "run", "star petal", "float", "fall", { font: ENGRAVED, picture: "saberlily", select: "plate" }),
    // Cinematic
    t("tsushima", "Jin Sakai — Ghost of Tsushima", "leaf", "Cinematic", "One ronin, a muddy field and a white sky. With flat, quiet panels.", "#f4faff #dbd3d3 #fcfeff", "#0e0d0d #181617 #2a2729", "#edf3f7", "#a0aeb8", "paper", "none", "plain", "horizon", "run", "spark leaf", "rise", "fall", { font: BOOK, picture: "tsushima", select: "ring" }),
    // Cute
    t("cuphead", "Cuphead, Mugman and Ms. Chalice — Cuphead", "star", "Cute", "The three of them, marching in step. With floating panels.", "#fad083 #db9991 #fff2db", "#0e0e09 #181810 #2a2a1d", "#f7f4ed", "#b8afa0", "islands", "none", "plain", "bubbles", "run", "spark star", "float", "fall", { font: ROUND, picture: "cuphead", select: "double" }),
    // Cinematic
    t("kurisu", "Kurisu Makise — Steins;Gate", "spark", "Cinematic", "Late light in a lab full of old machines. With floating panels.", "#fffaf4 #d3d8db #fffefc", "#0d0e0d #171816 #282a27", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "horizon", "run", "star spark", "twinkle", "fall", { font: HUMANIST, picture: "kurisu", select: "bracket" }),
    // Cyberpunk
    t("amadeus", "Amadeus — Steins;Gate 0", "bit", "Cyberpunk", "A face still running on a screen nobody turned off. With floating panels.", "#fadfa0 #bbdb9e #fff7e3", "#0e0e09 #171810 #292a1d", "#f7f4ed", "#b8b0a0", "islands", "none", "plain", "circuit", "run", "spark bit", "fall", "bloom", { font: MONO, picture: "amadeus", select: "double" }),
    // Celestial
    t("miku", "Hatsune Miku — Vocaloid", "note", "Celestial", "Star trails turn over the city while she falls past it. With floating panels.", "#4490ff #69d5db #c7deff", "#05090e #0a1018 #151d2a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "galaxy", "run", "star note", "fall", "curtain", { font: SERIF, picture: "miku", select: "notch" }),
    // Scenery
    t("stardew", "The Valley — Stardew Valley", "star", "Scenery", "Green hills, big clouds and the first stars. With clear glass panels.", "#389aff #58dbbd #c3e1ff", "#050a0e #0a1218 #15212a", "#edf2f7", "#a0abb8", "glass", "none", "plain", "forest", "run", "leaf star", "rise", "curtain", { font: HUMANIST, picture: "stardew", select: "underline" }),
    // Cinematic
    t("deku", "Izuku Midoriya — My Hero Academia", "feather", "Cinematic", "Straight up through the clouds, into the sun. With clear glass panels.", "#599fff #76d7db #cde2ff", "#05070e #0a0e18 #151a2a", "#edf2f7", "#a0aab8", "glass", "none", "plain", "horizon", "run", "spark feather", "float", "fall", { font: BOOK, picture: "deku", select: "underline" }),
    // Crimson
    t("crimsoncitadel", "The Crimson Citadel", "cross", "Crimson", "A lone knight looks over a drowned red city of spires. With glowing edges.", "#ffa3b7 #dbb29e #ffe3e9", "#0e0a0a #181113 #2a1f22", "#f7edf0", "#b8a0a5", "neon", "none", "plain", "bloodmoon", "run", "bat cross", "rise", "bloom", { font: ENGRAVED, picture: "crimsoncitadel", select: "fade" }),
    // Scenery
    t("inkwell", "Inkwell Isle — Cuphead", "leaf", "Scenery", "A painted cartoon meadow with nobody in it yet. With flat, quiet panels.", "#ffc291 #c8db8e #ffedde", "#0e0e06 #18180c #2a2a18", "#f7f2ed", "#b8aaa0", "paper", "none", "plain", "forest", "run", "sun leaf", "rise", "rise", { font: HUMANIST, picture: "inkwell", select: "fade" }),
    // Crimson
    t("redocean", "The Red Sea — Devilman Crybaby", "moon", "Crimson", "Black rocks, red water and a broken moon. With soft velvet panels.", "#ff5a69 #8279db #ffcdd2", "#0a080e #120e18 #211b2a", "#f7edee", "#b8a0a2", "velvet", "none", "plain", "bloodmoon", "run", "star moon", "float", "curtain", { font: ENGRAVED, picture: "redocean", select: "plate" }),
    // Melancholic
    t("firekeeper", "The Fire Keeper — Dark Souls", "flame", "Melancholic", "Two cinders lean together before the fire goes out. With flat, quiet panels.", "#f4f5ff #dbd3d3 #fcfcff", "#0d0d0e #171618 #28272a", "#edeff7", "#a0a3b8", "paper", "none", "plain", "storm", "run", "spark flame", "rise", "fall", { font: NARROW, picture: "firekeeper", select: "bracket" }),
    // Dreamy
    t("kiki", "Kiki — Kiki's Delivery Service", "feather", "Dreamy", "Over the harbor on a broom, racing the gulls. With clear glass panels.", "#6ea9ff #8e82db #d3e5ff", "#07090e #0d1018 #191e2a", "#edf1f7", "#a0a9b8", "glass", "none", "plain", "clouds", "run", "cloud feather", "twinkle", "glitch", { font: HUMANIST, picture: "kiki", select: "ring" }),
    // Dark
    t("gojohand", "Gojo Unmasked — Jujutsu Kaisen", "bolt", "Dark", "White hair, a reaching hand and blue light going everywhere. With thin lines.", "#64acff #7ddbdb #d1e6ff", "#06080e #0b0e18 #161b2a", "#edf2f7", "#a0abb8", "outline", "none", "plain", "crescent", "run", "spark bolt", "fall", "rise", { font: SERIF, picture: "gojohand", select: "underline" }),
    t("tvgraves", "The Television Graves — Night in the Woods", "bit", "Dark", "Old screens still glowing between the trees. With flat, quiet panels.", "#7cfffa #8bdbad #d8fffe", "#070e0d #0d1817 #192a28", "#edf7f7", "#a0b8b7", "paper", "none", "plain", "crescent", "run", "leaf bit", "float", "bloom", { font: HUMANIST, picture: "tvgraves", select: "plate" }),
    // Fantasy
    t("okamitree", "Amaterasu — Okami", "petal", "Fantasy", "The white wolf rests under a cherry tree in full bloom. With soft velvet panels.", "#9e6383 #59728c #d9c1ce", "#f0dfe8 #f9f0f5 #ffffff", "#381f2c", "#735666", "velvet", "none", "plain", "gilded", "run", "blossom petal", "fall", "glitch", { light: true, font: ENGRAVED, picture: "okamitree", select: "bracket" }),
    // Cinematic
    t("sunkencity", "The Sunken City — Journey", "spark", "Cinematic", "Gold light through old arches, and the mountain beyond. With flat, quiet panels.", "#ffa75e #dbdb79 #ffe5cf", "#0e0805 #180f0a #2a1c15", "#f7f2ed", "#b8aba0", "paper", "none", "plain", "horizon", "run", "feather spark", "rise", "rise", { font: HUMANIST, picture: "sunkencity", select: "plate" }),
    // Celestial
    t("starsea", "Alone with the Stars", "star", "Celestial", "A lone figure in a long dress under a sky full of blue light. With clear glass panels.", "#5490ff #8673db #ccdeff", "#05070e #0a0e18 #151a2a", "#edf1f7", "#a0a8b8", "glass", "none", "plain", "galaxy", "run", "spark star", "twinkle", "fall", { font: NARROW, picture: "starsea", select: "bracket" }),
    // Animals
    t("hydrangeacat", "The Cat in the Hydrangeas", "cat", "Animals", "A black cat slipping through blue flowers. With soft velvet panels.", "#80c9ff #8edbd2 #d9efff", "#070c0e #0d1518 #1a252a", "#edf3f7", "#a0adb8", "velvet", "none", "plain", "meadow", "run", "petal cat", "fall", "curtain", { font: ROUND, picture: "hydrangeacat", select: "fade" }),
    // Crimson
    t("sinkingpetals", "Sinking Petals", "petal", "Crimson", "Red petals turning slowly on black water. With floating panels.", "#ff63ab #cc96db #ffd0e6", "#0e070d #180d17 #2a1828", "#f7edf2", "#b8a0ab", "islands", "none", "plain", "bloodmoon", "run", "drop petal", "rise", "rise", { font: NARROW, picture: "sinkingpetals", select: "ring" }),
    // Cute
    t("meadowcat", "The White Cat", "cat", "Cute", "A small white cat asleep in a field of lilac. With round bubbles.", "#88868c #8c878c #d7d6d9", "#e4dff0 #f2f0f9 #ffffff", "#261f38", "#5e5673", "bubbles", "none", "plain", "bubbles", "run", "petal cat", "float", "curtain", { light: true, font: ROUND, picture: "meadowcat", select: "underline" }),
    // Melancholic
    t("lain", "Lain — Serial Experiments Lain", "bit", "Melancholic", "Lain at the end of the Wired, where the city stops making sense. With thin lines.", "#849fff #90c9db #dae2ff", "#09090e #0f1018 #1d1e2a", "#edf0f7", "#a0a5b8", "outline", "none", "plain", "storm", "run", "bit", "float", "curtain", { font: HUMANIST, picture: "lain", select: "notch" }),
    // Dreamy
    t("rakka", "Rakka — Haibane Renmei", "feather", "Dreamy", "Rakka drifts through green water in the dream where it all begins. With round bubbles. The background moves.", "#82fac7 #a3db96 #daffef", "#080e08 #0e180e #1b2a1b", "#edf7f3", "#a0b8ad", "bubbles", "none", "plain", "clouds", "run", "bubble feather", "twinkle", "curtain", { font: SERIF, picture: "rakka", select: "plate" }),
    // Fantasy
    t("jellysea", "The Jellyfish Sea — Land of the Lustrous", "drop", "Fantasy", "A gem goes under, and the jellyfish light the way down. With cut-glass corners.", "#8bf4ff #95aedb #dcfcff", "#070c0e #0d1518 #19262a", "#edf6f7", "#a0b5b8", "crystal", "none", "plain", "gilded", "run", "gem drop", "twinkle", "curtain", { font: ENGRAVED, picture: "jellysea", select: "bracket" }),
    // Scenery
    t("ginko", "Ginko — Mushishi", "leaf", "Scenery", "Ginko stops to listen on a green hillside. With floating panels. The background moves.", "#d8fa99 #9ec4db #f5ffe1", "#0b0e09 #141810 #242a1d", "#f4f7ed", "#afb8a0", "islands", "none", "plain", "forest", "run", "dot leaf", "rise", "curtain", { font: BOOK, picture: "ginko", select: "bracket" }),
    // Dark
    t("casshern", "Casshern — Casshern Sins", "blade", "Dark", "Casshern crouched among blue flowers at the end of everything. With soft velvet panels.", "#3850ff #8fcfdb #c3cbff", "#06070e #0c0e18 #171a2a", "#edeff7", "#a0a3b8", "velvet", "none", "plain", "crescent", "run", "feather blade", "twinkle", "bloom", { font: SERIF, picture: "casshern", select: "underline" }),
    // Crimson
    t("caiman", "Caiman — Dorohedoro", "skull", "Crimson", "Caiman in his mask against a wall the color of trouble. With thin lines.", "#ff593c #db6492 #ffcdc4", "#0e0e0b #181814 #292a24", "#f7efed", "#b8a3a0", "outline", "none", "plain", "bloodmoon", "run", "flame skull", "float", "rise", { font: ENGRAVED, picture: "caiman", select: "invert" }),
    // Fantasy
    t("togame", "Togame — Katanagatari", "petal", "Fantasy", "Togame by a round window, all white hair and schemes. With double frames.", "#85a9ff #91cfdb #dae5ff", "#080a0e #0f1218 #1c202a", "#edf0f7", "#a0a7b8", "gilded", "none", "plain", "gilded", "run", "blade petal", "float", "bloom", { font: BOOK, picture: "togame", select: "bracket" }),
    // Minimal
    t("canaan", "Canaan", "feather", "Minimal", "Canaan in ink and white, caught mid-turn. With flat, quiet panels.", "#ff3f38 #dbd89e #ffc5c3", "#0e0605 #180b0a #2a1615", "#f7eeed", "#b8a1a0", "paper", "none", "plain", "silk", "run", "dot feather", "float", "rise", { font: NARROW, picture: "canaan", select: "notch" }),
    // Winter
    t("chise", "Chise Hatori — The Ancient Magus' Bride", "flake", "Winter", "Chise wading out into cold white water. With flat, quiet panels.", "#65849e #658c89 #c1ced9", "#dfe8f0 #f0f5f9 #ffffff", "#1f2d38", "#566673", "paper", "none", "plain", "frost", "run", "wave flake", "fall", "fall", { light: true, font: BOOK, picture: "chise", select: "fade" }),
    // Cyberpunk
    t("vivy", "Vivy — Vivy: Fluorite Eye's Song", "note", "Cyberpunk", "Vivy under stage lights, a hundred years into one song. With glowing edges.", "#4cb6ff #6e73db #c9e9ff", "#05090e #0a1118 #151f2a", "#edf3f7", "#a0aeb8", "neon", "none", "plain", "circuit", "run", "spark note", "twinkle", "rise", { font: NARROW, picture: "vivy", select: "pill" }),
    t("leonardo", "Leonardo Watch — Blood Blockade Battlefront", "eye", "Cyberpunk", "The All Seeing Eyes of the Gods, wide open. With thin lines.", "#767fff #db98c0 #d6d9ff", "#09070e #110d18 #1f1a2a", "#edeef7", "#a0a1b8", "outline", "none", "plain", "circuit", "run", "spark eye", "float", "bloom", { font: NARROW, picture: "leonardo", select: "invert" }),
    // Cinematic
    t("jin", "Jin — Samurai Champloo", "blade", "Cinematic", "Jin with his hair loose under a wide summer sky. With floating panels.", "#5f93ff #8e79db #cfdfff", "#08090e #0f1018 #1b1e2a", "#edf1f7", "#a0a8b8", "islands", "none", "plain", "horizon", "run", "cloud blade", "rise", "rise", { font: NARROW, picture: "jin", select: "double" }),
    // Cyberpunk
    t("motoko", "Motoko Kusanagi — Ghost in the Shell", "bit", "Cyberpunk", "The Major above a city of teal light. With floating panels.", "#46d7ff #6a86db #c8f3ff", "#050c0e #0a1518 #15242a", "#edf5f7", "#a0b2b8", "islands", "none", "plain", "circuit", "run", "bit", "twinkle", "glitch", { font: MONO, picture: "motoko", select: "bracket" }),
    // Dark
    t("vampired", "D — Vampire Hunter D", "bat", "Dark", "D in his cloak, drawn in shades of storm. With double frames.", "#a3d7ff #9edbbf #e3f3ff", "#0b0d0e #141718 #23282a", "#edf3f7", "#a0adb8", "gilded", "none", "plain", "crescent", "run", "moon bat", "rise", "curtain", { font: ENGRAVED, picture: "vampired", select: "invert" }),
    // Fantasy
    t("phos", "Phosphophyllite — Land of the Lustrous", "gem", "Fantasy", "Phos on the shore, sword out, sea wind in mint hair. With clear glass panels. The background moves.", "#89bdff #93dadb #dcebff", "#090b0e #111318 #1f222a", "#edf2f7", "#a0aab8", "glass", "none", "plain", "gilded", "run", "wave gem", "fall", "curtain", { font: BOOK, picture: "phos", select: "invert" }),
    // Dark
    t("boogiepop", "Boogiepop — Boogiepop and Others", "bat", "Dark", "Boogiepop in front of a broken clock face. With thin lines.", "#faf2a0 #ba9edb #fffde3", "#0e0c0a #181512 #2a2620", "#f7f6ed", "#b8b6a0", "outline", "none", "plain", "crescent", "run", "gear bat", "fall", "rise", { font: ENGRAVED, picture: "boogiepop", select: "fade" }),
    // Cinematic
    t("nanashi", "Nameless — Sword of the Stranger", "maple", "Cinematic", "Two swords standing in a field of fallen gold. With clear glass panels.", "#facf62 #c3db7d #fff2d1", "#0c0e0c #151815 #252a25", "#f7f5ed", "#b8b1a0", "glass", "none", "plain", "horizon", "run", "blade maple", "twinkle", "fall", { font: BOOK, picture: "nanashi", select: "plate" }),
    // Cyberpunk
    t("koko", "Koko Hekmatyar — Jormungand", "square", "Cyberpunk", "Koko seen through night vision, smiling. With glowing edges.", "#7bfaaa #8cdbd4 #d8ffe6", "#070e09 #0c1811 #182a1f", "#edf7f1", "#a0b8a8", "neon", "none", "plain", "circuit", "run", "streak square", "fall", "rise", { font: NARROW, picture: "koko", select: "plate" }),
    // Dark
    t("abel", "Abel Nightroad — Trinity Blood", "feather", "Dark", "Abel's black wings and the scythe. With flat, quiet panels.", "#ff7071 #84a6db #ffd4d4", "#0e080e #180f18 #2a1d2a", "#f7edee", "#b8a0a0", "paper", "none", "plain", "crescent", "run", "blade feather", "twinkle", "fall", { font: HUMANIST, picture: "abel", select: "underline" }),
    // Crimson
    t("yuichiro", "Yuichiro Hyakuya — Seraph of the End", "feather", "Crimson", "Yuichiro falling with one black wing. With glowing edges.", "#fff4f4 #dbd8d3 #fffcfc", "#0e0d0d #181616 #2a2727", "#f7eeed", "#b8a1a0", "neon", "none", "plain", "bloodmoon", "run", "blade feather", "twinkle", "bloom", { font: NARROW, picture: "yuichiro", select: "underline" }),
    // Cyberpunk
    t("psychopass", "Kogami and Makishima — Psycho-Pass", "bolt", "Cyberpunk", "Kogami and Makishima, arm's length apart above the city. With thin lines.", "#5fa1ff #db656a #cfe3ff", "#06070e #0b0e18 #161a2a", "#edf2f7", "#a0aab8", "outline", "none", "plain", "circuit", "run", "bit bolt", "rise", "fall", { font: MONO, picture: "psychopass", select: "underline" }),
    // Winter
    t("ogata", "Hyakunosuke Ogata — Golden Kamuy", "flake", "Winter", "Ogata hooded in the blue cold, rifle ready. With cut-glass corners.", "#6eccff #dbb086 #d4f0ff", "#07090e #0d1118 #1a1f2a", "#edf4f7", "#a0afb8", "crystal", "none", "plain", "frost", "run", "cross flake", "rise", "fall", { font: BOOK, picture: "ogata", select: "fade" }),
    t("fushi", "Fushi — To Your Eternity", "paw", "Winter", "Fushi and the wolf he used to be, facing a pink horizon. With clear glass panels.", "#ffa3cd #83b4db #ffe3f0", "#0c090e #161118 #261f2a", "#f7edf2", "#b8a0ab", "glass", "none", "plain", "frost", "run", "feather paw", "fall", "rise", { font: HUMANIST, picture: "fushi", select: "underline" }),
    // Cinematic
    t("shinpei", "Shinpei and Ushio — Summertime Rendering", "spark", "Cinematic", "Fireworks over the island, for one more summer. With flat, quiet panels.", "#81c4ff #8f8fdb #d9edff", "#080b0e #0f1318 #1c222a", "#edf3f7", "#a0acb8", "paper", "none", "plain", "horizon", "run", "drop spark", "twinkle", "fall", { font: NARROW, picture: "shinpei", select: "pill" }),
    // Cyberpunk
    t("nazuna", "Nazuna Nanakusa — Call of the Night", "bat", "Cyberpunk", "Nazuna in a violet street long after closing time. With floating panels.", "#d95eff #7274db #f4cfff", "#09050e #110a18 #1f152a", "#f5edf7", "#b2a0b8", "islands", "none", "plain", "circuit", "run", "star bat", "rise", "bloom", { font: NARROW, picture: "nazuna", select: "ring" }),
    // Celestial
    t("nightsky", "The Night — Call of the Night", "star", "Celestial", "A whole town asleep under a purple galaxy. With cut-glass corners.", "#9c5cff #7887db #e1ceff", "#0a050e #120a18 #20152a", "#f1edf7", "#a9a0b8", "crystal", "none", "plain", "galaxy", "run", "spark star", "fall", "curtain", { font: HUMANIST, picture: "nightsky", select: "bracket" }),
    // Scenery
    t("fortunefield", "The Eternal Fortunes — Made in Abyss", "petal", "Scenery", "White flowers to the edge of the world, somewhere very far down. With clear glass panels.", "#609664 #65808c #c1d9c3", "#dff0e0 #f0f9f1 #ffffff", "#1f3821", "#567358", "glass", "none", "plain", "forest", "run", "dot petal", "twinkle", "rise", { light: true, font: HUMANIST, picture: "fortunefield", select: "plate" }),
    // Minimal
    t("sonnyboy", "The Class — Sonny Boy", "cloud", "Minimal", "A class adrift, a giant dog, and nothing but blue. With thin lines.", "#3891ff #5f53db #c3deff", "#0b0c0e #141518 #23252a", "#edf2f7", "#a0aab8", "outline", "none", "plain", "silk", "run", "dot cloud", "twinkle", "fall", { font: HUMANIST, picture: "sonnyboy", select: "underline" }),
    // Cinematic
    t("odokawa", "Odokawa — Odd Taxi", "drop", "Cinematic", "One walrus, one taxi, one long night in the city. With floating panels.", "#3842ff #5adba9 #c3c6ff", "#050d0e #0a1618 #15272a", "#edeef7", "#a0a1b8", "islands", "none", "plain", "horizon", "run", "square drop", "float", "rise", { font: NARROW, picture: "odokawa", select: "plate" }),
    // Fantasy
    t("vampgarden", "Momo and Fine — Vampire in the Garden", "petal", "Fantasy", "Momo and Fine in the only patch of sun they ever found. With soft velvet panels.", "#a3d9ff #d5db9e #e3f3ff", "#0a0e0e #121818 #21292a", "#edf3f7", "#a0aeb8", "velvet", "none", "plain", "gilded", "run", "leaf petal", "rise", "curtain", { font: SERIF, picture: "vampgarden", select: "ring" }),
    // Abstract
    t("redline", "JP and Sonoshee — Redline", "streak", "Abstract", "JP and Sonoshee with the accelerator through the floor. With thin lines.", "#ffd1a3 #db8897 #fff1e3", "#0c0b0e #151318 #26222a", "#f7f2ed", "#b8aca0", "outline", "none", "plain", "silk", "run", "bolt streak", "fall", "rise", { font: NARROW, picture: "redline", select: "plate" }),
    // Celestial
    t("ruka", "Ruka — Children of the Sea", "fish", "Celestial", "Ruka reaching into water that looks like space. With floating panels.", "#38a5ff #5455db #c3e4ff", "#05090e #0a1118 #151f2a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "galaxy", "run", "bubble fish", "rise", "fall", { font: SERIF, picture: "ruka", select: "double" }),
    t("suzume", "The Ever-After — Suzume", "star", "Celestial", "Two small shadows under a sky with every star showing. With clear glass panels.", "#6c8cff #dba08a #d3ddff", "#07070e #0d0d18 #1a1a2a", "#edf0f7", "#a0a5b8", "glass", "none", "plain", "galaxy", "run", "cloud star", "float", "glitch", { font: HUMANIST, picture: "suzume", select: "notch" }),
    // Dark
    t("yakumo", "Yakumo — Showa Genroku Rakugo Shinju", "skull", "Dark", "Yakumo and the death god, sharing a stage. With soft velvet panels.", "#fad6a0 #9f9edb #fff4e3", "#0e0b0b #181313 #2a2322", "#f7f3ed", "#b8aea0", "velvet", "none", "plain", "crescent", "run", "candle skull", "rise", "bloom", { font: SERIF, picture: "yakumo", select: "double" }),
    // Cute
    t("penguindrum", "The Princess of the Crystal — Penguindrum", "crown", "Cute", "The penguin hat goes on. Survival strategy. With floating panels.", "#fac87b #db73b4 #fff0d8", "#0b0a0e #131218 #22212a", "#f7f3ed", "#b8aea0", "islands", "none", "plain", "bubbles", "run", "star crown", "twinkle", "fall", { font: ROUND, picture: "penguindrum", select: "fade" }),
    // Fantasy
    t("escaflowne", "Hitomi and Van — The Vision of Escaflowne", "feather", "Fantasy", "White wings open against a burning sky. With cut-glass corners.", "#ff9d80 #db8da5 #ffe2d9", "#0e0909 #181010 #2a1e1e", "#f7f0ed", "#b8a5a0", "crystal", "none", "plain", "gilded", "run", "star feather", "fall", "fall", { font: ENGRAVED, picture: "escaflowne", select: "bracket" }),
    // Cyberpunk
    t("bebop", "The Crew — Cowboy Bebop", "star", "Cyberpunk", "A slow evening on the couch aboard the Bebop. With glowing edges.", "#ffbc8d #94b4db #ffebdd", "#090a0e #101218 #1e212a", "#f7f2ed", "#b8aaa0", "neon", "none", "plain", "circuit", "run", "streak star", "fall", "rise", { font: MONO, picture: "bebop", select: "notch" }),
    // Fantasy
    t("meadowsword", "The Sword in the Meadow", "petal", "Fantasy", "An old sword left in the flowers, sun coming through the trees. With double frames. The background moves.", "#faf169 #7db6db #fffcd3", "#0c0e08 #16180f #262a1c", "#f7f7ed", "#b8b6a0", "gilded", "none", "plain", "gilded", "run", "spark petal", "fall", "bloom", { font: BOOK, picture: "meadowsword", select: "notch" }),
    // Dark
    t("midnightblade", "Midnight Blade", "blade", "Dark", "A drawn katana on a rooftop, blue with moonlight. With double frames. The background moves.", "#3884ff #7460db #c3daff", "#05070e #0a0d18 #15192a", "#edf1f7", "#a0a9b8", "gilded", "none", "plain", "crescent", "run", "drop blade", "twinkle", "fall", { font: ENGRAVED, picture: "midnightblade", select: "pill" }),
    // Melancholic
    t("nightsmoke", "Night Smoke", "dot", "Melancholic", "Someone in black, lighting one more on a dark stairwell. With clear glass panels. The background moves.", "#f4ffff #d3d5db #fcffff", "#0d0e0e #161818 #272a2a", "#edf7f7", "#a0b7b8", "glass", "none", "plain", "storm", "run", "streak dot", "fall", "glitch", { font: BOOK, picture: "nightsmoke", select: "notch" }),
    t("rainwindow", "Rain on the Window", "drop", "Melancholic", "Grey mountains through a wet window. With flat, quiet panels. The background moves.", "#a3dbff #dbdb8b #e3f4ff", "#090e0d #101817 #1e2a29", "#edf3f7", "#a0aeb8", "paper", "none", "plain", "storm", "run", "streak drop", "fall", "fall", { font: BOOK, picture: "rainwindow", select: "invert" }),
    t("petalpond", "One Petal Down", "petal", "Melancholic", "A single pink flower on a black pond in the rain. With thin lines. The background moves.", "#5ca0ff #8478db #cee2ff", "#06090e #0c1018 #181e2a", "#edf2f7", "#a0aab8", "outline", "none", "plain", "storm", "run", "drop petal", "twinkle", "glitch", { font: NARROW, picture: "petalpond", select: "notch" }),
    // Scenery
    t("mossgarden", "The Moss Garden", "leaf", "Scenery", "Rain in a stone garden gone green. With flat, quiet panels. The background moves.", "#92e4ff #74dbab #def7ff", "#080d0e #0e1618 #1b272a", "#edf5f7", "#a0b2b8", "paper", "none", "plain", "forest", "run", "drop leaf", "twinkle", "fall", { font: HUMANIST, picture: "mossgarden", select: "double" }),
    // Cinematic
    t("raindistrict", "Rainy Side Street", "lantern", "Cinematic", "Shop lights on wet asphalt, nobody around. With clear glass panels. The background moves.", "#a3c5ff #dbc295 #e3eeff", "#0a0e0d #131817 #212a27", "#edf1f7", "#a0a9b8", "glass", "none", "plain", "horizon", "run", "drop lantern", "twinkle", "bloom", { font: HUMANIST, picture: "raindistrict", select: "double" }),
    // Dreamy
    t("sunshower", "Sun Shower", "drop", "Dreamy", "Rain falling through gold light on an empty platform. With soft velvet panels. The background moves.", "#99cfff #dbcd9e #e0f0ff", "#090e0e #101818 #1d2a2a", "#edf3f7", "#a0acb8", "velvet", "none", "plain", "clouds", "run", "sun drop", "rise", "glitch", { font: SERIF, picture: "sunshower", select: "invert" }),
    // Crimson
    t("redtrain", "The Red Train", "streak", "Crimson", "A train slides past in deep red dusk. With soft velvet panels. The background moves.", "#ff9a8e #db96b4 #ffe1dd", "#0e0807 #180e0d #2a1b19", "#f7eeed", "#b8a2a0", "velvet", "none", "plain", "bloodmoon", "run", "square streak", "fall", "glitch", { font: NARROW, picture: "redtrain", select: "underline" }),
    // Melancholic
    t("platform", "Waiting on the Platform", "streak", "Melancholic", "One girl, one platform, and the carriages rolling by. With clear glass panels. The background moves.", "#ffab88 #dbcf92 #ffe6db", "#0e0907 #18110e #2a1f1a", "#f7f0ed", "#b8a7a0", "glass", "none", "plain", "storm", "run", "dot streak", "fall", "curtain", { font: BOOK, picture: "platform", select: "notch" }),
    // Scenery
    t("oldcrossing", "The Overgrown Crossing", "leaf", "Scenery", "A railway crossing the garden is slowly taking back. With floating panels. The background moves.", "#f1fa8a #9ebedb #fcffdd", "#0c0e0a #151811 #262a20", "#f7f7ed", "#b6b8a0", "islands", "none", "plain", "forest", "run", "butterfly leaf", "twinkle", "curtain", { font: SERIF, picture: "oldcrossing", select: "underline" }),
    t("trainwindow", "Fields from the Train", "cloud", "Scenery", "Flat fields and a soft sky, forever rolling by. With clear glass panels. The background moves.", "#88cfff #dbb79e #dbf1ff", "#0a0b0e #111418 #1f242a", "#edf3f7", "#a0aeb8", "glass", "none", "plain", "forest", "run", "dot cloud", "float", "fall", { font: BOOK, picture: "trainwindow", select: "pill" }),
    // Melancholic
    t("lasttram", "The Last Tram", "streak", "Melancholic", "A girl on the curb as the old tram goes past. With flat, quiet panels. The background moves.", "#ffb8a3 #89c6db #ffeae3", "#0e090c #181114 #2a1e24", "#f7f0ed", "#b8a5a0", "paper", "none", "plain", "storm", "run", "star streak", "fall", "fall", { font: NARROW, picture: "lasttram", select: "underline" }),
    // Cyberpunk
    t("blueroom", "The Blue Room", "square", "Cyberpunk", "A pixel bedroom full of screens and small blinking things. With thin lines. The background moves.", "#4961ff #996cdb #c8d0ff", "#07050e #0c0a18 #18152a", "#edeff7", "#a0a3b8", "outline", "none", "plain", "circuit", "run", "bit square", "twinkle", "bloom", { font: NARROW, picture: "blueroom", select: "pill" }),
    // Melancholic
    t("quietroom", "Night In", "square", "Melancholic", "A pixel room at midnight with the television still on. With thin lines. The background moves.", "#83a5ff #db7c71 #dae4ff", "#09080e #100f18 #1e1c2a", "#edf0f7", "#a0a6b8", "outline", "none", "plain", "storm", "run", "moon square", "twinkle", "rise", { font: BOOK, picture: "quietroom", select: "double" }),
    // Celestial
    t("moonroom", "The Moonlit Room", "moon", "Celestial", "A tiny pixel room where the only light is the moon. With cut-glass corners. The background moves.", "#4573ff #8b69db #c7d5ff", "#05070e #0a0e18 #151a2a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "star moon", "rise", "fall", { font: HUMANIST, picture: "moonroom", select: "bracket" }),
    // Fantasy
    t("mistwood", "The Mist Wood", "leaf", "Fantasy", "Pixel trees fading into blue fog. With clear glass panels. The background moves.", "#7bc4ff #8b8cdb #d7edff", "#060b0e #0b1318 #16222a", "#edf3f7", "#a0adb8", "glass", "none", "plain", "gilded", "run", "cloud leaf", "rise", "glitch", { font: BOOK, picture: "mistwood", select: "notch" }),
    // Scenery
    t("ruralstation", "The Country Station", "leaf", "Scenery", "A pixel train stop in the green, with nowhere to be. With flat, quiet panels. The background moves.", "#5afff5 #76abdb #cdfffc", "#050e0e #0a1818 #15292a", "#edf7f7", "#a0b8b6", "paper", "none", "plain", "forest", "run", "square leaf", "twinkle", "fall", { font: SERIF, picture: "ruralstation", select: "double" }),
    // Melancholic
    t("rainbench", "The Bench in the Rain", "drop", "Melancholic", "One park bench under one lamp in the pixel rain. With clear glass panels. The background moves.", "#fad564 #db927e #fff4d1", "#0e0c06 #18140b #2a2416", "#f7f5ed", "#b8b2a0", "glass", "none", "plain", "storm", "run", "leaf drop", "fall", "curtain", { font: NARROW, picture: "rainbench", select: "invert" }),
    // Scenery
    t("pavilion", "The Garden Pavilion", "leaf", "Scenery", "Someone in red sheltering from green pixel rain. With floating panels. The background moves.", "#43faa0 #4284db #c7ffe3", "#050b0e #0a1418 #15242a", "#edf7f2", "#a0b8ac", "islands", "none", "plain", "forest", "run", "petal leaf", "twinkle", "rise", { font: SERIF, picture: "pavilion", select: "plate" }),
    // Cyberpunk
    t("noodlestand", "The Night Stand", "lantern", "Cyberpunk", "A pixel food stall glowing at the end of the street. With floating panels. The background moves.", "#7d7aff #db984d #d8d7ff", "#08070e #0f0d18 #1c192a", "#eeedf7", "#a0a0b8", "islands", "none", "plain", "circuit", "run", "square lantern", "fall", "fall", { font: NARROW, picture: "noodlestand", select: "double" }),
    // Cinematic
    t("autumnumbrella", "Two under One Umbrella", "maple", "Cinematic", "A couple walking home through pixel leaves and rain. With flat, quiet panels. The background moves.", "#ffcf8c #c7db9e #fff0dc", "#0e0d08 #18160f #2a271c", "#f7f3ed", "#b8aea0", "paper", "none", "plain", "horizon", "run", "drop maple", "twinkle", "bloom", { font: BOOK, picture: "autumnumbrella", select: "fade" }),
    // Dark
    t("ashlilies", "Ash Lilies", "lily", "Dark", "White spider lilies opening in black and white. With thin lines. The background moves.", "#f4f4ff #d3dbdb #fcfcff", "#0d0d0e #171618 #29272a", "#eeedf7", "#a0a0b8", "outline", "none", "plain", "crescent", "run", "dot lily", "fall", "glitch", { font: ENGRAVED, picture: "ashlilies", select: "ring" }),
    // Minimal
    t("nightblossoms", "Blossoms in Monochrome", "blossom", "Minimal", "White blossoms shivering on a black sky. With flat, quiet panels. The background moves.", "#f4ffff #d3dbd7 #fcffff", "#0d0e0e #161818 #272a2a", "#edf7f7", "#a0b7b8", "paper", "none", "plain", "silk", "run", "petal blossom", "float", "bloom", { font: HUMANIST, picture: "nightblossoms", select: "double" }),
    // Celestial
    t("moonclouds", "Clouds over the Moon", "moon", "Celestial", "Blue clouds sliding across a full moon. With floating panels. The background moves.", "#447cff #8569db #c7d8ff", "#05080e #0a0e18 #151a2a", "#edf0f7", "#a0a7b8", "islands", "none", "plain", "galaxy", "run", "cloud moon", "rise", "fall", { font: SERIF, picture: "moonclouds", select: "ring" }),
    // Dreamy
    t("blossomcanal", "The Blossom Canal", "blossom", "Dreamy", "A steep canal under violet cherry trees. With clear glass panels. The background moves.", "#a3aeff #b89edb #e3e7ff", "#0a0b0e #121318 #20222a", "#edeff7", "#a0a3b8", "glass", "none", "plain", "clouds", "run", "petal blossom", "rise", "glitch", { font: ROUND, picture: "blossomcanal", select: "pill" }),
    // Scenery
    t("bluebellhill", "Bluebell Hill", "petal", "Scenery", "Sunlight moving over a hill of blue flowers. With clear glass panels. The background moves.", "#98d4ff #bddb93 #e0f2ff", "#090d0e #101718 #1d292a", "#edf3f7", "#a0aeb8", "glass", "none", "plain", "forest", "run", "butterfly petal", "twinkle", "bloom", { font: HUMANIST, picture: "bluebellhill", select: "ring" }),
    // Fantasy
    t("fireflydock", "The Firefly Dock", "spark", "Fantasy", "Green lights over still water at the end of a jetty. With soft velvet panels. The background moves.", "#38e5ff #6088db #c3f7ff", "#050e0e #0a1818 #152a29", "#edf6f7", "#a0b4b8", "velvet", "none", "plain", "gilded", "run", "leaf spark", "rise", "curtain", { font: ENGRAVED, picture: "fireflydock", select: "plate" }),
    // Scenery
    t("mapleleaf", "One Maple Leaf", "maple", "Scenery", "A single leaf riding a clear stream. With flat, quiet panels. The background moves.", "#faf3a0 #afdb9e #fffde3", "#0a0e0a #131812 #212a21", "#f7f7ed", "#b8b6a0", "paper", "none", "plain", "forest", "run", "drop maple", "fall", "bloom", { font: BOOK, picture: "mapleleaf", select: "ring" }),
    // Animals
    t("koipond", "The Koi Pond", "fish", "Animals", "A white and orange koi drifting over blue stones, with petals on the water. With round bubbles. The background moves.", "#67d2ff #7edbc4 #d1f2ff", "#050a0e #0a1218 #15212a", "#edf4f7", "#a0b1b8", "bubbles", "none", "plain", "meadow", "run", "petal fish", "fall", "fall", { font: HUMANIST, picture: "koipond", select: "invert" }),
    // Scenery
    t("clearstream", "The Clear Stream", "leaf", "Scenery", "Water over stones in a green wood. With floating panels. The background moves.", "#f0fa8d #dbbd97 #fcffde", "#0e0e09 #171810 #292a1d", "#f6f7ed", "#b5b8a0", "islands", "none", "plain", "forest", "run", "drop leaf", "float", "curtain", { font: HUMANIST, picture: "clearstream", select: "notch" }),
    // Melancholic
    t("eaves", "Rain off the Eaves", "drop", "Melancholic", "Night rain pouring from a dark roof. With flat, quiet panels. The background moves.", "#5596ff #74d3db #cce0ff", "#050d0e #0a1618 #15272a", "#edf1f7", "#a0a9b8", "paper", "none", "plain", "storm", "run", "streak drop", "fall", "glitch", { font: HUMANIST, picture: "eaves", select: "notch" }),
    // Scenery
    t("raincabin", "The Cabin Window", "drop", "Scenery", "Green woods in the rain, from somewhere dry. With clear glass panels. The background moves.", "#ffbb59 #9edbc0 #ffebcd", "#0e0805 #180f0a #2a1c15", "#f7f3ed", "#b8aea0", "glass", "none", "plain", "forest", "run", "leaf drop", "fall", "fall", { font: HUMANIST, picture: "raincabin", select: "underline" }),
    t("undersea", "Under the Surface", "bubble", "Scenery", "Sun reaching down through deep teal water. With flat, quiet panels. The background moves.", "#59bdff #76dbcd #cdebff", "#050a0e #0a1318 #15222a", "#edf3f7", "#a0aeb8", "paper", "none", "plain", "forest", "run", "wave bubble", "float", "bloom", { font: SERIF, picture: "undersea", select: "pill" }),
    // Minimal
    t("clearwater", "Clear Water", "wave", "Minimal", "Light drawing nets on the sea floor. With thin lines. The background moves.", "#58c2ff #75dbca #cdedff", "#050b0e #0a1318 #15222a", "#edf4f7", "#a0afb8", "outline", "none", "plain", "silk", "run", "bubble wave", "float", "curtain", { font: HUMANIST, picture: "clearwater", select: "underline" }),
    // Dark
    t("gothicdoll", "Suigintou — Rozen Maiden", "rose", "Dark", "Ribbons, lace and a very sharp smile. With flat, quiet panels. The background moves.", "#f4ffff #d3d4db #fcffff", "#0d0e0e #161818 #27292a", "#edf7f7", "#a0b7b8", "paper", "none", "plain", "crescent", "run", "bat rose", "fall", "fall", { font: ENGRAVED, picture: "gothicdoll", select: "invert" }),
    // Celestial
    t("abovemoon", "Above the Clouds", "moon", "Celestial", "A bright moon over a sea of blue cloud. With clear glass panels. The background moves.", "#4c9dff #776edb #c9e2ff", "#05090e #0a1018 #151e2a", "#edf2f7", "#a0abb8", "glass", "none", "plain", "galaxy", "run", "star moon", "rise", "fall", { font: SERIF, picture: "abovemoon", select: "invert" }),
    t("moonblossoms", "Moon through the Blossoms", "blossom", "Celestial", "A full moon framed in white flowers. With cut-glass corners. The background moves.", "#f4ffff #d3d4db #fcffff", "#0d0e0e #161818 #272a2a", "#edf7f7", "#a0b7b8", "crystal", "none", "plain", "galaxy", "run", "moon blossom", "twinkle", "bloom", { font: SERIF, picture: "moonblossoms", select: "underline" }),
    // Crimson
    t("higanbana", "Higanbana", "lily", "Crimson", "Red spider lilies swaying on black. With floating panels. The background moves.", "#ff3838 #dba35f #ffc3c3", "#0e0a0a #181212 #2a2120", "#f7eded", "#b8a0a0", "islands", "none", "plain", "bloodmoon", "run", "spark lily", "rise", "rise", { font: NARROW, picture: "higanbana", select: "double" }),
    // Celestial
    t("moonsea", "Moon over the Sea", "moon", "Celestial", "A silver path across dark water. With floating panels. The background moves.", "#8ea4ff #96c9db #dde4ff", "#07070e #0d0e18 #191a2a", "#edeff7", "#a0a4b8", "islands", "none", "plain", "galaxy", "run", "wave moon", "fall", "rise", { font: HUMANIST, picture: "moonsea", select: "notch" }),
    // Crimson
    t("endofeva", "The Second Coming — Neon Genesis Evangelion", "cross", "Crimson", "Crosses of light over a pink sky, and something enormous looking up. With thin lines. The background moves.", "#ff63b8 #a079db #ffd0ea", "#0e060d #180b17 #2a1628", "#f7edf3", "#b8a0ad", "outline", "none", "plain", "bloodmoon", "run", "eye cross", "rise", "fall", { font: ENGRAVED, picture: "endofeva", select: "double" }),
    // Dreamy
    t("purplerain", "Violet Hour", "butterfly", "Dreamy", "Violet flowers in a single patch of forest light. With round bubbles. The background moves.", "#7364ff #c4db71 #d5d0ff", "#07070e #0e0d18 #1a192a", "#eeedf7", "#a2a0b8", "bubbles", "none", "plain", "clouds", "run", "drop butterfly", "fall", "rise", { font: SERIF, picture: "purplerain", select: "underline" }),
    // Melancholic
    t("carriage", "The Evening Carriage", "streak", "Melancholic", "An empty night train with the city sliding by. With thin lines.", "#4991ff #6cd4db #c8deff", "#05090e #0a1018 #151e2a", "#edf1f7", "#a0a9b8", "outline", "none", "plain", "storm", "run", "star streak", "fall", "glitch", { font: NARROW, picture: "carriage", select: "invert" }),
    // Animals
    t("starcat", "The Cat Made of Stars", "cat", "Animals", "A night-sky cat stepping between lily pads. With floating panels.", "#3b61ff #8d63db #c4d0ff", "#05070e #0a0d18 #15192a", "#edeff7", "#a0a4b8", "islands", "none", "plain", "meadow", "run", "star cat", "twinkle", "bloom", { font: ROUND, picture: "starcat", select: "notch" }),
    // Crimson
    t("lilyfield", "The Crimson Field", "lily", "Crimson", "Red spider lilies as far as the dark goes. With glowing edges.", "#ff4f58 #dba570 #ffcacd", "#0e0606 #180c0c #2a1717", "#f7edee", "#b8a0a1", "neon", "none", "plain", "bloodmoon", "run", "petal lily", "rise", "curtain", { font: NARROW, picture: "lilyfield", select: "pill" }),
    t("unit01", "Unit-01 — Neon Genesis Evangelion", "cross", "Crimson", "Unit-01 looms over one small figure at sunset. With soft velvet panels.", "#ff383e #7d58db #ffc3c5", "#0e050e #180a18 #2a1529", "#f7edee", "#b8a0a0", "velvet", "none", "plain", "bloodmoon", "run", "bolt cross", "rise", "bloom", { font: NARROW, picture: "unit01", select: "fade" }),
    // Cinematic
    t("kamina", "Kamina and Simon — Gurren Lagann", "flame", "Cinematic", "Two capes in the wind. Who do they think they are? With floating panels.", "#51669e #8c5748 #b9c2d9", "#dfe4f0 #f0f2f9 #ffffff", "#1f2638", "#565e73", "islands", "none", "plain", "horizon", "run", "star flame", "fall", "glitch", { light: true, font: HUMANIST, picture: "kamina", select: "plate" }),
    // Dark
    t("lelouch", "Zero — Code Geass", "crown", "Dark", "Zero steps out of the dark with everything already planned. With soft velvet panels.", "#a3c6ff #9ed6db #e3eeff", "#08090e #0f1018 #1c1e2a", "#edf1f7", "#a0a9b8", "velvet", "none", "plain", "crescent", "run", "eye crown", "float", "curtain", { font: ENGRAVED, picture: "lelouch", select: "fade" }),
    t("orvwings", "The Demon King of Salvation — Omniscient Reader", "feather", "Dark", "Black and white wings folded around a single light. With double frames.", "#f4faff #d3d3db #fcfeff", "#0d0e0e #161818 #27292a", "#edf3f7", "#a0aeb8", "gilded", "none", "plain", "crescent", "run", "star feather", "twinkle", "bloom", { font: ENGRAVED, picture: "orvwings", select: "ring" }),
    // Minimal
    t("reigen", "Reigen and Mob — Mob Psycho 100", "cloud", "Minimal", "Reigen and Mob waiting for a bus that's late. With flat, quiet panels.", "#a6faa0 #9ec9db #e5ffe3", "#0b0e0b #131814 #232a23", "#eef7ed", "#a1b8a0", "paper", "none", "plain", "silk", "run", "dot cloud", "rise", "fall", { font: HUMANIST, picture: "reigen", select: "notch" }),
    // Celestial
    t("decim", "Decim — Death Parade", "diamond", "Celestial", "Decim behind the bar, welcoming you to Quindecim. With clear glass panels.", "#8a66ff #c67edb #dcd1ff", "#08050e #0f0a18 #1c152a", "#f0edf7", "#a5a0b8", "glass", "none", "plain", "galaxy", "run", "spark diamond", "twinkle", "bloom", { font: HUMANIST, picture: "decim", select: "double" }),
    t("sesshomaru", "Sesshomaru — Inuyasha", "moon", "Celestial", "Sesshomaru and his swords in front of a full moon. With cut-glass corners.", "#86a8ff #dbc46e #dbe5ff", "#07080e #0d0e18 #191b2a", "#edf0f7", "#a0a6b8", "crystal", "none", "plain", "galaxy", "run", "petal moon", "fall", "bloom", { font: HUMANIST, picture: "sesshomaru", select: "ring" }),
    // Cinematic
    t("bananafish", "Ash and Eiji — Banana Fish", "wave", "Cinematic", "Ash and Eiji by the water at golden hour. With clear glass panels.", "#ffb55f #727edb #ffe9cf", "#0c080e #150f18 #251c2a", "#f7f3ed", "#b8ada0", "glass", "none", "plain", "horizon", "run", "feather wave", "twinkle", "rise", { font: BOOK, picture: "bananafish", select: "plate" }),
    // Cyberpunk
    t("drifter", "The Drifter — Hyper Light Drifter", "square", "Cyberpunk", "The Drifter in shadow, lit by one teal beam. With glowing edges.", "#38fff5 #609fdb #c3fffc", "#050e0e #0a1718 #15292a", "#edf7f7", "#a0b8b6", "neon", "none", "plain", "circuit", "run", "bolt square", "rise", "bloom", { font: NARROW, picture: "drifter", select: "underline" }),
    // Abstract
    t("gris", "Gris", "feather", "Abstract", "Gris under a sky of black ink and red paper. With glowing edges.", "#ff979d #89abdb #ffe0e1", "#0e070a #180d12 #2a1921", "#f7edee", "#b8a0a1", "neon", "none", "plain", "silk", "run", "drop feather", "rise", "fall", { font: NARROW, picture: "gris", select: "double" }),
    // Melancholic
    t("elster", "Elster and Ariane — Signalis", "wave", "Melancholic", "Two figures dancing at the edge of a blue nothing. With clear glass panels.", "#387eff #5ecddb #c3d8ff", "#05080e #0a0f18 #151c2a", "#edf1f7", "#a0a8b8", "glass", "none", "plain", "storm", "run", "star wave", "float", "bloom", { font: BOOK, picture: "elster", select: "bracket" }),
    // Crimson
    t("redsea", "The Red Shore — Signalis", "wave", "Crimson", "Lying down at the end of a very long search. With floating panels.", "#ff3d38 #db5299 #ffc5c3", "#0e0505 #180b0a #2a1615", "#f7eeed", "#b8a0a0", "islands", "none", "plain", "bloodmoon", "run", "eye wave", "fall", "curtain", { font: NARROW, picture: "redsea", select: "ring" }),
    t("lucia", "Lucia — Punishing: Gray Raven", "feather", "Crimson", "Lucia in white and red, tearing straight through. With thin lines.", "#ff7f85 #9ebbdb #ffd9da", "#0e0b0d #181317 #2a2228", "#f7edee", "#b8a0a1", "outline", "none", "plain", "bloodmoon", "run", "blade feather", "float", "rise", { font: NARROW, picture: "lucia", select: "plate" }),
    // Fantasy
    t("ramlethal", "Ramlethal Valentine — Guilty Gear", "spark", "Fantasy", "Ramlethal, white cloak and no expression at all. With cut-glass corners.", "#ffcda3 #7888db #fff0e3", "#08070e #0e0d18 #1b1a2a", "#f7f2ed", "#b8aba0", "crystal", "none", "plain", "gilded", "run", "cross spark", "float", "curtain", { font: ENGRAVED, picture: "ramlethal", select: "underline" }),
    // Crimson
    t("lanternshrine", "The Lantern Shrine", "lantern", "Crimson", "A red gate and a hundred red lanterns. With glowing edges.", "#ff3f39 #dba762 #ffc5c3", "#0e0605 #180b0a #2a1615", "#f7eeed", "#b8a0a0", "neon", "none", "plain", "bloodmoon", "run", "torii lantern", "rise", "curtain", { font: ENGRAVED, picture: "lanternshrine", select: "pill" }),
    // Dark
    t("thehunter", "The Hunter — Bloodborne", "moon", "Dark", "The Hunter in front of a moon that's much too close. With thin lines.", "#ffa57f #dbd79d #ffe4d8", "#0e0a08 #18120e #2a211b", "#f7f0ed", "#b8a7a0", "outline", "none", "plain", "crescent", "run", "feather moon", "rise", "rise", { font: HUMANIST, picture: "thehunter", select: "invert" }),
    t("ladymaria", "Lady Maria — Bloodborne", "rose", "Dark", "Lady Maria in ink and grey, waiting at the clocktower. With flat, quiet panels.", "#f4f7ff #dbd3d9 #fcfdff", "#0d0d0e #161718 #27282a", "#edf0f7", "#a0a7b8", "paper", "none", "plain", "crescent", "run", "blade rose", "float", "curtain", { font: ENGRAVED, picture: "ladymaria", select: "double" }),
    // Dreamy
    t("silky", "Acrobatic Silky — Dandadan", "star", "Dreamy", "Acrobatic Silky dancing over the lights. With soft velvet panels.", "#60a0ff #877adb #cfe3ff", "#05070e #0a0d18 #151a2a", "#edf1f7", "#a0a9b8", "velvet", "none", "plain", "clouds", "run", "spark star", "rise", "rise", { font: SERIF, picture: "silky", select: "bracket" }),
    // Cinematic
    t("atelierroad", "The Road to the Atelier — Witch Hat Atelier", "cloud", "Cinematic", "Pointed hats on a hill, late afternoon. With flat, quiet panels.", "#ffcca3 #9eb0db #fff0e3", "#0b0b0e #141418 #23232a", "#f7f2ed", "#b8aaa0", "paper", "none", "plain", "horizon", "run", "star cloud", "twinkle", "rise", { font: HUMANIST, picture: "atelierroad", select: "bracket" }),
    // Abstract
    t("chihiro", "Chihiro Rokuhira — Kagurabachi", "fish", "Abstract", "Chihiro and the goldfish that swim when he draws. With thick borders.", "#ff9677 #db88a2 #ffe0d6", "#0e0b09 #181310 #2a221d", "#f7f0ed", "#b8a5a0", "brutal", "none", "plain", "silk", "run", "blade fish", "float", "rise", { font: NARROW, picture: "chihiro", select: "notch" }),
    // Melancholic
    t("skylight", "The Skylight — Link Click", "star", "Melancholic", "Stars through the attic windows above the photo studio. With flat, quiet panels.", "#7695ff #87c8db #d6dfff", "#07080e #0d0f18 #191d2a", "#edf0f7", "#a0a5b8", "paper", "none", "plain", "storm", "run", "square star", "fall", "glitch", { font: BOOK, picture: "skylight", select: "double" }),
    // Cute
    t("bunnyflock", "A Sky of Bunnies", "bunny", "Cute", "Little pink bunnies on little pink clouds. With round bubbles.", "#9e6572 #8c7165 #d9c1c7", "#f0dfe3 #f9f0f2 #ffffff", "#381f25", "#73565d", "bubbles", "none", "plain", "bubbles", "run", "heart bunny", "rise", "fall", { light: true, font: ROUND, picture: "bunnyflock", select: "notch" }),
    // Animals
    t("goldfishspring", "Goldfish Spring", "fish", "Animals", "Goldfish under white blossoms in clear green water. With soft velvet panels.", "#5afffc #77a7db #cefffe", "#050c0e #0a1618 #15262a", "#edf7f7", "#a0b8b7", "velvet", "none", "plain", "meadow", "run", "petal fish", "twinkle", "glitch", { font: HUMANIST, picture: "goldfishspring", select: "pill" }),
    // Abstract
    t("yinyangkoi", "Two Koi", "fish", "Abstract", "A red koi and a white one, circling forever. With thin lines.", "#ff403f #db66a5 #ffc6c5", "#0e0c0c #181616 #2a2626", "#f7eeed", "#b8a0a0", "outline", "none", "plain", "silk", "run", "petal fish", "fall", "glitch", { font: MONO, picture: "yinyangkoi", select: "bracket" }),
    // Animals
    t("nightrabbit", "The Night Rabbit", "bunny", "Animals", "One white rabbit up on its hind legs in the dark. With round bubbles.", "#f8faef #dbd5d3 #fefffc", "#0e0e0d #181816 #2a2a27", "#f5f7ed", "#b3b8a0", "bubbles", "none", "plain", "meadow", "run", "dot bunny", "fall", "rise", { font: ROUND, picture: "nightrabbit", select: "pill" }),
    // Dreamy
    t("deepbench", "The Bench at the Bottom of the Sea", "bubble", "Dreamy", "A bench under the water, with company passing overhead. With clear glass panels.", "#3872ff #5ac5db #c3d5ff", "#05070e #0a0e18 #151a2a", "#edf0f7", "#a0a7b8", "glass", "none", "plain", "clouds", "run", "fish bubble", "fall", "curtain", { font: HUMANIST, picture: "deepbench", select: "fade" }),
    // Animals
    t("jellies", "Jellyfish", "bubble", "Animals", "A drift of blue jellyfish in deep water. With floating panels.", "#408aff #7866db #c6dcff", "#05070e #0a0d18 #15192a", "#edf1f7", "#a0a9b8", "islands", "none", "plain", "meadow", "run", "drop bubble", "rise", "rise", { font: ROUND, picture: "jellies", select: "fade" }),
    // Dreamy
    t("jellyhall", "The Jellyfish Cathedral", "bubble", "Dreamy", "Jellyfish drifting past stained glass. With round bubbles.", "#5c88ff #9278db #cedbff", "#05070e #0a0c18 #15182a", "#edf0f7", "#a0a6b8", "bubbles", "none", "plain", "clouds", "run", "star bubble", "twinkle", "fall", { font: ROUND, picture: "jellyhall", select: "pill" }),
    // Crimson
    t("firebutterflies", "Fire Butterflies", "butterfly", "Crimson", "Glowing butterflies gathered on something asleep. With soft velvet panels.", "#ff8271 #db85a9 #ffdad5", "#0e0a09 #181110 #2a1f1d", "#f7efed", "#b8a3a0", "velvet", "none", "plain", "bloodmoon", "run", "flame butterfly", "fall", "glitch", { font: NARROW, picture: "firebutterflies", select: "double" }),
    // Fantasy
    t("blossomdragon", "The Dragon and the Blossoms", "blossom", "Fantasy", "A silver dragon resting under a night cherry tree. With double frames.", "#a3acff #c89edb #e3e6ff", "#0a0a0e #111218 #20212a", "#edeef7", "#a0a2b8", "gilded", "none", "plain", "gilded", "run", "moon blossom", "float", "bloom", { font: ENGRAVED, picture: "blossomdragon", select: "ring" }),
    // Dark
    t("stormdragon", "The Storm Dragon", "bolt", "Dark", "A black dragon rising out of grey rain. With soft velvet panels.", "#f4f9ff #d3d3db #fcfdff", "#0d0d0e #161718 #27292a", "#edf2f7", "#a0abb8", "velvet", "none", "plain", "crescent", "run", "cloud bolt", "rise", "fall", { font: HUMANIST, picture: "stormdragon", select: "pill" }),
    // Fantasy
    t("whitedragon", "The White Dragon", "petal", "Fantasy", "A white dragon wrapped around one small person. With clear glass panels.", "#fff7f4 #d3dadb #fffdfc", "#0d0e0e #161818 #272a2a", "#f7f0ed", "#b8a7a0", "glass", "none", "plain", "gilded", "run", "feather petal", "twinkle", "rise", { font: BOOK, picture: "whitedragon", select: "plate" }),
    // Celestial
    t("crescentdragons", "The Crescent Dragons", "moon", "Celestial", "Dragons of light circling a crescent moon. With floating panels.", "#7c99ff #a58bdb #d8e0ff", "#06080e #0b0e18 #161b2a", "#edf0f7", "#a0a5b8", "islands", "none", "plain", "galaxy", "run", "star moon", "rise", "glitch", { font: SERIF, picture: "crescentdragons", select: "double" }),
    // Animals
    t("fawn", "The White Fawn", "leaf", "Animals", "A white fawn asleep in the leaves, moths standing guard. With soft velvet panels.", "#ffc46e #cfdb82 #ffedd3", "#0e0b06 #18130b #2a2316", "#f7f3ed", "#b8aea0", "velvet", "none", "plain", "meadow", "run", "butterfly leaf", "twinkle", "fall", { font: ROUND, picture: "fawn", select: "fade" }),
    // Melancholic
    t("bluepiano", "The Blue Piano", "note", "Melancholic", "A grand piano in a ruined blue hall. With thin lines.", "#4a82ff #866ddb #c9d9ff", "#05080e #0a0e18 #151b2a", "#edf0f7", "#a0a7b8", "outline", "none", "plain", "storm", "run", "drop note", "rise", "glitch", { font: BOOK, picture: "bluepiano", select: "plate" }),
    // Dark
    t("cathedral", "The Cathedral", "candle", "Dark", "Stained glass and stairs going up into the dark. With double frames.", "#a3bcff #db7958 #e3ebff", "#0c090e #151018 #251d2a", "#edf0f7", "#a0a6b8", "gilded", "none", "plain", "crescent", "run", "cross candle", "float", "glitch", { font: ENGRAVED, picture: "cathedral", select: "fade" }),
    // Melancholic
    t("greenrain", "Behind the Glass", "drop", "Melancholic", "A girl behind a window running with green rain. With clear glass panels.", "#bcfaa0 #9edbac #ecffe3", "#0a0e09 #121810 #212a1e", "#f1f7ed", "#a7b8a0", "glass", "none", "plain", "storm", "run", "leaf drop", "rise", "rise", { font: NARROW, picture: "greenrain", select: "bracket" }),
    // Crimson
    t("redsamurai", "The Last Duel", "blade", "Crimson", "A drawn blade in front of a red sun. With floating panels.", "#ff423e #dba766 #ffc6c5", "#0e0605 #180b0a #2a1615", "#f7eeed", "#b8a0a0", "islands", "none", "plain", "bloodmoon", "run", "sun blade", "rise", "glitch", { font: ENGRAVED, picture: "redsamurai", select: "ring" }),
    // Melancholic
    t("acheron", "Acheron — Honkai: Star Rail", "drop", "Melancholic", "Acheron under her umbrella in a rain with no end. With flat, quiet panels.", "#a3c9ff #db92b2 #e3efff", "#0a090e #121018 #211e2a", "#edf2f7", "#a0aab8", "paper", "none", "plain", "storm", "run", "streak drop", "fall", "rise", { font: HUMANIST, picture: "acheron", select: "double" }),
    // Fantasy
    t("jinwoo", "Sung Jinwoo — Solo Leveling", "flame", "Fantasy", "Jinwoo and the whole shadow army at his back. With soft velvet panels.", "#5f4cff #db5473 #cfc9ff", "#08050e #0f0a18 #1c152a", "#efedf7", "#a2a0b8", "velvet", "none", "plain", "gilded", "run", "bolt flame", "twinkle", "curtain", { font: BOOK, picture: "jinwoo", select: "invert" }),
    // Crimson
    t("guts", "Guts — Berserk", "blade", "Crimson", "Guts in the Berserker Armor, all edges. With thin lines.", "#ff383e #db61a7 #ffc3c5", "#0e090a #181111 #2a1f20", "#f7edee", "#b8a0a0", "outline", "none", "plain", "bloodmoon", "run", "flame blade", "fall", "glitch", { font: ENGRAVED, picture: "guts", select: "ring" }),
    // Dreamy
    t("kokushibo", "Kokushibo — Demon Slayer", "moon", "Dreamy", "Kokushibo asleep in violet flowers. With soft velvet panels.", "#9854ff #7382db #e0ccff", "#08050e #0e0a18 #1b152a", "#f1edf7", "#a9a0b8", "velvet", "none", "plain", "clouds", "run", "blossom moon", "fall", "fall", { font: HUMANIST, picture: "kokushibo", select: "notch" }),
    // Dark
    t("itachi", "Itachi Uchiha — Naruto", "feather", "Dark", "Itachi with a crow at his cheek. With thin lines.", "#8b93ff #db6e7b #dcdeff", "#09080e #100f18 #1e1c2a", "#edeef7", "#a0a1b8", "outline", "none", "plain", "crescent", "run", "feather", "rise", "glitch", { font: HUMANIST, picture: "itachi", select: "plate" }),
    // Minimal
    t("twob", "2B — NieR: Automata", "square", "Minimal", "2B in a grey, quiet, ruined city. With thin lines.", "#f4f8ff #dbd8d3 #fcfdff", "#0d0d0e #161718 #27282a", "#edf1f7", "#a0a9b8", "outline", "none", "plain", "silk", "run", "feather square", "rise", "glitch", { font: HUMANIST, picture: "twob", select: "invert" }),
    // Cyberpunk
    t("lucymoon", "Lucy — Cyberpunk: Edgerunners", "moon", "Cyberpunk", "Lucy on the moon, with one bright yellow memory. With thin lines.", "#82b3ff #9a8fdb #d9e8ff", "#080b0e #0e1318 #1b222a", "#edf1f7", "#a0a9b8", "outline", "none", "plain", "circuit", "run", "bit moon", "rise", "rise", { font: MONO, picture: "lucymoon", select: "pill" }),
    // Dark
    t("levi", "The Sea at Last — Attack on Titan", "feather", "Dark", "A scout sees the ocean for the first time. With flat, quiet panels.", "#ffd197 #ae9edb #fff1e0", "#0e0c0a #181512 #2a2621", "#f7f3ed", "#b8ada0", "paper", "none", "plain", "crescent", "run", "streak feather", "fall", "bloom", { font: SERIF, picture: "levi", select: "plate" }),
    // Scenery
    t("thorfinn", "Thorfinn — Vinland Saga", "cloud", "Scenery", "Thorfinn on the hill, looking for a land without war. With floating panels.", "#6dbcff #71dbb8 #d3ebff", "#060c0e #0c1518 #18262a", "#edf3f7", "#a0adb8", "islands", "none", "plain", "forest", "run", "blade cloud", "rise", "bloom", { font: HUMANIST, picture: "thorfinn", select: "ring" }),
    // Crimson
    t("ainz", "Ainz Ooal Gown — Overlord", "skull", "Crimson", "Ainz on the throne, red banners flying. With glowing edges.", "#ff726e #84b4db #ffd5d3", "#0e090b #181013 #2a1d23", "#f7eeed", "#b8a0a0", "neon", "none", "plain", "bloodmoon", "run", "crown skull", "fall", "rise", { font: ENGRAVED, picture: "ainz", select: "plate" }),
    // Dreamy
    t("albedo", "Albedo — Overlord", "feather", "Dreamy", "Albedo with folded hands and black wings. With clear glass panels.", "#ffbba3 #96b6db #ffebe3", "#0a0b0e #121318 #21222a", "#f7f0ed", "#b8a6a0", "glass", "none", "plain", "clouds", "run", "rose feather", "fall", "curtain", { font: HUMANIST, picture: "albedo", select: "fade" }),
];

const PINS = new Map(SOURCES.trim().split("\n").map(l => l.split(" ") as [string, string]));
/** Where to get a theme's picture if it isn't on this PC */
export function linkOf(picture: string) {
    const row = rowOf(picture), pin = PINS.get(picture);
    if (row) {
        const link = row.slice(row.lastIndexOf("|") + 1);
        return SITES[link[0]][0](link.slice(2));
    }
    return (pin === "-" ? "built-in" : pin && `https://www.pinterest.com/pin/${pin}/`);
}
/** Where the pictures are, and the page to name as the source */
const SITES: Record<string, [(at: string) => string, string]> = {
    w: [at => `https://w.wallhaven.cc/full/${at.slice(0, 2)}/wallhaven-${at}`, "wallhaven.cc/w/"],
    p: [at => `https://i.pinimg.com/originals/${at}`, "Pinterest"],
    z: [at => `https://static.zerochan.net/Fatal.full.${at}`, "zerochan.net/"],
    m: [at => `https://motionbgs.com/dl/hd/${at}`, "motionbgs.com"],
    k: [at => `https://assets.mixkit.co/videos/${at}/${at}-1080.mp4`, "mixkit.co"],
    q: [at => `https://www.pinterest.com/pin/${at}/`, "Pinterest"]
};
const FACES: Record<string, string | undefined> = { R: ROUND, M: MONO, G: SERIF, B: BOOK, P: ENGRAVED, I: NARROW, H: HUMANIST, T: CLASSIC };
const hexes = (s: string) => s.split(" ").map(x => `#${x}`);
/** Themes whose picture is fetched the first time you use it. They're kept as short rows, see later.ts */
function fromRow(row: string): Theme {
    const [id, name, series, , , group, motifs, accent, surface, words, look, link] = row.split("|");
    const [layout, select, font, scene, move, intro, light] = look.split(" "), [text, muted] = hexes(words), kinds = motifs.split(" ");
    const at = link.slice(2), number = at.split(".")[0], from = SITES[link[0]];
    return {
        id, name: series ? `${name} — ${series}` : name, mark: kinds[0], group: group as Group,
        blurb: `${series ? `From ${series}.` : isMoving(id) ? id.startsWith("mx") ? "Real footage." : "A moving scene." : from[1] === "Pinterest" ? "Scenery." : "A real photo."} The ${isMoving(id) ? "video" : "picture"} is fetched the first time you use it, from ${from[1]}${from[1].endsWith("/") ? number : ""}.`,
        accent: hexes(accent) as Theme["accent"], surface: hexes(surface) as Theme["surface"], text, muted,
        layout: layout as Theme["layout"], select: select as Theme["select"], trim: "none", pattern: "plain", scene: scene as Scene, edge: "run",
        drift: [[...kinds].reverse(), move as Theme["drift"][1]], intro: intro as Theme["intro"], font: FACES[font], picture: id, ...light ? { light: true } : {}
    };
}
const made = new Map<string, Theme>();
let list: Theme[] | undefined;
let place: Map<string, number> | undefined;
function later(id: string) {
    const had = made.get(id);
    if (had) return had;
    const row = rowOf(id);
    if (!row) return;
    if (!isOpen() && made.size > 40) made.clear();
    const theme = fromRow(row);
    made.set(id, theme);
    return theme;
}
onClose(() => {
    list = place = undefined;
    made.clear();
});

/** Themes that were taken out, and the closest one that stayed. Old settings, looks and codes still work through this */
export const MOVED: Record<string, string> = Object.fromEntries("embercrown:fatal maidgarden:poolside burningstare:allin highstakes:allin glitchangel:moontree freshsnow:kittennap bunnyhood:androidsleep meteornight:moontree stargazer:moontree drawnblade:whitelilies violetcurse:kimono wolves:bluesky lakelights:moontree lanterngate:swords nightcat:lavenderhair silveriris:swords pinkribbon:springspread bluewind:bluesky beachdusk:lilybed spotlitmeadow:goldfox palewings:silhouettes laceveil:goldfox stoneangel:silhouettes snowcat:wonderland gardenkitten:silhouettes twobunnies:goldfox snowkittens:crystaldemon webslinger:nightdrive firewalk:goldchain hillsidelights:lilybed summoningcircle:kimono lamplitplaza:androidsleep whitedress:kittennap streetlamp:androidsleep flowerfieldtwo:cloudblue festivalstar:shattered lanternwings:nightdrive crossedout:whitelilies openarms:poolside moonlitblade:rainfox starlittears:lilypond crimsonsmoke:allin skygoddess:kittennap earthrise:androidsleep wishingstar:shattered swordpair:hoodedshade ashandblade:redfield shuttered:silhouettes cityharbor:androidsleep leathercouch:redleaffox bluerain:moontree eclipse:whitelilies lunar:lavenderhair galaxy:crystaldemon aurora:lilypond bloodmoon:allin halloween:spiderlilies christmas:nightdrive winter:marblesteps frostbite:kittennap newyear:fireworksfortwo valentine:kimono spring:springspread autumn:goldchain cutecore:springspread cottoncandy:starryeyes strawberrymilk:springspread bubblegum:streamfox sakura:crystaldemon cloudnine:kittennap honey:fireworksfortwo ocean:poolside forest:lilypond matcha:wonderland storm:swords sunset:goldchain synthwave:shattered cyber:nightdrive arcade:hoodedshade vampire:redleaffox toxic:letterwriter ethereal:cloudblue seraphim:goldfox afterglow:fireworksfortwo limerence:starryeyes daydream:cloudblue halcyon:kittennap reverie:starryeyes euphoria:shattered wisteria:lavenderhair chrysalis:lilypond honeymoon:fireworksfortwo ephemeral:kittennap renaissance:goldchain morrow:wonderland solstice:fireworksfortwo nocturne:silhouettes velvet:allin hollow:silhouettes oblivion:spiderlilies catacomb:silhouettes vesper:crystaldemon blackthorn:allin starless:silhouettes melancholy:moontree abyssal:poolside thornveil:androidsleep everfrost:marblesteps wintertide:streamfox marshmallow:springspread kittycafe:springspread peachy:springspread mermaid:crystaldemon bunnygarden:springspread starrynight:androidsleep magicalgirl:starryeyes shonen:nightdrive shrine:spiderlilies mechapilot:poolside idolstage:shattered isekai:lilypond ninjavillage:nightdrive afterschool:wonderland summerfestival:goldchain ramennight:goldchain neotokyo:nightdrive ghosthunter:rainfox firstlove:cloudblue phosphor:lilypond ambertube:goldchain olddesktop:wonderland chrome2000:swords vapormall:shattered ink:whitelilies newsprint:wonderland zengarden:wonderland poster:wonderland concrete:spiderlilies neonnoir:nightdrive liquid:spiderlilies hologram:crystaldemon staratlas:androidsleep oldlibrary:balcony fallenkingdom:spiderlilies".split(" ").map(p => p.split(":")));

/** Pictures and videos that were too small or too compressed to look good on a big window. Their themes are gone too */
export const BLURRY = "embercrown ashandblade beachdusk bluerain bluewind bunnyhood burningstare cityharbor crimsonsmoke crossedout drawnblade earthrise festivalstar firewalk flowerfieldtwo gardenkitten glitch highstakes hillsidelights laceveil lakelights lamplitplaza lanterngate lanternwings leathercouch maidgarden meteor moonlitblade nightcat openarms palewings pinkribbon shuttered silveriris skygoddess snow snowcat snowkittens spotlitmeadow stargazer starlittears stoneangel streetlamp summoningcircle swordpair twobunnies violetcurse webslinger whitedress wishingstar wolves".split(" ");

/** The newest ones, for "Recently added" */
const NEW = new Set("fatal wyachiyorunami2 wyachiyorunami14 wkaguya7 wyukinoyukinoshit21 wyukinoyukinoshit20 wriasgremory30 wisseiandrias24 wmaple54 wmaple56 wkorosensei59 wkayanonagisaandk60 wclasse65 wmegumikato73 wmegumikato71 wrutiaandhiraku80 wkeyaruandfreia92 wfreiakeyaruandse93 wshinandsizilien94 wcainvonsilford108 wcainvonsilford107 wmiyosasaki111 wtaro112 wthecatisland115 wlichtbach125 wikkiandstella132 wanosvoldigoad140 wanosandmisha143 wryomatakebayashi150 wryomatakebayashi149 wangelwhite161 wangelwhite156 wryotakise167 wdaikiaomine169 wthegenerationofm174 wbakihanma178 wtatsuyashiba191 wtatsuyashiba192 wfalmademedicis199 wkelvin200 wkelvin202 wtouyaandthegirls207 wirisandmathias211 wtaichirinmyuraan217 wmionaruse224 wshikimori232 wshikimoriandizum235 wseiyaryuuguuin244 wseiyaryuuguuin247 wseiyaandristarte248 wfategraphite251 wraywhite263 wameliarose264 wkirishimaandyaek268 wtorukirishima278 wsistinefibel288 wglennandalbert286 wcelicaarfonia292 wmakototomoeandmi299 wtomoe302 wmio307 wmira314 wtsukasatsukuyomi321 wnasaandtsukasa318 whayasenagatoro326 whayasenagatoro333 wnagisaandsaki343 wiskaandalice350 wiska351 wmizutoandyume358 wdesirherrman365 wfran368 wfran372 wharutoandtheothe384 wseikalamprogue387 wyifaseikaandamyu391 wthecorpsegod396 wpolkashinoyama403 wireenaandard408 wryotaandhisparty413 wseiichiandfriend415 wsatou424 wsatouandhisparty426 wfenrys431 wluxarcadia454 wluxarcadia456 wmamakooosuki467 wmamakooosuki473 wleonisandriselia475 wruitachibana481 wruitachibana488 wakiandmasamune493 wakiandmasamune497 wlughdiaandtarte505 wlughandmaha509 wceliaclaire511 wrioandlatifa510 wyuyatenjo514 wyuyalexiaandluna218 wsaitamaandgarou520 wsaitama529 wsaitama537 wgarou521 takakitohno0 takakiandakari1 takakiandkanae2 shineinouzen4 shineinouzen5 yukiitose6 yukianditsuomi7 itsuominagi8 lufasmaphaahl9 kuroyukihime10 kuroyukihime11 komichiakebi12 komichiakebi13 mashakujou14 mashakujou15 kanadetachibana16 kanadetachibana17 jintayadomi18 menma20 meimisaki21 meimisaki22 sho24 arriettyandsho25 seishuhanda26 seishuhanda27 akihitokanbara29 yuno30 asta31 yamisukehiro32 sayakisaragi33 hinachono35 taikiandchinatsu36 taikiinomata37 thetruecrosstrio38 yoichiisagi41 hitorigotoh43 ikuyokita44 hibiki45 uta46 osamudazai48 sakurakinomoto49 caroleandtuesday51 sheeta54 nagisafurukawa56 tomoyaokazaki57 clare61 allenwalker63 kyokokirigiri66 nagitokomaeda68 ichigo69 marcilledonato70 marcilledonato71 laiostouden72 vegeta73 goku75 gohan76 celtysturluson77 izayaorihara78 lucy82 satoruandkayo83 kayohinazuki84 satoruandkayo85 harukoharuhara87 mavisvermillion89 harukananase91 rinmatsuoka92 yukisohma93 kyosohma94 tohruandkyo95 yunogasai96 yunogasai98 gintokisakata100 kaguraandsadahar102 ninaiseri103 ninaiseri104 ritsukauenoyama106 goblinslayer109 victoriquedebloi111 victoriquedebloi112 inoriyuzuriha115 tobiokageyama116 tobiokageyama119 xielian122 huacheng123 maruandkiruko124 maru125 kiruko126 aienma127 izumiandkyoko128 kyokohori129 houtarouoreki131 eruchitanda132 sakurayamauchi133 sakurayamauchi134 harukiandsakura135 isakiandganta136 isakiandganta137 josee139 tsuneosuzukawa140 joseeandtsuneo141 yuihirasawa143 chikafujiwara145 kaguyashinomiya146 kikorushinomiya149 kafkahibino150 tomoe152 tomoeandnanami153 satsukikiryuin154 ryukomatoi156 kino158 kinoandhermes159 norikosonozaki160 norikosonozaki161 tohru162 shoukokomi164 megumin166 aqua168 shiroe169 shiroeandakatsuk170 kleinmoretti171 rikkatakanashi174 mamitomoe179 homuraakemi180 sinbad181 reikiriyama182 reikiriyama183 mashburnedead184 lancecrown185 mashandfriends186 inoriyuitsuka187 inoriyuitsuka188 erisboreasgreyra190 erisboreasgreyra191 miyosaimori192 kiyokaandmiyo194 kiyokaandmiyo195 akanekinoshita197 totoro199 nanaandren200 nanaandhachi201 nanaandren202 natsumeandmadara203 takashinatsume204 natsumeandmadara205 nanoshinonome206 sora208 shanks211 shanks212 nahotakamiya215 xerxesbreak217 shinichiizumi219 isla221 isla222 gengar223 theeeveelutions225 sosuke228 ponyoandsosuke229 granmamare231 angeandcharlotte233 bojji234 maisakurajima235 theinnerpalace236 chizurumizuhara237 chizurumizuhara238 kenshinhimura239 kenshinhimura240 rikkatakarada243 sailorsaturn245 sailormars246 yoichinagumo247 shadowofseven249 seven250 thirteen251 sunraku252 sunraku253 sunakokirishiki254 ikutotsukiyomi255 mitsumiandshima256 kumikoandreina258 kumikooumae260 holo261 holo262 lawrenceandholo263 loidforger265 yorforger266 shizukakuze268 takagi269 takagiandnishika270 takagiandnishika271 rimurutempest272 rimurutempest273 diablo274 diablo275 mahirushiina277 mahiruandamane278 jinshi280 thewhaleofshibuy283 kumatetsu284 vanitas285 jeanne286 annayamada287 annayamada288 yamadaandichikaw289 kyotaroichikawa290 kaorukowaguri291 kaorukowaguri292 takaoakizuki294 mashiroshiina296 emma299 mikunakano302 itsukinakano303 ninonakano305 filo306 raphtalia309 tanyadegurechaff310 tanyadegurechaff311 meliodas314 hikaruandyoshiki315 hikaruandyoshiki316 manjirosano317 kenryuguji318 takemichihanagak319 manjirosano320 annayanami321 annayanami322 minorikushieda324 taigaaisaka325 akanemizuno326 fuukoizumo328 andy329 hinaamano330 hinaandhodaka331 hinaandhodaka332 harukasakura333 yuki336 hanayukiandame337 yona339 yonaandhak340 takiandmitsuha341 thecometoveritom343 yuriandvictor344 rinshima345 rinshima346 nadeshikokagamih347 natsukohirose348 akiratendo349 akiratendo350 kazumasatov2 vladilenamilizev4 thesuperpeacebusv10 shov12 arriettyv13 astav15 sayakisaragiv16 seishironagiv19 seishironagiv20 brolyv22 atsushiandkyokav26 tuesdayv29 caroleandtuesdayv31 carolev32 chikafujiwarav34 honamiichinosev36 kiyotakaayanokojv40 kiyotakaayanokojv41 hirov45 zerotwov46 gokuv51 natsudragneelv54 natsudragneelv180 shoyohinatav55 shoyohinatav70 gintokisakatav61 mafuyusatov62 mafuyusatov63 goblinslayerv64 kirukov71 kyokohoriv73 eruchitandav74 yuihirasawav81 azusanakanov83 kaguyashinomiyav85 kafkahibinov87 tohruv89 shoukokomiv90 meguminv91 kleinmorettiv93 chisatonishikigiv100 chisatonishikigiv101 madokaandhomurav102 meliodasv104 michikov107 roxymigurdiav108 nyankosenseiv115 schwidolav117 roronoazorov122 roronoazorov124 monkeydluffyv123 monkeydluffyv184 portgasdacev125 trafalgarlawv127 whitebeardv130 charizardv135 ponyoandsosukev136 osaragiv144 escanorv145 anyaandbondv148 mahirushiinav149 jinshiv150 vanitasv151 thegardenintherav155 elizabethlionesv159 ichigomomomiyav161 taigaaisakav165 takitachibanav172 meiandtotorov185 meiandtotorov187 windowtabby graydrops highfloor citytide toyroom desklamp farfireworks wisteriatree paintedclouds twomoons slowjellies fogbranches fireflywoods bamboolantern snowtemple quietpond moonfence latesunflowers owlhouse roseshadow redroses greenaurora bunnyfactory heavysnow moonsnow smallmoon whiteforest sakuraline neonblocks undertree redlake cloudmoon bluebells koicrowd stormcourt pinerain autumnlight farwolf snowfox bluebutterfly snowcabin autumnroom fallenleaves yellowlane lavender sunflowersky petaltrain bluenebula desertstars openstars blanketcat whitehot akame antlers legoshi senku nightqueen zagreus sebastian moriarty foghill violetsmoke gabimaru whiteblade rudo skychildren doorlight frisk kissshot medicineseller vash comet howl violetcat windowcat alucard devilman elrics sekirosword wolf makoto musashi moro haku kikinight revy ergo rel paprika journey morningforest celeste possumpond traintrestle ashen ldn blackmore hunters gojo saberlily tsushima cuphead kurisu amadeus miku stardew deku crimsoncitadel inkwell redocean firekeeper kiki gojohand tvgraves okamitree sunkencity starsea hydrangeacat sinkingpetals meadowcat lain rakka jellysea ginko casshern caiman togame canaan chise vivy leonardo jin motoko vampired phos boogiepop nanashi koko abel yuichiro psychopass ogata fushi shinpei nazuna nightsky fortunefield sonnyboy odokawa vampgarden redline ruka suzume yakumo penguindrum escaflowne bebop meadowsword midnightblade nightsmoke rainwindow petalpond mossgarden raindistrict sunshower redtrain platform oldcrossing trainwindow lasttram blueroom quietroom moonroom mistwood ruralstation rainbench pavilion noodlestand autumnumbrella ashlilies nightblossoms moonclouds blossomcanal bluebellhill fireflydock mapleleaf koipond clearstream eaves raincabin undersea clearwater gothicdoll abovemoon moonblossoms higanbana moonsea endofeva purplerain carriage starcat lilyfield unit01 kamina lelouch orvwings reigen decim sesshomaru bananafish drifter gris elster redsea lucia ramlethal lanternshrine thehunter ladymaria silky atelierroad chihiro skylight bunnyflock goldfishspring yinyangkoi nightrabbit deepbench jellies jellyhall firebutterflies blossomdragon stormdragon whitedragon crescentdragons fawn bluepiano cathedral greenrain redsamurai acheron jinwoo guts kokushibo itachi twob lucymoon levi thorfinn ainz albedo moonfan hibana yoruichi nelliel tsaritsa starequation fishwindow skywhales twinfox crimsoncourt goldenstare fallencaptain chainlightning neoncrosses redtorii dreamlittle whitekitsune velvetbunny burningshore shrineapproach lastfireworks lettersinwind tomori pumpkinwitch catpaw circlewitch fireflygrass autumntemple nightblossom spiral wetcrossing lanternrise meteorfall starsilhouette foxspring rainfox redleaffox goldfox shattered crystaldemon bluesky balcony androidsleep marblesteps lavenderhair lilybed streamfox redfield poolside phosphor olddesktop chrome2000 vapormall ink newsprint zengarden poster concrete neonnoir liquid hologram staratlas oldlibrary fallenkingdom".split(" "));
export const isNew = (t: Theme) => isLater(t.id) || NEW.has(t.id);
const ORDER = new Map([...NEW].map((id, i) => [id, i]));
/** Newest first: the higher, the more recent */
export const freshness = (t: Theme) => {
    if (!isLater(t.id)) return ORDER.has(t.id) ? NEW.size - ORDER.get(t.id)! : 0;
    place ??= new Map([...allRows().keys()].map((id, i, all) => [id, NEW.size + all.length - i]));
    return place.get(t.id) ?? 0;
};

/** Themes the person made. own.ts keeps this filled */
export const OWN: Theme[] = [];
/** Every one there is. This opens the long list, so it's only for pages that show it */
export const allThemes = () => [...OWN, ...THEMES, ...list ??= [...allRows().keys()].map(id => later(id)!)];

const BY = new Map(THEMES.map(x => [x.id, x]));
export const byId = (id: string) => BY.get(id) ?? OWN.find(x => x.id === id) ?? later(id) ?? BY.get(MOVED[id] ?? "fatal")!;
