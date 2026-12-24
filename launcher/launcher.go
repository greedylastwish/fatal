package main

import (
	"archive/zip"
	"bytes"
	"crypto/rand"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
)

type launcher struct {
	discordRoot, data string
	key, host         string
	source            string // where updates come from

	busy    sync.Mutex // one change at a time
	mu      sync.Mutex // guards what follows
	log     []string
	clients map[chan string]bool
	left    time.Time // when the last window went away
	update  *release
}

type object = map[string]any

func (l *launcher) say(format string, a ...any) {
	line := time.Now().Format("15:04:05") + "  " + fmt.Sprintf(format, a...)
	l.mu.Lock()
	defer l.mu.Unlock()
	l.log = append(l.log, line)
	if len(l.log) > 300 {
		l.log = l.log[len(l.log)-300:]
	}
	for c := range l.clients {
		select {
		case c <- line:
		default:
		}
	}
}

// ───────────── what's on this PC ─────────────

func (l *launcher) target() (discord, error) {
	res := newest(l.discordRoot)
	if res == "" {
		return discord{}, errors.New("Regular Discord isn't installed. Get it from discord.com, then come back")
	}
	return discord{res, l.data}, nil
}

func (l *launcher) discordStatus() string {
	d, err := l.target()
	if err != nil {
		return "nodiscord"
	}
	return d.state()
}

var inFile = regexp.MustCompile(`(?:Fatal|Lunar) (\d+\.\d+\.\d+)`)

// installed reads the version of the Discord files on disk from their first line.
func (l *launcher) installed() string {
	f, err := os.Open(filepath.Join(l.data, "dist", "renderer.js"))
	if err != nil {
		return ""
	}
	defer f.Close()
	b := make([]byte, 200)
	n, _ := f.Read(b)
	if m := inFile.FindSubmatch(b[:n]); m != nil {
		return string(m[1])
	}
	return ""
}

