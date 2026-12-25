package main

import (
	"bytes"
	"context"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
)

var (
	previewName = regexp.MustCompile(`^(?:wh[a-z\d]{3,12}|zc\d{3,12}|mb\d{1,8}|(?:kc|sb|yd|ac)\d{1,8}|gs[a-f\d]{8}|pi[a-f\d]{12})$`)
	previewTurn = make(chan struct{}, 4) // so a long scroll doesn't ask a site for hundreds at once
)

// moving is what the preview is called on its site, for the sites that need more than a number
var moving = sync.OnceValue(func() map[string]string {
	all := map[string]string{}
	for _, line := range strings.Fields(string(files().file("ui/moving.txt"))) {
		if id, at, ok := strings.Cut(line, "/"); ok {
			all[id] = at
		}
	}
	return all
})

// previewLink is where the small copy of a theme's picture is, for the ones that don't come with Fatal
func previewLink(name string) string {
	if !previewName.MatchString(name) {
		return ""
	}
	id := name[2:]
	if name[:2] == "mb" {
		if at := moving()[id]; at != "" {
			return "https://motionbgs.com/i/c/546x308/media/" + id + "/" + at + ".jpg"
		}
		return ""
	}
	if name[:2] == "sb" {
		if at := moving()["s"+id]; at != "" {
			return "https://safebooru.org/samples/" + strings.Replace(at, "/", "/sample_", 1) + ".jpg"
		}
		return ""
	}
	if name[:2] == "ac" {
		if at := strings.Split(moving()["a"+id], "/"); len(at) == 3 { // the host, the folder, the kind of picture
			return "https://images" + strings.Trim(at[0], "0") + ".alphacoders.com/" + at[1] + "/thumbbig-" + id + "." + at[2]
		}
		return ""
	}
	if name[:2] == "pi" {
		if at := moving()["i"+id]; at != "" {
			return "https://i.pinimg.com/736x/" + at + ".jpg"
		}
		return ""
	}
	if name[:2] == "gs" {
		if at := moving()["g"+id]; at != "" {
			return "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" + at + ".600x338.jpg"
		}
		return ""
	}
	if name[:2] == "yd" {
		if at := moving()["y"+id]; at != "" {
			return "https://files.yande.re/" + at + "/Fatal.jpg"
		}
		return ""
	}
	if name[:2] == "kc" {
		if at := moving()["k"+id]; at != "" {
			return "https://konachan.net/" + at + "/Fatal.jpg"
		}
		return ""
	}
	if name[:2] == "zc" {
		return "https://s1.zerochan.net/Fatal.600." + id + ".jpg"
	}
	return "https://th.wallhaven.cc/lg/" + id[:2] + "/" + id + ".jpg"
}

// preview gets that small copy once and keeps it in the folder that the Discord side uses too
func (l *launcher) preview(ctx context.Context, name string) []byte {
	link := previewLink(name)
	if link == "" {
		return nil
	}
	file := filepath.Join(l.data, "previews", name+".jpg")
	if b, err := os.ReadFile(file); err == nil && len(b) > 0 {
		return b
	}
	select {
	case previewTurn <- struct{}{}:
		defer func() { <-previewTurn }()
	case <-ctx.Done(): // scrolled past
		return nil
	}
	ctx, stop := context.WithTimeout(ctx, 20*time.Second)
	defer stop()
	r, err := http.NewRequestWithContext(ctx, "GET", link, nil)
	if err != nil {
		return nil
	}
	r.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36")
	res, err := web.Do(r)
	if err != nil {
		return nil
	}
	defer res.Body.Close()
	const most = 2 << 20
	b, err := io.ReadAll(io.LimitReader(res.Body, most+1))
	if err != nil || res.StatusCode != 200 || len(b) > most || !bytes.HasPrefix(b, []byte("\xff\xd8\xff")) && !bytes.HasPrefix(b, []byte("\x89PNG")) {
		return nil
	}
	if os.MkdirAll(filepath.Dir(file), 0o755) == nil {
		os.WriteFile(file, b, 0o644)
	}
	return b
}
