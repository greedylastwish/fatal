package main

import "testing"

func TestPreviewLink(t *testing.T) {
	for name, want := range map[string]string{
		"zc1796286": "https://s1.zerochan.net/Fatal.600.1796286.jpg",
		"wh4ge1oq":  "https://th.wallhaven.cc/lg/4g/4ge1oq.jpg",
		"kc1":       "", "sb1": "", "yd1": "", "pi0123456789ab": "", "ac1": "", "gs00000000": "", "../secret": "", "zcabc": "", "starryeyes": "", "wh4g/../x": "",
	} {
		if got := previewLink(name); got != want {
			t.Errorf("%s: %q, wanted %q", name, got, want)
		}
	}
}
