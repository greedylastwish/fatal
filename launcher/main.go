// Fatal installs the Fatal mod into Discord and manages it from one window.
//
// The window is a local web page shown in Edge or Chrome's app mode. Only this PC can reach
// it, and it needs a one-time key to open.
package main

import (
	"embed"
	"errors"
	"fmt"
	"os"
	"path/filepath"
)

//go:embed dist ui
var embedded embed.FS

// version is the launcher's own. The Discord files have theirs.
const version = "12.3.0"

func main() {
	l := &launcher{
		discordRoot: filepath.Join(os.Getenv("LOCALAPPDATA"), "Discord"),
		data:        filepath.Join(os.Getenv("APPDATA"), "Lunar"),
	}
	args := os.Args[1:]
	if len(args) == 0 {
		if err := l.run(); err != nil {
			box("Fatal's window couldn't open: " + err.Error())
		}
		return
	}
	console()
	if err := l.command(args); err != nil {
		fmt.Fprintln(os.Stderr, err)
		if args[0] == "launch" {
			box(err.Error())
		}
		os.Exit(1)
	}
}

const usage = `Fatal ` + version + `
  install      puts Fatal in Discord
  uninstall
  launch       opens Discord, putting Fatal back first if an update removed it
  status`

func (l *launcher) command(a []string) error {
	l.load()
	switch a[0] {
	case "install", "uninstall":
		text, err := l.do(a[0], request{})
		if err == nil {
			fmt.Println(text)
		}
		return err
	case "launch":
		// An old Spotify shortcut still runs this. Spotify opens as usual.
		if len(a) > 1 && a[1] == "spotify" {
			return start("spotify", l.discordRoot)
		}
		return l.launch()
	case "status":
		fmt.Println("Discord:", l.discordStatus())
		return nil
	}
	return errors.New(usage)
}

// launch is what the desktop shortcut runs. It leaves another mod alone if someone went back to one, and always opens
// Discord, even when putting Fatal back fails.
func (l *launcher) launch() error {
	if l.discordStatus() != "clean" {
		return start("discord", l.discordRoot)
	}
	err := l.quietly("discord", true, l.installDiscord)
	if err != nil {
		start("discord", l.discordRoot)
	}
	return err
}
