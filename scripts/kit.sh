#!/bin/sh
# Copies a tagged version of github.com/atem-lab/kit into /kit/<tag>/, so the site serves its fonts and scripts from its
# own origin (no third party sees a visit). Each version has its own folder: the kit's files import each other without
# a version, so a browser can never mix one version's backdrop.js with another's field.js from its cache.
# Then the pages ask for /kit/<tag>/ instead of the version they had; the version they had stays one release (for
# pages browsers cached), and an older folder no page asks for any more goes. It also brings the tag's icons (its release's icons.zip, drawn by the kit's CI): every icon the site already
# serves becomes the tag's, and one that changed gets a new ?v= wherever a page or the manifest asks for it, by its path
# ("/favicon.ico?v=5") or by its whole address ("https://atem-lab.com/og.png?v=2", as link previews are asked for).
# Usage: scripts/kit.sh v0.5.4   (then look at the site and commit; an older tag moves back the same way)
# Nothing is touched until the whole tag and its icons have arrived: a failed download or a tag that isn't one changes
# nothing.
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
if ! curl -fsSL -o "$tmp/icons.zip" "https://github.com/atem-lab/kit/releases/download/$tag/icons.zip"; then
  echo "kit.sh: $tag has no release with icons.zip (its CI may still be running); nothing changed" >&2; exit 1
fi
mkdir "$tmp/zip"
unzip -q "$tmp/icons.zip" -d "$tmp/zip"
icons="$tmp/zip/icons"
if [ ! -d "$icons" ]; then echo "kit.sh: $tag's icons.zip has no icons/; nothing changed" >&2; exit 1; fi
# The pages (and their CSS and scripts) outside kit/ and scripts/, one per line (a path may have spaces): each must be
# readable and writable now, so nothing below stops half way on one.
pages="$tmp/pages"
find "$here" \( -path "$here/kit" -o -path "$here/.git" -o -path "$here/node_modules" -o -path "$here/scripts" \) -prune -o \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.webmanifest' \) -type f -print > "$pages"
while IFS= read -r page; do
  if [ ! -r "$page" ] || [ ! -w "$page" ]; then echo "kit.sh: can't read or write $page; nothing changed" >&2; exit 1; fi
done < "$pages"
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

# The versions the pages ask for now: kept one release after this, so a page a browser cached from before still finds
# its kit (GitHub Pages lets HTML be cached for 10 minutes).
while IFS= read -r page; do
  grep -oE "[\"'(]/kit/v[0-9]+\.[0-9]+\.[0-9]+[A-Za-z0-9.-]*/" "$page" || true
done < "$pages" | sed -E 's#^.*/kit/([^/]+)/$#\1#' | sort -u > "$tmp/before"
# Every page asks for /kit/<tag>/: a path right after a quote or a parenthesis (src, href, import, url()), so prose and
# other hosts' URLs stay as they are.
while IFS= read -r page; do
  T="$tag" perl -pi -e 's{(?<=["\x27(])/kit/v\d+\.\d+\.\d+[\w.-]*/}{/kit/$ENV{T}/}g' "$page"
done < "$pages"
# A version folder no page mentions any more goes (the one just fetched and the one the pages had stay); a page that
# can't be read stops it.
for dir in "$here"/kit/v*; do
  [ -d "$dir" ] || continue
  v="$(basename "$dir")"
  [ "$v" = "$tag" ] && continue
  if grep -qxF "$v" "$tmp/before"; then echo "kit $v kept one release (pages cached from before ask for it)"; continue; fi
  used=no
  while IFS= read -r page; do
    if grep -qF "kit/$v/" "$page"; then used=yes; break
    else rc=$?; if [ "$rc" -ne 1 ]; then echo "kit.sh: can't read $page; kit/$v kept" >&2; exit 1; fi; fi
  done < "$pages"
  if [ "$used" = yes ]; then echo "kit.sh: kit/$v is still asked for; kept" >&2; continue; fi
  rm -rf "$dir"; echo "kit $v removed"
done

# The icons: only those the site serves already (same path), so the site decides which it has.
changed=""
for f in $(cd "$icons" && find . -type f | sed 's#^\./##' | sort); do
  if [ ! -f "$here/$f" ] || cmp -s "$icons/$f" "$here/$f"; then continue; fi
  changed="$changed $f"
done
if [ -z "$changed" ]; then echo "icons: the same as $tag's"; exit 0; fi
# A changed icon's ?v= goes up by one where it is asked for, so browsers fetch it again, and the networks that keep a
# link's preview do: by its path ("/favicon.ico?v=3" → "?v=4") or by its whole address on this site
# ("https://atem-lab.com/og.png?v=2" → "?v=3"; the site's name is CNAME's). Either starts right after the quote, so
# "/og.png" is never "/north-star/og.png" nor the other way round. One asked for without ?v= is left as it is. The
# pages first, then the files: a run stopped in between finds the files still different next time and asks for them
# anew again.
site="https://atem-lab.com"
if [ -s "$here/CNAME" ]; then site="https://$(tr -d '[:space:]' < "$here/CNAME")"; fi
bump() {
  while IFS= read -r page; do
    F="/$1" S="$site" perl -pi -e 's{(?<=")((?:\Q$ENV{S}\E)?)\Q$ENV{F}\E\?v=(\d+)}{"$1$ENV{F}?v=" . ($2 + 1)}ge' "$page"
  done < "$pages"
}
manifest="$here/site.webmanifest"
before="$(cksum < "$manifest" 2>/dev/null || true)"
for f in $changed; do bump "$f"; done
# The manifest itself changed (its icons' ?v=): the pages ask for it anew too.
if [ -f "$manifest" ] && [ "$(cksum < "$manifest")" != "$before" ]; then bump site.webmanifest; fi
for f in $changed; do cp "$icons/$f" "$here/$f"; done
echo "icons from $tag:$changed"
