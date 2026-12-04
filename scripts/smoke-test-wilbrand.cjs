#!/usr/bin/env node
const assert = require("node:assert/strict");
const createWilbrandModule = require("../web/wilbrand.js");

function collectFiles(FS, root) {
  const found = [];
  function walk(dir) {
    for (const name of FS.readdir(dir)) {
      if (name === "." || name === "..") continue;
      const path = dir.replace(/\/$/, "") + "/" + name;
      const stat = FS.stat(path);
      if (FS.isDir(stat.mode)) walk(path);
      else found.push({ path, size: stat.size });
    }
  }
  walk(root);
  return found;
}

(async () => {
  const output = [];
  const module = await createWilbrandModule({
    print: (line) => output.push(String(line)),
    printErr: (line) => output.push(String(line))
  });

  module.FS.mkdir("/sd");

  const result = module.ccall(
    "run_wilbrand",
    "number",
    ["string", "string", "string", "string"],
    ["001122334455", "12/04/2026", "4.3U", "/sd"]
  );

  assert.equal(result, 0, "Wilbrand returned a non-zero status.");
  const files = collectFiles(module.FS, "/sd/private");
  assert.equal(files.length, 1, "Expected exactly one generated Wii Message Board file.");
  assert.equal(files[0].size, 0x32400, "Generated CDB file has an unexpected size.");
  assert.match(files[0].path, /\/private\/wii\/title\/HAEA\//, "Unexpected Wii SD-card output path.");
  assert.match(files[0].path, /\.000$/, "Expected a .000 message file.");
  console.log("Wilbrand WASM smoke test passed.");
  console.log(files[0].path + " (" + files[0].size + " bytes)");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
