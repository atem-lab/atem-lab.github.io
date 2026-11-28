#!/bin/sh
# Copies a tagged version of github.com/atem-lab/kit into /kit/<tag>/, so the site serves its fonts and scripts from its
# own origin (no third party sees a visit). Each version has its own folder: the kit's files import each other without
# a version, so a browser can never mix one version's backdrop.js with another's field.js from its cache.
# Usage: scripts/kit.sh v0.2.0   (then point the pages at /kit/v0.2.0/, and drop the old folder)
set -eu
tag="${1:?usage: scripts/kit.sh <tag>, e.g. v0.2.0}"
here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -fsSL "https://codeload.github.com/atem-lab/kit/tar.gz/refs/tags/$tag" | tar -xz -C "$tmp"
src="$(find "$tmp" -mindepth 1 -maxdepth 1 -type d)"
rm -rf "$here/kit/$tag"
mkdir -p "$here/kit/$tag"
cp -R "$src/src" "$src/fonts" "$src/README.md" "$here/kit/$tag/"
echo "kit $tag in $here/kit/$tag"
