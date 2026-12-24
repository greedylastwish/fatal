package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func pack(ver, disc string, skip string) []byte {
	var b bytes.Buffer
	z := zip.NewWriter(&b)
	fs.WalkDir(embedded, ".", func(p string, d fs.DirEntry, _ error) error {
		if d.IsDir() || p == skip {
			return nil
		}
		c, _ := embedded.ReadFile(p)
		if p == "ui/version.json" {
			c = []byte(`{"version":"` + ver + `"}`)
		}
		if p == "dist/renderer.js" {
			c = bytes.Replace(c, []byte(built.discord), []byte(disc), 1)
		}
		w, _ := z.Create(p)
		w.Write(c)
		return nil
	})
	z.Close()
	return b.Bytes()
}

var built, _ = open(embedded)

func TestUpdate(t *testing.T) {
	ver, body, sum := "99.5.0", pack("99.5.0", "99.1.0", ""), ""
	set := func(v string, b []byte) { ver, body = v, b; s := sha256.Sum256(b); sum = hex.EncodeToString(s[:]) }
	set(ver, body)
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/latest/update.json":
			http.Redirect(w, r, "/v/update.json", 302)
		case "/v/update.json":
			fmt.Fprintf(w, `{"version":"%s","file":"fatal.zip","sha256":"%s","needs":1}`, ver, sum)
		case "/latest/fatal.zip":
			w.Write(body)
		default:
			w.WriteHeader(404)
		}
	}))
	web = srv.Client()
	d := t.TempDir()
	mk := func() *launcher {
		current.Store(nil)
		l := &launcher{data: d, discordRoot: d + "/none"}
		l.load()
		l.source = srv.URL + "/latest/update.json"
		return l
	}
	l := mk()
	step := func(want string, ok bool) {
		t.Helper()
		if err := l.check(); err != nil {
			t.Fatal(err)
		}
		err := l.fetchUpdate()
		if (err == nil) != ok {
			t.Fatal(want, err)
		}
		if files().version != want {
			t.Fatal(files().version, want)
		}
		t.Log(want, err)
	}
	set(built.version, body)
	step(built.version, false)
	set("99.5.0", pack("99.5.0", "99.1.0", "dist/patcher.js"))
	step(built.version, false)
	set("99.5.0", pack("99.6.0", "99.1.0", ""))
	step(built.version, false)
	set("99.5.0", pack("99.5.0", "99.1.0", ""))
	keep := sum
	sum = strings.Repeat("0", 64)
	step(built.version, false)
	sum = keep
	step("99.5.0", true)
	if files().discord != "99.1.0" || len(files().thumbs().at) < 700 {
		t.Fatal("content")
	}
	l = mk()
	if files().version != "99.5.0" {
		t.Fatal("not kept after reopening")
	}
	set("99.10.0", pack("99.10.0", "99.2.0", ""))
	step("99.10.0", true)
	l = mk()
	f, _ := os.ReadDir(l.bundles())
	if len(f) != 1 || files().version != "99.10.0" {
		t.Fatal(f)
	}
	os.WriteFile(filepath.Join(l.bundles(), "fatal-99.10.0.zip"), []byte("junk"), 0o644)
	l = mk()
	if files().version != built.version {
		t.Fatal("broken bundle")
	}
}
