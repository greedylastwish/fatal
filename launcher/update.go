package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// home is where Fatal's own releases are.
const home = "https://github.com/greedylastwish/fatal/releases/latest/download/update.json"

// release is update.json. Needs is the engine an update wants, see bundle.go.
type release struct {
	Version string `json:"version"`
	File    string `json:"file"`
	Sum     string `json:"sha256"`
	Needs   int    `json:"needs,omitempty"`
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

var web = &http.Client{Timeout: 5 * time.Minute, CheckRedirect: func(r *http.Request, via []*http.Request) error {
	if r.URL.Scheme != "https" || len(via) > 9 {
		return errors.New("that address isn't safe")
	}
	return nil
}}

func fetch(addr string, most int64) ([]byte, error) {
	r, err := web.Get(addr)
	if err != nil {
		return nil, errors.New("Couldn't reach GitHub. Check your internet and try again")
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return nil, errors.New("There's no release on GitHub yet")
	}
	b, err := io.ReadAll(io.LimitReader(r.Body, most+1))
	if err != nil {
		return nil, errors.New("Couldn't reach GitHub. Check your internet and try again")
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
	b, err := fetch(l.source, 64<<10)
	if err != nil {
		return err
	}
	var u release
	if json.Unmarshal(b, &u) != nil || !plain.MatchString(u.Version) || u.File == "" || len(u.Sum) != 64 {
		return errors.New("The release on GitHub has something else in it")
	}
	l.mu.Lock()
	defer l.mu.Unlock()
	l.update = nil
	if compare(u.Version, files().version) > 0 {
		u.File = filepath.Base(filepath.FromSlash(u.File)) // always from the same place as update.json
		l.update = &u
	}
	return nil
}

// fetchUpdate downloads the new bundle and switches to it, then puts its Discord half in
// Discord if Fatal is there. This exe isn't touched.
func (l *launcher) fetchUpdate() error {
	u := l.newer()
	if u == nil {
		return errors.New("You already have the newest Fatal")
	}
	if u.Needs > engine {
		return errors.New("This one is too big a change for your Fatal.exe. Download it again from GitHub, just this once")
	}
	base, err := url.Parse(l.source)
	if err != nil {
		return err
	}
	l.say("Downloading Fatal %s", u.Version)
	b, err := fetch(base.ResolveReference(&url.URL{Path: u.File}).String(), 200<<20)
	if err != nil {
		return err
	}
	sum := sha256.Sum256(b)
	if !strings.EqualFold(hex.EncodeToString(sum[:]), u.Sum) {
		return errors.New("The download is damaged or isn't the real one, so it wasn't used")
	}
	if err := l.keep(u, b); err != nil {
		return err
	}
	l.mu.Lock()
	l.update = nil
	l.mu.Unlock()
	if l.discordStatus() == "lunar" && compare(files().discord, l.installed()) > 0 {
		return l.quietly("discord", true, l.installDiscord)
	}
	return nil
}
