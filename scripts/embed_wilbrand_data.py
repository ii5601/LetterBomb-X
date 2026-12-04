#!/usr/bin/env python3
"""Convert the upstream Wilbrand binary templates into C++ byte arrays."""
from pathlib import Path
import sys

if len(sys.argv) != 3:
    raise SystemExit("usage: embed_wilbrand_data.py <data-dir> <output.cpp>")

data_dir = Path(sys.argv[1])
output = Path(sys.argv[2])
output.parent.mkdir(parents=True, exist_ok=True)

parts = ["#include <stdint.h>\n"]
for stem in ("envelope", "loader"):
    data = (data_dir / f"{stem}.bin").read_bytes()
    symbol = f"{stem}_bin"
    parts.append(f"extern const uint8_t {symbol}[] = {{\n")
    for start in range(0, len(data), 16):
        chunk = data[start:start + 16]
        parts.append("  " + ", ".join(f"0x{value:02x}" for value in chunk) + ",\n")
    parts.append("};\n")
    parts.append(f"extern const uint32_t {symbol}_size = {len(data)}u;\n\n")

output.write_text("".join(parts), encoding="utf-8")
print(f"Embedded Wilbrand data templates into {output}.")
