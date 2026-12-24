#!/bin/sh
# Builds Fatal.exe. Needs Node 22+, Go 1.22+ and esbuild (npm i -g esbuild, or point ESBUILD at a copy).
set -e
cd "$(dirname "$0")"
ESBUILD="${ESBUILD:-$(npm root -g)/esbuild}"
export ESBUILD
(cd discord && node scripts/build/lunar.mjs)
(cd launcher && node tools/catalog.cjs ../discord "$ESBUILD")
rm -rf launcher/dist
cp -r discord/dist launcher/dist
(cd launcher && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o ../Fatal.exe .)
(cd launcher && go run ./tools/release ..)
echo "Fatal.exe, fatal.zip and update.json are ready"
