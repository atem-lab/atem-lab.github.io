#!/bin/sh
# Copies a tagged version of github.com/atem-lab/kit into /kit/<tag>/, so the site serves its fonts and scripts from its
# own origin (no third party sees a visit). Each version has its own folder: the kit's files import each other without
# a version, so a browser can never mix one version's ascii.js with another's field.js from its cache. From v0.17.0
# the kit's modules come made small, without their comments (its release's min.zip, built by its CI); the tag's own
# src/ (with comments) is what a person reads, on GitHub.
# Then the pages ask for /kit/<tag>/ instead of the version they had; the version they had stays one release (for
# pages browsers cached), and an older folder no page asks for any more goes. It also brings the tag's icons (its
# release's icons.zip, drawn by the kit's CI): every icon the site already serves becomes the tag's, except a PNG that differs by rendering noise only (scripts/noise.py), which keeps the old file. Last it runs
# scripts/stamp.py (a changed icon, the manifest and every file of ours that asks for the kit get a new ?v=, and each
# page's pass head script becomes the new pass.js's HEAD) and scripts/de.py (the German pages and the sitemap's
# <lastmod>).
# Usage: scripts/kit.sh [--force] v0.5.4   (then look at the site and commit; an older tag moves back the same way)
# It refuses to start while files it may rewrite have changes not committed (commit them first, so its own changes can
# be looked at alone), and when the pages already ask for that tag (fetching it again would lose nothing, but would
# keep no older version either). --force does it anyway; a tag fetched again then removes no other version.
# The pages are the .html, .css, .js and .webmanifest files git has (or would add: ignored folders like .demo/ never
# count), outside kit/ and scripts/. Nothing is touched until the whole tag and its icons have arrived: a failed
# download or a tag that isn't one changes nothing.
set -eu
force=no
if [ "${1:-}" = --force ]; then force=yes; shift; fi
tag="${1:?usage: scripts/kit.sh [--force] <tag>, e.g. v0.5.1}"
case "$tag" in
  v[0-9]*.[0-9]*.[0-9]*) ;;
  *) echo "kit.sh: '$tag' is not a tag like v0.5.1" >&2; exit 1 ;;
esac
case "$tag" in
  */*|*..*) echo "kit.sh: '$tag' is not a tag like v0.5.1" >&2; exit 1 ;;
esac
for tool in curl tar unzip perl git python3 cmp; do
  command -v "$tool" >/dev/null 2>&1 || { echo "kit.sh: needs $tool, which isn't installed; nothing changed" >&2; exit 1; }
done
here="$(cd "$(dirname "$0")/.." && pwd)"
if ! git -C "$here" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "kit.sh: $here is not a git checkout; nothing changed" >&2; exit 1
fi
if [ "$force" = no ] && [ -n "$(git -C "$here" status --porcelain -- . ':(exclude)scripts')" ]; then
  echo "kit.sh: these files have changes not committed; commit them first (or run with --force); nothing changed:" >&2
  git -C "$here" status --short -- . ':(exclude)scripts' >&2
  exit 1
fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
# The pages, one absolute path per line (a path may have spaces): each must be readable and writable now, so nothing
# below stops half way on one.
pages="$tmp/pages"
git -C "$here" ls-files -z --cached --others --exclude-standard -- '*.html' '*.css' '*.js' '*.webmanifest' | tr '\0' '\n' |
  grep -v -e '^kit/' -e '^scripts/' | while IFS= read -r f; do
    if [ -f "$here/$f" ]; then printf '%s\n' "$here/$f"; fi
  done > "$pages"
while IFS= read -r page; do
  if [ ! -r "$page" ] || [ ! -w "$page" ]; then echo "kit.sh: can't read or write $page; nothing changed" >&2; exit 1; fi
done < "$pages"
# The versions the pages ask for now: kept one release after this, so a page a browser cached from before still finds
# its kit (GitHub Pages lets HTML be cached for 10 minutes).
while IFS= read -r page; do
  grep -oE "[\"'(]/kit/v[0-9]+\.[0-9]+\.[0-9]+[A-Za-z0-9.-]*/" "$page" || true
done < "$pages" | sed -E 's#^.*/kit/([^/]+)/$#\1#' | sort -u > "$tmp/before"
again=no
if [ "$(cat "$tmp/before")" = "$tag" ]; then
  if [ "$force" = no ]; then
    echo "kit.sh: the pages ask for kit $tag already; run with --force to fetch it again (no other version is removed then); nothing changed" >&2
    exit 1
  fi
  again=yes
fi

curl -fsSL -o "$tmp/kit.tgz" "https://codeload.github.com/atem-lab/kit/tar.gz/refs/tags/$tag"
mkdir "$tmp/src"
tar -xzf "$tmp/kit.tgz" -C "$tmp/src"
src="$(find "$tmp/src" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
if [ -z "$src" ] || [ ! -d "$src/src" ] || [ ! -d "$src/fonts" ] || [ ! -f "$src/README.md" ] || [ ! -f "$src/src/pass.js" ]; then
  echo "kit.sh: the download of $tag has no src/ (with pass.js), fonts/ or README.md; nothing changed" >&2; exit 1
