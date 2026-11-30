#!/bin/sh
# Copies a tagged version of github.com/atem-lab/kit into /kit/<tag>/, so the site serves its fonts and scripts from its
# own origin (no third party sees a visit). Each version has its own folder: the kit's files import each other without
# a version, so a browser can never mix one version's backdrop.js with another's field.js from its cache.
# Usage: scripts/kit.sh v0.5.1   (then point the pages at /kit/<tag>/, and drop the old folder)
# Nothing is touched until the whole tag has arrived: a failed download or a tag that isn't one changes nothing.
set -eu
tag="${1:?usage: scripts/kit.sh <tag>, e.g. v0.5.1}"
case "$tag" in
  v[0-9]*.[0-9]*.[0-9]*) ;;
  *) echo "kit.sh: '$tag' is not a tag like v0.5.1" >&2; exit 1 ;;
esac
case "$tag" in
  */*|*..*) echo "kit.sh: '$tag' is not a tag like v0.5.1" >&2; exit 1 ;;
esac
here="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -fsSL -o "$tmp/kit.tgz" "https://codeload.github.com/atem-lab/kit/tar.gz/refs/tags/$tag"
tar -xzf "$tmp/kit.tgz" -C "$tmp"
src="$(find "$tmp" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
if [ -z "$src" ] || [ ! -d "$src/src" ] || [ ! -d "$src/fonts" ] || [ ! -f "$src/README.md" ]; then
  echo "kit.sh: the download of $tag has no src/, fonts/ or README.md; nothing changed" >&2; exit 1
fi
# Copied next to its place first, then swapped in: a copy that fails half way never replaces a whole one.
mkdir -p "$here/kit"
new="$here/kit/.$tag.new"; old="$here/kit/.$tag.old"
rm -rf "$new" "$old"
mkdir "$new"
trap 'rm -rf "$tmp" "$new"' EXIT
cp -R "$src/src" "$src/fonts" "$src/README.md" "$new/"
if [ -f "$src/LICENSE" ]; then cp "$src/LICENSE" "$new/"; fi   # the README links to it
if [ -e "$here/kit/$tag" ]; then mv "$here/kit/$tag" "$old"; fi
if ! mv "$new" "$here/kit/$tag"; then
  # The old copy goes back where it was: the site never stays without the kit.
  if [ -e "$old" ]; then mv "$old" "$here/kit/$tag"; fi
  echo "kit.sh: $tag could not be put in place; the copy there is as it was" >&2; exit 1
fi
rm -rf "$old"
echo "kit $tag in $here/kit/$tag"
