#!/usr/bin/env bash
# Install a package from the registry into a throwaway directory and check what a user gets.
#   bash verify-published.sh <package> <command> [file-that-must-ship ...]
set -uo pipefail
[ $# -ge 2 ] || { echo "usage: $0 <package> <command> [file ...]" >&2; exit 2; }
PKG=$1; BIN=$2; shift 2
DIR="$(mktemp -d)" || exit 2
trap 'rm -rf "$DIR"' EXIT
cd "$DIR" || exit 2

FAIL=0
ok()  { echo "  PASS  $1"; }
bad() { echo "  FAIL  $1"; FAIL=1; }

npm init -y >/dev/null 2>&1
if npm install "$PKG" >install.log 2>&1; then ok "installs from the registry"
else bad "npm install $PKG"; tail -5 install.log; exit 1; fi

V=$(grep -m1 '"version"' "node_modules/$PKG/package.json" | sed -E 's/.*: *"([^"]+)".*/\1/')
[ -n "$V" ] && ok "resolved to $V" || bad "no version in package.json"

for f in "$@"; do
  [ -e "node_modules/$PKG/$f" ] && ok "ships $f" || bad "missing from the package: $f"
done

# The real binary, through the real module loader. Unit tests can alias their way past both.
if npx --no-install "$BIN" --help >help.log 2>&1; then ok "$BIN --help runs"
else bad "$BIN --help"; tail -5 help.log; fi
exit $FAIL
