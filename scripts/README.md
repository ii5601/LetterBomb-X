# Build scripts

The GitHub Actions workflow checks out the pinned MailboxBomb/Wilbrand source, adapts only its process entry point for a reusable WebAssembly call, embeds the upstream binary templates, compiles with Emscripten, then runs a Node smoke test.

The smoke test checks that a 4.3U run with a test MAC address emits one CDB message file at the expected SD-card path and with the expected 0x32400-byte size. It does not substitute for testing on Dolphin or real Wii hardware.