func readObject(path string) object {
	o := object{}
	if b, err := os.ReadFile(path); err == nil {
		json.Unmarshal(b, &o)
	}
	if o == nil {
		o = object{}
	}
	return o
}
func (l *launcher) settingsFile() string { return filepath.Join(l.data, "settings", "settings.json") }
func (l *launcher) prefs() object        { return readObject(filepath.Join(l.data, "launcher.json")) }
func (l *launcher) prefer(k string, v any) error {
	p := l.prefs()
	p[k] = v
	b, err := json.MarshalIndent(p, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(l.data, 0o755); err != nil {
		return err
	}
	return replace(filepath.Join(l.data, "launcher.json"), b)
}

var kinds = map[string]string{".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm"}

type picture struct {
	File string `json:"file"`
	Name string `json:"name"`
	Size int64  `json:"size"`
}

// blurry names the backgrounds Fatal used to have that were too small to look good. Discord's half moves them aside.
var blurry = sync.OnceValue(func() map[string]bool {
	b, _ := embedded.ReadFile("ui/blurry.txt")
	names := map[string]bool{}
	for _, n := range strings.Fields(string(b)) {
		names[n] = true
	}
	return names
})

type small struct {
	data []byte
	at   map[string][2]int
}

// thumbs are small previews of every theme's background, in one file: a length, a JSON index, then the pictures.
var thumbs = sync.OnceValue(func() (s small) {
	b, _ := embedded.ReadFile("dist/thumbs.bin")
	if len(b) < 4 {
		return
	}
	n := 4 + int(binary.LittleEndian.Uint32(b))
	if n > len(b) || json.Unmarshal(b[4:n], &s.at) != nil {
		return small{}
	}
	s.data = b[n:]
	return
})

// pictures lists the backgrounds. The downloads folder holds smaller originals.
func (l *launcher) pictures() []picture {
	list := []picture{}
	for _, sub := range []string{"", "downloads"} {
		files, _ := os.ReadDir(filepath.Join(l.data, "backgrounds", sub))
		for _, f := range files {
			ext := strings.ToLower(filepath.Ext(f.Name()))
			i, err := f.Info()
			if kinds[ext] == "" || f.IsDir() || err != nil {
				continue
			}
			name := f.Name()[:len(f.Name())-len(ext)]
			if blurry()[name] {
				continue
			}
			if sub != "" {
				dup := false
				for _, p := range list {
					dup = dup || p.Name == name
				}
				if dup {
					continue
				}
			}
			list = append(list, picture{filepath.ToSlash(filepath.Join(sub, f.Name())), name, i.Size()})
		}
	}
	return list
}

func size(dir string) (n int64) {
	filepath.Walk(dir, func(_ string, i os.FileInfo, err error) error {
		if err == nil && !i.IsDir() {
			n += i.Size()
		}
		return nil
	})
	return
}

type saved struct {
	Name string `json:"name"`
	Size int64  `json:"size"`
	Time int64  `json:"time"`
}

func (l *launcher) backups() []saved {
	list := []saved{}
	files, _ := os.ReadDir(filepath.Join(l.data, "backups"))
	for _, f := range files {
		if i, err := f.Info(); err == nil && filepath.Ext(f.Name()) == ".zip" {
			list = append(list, saved{f.Name(), i.Size(), i.ModTime().UnixMilli()})
		}
	}
	sort.Slice(list, func(a, b int) bool { return list[a].Time > list[b].Time })
	return list
}

func (l *launcher) state() object {
	set, on := readObject(l.settingsFile()), object{}
	plugins, _ := set["plugins"].(object)
	for n, v := range plugins {
		if p, ok := v.(object); ok {
			if e, ok := p["enabled"].(bool); ok {
				on[n] = e
			}
		}
	}
	look, _ := plugins["LunarThemes"].(object)
	have := l.installed()
	s := object{
		"launcher": version, "update": l.newer(), "updates": l.source,
		"version": discordVersion, "installed": have, "older": have != "" && compare(have, discordVersion) > 0,
		"fresh": have == "", "off": set["lunarStart"] == "off" || !exists(l.settingsFile()), "status": "nodiscord", "discord": "",
		"running": running("discord"), "memory": memory("discord"),
		"theme": look["theme"], "backdrop": look["backdrop"], "plugins": on,
		"archive": size(filepath.Join(l.data, "archive")), "disk": size(l.data),
		"pictures": l.pictures(), "backups": l.backups(), "data": l.data, "look": l.prefs()["look"], "sets": l.prefs()["sets"], "stars": l.prefs()["stars"], "own": look["own"],
		"music": musicLeft(), "musicOpen": running("spotify"), "tune": l.tune(look),
	}
	if d, err := l.target(); err == nil {
		s["status"], s["discord"] = d.state(), strings.TrimPrefix(filepath.Base(filepath.Dir(d.res)), "app-")
	}
	l.mu.Lock()
	s["log"] = append([]string{}, l.log...)
	l.mu.Unlock()
	return s
}

func (l *launcher) health() []object {
	list := []object{}
	add := func(app, name string, ok bool, good, bad string) {
		text := good
		if !ok {
			text = bad
		}
		list = append(list, object{"app": app, "name": name, "ok": ok, "text": text})
	}
	d, err := l.target()
	add("Discord", "Discord", err == nil, "Regular Discord is installed", "Regular Discord isn't installed")
	if err == nil {
		st := d.state()
		why := map[string]string{"clean": "Discord is set to start without Fatal. Press Repair", "broken": "Discord's files look damaged. Reinstall it", "ember": "Ember is still installed. Press Repair to replace it"}[st]
		if why == "" {
			why = "Another client mod is loaded. Press Repair to replace it"
		}
		add("Discord", "Fatal's loader", st == "lunar", "Discord is set to start Fatal", why)
		same := true
		files, _ := embedded.ReadDir("dist")
		for _, f := range files {
			a, _ := embedded.ReadFile("dist/" + f.Name())
			b, err := os.ReadFile(filepath.Join(l.data, "dist", f.Name()))
			if filepath.Ext(f.Name()) == ".mp4" && len(b) > len(a)-1<<16 && len(b) < len(a)+1<<16 {
				continue // Windows tools tag films, which changes them by a few bytes
			}
			same = same && err == nil && bytes.Equal(a, b)
		}
		add("Discord", "Fatal's files", same, "All of them match version "+discordVersion, "Some are missing or from another version")
		if st == "lunar" {
			add("Discord", "Discord's own copy", exists(d.orig()), "The original is kept safe, so uninstalling works", "The original is missing. Reinstall Discord to fix it")
		}
	}
	if b, err := os.ReadFile(l.settingsFile()); err == nil {
		add("Discord", "Your settings", json.Valid(b), "They read fine", "The settings file is damaged. Restore a backup")
	}
	test := filepath.Join(l.data, ".check")
	os.MkdirAll(l.data, 0o755)
	err = os.WriteFile(test, nil, 0o644)
	os.Remove(test)
	add("Fatal", "Saving", err == nil, "Fatal can save in its folder", "Fatal can't write to its folder")
	return list
}

// ───────────── changing things ─────────────

// quietly closes the app if it's open, makes the change, and opens it again.
func (l *launcher) quietly(app string, open bool, change func() error) error {
	name := map[string]string{"discord": "Discord", "spotify": "Spotify"}[app]
	was := running(app)
	if was {
		l.say("Closing %s", name)
		if !stop(app) {
			return fmt.Errorf("%s wouldn't close. Close it yourself, then try again", name)
		}
	}
	var err error
	if change != nil {
		err = change()
	}
	if was || open && err == nil {
		l.say("Starting %s", name)
		if e := start(app, l.discordRoot); e != nil && err == nil {
			err = fmt.Errorf("%s couldn't be started. Open it yourself", name)
		}
	}
	return err
}

func (l *launcher) installDiscord() error {
	d, err := l.target()
	if err != nil {
		return err
	}
	l.say("Installing Fatal %s in Discord", discordVersion)
	tidy()
	if l.installed() != "" {
		if name, err := l.backup(); err == nil {
			l.say("Backed up your settings as %s", name)
		}
	}
	l.nearbyPack()
	if err := l.addPictures(); err != nil {
		l.say("Some backgrounds couldn't be added: %v", err)
	}
	if err := d.install(); err != nil {
		return err
	}
	l.freshen()
	return nil
}

// freshen updates the copies of this program that desktop shortcuts run, so none of them
// can bring an older Fatal back.
func (l *launcher) freshen() {
	me, err := os.Executable()
	if err != nil {
		return
	}
	for _, p := range []string{filepath.Join(l.data, "Lunar Client.exe"), filepath.Join(l.data, "Fatal.exe")} {
		if exists(p) && !strings.EqualFold(p, me) {
			if b, err := os.ReadFile(me); err == nil {
				replace(p, b)
			}
		}
	}
}

func (l *launcher) uninstallDiscord() error {
	d, err := l.target()
	if err != nil {
		return err
	}
	l.say("Uninstalling Fatal from Discord")
	return d.uninstall()
}

type request struct {
	App     string          `json:"app"`
	Name    string          `json:"name"`
	What    string          `json:"what"`
	Theme   string          `json:"theme"`
	Picture bool            `json:"picture"`
	Plugins map[string]bool `json:"plugins"`
	Value   json.RawMessage `json:"value"`
	Tune    object          `json:"tune"`
	file    io.Reader
	exits   bool
}

func (l *launcher) do(name string, r request) (string, error) {
	switch name {
	case "install":
		if have := l.installed(); have != "" && compare(have, discordVersion) > 0 {
			return "", fmt.Errorf("Your launcher is outdated. Fatal %s is installed in Discord and this launcher only has %s", have, discordVersion)
		}
		return "Fatal is installed in Discord", l.quietly("discord", true, l.installDiscord)
	case "uninstall":
		return "Fatal is out of Discord. Everything you saved is still here", l.quietly("discord", false, l.uninstallDiscord)
	case "music":
		return "Spotify is back to normal", l.quietly("spotify", false, func() error {
			l.say("Taking Fatal out of Spotify")
			return musicRestore()
		})
	case "restart", "stop":
		if r.App != "discord" {
			return "", errors.New("Not something Fatal can do")
		}
		title := strings.ToUpper(r.App[:1]) + r.App[1:]
		if name == "restart" {
			return title + " is starting", l.quietly(r.App, true, nil)
		}
		l.say("Closing %s", title)
		if !stop(r.App) {
			return "", errors.New(title + " wouldn't close")
		}
		return title + " is closed", nil
	case "apply":
		return "Your changes are in", l.apply(r)
	case "backup":
		name, err := l.backup()
		if err == nil {
			l.say("Made a backup: %s", name)
		}
		return "Backup saved", err
	case "restore":
		return "Your backup is back in place", l.quietly("discord", false, func() error {
			l.say("Restoring %s", r.Name)
			return l.restore(r.Name)
		})
	case "open":
		dir := map[string]string{"data": l.data, "backgrounds": filepath.Join(l.data, "backgrounds"), "backups": filepath.Join(l.data, "backups")}[r.What]
		if dir == "" {
			return "", errors.New("Not something Fatal can do")
		}
		os.MkdirAll(dir, 0o755)
		return "", shell(dir)
	case "keep":
		// Saved plugin sets and favorite themes
		if r.What != "sets" && r.What != "stars" || len(r.Value) > 1<<18 || !json.Valid(r.Value) {
			return "", errors.New("That couldn't be saved")
		}
		return "", l.prefer(r.What, r.Value)
	case "look":
		return "", l.prefer("look", r.Name)
	case "shortcut":
		if r.App != "discord" {
			return "", errors.New("Not something Fatal can do")
		}
		return "Added to your desktop. Open it from there and Fatal survives updates", l.shortcut(r.App)
	case "pack":
		dir, err := l.makePack()
		if err != nil {
			return "", err
		}
		return "Ready. Send your friend that zip along with Fatal.exe", shell(dir)
	case "upload":
		if strings.EqualFold(filepath.Ext(r.Name), ".zip") {
			return l.uploadPack(r.file)
		}
		return "Added. It shows up in Discord after a restart", l.upload(r.Name, r.file)
	case "source":
		return l.setSource(r.Name)
	case "check":
		if err := l.check(); err != nil {
			return "", err
		}
		if u := l.newer(); u != nil {
			return "Version " + u.Version + " is out", nil
		}
		return "You have the newest launcher", nil
	case "update":
		return "Starting the new launcher", l.fetchUpdate()
	case "release":
		dir, err := l.release()
		if err != nil {
			return "", err
		}
		return "Ready. Upload both files from that folder", shell(dir)
	}
	return "", errors.New("Not something Fatal can do")
}

// apply saves choices, and restarts Discord if it was open.
func (l *launcher) apply(r request) error {
	if r.Theme != "" || len(r.Plugins) > 0 || len(r.Tune) > 0 {
		if err := l.quietly("discord", false, func() error {
			l.say("Saving your choices for Discord")
			return l.change(r.Theme, r.Picture, r.Plugins, r.Tune)
		}); err != nil {
			return err
		}
	}
	return nil
}

// pictureFile turns a listed background into its path. Anything not listed gives "".
func (l *launcher) pictureFile(name string) string {
	for _, p := range l.pictures() {
		if p.File == name {
			return filepath.Join(l.data, "backgrounds", filepath.FromSlash(name))
		}
	}
	return ""
}

var plainWord = regexp.MustCompile(`^[a-z]{3,12}$`)

// tunes are the looks this window can change, with their limits.
var tunes = map[string][2]float64{"clear": {0, 100}, "dim": {0, 90}, "blur": {0, 40}, "frameWidth": {1, 6}, "frameSpeed": {2, 30}, "lineAlpha": {0, 100}}

// tune is how Discord looks beyond its theme, so this window can look the same.
func (l *launcher) tune(look object) object {
	o := object{}
	for _, k := range []string{"clear", "dim", "blur", "frame", "frameWidth", "frameSpeed", "lineAlpha", "lineColors", "boxColors", "textColor", "linkColor", "layout", "fonts", "wall", "walls", "fit", "plain"} {
		if v, ok := look[k]; ok {
			o[k] = v
		}
	}
	return o
}

// change edits only the settings it's asked to and leaves the rest as they are.
func (l *launcher) change(theme string, own bool, plugins map[string]bool, tune object) error {
	path := l.settingsFile()
	set := object{}
	if b, err := os.ReadFile(path); err == nil {
		if json.Unmarshal(b, &set) != nil || set == nil {
			return errors.New("Your settings file is damaged. Restore a backup first")
		}
	} else {
		// New here: everything starts off.
		set["lunarStart"], set["lunarVersion"] = "off", "6.0"
	}
	sub := func(o object, k string) object {
		v, ok := o[k].(object)
		if !ok {
			v = object{}
			o[k] = v
		}
		return v
	}
	all := sub(set, "plugins")
	if theme != "" {
		t := sub(all, "LunarThemes")
		t["theme"], t["enabled"] = theme, true
		// Picking a theme means wanting to see it
		t["plain"] = false
		if own {
			t["backdrop"] = "own"
		}
	}
	for k, v := range tune {
		if n, ok := v.(float64); ok && tunes[k] != [2]float64{} {
			sub(all, "LunarThemes")[k] = max(tunes[k][0], min(n, tunes[k][1]))
		} else if on, ok := v.(bool); ok && k == "plain" {
			sub(all, "LunarThemes")[k] = on
		} else if k == "frame" && plainWord.MatchString(fmt.Sprint(v)) {
			sub(all, "LunarThemes")[k] = v
		}
	}
	for n, on := range plugins {
		sub(all, n)["enabled"] = on
	}
	b, err := json.MarshalIndent(set, "", "    ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	return replace(path, b)
}

var backedUp = []string{"settings.json", "quickCss.css", "native-settings.json"}

// backup keeps Discord's settings.
func (l *launcher) backup() (string, error) {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	put := func(name, path string) error {
		c, err := os.ReadFile(path)
		if err != nil {
			return nil // not everyone has every file
		}
		w, err := z.Create(name)
		if err == nil {
			_, err = w.Write(c)
		}
		return err
	}
	for _, n := range backedUp {
		if err := put(n, filepath.Join(l.data, "settings", n)); err != nil {
			return "", err
		}
	}
	if err := z.Close(); err != nil {
		return "", err
	}
	dir := filepath.Join(l.data, "backups")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	name := "Fatal " + time.Now().Format("2006-01-02 15-04-05") + ".zip"
	return name, replace(filepath.Join(dir, name), b.Bytes())
}

func (l *launcher) restore(name string) error {
	if name != filepath.Base(name) || filepath.Ext(name) != ".zip" {
		return errors.New("That isn't a backup")
	}
	z, err := zip.OpenReader(filepath.Join(l.data, "backups", name))
	if err != nil {
		return errors.New("That backup can't be opened")
	}
	defer z.Close()
	type out struct {
		path string
		b    []byte
	}
	var files []out
	for _, f := range z.File {
		path := ""
		for _, n := range backedUp {
			if f.Name == n {
				path = filepath.Join(l.data, "settings", n)
			}
		}
		if path == "" {
			continue
		}
		r, err := f.Open()
		if err != nil {
			return errors.New("That backup is damaged")
		}
		b, err := io.ReadAll(io.LimitReader(r, 20<<20))
		r.Close()
		if err != nil || strings.HasSuffix(f.Name, ".json") && !json.Valid(b) {
			return errors.New("That backup is damaged")
		}
		files = append(files, out{path, b})
	}
	for _, f := range files {
		if err := os.MkdirAll(filepath.Dir(f.path), 0o755); err != nil {
			return err
		}
		if err := replace(f.path, f.b); err != nil {
			return err
		}
	}
	return nil
}

// addPictures puts in the backgrounds that come with Fatal, unless one by that name is there.
func (l *launcher) addPictures() error {
	dir := filepath.Join(l.data, "backgrounds")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	have := map[string]bool{}
	for _, p := range l.pictures() {
		have[p.Name] = true
	}
	files, err := embedded.ReadDir("ui/pictures")
	if err != nil {
		return err
	}
	for _, f := range files {
		if have[strings.TrimSuffix(f.Name(), filepath.Ext(f.Name()))] {
			continue
		}
		b, err := embedded.ReadFile("ui/pictures/" + f.Name())
		if err != nil {
			return err
		}
		if err := replace(filepath.Join(dir, f.Name()), b); err != nil {
			return err
		}
		have[strings.TrimSuffix(f.Name(), filepath.Ext(f.Name()))] = true
	}
	// Discord fetches the rest from these links. Lines someone changed stay as they are.
	file := filepath.Join(dir, "links.txt")
	old, _ := os.ReadFile(file)
	text := strings.TrimRight(string(old), "\r\n")
	list, _ := embedded.ReadFile("ui/links.txt")
	for _, line := range strings.Split(strings.TrimSpace(string(list)), "\n") {
		name := strings.Fields(line)[0]
		if !have[name] && !regexp.MustCompile(`(?m)^`+regexp.QuoteMeta(name)+`\s`).MatchString(text) {
			text = strings.TrimLeft(text+"\n"+strings.TrimSpace(line), "\n")
		}
	}
	if text+"\n" == string(old) || text == "" {
		return nil
	}
	return replace(file, []byte(text+"\n"))
}

var unfriendly = regexp.MustCompile(`[^\p{L}\p{N}_-]+`)

func (l *launcher) upload(name string, r io.Reader) error {
	base := filepath.Base(strings.ReplaceAll(name, `\`, "/"))
	ext := strings.ToLower(filepath.Ext(base))
	stem := strings.Trim(unfriendly.ReplaceAllString(strings.TrimSuffix(base, filepath.Ext(base)), "-"), "-")
	if kinds[ext] == "" || stem == "" || r == nil {
		return errors.New("Pick a picture, GIF, MP4 or WebM")
	}
	const most = 200 << 20
	b, err := io.ReadAll(io.LimitReader(r, most+1))
	if err != nil {
		return err
	}
	if len(b) > most {
		return errors.New("That file is over 200 MB")
	}
	dir := filepath.Join(l.data, "backgrounds")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	l.say("Added the background %s", stem+ext)
	return replace(filepath.Join(dir, stem+ext), b)
}

// ───────────── the window ─────────────

func newKey() string {
	b := make([]byte, 16)
	rand.Read(b)
	return hex.EncodeToString(b)
}

func (l *launcher) load() {
	l.clients = map[chan string]bool{}
	l.source = l.where()
}

func (l *launcher) run() error {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return err
	}
	l.load()
	l.key, l.host = newKey(), ln.Addr().String()
	l.left = time.Now().Add(25 * time.Second) // time for the window to open
	l.say("Fatal %s is ready", version)
	if musicLeft() && !running("spotify") {
		if err := musicRestore(); err != nil {
			l.say("Spotify couldn't be put back: %v", err)
		} else {
			l.say("Fatal is out of Spotify, which is back to normal")
		}
	}
	go func() {
		time.Sleep(2 * time.Second)
		if l.source != "" && l.check() == nil {
			if u := l.newer(); u != nil {
				l.say("Your launcher is outdated. %s is out", u.Version)
			}
		}
	}()
	go http.Serve(ln, l)
	if err := openWindow("http://" + l.host + "/?k=" + l.key); err != nil {
		return err
	}
	for {
		time.Sleep(time.Second)
		l.mu.Lock()
		gone := len(l.clients) == 0 && time.Since(l.left) > 5*time.Second
		l.mu.Unlock()
		if gone && l.busy.TryLock() { // never quit halfway through a change
			return nil
		}
	}
}

func (l *launcher) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	head := w.Header()
	head.Set("X-Content-Type-Options", "nosniff")
	head.Set("Referrer-Policy", "no-referrer")
	head.Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-ancestors 'none'")
	if r.Host != l.host { // another site pointing its name at this PC
		http.Error(w, "not here", http.StatusForbidden)
		return
	}
	if r.URL.Path == "/" && r.URL.Query().Get("k") == l.key {
		http.SetCookie(w, &http.Cookie{Name: "lunar", Value: l.key, Path: "/", HttpOnly: true, SameSite: http.SameSiteStrictMode})
		http.Redirect(w, r, "/", http.StatusFound)
		return
	}
	if c, err := r.Cookie("lunar"); err != nil || c.Value != l.key {
		http.Error(w, "Open Fatal again to use this window.", http.StatusForbidden)
		return
	}
	reply := func(v any) {
		head.Set("Content-Type", "application/json")
		head.Set("Cache-Control", "no-store")
		json.NewEncoder(w).Encode(v)
	}
	page := func(name, kind string) {
		b, _ := embedded.ReadFile("ui/" + name)
		head.Set("Content-Type", kind)
		head.Set("Cache-Control", "no-store")
		w.Write(b)
	}
	switch p := r.URL.Path; {
	case p == "/":
		page("index.html", "text/html; charset=utf-8")
	case p == "/fatal.mp4":
		b, _ := embedded.ReadFile("ui/pictures/fatalmoon.mp4")
		head.Set("Content-Type", "video/mp4")
		http.ServeContent(w, r, "fatal.mp4", time.Time{}, bytes.NewReader(b))
	case p == "/catalog":
		page("discord.json", "application/json")
	case p == "/state":
		reply(l.state())
	case p == "/health":
		reply(l.health())
	case p == "/events":
		l.events(w, r)
	case strings.HasPrefix(p, "/thumb/"):
		if at, ok := thumbs().at[strings.TrimPrefix(p, "/thumb/")]; ok {
			head.Set("Content-Type", "image/webp")
			head.Set("Cache-Control", "max-age=3600")
			w.Write(thumbs().data[at[0] : at[0]+at[1]])
			return
		}
		http.NotFound(w, r)
	case strings.HasPrefix(p, "/picture/"):
		if f := l.pictureFile(strings.TrimPrefix(p, "/picture/")); f != "" {
			head.Set("Content-Type", kinds[strings.ToLower(filepath.Ext(f))])
			http.ServeFile(w, r, f)
			return
		}
		http.NotFound(w, r)
	case strings.HasPrefix(p, "/do/") && r.Method == http.MethodPost && r.Header.Get("Origin") == "http://"+l.host:
		if !l.busy.TryLock() {
			reply(object{"error": "Still working on the last thing"})
			return
		}
		defer l.busy.Unlock()
		name := strings.TrimPrefix(p, "/do/")
		var q request
		if name == "upload" {
			q.Name, q.file = r.URL.Query().Get("name"), r.Body
		} else if err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&q); err != nil {
			reply(object{"error": "Not something Fatal can do"})
			return
		}
		text, err := l.do(name, q)
		if err != nil {
			l.say("That didn't work: %v", err)
			reply(object{"error": strings.ReplaceAll(err.Error(), "\n", ". "), "state": l.state()})
			return
		}
		if text != "" {
			l.say("%s", text)
		}
		reply(object{"text": text, "state": l.state()})
	default:
		http.NotFound(w, r)
	}
}

func (l *launcher) events(w http.ResponseWriter, r *http.Request) {
	flush, ok := w.(http.Flusher)
	if !ok {
		return
	}
	c := make(chan string, 50)
	l.mu.Lock()
	l.clients[c] = true
	l.mu.Unlock()
	defer func() {
		l.mu.Lock()
		delete(l.clients, c)
		l.left = time.Now()
		l.mu.Unlock()
	}()
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-store")
	tick := time.NewTicker(3 * time.Second)
	defer tick.Stop()
	live := func() {
		b, _ := json.Marshal(object{"running": running("discord"), "memory": memory("discord"), "update": l.newer()})
		fmt.Fprintf(w, "event: live\ndata: %s\n\n", b)
		flush.Flush()
	}
	live()
	for {
		select {
		case <-r.Context().Done():
			return
		case line := <-c:
			b, _ := json.Marshal(line)
			fmt.Fprintf(w, "event: log\ndata: %s\n\n", b)
			flush.Flush()
		case <-tick.C:
			live()
		}
	}
}
