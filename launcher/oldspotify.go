package main

// Fatal used to work in Spotify too. This only puts Spotify back the way it was, for anyone who still has that.

import (
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

var (
	musicDir  = filepath.Join(os.Getenv("APPDATA"), "Spotify")
	musicHome = filepath.Join(os.Getenv("APPDATA"), "LunarSpotify")
	musicVer  = regexp.MustCompile(`(?m)^ProductVersion=(\S+)`)
)

func musicPage() string { return filepath.Join(musicDir, "Apps", "xpui") }
func musicFile() string { return filepath.Join(musicDir, "Apps", "xpui.spa") }

// musicLeft says whether Fatal's files are still inside Spotify.
func musicLeft() bool {
	var m struct {
		Lunar string `json:"lunar"`
	}
	b, err := os.ReadFile(filepath.Join(musicPage(), "lunar", "install.json"))
	return err == nil && json.Unmarshal(b, &m) == nil && m.Lunar != ""
}

// musicOriginal finds the untouched interface file for the Spotify that's installed.
func musicOriginal() (string, error) {
	if exists(musicFile()) {
		return musicFile(), nil
	}
	v := "unknown"
	b, _ := os.ReadFile(filepath.Join(musicDir, "crash_reporter.cfg"))
	if m := musicVer.FindSubmatch(b); m != nil {
		v = string(m[1])
	}
	kept := filepath.Join(musicHome, "backup", "xpui.spa")
	if b, err := os.ReadFile(kept + ".version"); err == nil && string(b) == v && exists(kept) {
		return kept, nil
	}
	dir := filepath.Join(os.Getenv("APPDATA"), "spicetify")
	b, _ = os.ReadFile(filepath.Join(dir, "config-xpui.ini"))
	if m := regexp.MustCompile(`(?m)^version\s*=\s*(\S+)`).FindSubmatch(b); m != nil && (string(m[1]) == v || strings.HasPrefix(string(m[1]), v+".")) {
		if p := filepath.Join(dir, "Backup", "xpui.spa"); exists(p) {
			return p, nil
		}
	}
	return "", errors.New("Spotify's own files couldn't be found. Install Spotify again from spotify.com over the top. You stay signed in, and Fatal is gone from it")
}

func retry(f func() error) (err error) {
	for i := 0; i < 12; i++ {
		if err = f(); err == nil {
			return nil
		}
		time.Sleep(250 * time.Millisecond)
	}
	return err
}

// musicRestore puts Spotify's own interface back and takes Fatal's copy of it away.
func musicRestore() error {
	src, err := musicOriginal()
	if err != nil {
		return err
	}
	if src != musicFile() {
		in, err := os.Open(src)
		if err != nil {
			return err
		}
		defer in.Close()
		tmp := musicFile() + ".tmp"
		out, err := os.Create(tmp)
		if err != nil {
			return err
		}
		_, err = io.Copy(out, in)
		if e := out.Close(); err == nil {
			err = e
		}
		if err != nil {
			os.Remove(tmp)
			return err
		}
		if err := retry(func() error { return os.Rename(tmp, musicFile()) }); err != nil {
			return err
		}
	}
	return retry(func() error { return os.RemoveAll(musicPage()) })
}
