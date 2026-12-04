#!/usr/bin/env python3
"""Prepare the upstream Wilbrand entry point for a reusable WASM call."""
from pathlib import Path
import re
import sys

if len(sys.argv) != 3:
    raise SystemExit("usage: prepare_wilbrand.py <upstream-root> <build-dir>")

upstream = Path(sys.argv[1])
build = Path(sys.argv[2])
build.mkdir(parents=True, exist_ok=True)

# Upstream tools.h declares MkPath(..., mode_t) without including the
# POSIX type header that defines mode_t on Emscripten.
header_path = upstream / "source" / "tools.h"
header = header_path.read_text(encoding="utf-8")
if "#include <sys/types.h>" not in header:
    anchor = "#include <iostream>"
    if header.count(anchor) != 1:
        raise SystemExit("Could not locate the expected include section in upstream tools.h.")
    header_path.write_text(header.replace(anchor, anchor + "\n#include <sys/types.h>", 1), encoding="utf-8")

source = (upstream / "source" / "main.cpp").read_text(encoding="utf-8")

# Modern Clang requires a token boundary on both sides of the SEP macro.
source = re.sub(r'\\bSEP\\b', ' SEP ', source)
old = "exit( E_Success );\n\treturn 0;"
new = "return E_Success;"
if source.count(old) != 1:
    raise SystemExit("Expected success-exit sequence not found exactly once; upstream source may have changed.")
(build / "wilbrand_main.cpp").write_text(source.replace(old, new), encoding="utf-8")

api = r"""
#include <cstdlib>

extern int main(int argc, char *argv[]);

extern "C" int run_wilbrand(
    const char *mac,
    const char *date,
    const char *system_menu,
    const char *sd_root
) {
    char executable[] = "Wilbrand";
    char *argv[] = {
        executable,
        const_cast<char *>(mac),
        const_cast<char *>(date),
        const_cast<char *>(system_menu),
        const_cast<char *>(sd_root)
    };
    return main(5, argv);
}
"""
(build / "wilbrand_api.cpp").write_text(api.lstrip(), encoding="utf-8")
print("Prepared Wilbrand C++ entry point for WebAssembly.")
