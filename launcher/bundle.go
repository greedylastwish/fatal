package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
)

// engine is what this exe itself can do. It only goes up when an update can't work without
// a new exe, which should be close to never: the window, the themes and the Discord files
// all come from the bundle.
const engine = 1

// bundle is everything that updates: dist (Discord's half) and ui (this window). One is
// built into the exe. Newer ones are downloaded to Fatal's folder, so the exe stays the same file.
type bundle struct {
	fs.FS
	version, discord string
	thumbs           func() small
	blurry           func() map[string]bool
	close            func() error
}

func (b *bundle) file(name string) []byte {
	d, _ := fs.ReadFile(b.FS, name)
	return d
}

var current atomic.Pointer[bundle]

func files() *bundle {
	if b := current.Load(); b != nil {
		return b
	}
	b, err := open(embedded)
	if err != nil {
		panic(err) // the build left something out
	}
	current.CompareAndSwap(nil, b)
	return current.Load()
}

func open(from fs.FS) (*bundle, error) {
	bad := errors.New("That update has pieces missing, so it wasn't used")
	b := &bundle{FS: from, close: func() error { return nil }}
	var v struct {
		Version string `json:"version"`
	}
	if json.Unmarshal(b.file("ui/version.json"), &v) != nil || !plain.MatchString(v.Version) {
		return nil, bad
	}
	b.version = v.Version
	for _, n := range []string{"ui/index.html", "ui/discord.json", "dist/patcher.js", "dist/preload.js", "dist/renderer.css"} {
		if i, err := fs.Stat(from, n); err != nil || i.Size() == 0 {
			return nil, bad
		}
	}
	f, err := from.Open("dist/renderer.js")
	if err != nil {
		return nil, bad
	}
	defer f.Close()
	head, _ := io.ReadAll(io.LimitReader(f, 200))
	m := inFile.FindSubmatch(head)
	if m == nil {
		return nil, bad
	}
	b.discord = string(m[1])
	b.thumbs = sync.OnceValue(func() small { return readThumbs(b.file("dist/thumbs.bin")) })
	b.blurry = sync.OnceValue(func() map[string]bool {
		names := map[string]bool{}
		for _, n := range strings.Fields(string(b.file("ui/blurry.txt"))) {
			names[n] = true
		}
		return names
	})
	return b, nil
}

func openZip(path string) (*bundle, error) {
	z, err := zip.OpenReader(path)
	if err != nil {
		return nil, err
	}
	b, err := open(z)
	if err != nil {
		z.Close()
		return nil, err
	}
	b.close = z.Close
	return b, nil
}

func (l *launcher) bundles() string { return filepath.Join(l.data, "update") }

// newest switches to the newest downloaded bundle, if it beats the built-in one, and
// removes the others.
func (l *launcher) newest() {
	found, _ := filepath.Glob(filepath.Join(l.bundles(), "*.zip"))
	best, at := files(), ""
	for _, p := range found {
		b, err := openZip(p)
		if err != nil || compare(b.version, best.version) <= 0 {
			if err == nil {
				b.close()
			}
			continue
		}
		best.close()
		best, at = b, p
	}
	current.Store(best)
	for _, p := range found {
		if p != at {
			os.Remove(p)
		}
	}
}

// keep saves a downloaded bundle and switches to it.
func (l *launcher) keep(u *release, b []byte) error {
	z, err := zip.NewReader(bytes.NewReader(b), int64(len(b)))
	if err != nil {
		return errors.New("The download is damaged, so it wasn't used")
	}
	fresh, err := open(z)
	if err != nil {
		return err
	}
	if fresh.version != u.Version {
		return errors.New("The download is a different version than it says, so it wasn't used")
	}
	if err := os.MkdirAll(l.bundles(), 0o755); err != nil {
		return err
	}
	path := filepath.Join(l.bundles(), "fatal-"+fresh.version+".zip")
	if err := replace(path, b); err != nil {
		return errors.New("Couldn't save the update. Check that your drive has room and try again")
	}
	if fresh, err = openZip(path); err != nil {
		return err
	}
	current.Store(fresh) // the last one stays open until Fatal closes, in case the window still reads it
	return nil
}