fi
if ! curl -fsSL -o "$tmp/icons.zip" "https://github.com/atem-lab/kit/releases/download/$tag/icons.zip"; then
  echo "kit.sh: $tag has no release with icons.zip (its CI may still be running); nothing changed" >&2; exit 1
fi
# The small modules (v0.17.0 on): they take the place of the tag's src/; an older tag has none and keeps its src/.
min=no
if curl -fsSL -o "$tmp/min.zip" "https://github.com/atem-lab/kit/releases/download/$tag/min.zip" 2>/dev/null; then
  mkdir "$tmp/min"
  unzip -q "$tmp/min.zip" -d "$tmp/min"
  if [ ! -f "$tmp/min/src/pass.js" ]; then echo "kit.sh: $tag's min.zip has no src/pass.js; nothing changed" >&2; exit 1; fi
  min=yes
fi
mkdir "$tmp/zip"
unzip -q "$tmp/icons.zip" -d "$tmp/zip"
icons="$tmp/zip/icons"
if [ ! -d "$icons" ]; then echo "kit.sh: $tag's icons.zip has no icons/; nothing changed" >&2; exit 1; fi

# Copied next to its place first, then swapped in: a copy that fails half way never replaces a whole one.
mkdir -p "$here/kit"
new="$here/kit/.$tag.new"; old="$here/kit/.$tag.old"
rm -rf "$new" "$old"
mkdir "$new"
trap 'rm -rf "$tmp" "$new"' EXIT
if [ "$min" = yes ]; then cp -R "$tmp/min/src" "$new/src"; else cp -R "$src/src" "$new/src"; fi
cp -R "$src/fonts" "$src/README.md" "$new/"
if [ -f "$src/LICENSE" ]; then cp "$src/LICENSE" "$new/"; fi   # the README links to it
if [ -e "$here/kit/$tag" ]; then mv "$here/kit/$tag" "$old"; fi
if ! mv "$new" "$here/kit/$tag"; then
  # The old copy goes back where it was: the site never stays without the kit.
  if [ -e "$old" ]; then mv "$old" "$here/kit/$tag"; fi
  echo "kit.sh: $tag could not be put in place; the copy there is as it was" >&2; exit 1
fi
rm -rf "$old"
if [ "$min" = yes ]; then echo "kit $tag in $here/kit/$tag (its small modules)"; else echo "kit $tag in $here/kit/$tag"; fi

# Every page asks for /kit/<tag>/: a path right after a quote or a parenthesis (src, href, import, url()), so prose and
# other hosts' URLs stay as they are.
while IFS= read -r page; do
  T="$tag" perl -pi -e 's{(?<=["\x27(])/kit/v\d+\.\d+\.\d+[\w.-]*/}{/kit/$ENV{T}/}g' "$page"
done < "$pages"
# A version folder no page mentions any more goes (the one just fetched and the one the pages had stay; after fetching
# the same tag again, every folder stays); a page that can't be read stops it.
for dir in "$here"/kit/v*; do
  [ -d "$dir" ] || continue
  v="$(basename "$dir")"
  [ "$v" = "$tag" ] && continue
  if [ "$again" = yes ]; then echo "kit $v kept ($tag was fetched again)"; continue; fi
  if grep -qxF "$v" "$tmp/before"; then echo "kit $v kept one release (pages cached from before ask for it)"; continue; fi
  used=no
  while IFS= read -r page; do
    if grep -qF "kit/$v/" "$page"; then used=yes; break
    else rc=$?; if [ "$rc" -ne 1 ]; then echo "kit.sh: can't read $page; kit/$v kept" >&2; exit 1; fi; fi
  done < "$pages"
  if [ "$used" = yes ]; then echo "kit.sh: kit/$v is still asked for; kept" >&2; continue; fi
  rm -rf "$dir"; echo "kit $v removed"
done

# The icons: only those the site serves already (same path), so the site decides which it has. Their ?v= is
# scripts/stamp.py's (below).
changed=""
(cd "$icons" && find . -type f | sed 's#^\./##' | sort) > "$tmp/icons"
while IFS= read -r f; do
  if [ ! -f "$here/$f" ] || cmp -s "$icons/$f" "$here/$f"; then continue; fi
  # A PNG redrawn with only rendering noise (same size, no channel off by more than 2) keeps the old file, so its ?v=
  # and a link preview's address stay; one noise.py can't read is compared by its bytes (above).
  case "$f" in
    *.png) if python3 "$here/scripts/noise.py" "$here/$f" "$icons/$f"; then echo "icons: $f kept, noise only"; continue; fi ;;
  esac
  cp "$icons/$f" "$here/$f"
  changed="$changed $f"
done < "$tmp/icons"
if [ -z "$changed" ]; then echo "icons: the same as $tag's"; else echo "icons from $tag:$changed"; fi

# The ?v= stamps and the pass head script (from the new pass.js), then the German pages and the sitemap.
python3 "$here/scripts/stamp.py"
if ! python3 "$here/scripts/de.py"; then
  echo "kit.sh: kit $tag is in place and the English pages ask for it, but scripts/de.py stopped (above): do what it says, then run python3 scripts/de.py" >&2
  exit 1
fi
