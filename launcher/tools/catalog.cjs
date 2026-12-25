// Writes ui/discord.json from the Discord source, and puts the preview and outline styles in ui/index.html.
// node tools/catalog.cjs <Discord source folder> <esbuild folder>
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const src = path.resolve(process.argv[2]), es = require(path.resolve(process.argv[3])), T = src + "/src/plugins/lunarThemes/";
const load = f => { const { outputFiles: [o] } = es.buildSync({ entryPoints: [f], bundle: true, format: "cjs", write: false, external: ["@api/*", "@webpack/*"], alias: { "@utils": src + "/src/utils" } }); const m = { exports: {} }; new Function("module", "exports", "require", o.text)(m, m.exports, require); return m.exports; };
const { allThemes, kindOf, isNew, spot, smallOf, MOVED } = load(T + "themes.ts"), { GONE } = load(T + "gone.data.ts"), { trim } = load(T + "css.ts"), { scene } = load(T + "scenes.ts"), { MOTIFS } = load(src + "/src/utils/lunarMotifs.ts"), { tagsOf, SAME, factsOf, SELECTORS } = load(T + "tags.ts");
const NAMES = { streak: "falling light", bit: "ones and zeros", flake: "snowflakes", lily: "lilies", leaf: "leaves", maple: "maple leaves", torii: "gates", cross: "crosses", fish: "fish", berry: "strawberries", butterfly: "butterflies", candy: "sweets" };
const old = JSON.parse(fs.readFileSync(root + "/ui/discord.json"));
const themes = allThemes().map(t => ({ id: t.id, t: tagsOf(t, {}), v: SELECTORS.map(s => s.of(factsOf(t), t)), n: t.name, e: MOTIFS[t.mark], g: t.group, d: t.blurb, a: t.accent, s: t.surface, x: t.text, m: t.muted, p: t.picture, k: kindOf(t), l: t.light ? 1 : undefined, y: t.layout, f: t.font, z: t.select, r: [...new Set(t.drift[0])].filter(g => g !== "dot").map(g => NAMES[g] ?? g + (/sh$/.test(g) ? "es" : "s")).join(", ") || undefined, c: t.trim === "none" ? undefined : trim(t), w: isNew(t) ? 1 : undefined, o: spot(t.id) }));
const plugins = process.env.PLUGINS ? JSON.parse(fs.readFileSync(process.env.PLUGINS)) : old.plugins;
fs.writeFileSync(root + "/ui/discord.json", JSON.stringify({ plugins, themes, moved: { ...MOVED, ...Object.fromEntries(GONE.split(" ").flatMap(g => { const [to, ids] = g.split(":"); return ids.split(",").map(id => [id, to]); })) }, same: SAME, selects: SELECTORS.map(s => [s.label, s.order, s.after ? SELECTORS.findIndex(x => x.id === s.after) : undefined]), scene: "data:image/webp;base64," + fs.readFileSync(root + "/ui/scene.webp", "base64") }));
fs.writeFileSync(root + "/ui/moving.txt", allThemes().map(t => {
    const at = t.picture && smallOf(t.picture) || "", m = /^https:\/\/motionbgs\.com\/i\/c\/546x308\/media\/(.+)\.jpg$/.exec(at), k = /^https:\/\/(?:konachan\.net|files\.(y)ande\.re)\/(\w+\/\w+)\/Fatal\.jpg$/.exec(at);
    const a = /^https:\/\/images(\d?)\.alphacoders\.com\/(\d+)\/.+\.(\w+)$/.exec(at);
    const i = /^https:\/\/i\.pinimg\.com\/736x\/([\w/]+)\.jpg$/.exec(at);
    const g = /^https:\/\/shared\.fastly\.steamstatic\.com\/store_item_assets\/steam\/apps\/([\w/]+)\.600x338\.jpg$/.exec(at);
    const b = /^https:\/\/safebooru\.org\/samples\/(\d+)\/sample_(\w+)\.jpg$/.exec(at);
    return m ? m[1] : k ? `${k[1] ?? "k"}${t.picture.slice(2)}/${k[2]}` : i ? `i${t.picture.slice(2)}/${i[1]}` : a ? `a${t.picture.slice(2)}/${a[1] || 0}/${a[2]}/${a[3]}` : g ? `g${t.picture.slice(2)}/${g[1]}` : b && `s${t.picture.slice(2)}/${b[1]}/${b[2]}`;
}).filter(Boolean).join("\n") + "\n"); // where the previews of the moving ones are
const page = root + "/ui/index.html", css = fs.readFileSync(T + "stage.css", "utf8").replace(/\/\*.*?\*\//gs, "").replace(/\n+/g, "\n").trim();
fs.writeFileSync(page, fs.readFileSync(page, "utf8").replace(/\/\* FRAMES \*\/[\s\S]*?\/\* END FRAMES \*\//, () => `/* FRAMES */\n${fs.readFileSync(T + "frames.css", "utf8").replace(/\/\*.*?\*\//gs, "").replace(/\n+/g, "\n").trim()}\n/* END FRAMES */`).replace(/\/\*FRAMES\*\/.*?\/\*\*\//, () => `/*FRAMES*/${JSON.stringify(load(T + "frames.ts").FRAMES)}/**/`).replace(/\/\* STAGE \*\/[\s\S]*?<\/style>/, () => `/* STAGE */\n${css}\n</style>`));
console.log(plugins.length, "plugins,", themes.length, "themes");
