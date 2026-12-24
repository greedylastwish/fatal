package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// release is update.json. Launchers since 6.0 read the same file, so they can update to
// this one.
type release struct {
	Version string `json:"version"`
	File    string `json:"file"`
	Sum     string `json:"sha256"`
	Notes   string `json:"notes,omitempty"`
}

func compare(a, b string) int {
	x, y := strings.Split(a, "."), strings.Split(b, ".")
	for i := 0; i < 3; i++ {
		p, q := 0, 0
		if i < len(x) {
			p, _ = strconv.Atoi(x[i])
		}
		if i < len(y) {
			q, _ = strconv.Atoi(y[i])
		}
		if p != q {
			return p - q
		}
	}
	return 0
}

// A copy made for friends carries its update address at the very end of the file:
// the address, its length, then this mark.
const mark = "LUNARSRC"

func splitExe(b []byte) ([]byte, string) {
	if len(b) < 12 || string(b[len(b)-8:]) != mark {
		return b, ""
	}
	n := int(binary.LittleEndian.Uint32(b[len(b)-12:]))
	if n > 2000 || n > len(b)-12 {
		return b, ""
	}
	at := len(b) - 12 - n
	return b[:at], string(b[at : at+n])
}

func joinExe(body []byte, source string) []byte {
	out := append(bytes.Clone(body), source...)
	out = binary.LittleEndian.AppendUint32(out, uint32(len(source)))
	return append(out, mark...)
}

// where finds the update address: the person's own choice first, then the one in this exe.
func (l *launcher) where() string {
	me, err := os.Executable()
	if err != nil {
		return ""
	}
	os.Remove(me + ".old")
	if s, ok := l.prefs()["updates"].(string); ok {
		return s
	}
	b, err := os.ReadFile(me)
	if err != nil {
		return ""
	}
	_, s := splitExe(b)
	return s
}

var github = regexp.MustCompile(`^https://github\.com/([\w.-]+)/([\w.-]+?)(?:\.git)?/?$`)

func address(s string) (string, error) {
	s = strings.TrimSpace(s)
	if s == "" {
		return "", nil
	}
	if m := github.FindStringSubmatch(s); m != nil {
		return "https://github.com/" + m[1] + "/" + m[2] + "/releases/latest/download/update.json", nil
	}
	if u, err := url.Parse(s); err == nil && u.Scheme == "https" && u.Host != "" && strings.HasSuffix(u.Path, ".json") {
		return s, nil
	}
	return "", errors.New("Paste your GitHub page, such as https://github.com/you/lunar, or a link to an update.json")
}

func (l *launcher) setSource(s string) (string, error) {
	a, err := address(s)
	if err != nil {
		return "", err
	}
	l.mu.Lock()
	l.source, l.update = a, nil
	l.mu.Unlock()
	if err := l.prefer("updates", a); err != nil {
		return "", err
	}
	if a != "" && l.check() != nil {
		return "Saved. Nothing is there yet, so make a copy for friends and upload it", nil
	}
	return "Saved", nil
}

var web = &http.Client{Timeout: 5 * time.Minute, CheckRedirect: func(r *http.Request, via []*http.Request) error {
	if r.URL.Scheme != "https" || len(via) > 9 {
		return errors.New("that address isn't safe")
	}
	return nil
}}

func fetch(addr string, most int64) ([]byte, error) {
	r, err := web.Get(addr)
	if err != nil {
		return nil, errors.New("Couldn't reach the update page. Check your internet and try again")
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, errors.New("The update page has nothing there yet")
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, most+1))
	if err != nil {
		return nil, errors.New("Couldn't reach the update page. Check your internet and try again")
	}
	if int64(len(b)) > most {
		return nil, errors.New("That download is far too big")
	}
	return b, nil
}

func (l *launcher) newer() *release {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.update
}

var plain = regexp.MustCompile(`^\d+\.\d+\.\d+$`)

func (l *launcher) check() error {
	l.mu.Lock()
	from := l.source
	l.mu.Unlock()
	if from == "" {
		return errors.New("No update address is set yet")
	}
	b, err := fetch(from, 64<<10)
	if err != nil {
		return err
	}
	var u release
	if json.Unmarshal(b, &u) != nil || !plain.MatchString(u.Version) || u.File == "" || len(u.Sum) != 64 {
		return errors.New("The update page has something else on it")
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	l.update = nil
	if compare(u.Version, version) > 0 {
		u.File = filepath.Base(filepath.FromSlash(u.File)) // always from the same place as update.json
		l.update = &u
	}
	return nil
}

func (l *launcher) fetchUpdate() error {
	u := l.newer()
	if u == nil {
		return errors.New("You already have the newest launcher")
	}
	base, err := url.Parse(l.source)
	if err != nil {
		return err
	}
	l.say("Downloading launcher %s", u.Version)
	b, err := fetch(base.ResolveReference(&url.URL{Path: u.File}).String(), 200<<20)
	if err != nil {
		return err
	}
	sum := sha256.Sum256(b)
	if !strings.EqualFold(hex.EncodeToString(sum[:]), u.Sum) || !bytes.HasPrefix(b, []byte("MZ")) {
		return errors.New("The download is damaged or isn't the real one, so it wasn't used")
	}
	me, err := os.Executable()
	if err != nil {
		return err
	}
	return swap(me, b)
}

// swap puts the new launcher where this one is, starts it, and leaves.
func swap(me string, b []byte) error {
	fresh, old := me+".new", me+".old"
	cant := errors.New("Couldn't save the new launcher here. Move it to a folder such as Downloads and try again")
	if os.WriteFile(fresh, b, 0o755) != nil {
		return cant
	}
	os.Remove(old)
	if os.Rename(me, old) != nil {
		os.Remove(fresh)
		return cant
	}
	if os.Rename(fresh, me) != nil || exec.Command(me).Start() != nil {
		os.Remove(me)
		os.Rename(old, me)
		return cant
	}
	go func() { time.Sleep(1500 * time.Millisecond); os.Exit(0) }()
	return nil
}

// release makes the two files to upload: a clean copy of this exe that knows where to look
// for updates, and update.json.
func (l *launcher) release() (string, error) {
	if l.source == "" {
		return "", errors.New("Set an update address first, so your friends' copies know where to look")
	}
	me, err := os.Executable()
	if err != nil {
		return "", err
	}
	b, err := os.ReadFile(me)
	if err != nil {
		return "", err
	}
	body, _ := splitExe(b)
	out := joinExe(body, l.source)
	sum := sha256.Sum256(out)
	j, err := json.MarshalIndent(release{Version: version, File: "LunarClient.exe", Sum: hex.EncodeToString(sum[:])}, "", "  ")
	if err != nil {
		return "", err
	}
	dir := filepath.Join(l.data, "release")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	if err := replace(filepath.Join(dir, "LunarClient.exe"), out); err != nil {
		return "", err
	}
	return dir, replace(filepath.Join(dir, "update.json"), j)
}
