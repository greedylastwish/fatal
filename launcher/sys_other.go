//go:build !windows

package main

import (
	"fmt"
	"os"
	"path/filepath"
)

// Stand-ins for testing the launcher away from Windows. An app is "running" while its file
// exists in $LUNAR_TEST.
func flag(app string) string { return filepath.Join(os.Getenv("LUNAR_TEST"), app) }

func box(s string)                        { fmt.Println("box:", s) }
func console()                            {}
func running(app string) bool             { return exists(flag(app)) }
func stop(app string) bool                { os.Remove(flag(app)); return true }
func start(app, _ string) error           { return os.WriteFile(flag(app), nil, 0o644) }
func shell(string) error                  { return nil }
func tidy()                               {}
func (l *launcher) shortcut(string) error { return nil }
func openWindow(url string) error         { fmt.Println(url); return nil }
func memory(app string) int {
	if running(app) {
		return 321
	}
	return 0
}
