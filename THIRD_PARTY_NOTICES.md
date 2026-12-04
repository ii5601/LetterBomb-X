# Third-party notices

## MailboxBomb / Wilbrand

LetterBomb-X builds the browser WebAssembly module from the upstream source:

- Project: https://github.com/giantpune/mailboxbomb
- Pinned source commit: e12b26c24be64627d10b79812b7b39a3db8532b7
- Upstream README identifies Wilbrand and the Savezelda loader as GPL v2.
- The upstream README notes that the AES and SHA-1 components have separate copyright and license terms. Their original notices remain in the upstream source files.

The LetterBomb-X build downloads this exact upstream commit during the GitHub Actions build. The WASM artifact is generated from that source plus a small browser-call wrapper and embedded copies of the upstream data templates. The upstream exploit implementation is not represented as original LetterBomb-X code.

Please review the license and individual source notices in the upstream repository before redistributing modified builds.
