# Fatal

A Discord mod for Windows with its own launcher: 739 themes, a full look editor, message history and a set of small tools. It's a fork of [Vencord](https://github.com/Vendicated/Vencord).

## Install

1. Download `Fatal.exe` from the [latest release](https://github.com/greedylastwish/fatal/releases/latest).
2. Close Discord, open `Fatal.exe` and press **Install**.
3. In Discord, click the Fatal logo in the server list. Everything is in that window.

Windows may warn you about the file, because it isn't signed. You can also build it yourself, see below.

When a new version is out, Fatal says so when you open it. Press **Update now** and it updates itself and Discord. You keep the same `Fatal.exe`, and your settings stay.

To remove it, open `Fatal.exe` and press **Uninstall**. Your settings stay on your PC in case you come back.

## What's in it

- **Themes**: still and moving backgrounds, filtered by color, type, anime or game, and genre. You can add your own.
- **Personalize**: fonts, corners, outlines, icons, pointers, layouts and 28 whole looks.
- **Plugins**: everything starts switched off.
- **Archive**: deleted and edited messages, kept only on your PC.
- **Tools**: notes, focus timer, reminders, countdowns and more.
- **Discord's own look**: one switch for plain Discord, without uninstalling.

## Good to know

- Client mods are against Discord's terms of service. Use it at your own risk.
- Fatal isn't affiliated with Discord or Vencord.
- The backgrounds and their previews are other people's art, so they aren't part of this source code.

## Build

```sh
npm install -g esbuild
./build.sh
```

You need Node 22 or later and Go 1.22 or later. `discord/` is the part that runs inside Discord, `launcher/` is the program that installs it.

## Releasing

Change `launcher/ui/version.json`, run `build.sh`, and attach `Fatal.exe`, `fatal.zip` and `update.json` to a new release. Everyone's launcher reads `update.json` from the latest release and downloads `fatal.zip`.

## License

GPL-3.0-or-later, the same as Vencord. See [LICENSE](LICENSE) and `discord/scripts/build/CREDITS.txt`.
