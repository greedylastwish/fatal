// release packs what the launcher downloads as an update: fatal.zip, and update.json, which
// names it. Run it from launcher/ after a build: go run ./tools/release <folder>
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io/fs"
	"log"
	"os"
	"path/filepath"
	"strings"
)

func must(err error) {
	if err != nil {
		log.Fatal(err)
	}
}

func main() {
	out := os.Args[1]
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	for _, top := range []string{"dist", "ui"} {
		must(filepath.WalkDir(top, func(p string, d fs.DirEntry, err error) error {
			if err != nil || d.IsDir() {
				return err
			}
			h := &zip.FileHeader{Name: filepath.ToSlash(p), Method: zip.Deflate}
			if strings.Contains(".webp.mp4.bin.png", filepath.Ext(p)) {
				h.Method = zip.Store // already small
			}
			w, err := z.CreateHeader(h)
			if err != nil {
				return err
			}
			data, err := os.ReadFile(p)
			if err == nil {
				_, err = w.Write(data)
			}
			return err
		}))
	}
	must(z.Close())
	must(os.WriteFile(filepath.Join(out, "fatal.zip"), b.Bytes(), 0o644))
	var v struct {
		Version string   `json:"version"`
		Discord string   `json:"discord"` // the half that goes in Discord, which has a number of its own
		Notes   []string `json:"notes"`
	}
	data, err := os.ReadFile("ui/version.json")
	must(err)
	must(json.Unmarshal(data, &v))
	sum := sha256.Sum256(b.Bytes())
	j, _ := json.MarshalIndent(map[string]any{"version": v.Version, "discord": v.Discord, "notes": v.Notes, "file": "fatal.zip", "sha256": hex.EncodeToString(sum[:]), "needs": 1}, "", "  ")
	must(os.WriteFile(filepath.Join(out, "update.json"), append(j, '\n'), 0o644))
	log.Printf("Fatal %s, %d MB", v.Version, b.Len()>>20)
}
