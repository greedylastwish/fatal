package main

import (
	"archive/zip"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path/filepath"
	"strings"
)

// The backgrounds are too big to fit inside the launcher, so friends get them as one zip next to it.
const packName = "Fatal backgrounds.zip"

// themePictures names the backgrounds that belong to Fatal's own themes, so a pack never has anything personal in it.
func themePictures() map[string]bool {
	var c struct {
		Themes []struct {
			P string `json:"p"`
		} `json:"themes"`
	}
	b, _ := embedded.ReadFile("ui/discord.json")
	json.Unmarshal(b, &c)
	names := map[string]bool{}
	for _, t := range c.Themes {
		if t.P != "" {
			names[t.P] = true
		}
	}
	return names
}

func (l *launcher) makePack() (string, error) {
	dir := filepath.Join(l.data, "release")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	path := filepath.Join(dir, packName)
	f, err := os.Create(path + ".tmp")
	if err != nil {
		return "", err
	}
	defer os.Remove(path + ".tmp")
	z, want, n := zip.NewWriter(f), themePictures(), 0
	for _, p := range l.pictures() {
		if !want[p.Name] {
			continue
		}
		in, err := os.Open(filepath.Join(l.data, "backgrounds", filepath.FromSlash(p.File)))
		if err != nil {
			continue
		}
		// They're compressed already
		w, err := z.CreateHeader(&zip.FileHeader{Name: filepath.Base(p.File), Method: zip.Store})
		if err == nil {
			_, err = io.Copy(w, in)
		}
		in.Close()
		if err != nil {
			f.Close()
			return "", err
		}
		n++
	}
	err = z.Close()
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		return "", err
	}
	if n == 0 {
		return "", errors.New("There are no theme backgrounds on this PC to pack")
	}
	l.say("Packed %d backgrounds", n)
	return dir, os.Rename(path+".tmp", path)
}

// takePack adds the backgrounds from a pack, keeping any that are already here.
func (l *launcher) takePack(path string) (int, error) {
	z, err := zip.OpenReader(path)
	if err != nil {
		return 0, errors.New("That zip can't be opened")
	}
	defer z.Close()
	dir := filepath.Join(l.data, "backgrounds")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return 0, err
	}
	have := map[string]bool{}
	for _, p := range l.pictures() {
		have[p.Name] = true
	}
	n := 0
	for _, f := range z.File {
		name := filepath.Base(filepath.FromSlash(f.Name))
		ext := strings.ToLower(filepath.Ext(name))
		stem := strings.TrimSuffix(name, filepath.Ext(name))
		if kinds[ext] == "" || stem == "" || unfriendly.MatchString(stem) || f.UncompressedSize64 > 200<<20 || have[stem] {
			continue
		}
		in, err := f.Open()
		if err != nil {
			return n, errors.New("That zip is damaged")
		}
		tmp := filepath.Join(dir, stem+".part")
		out, err := os.Create(tmp)
		if err == nil {
			_, err = io.Copy(out, io.LimitReader(in, 200<<20))
			if e := out.Close(); err == nil {
				err = e
			}
		}
		in.Close()
		if err == nil {
			err = os.Rename(tmp, filepath.Join(dir, stem+ext))
		}
		if err != nil {
			os.Remove(tmp)
			return n, errors.New("That zip is damaged, or the disk is full")
		}
		n++
	}
	return n, nil
}

// nearbyPack is a pack sitting next to the launcher, as it is right after someone downloads both.
func (l *launcher) nearbyPack() {
	me, err := os.Executable()
	if err != nil {
		return
	}
	if p := filepath.Join(filepath.Dir(me), packName); exists(p) {
		if n, err := l.takePack(p); err != nil {
			l.say("The background pack didn't open: %v", err)
		} else if n > 0 {
			l.say("Added %d backgrounds from the pack", n)
		}
	}
}

// uploadPack saves a dropped zip to disk first, since it can be hundreds of megabytes.
func (l *launcher) uploadPack(r io.Reader) (string, error) {
	f, err := os.CreateTemp("", "fatal-*.zip")
	if err != nil {
		return "", err
	}
	defer os.Remove(f.Name())
	const most = 4 << 30
	n, err := io.Copy(f, io.LimitReader(r, most+1))
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		return "", err
	}
	if n > most {
		return "", errors.New("That zip is over 4 GB")
	}
	got, err := l.takePack(f.Name())
	if err != nil {
		return "", err
	}
	if got == 0 {
		return "You already have everything in that pack", nil
	}
	l.say("Added %d backgrounds", got)
	return "Backgrounds added. They show up in Discord after a restart", nil
}
