#!/usr/bin/env bash
# Regenerate the small bundled WASM module. Ordinary users need no compiler.
set -euo pipefail
cd "$(dirname "$0")/../src/pure"
if command -v wasm-ld >/dev/null;then
  linker=(wasm-ld)
else
  host="$(rustc -vV | sed -n 's/^host: //p')"
  linker=("$(rustc --print sysroot)/lib/rustlib/$host/bin/rust-lld" -flavor wasm)
fi
build="$(mktemp -d)"
trap 'rm -f "$build/radix.o" "$build/radix.wasm" && rmdir "$build"' EXIT
clang --target=wasm32 -O3 -ffp-contract=off -mbulk-memory -Wall -Wextra -Werror -c radix.c -o "$build/radix.o"
"${linker[@]}" --no-entry --export=__heap_base --export-memory --strip-all -o "$build/radix.wasm" "$build/radix.o"
cp "$build/radix.wasm" radix.wasm
