# Security policy · ExTerm v18.9.0

## Reporting a vulnerability

Please report privately, not in a public issue: **Security tab → Report a vulnerability** on this repository.

Include:
- the affected version and file (see `dist/SHA256SUMS.txt` in your runtime),
- steps to reproduce on your own local copy (please don't test against other people's machines or third-party APIs),
- what an attacker gains.

You'll get a reply within 7 days. Fixes ship in a new release with updated checksums, and reporters are credited unless they
prefer not to be. Please do not publish details before a fix is released.

## Local-first, zero-custody architecture

- **Runs on your computer only.** The launcher binds to `127.0.0.1` (ports `8765`, `8767`, `8768`); nothing listens on your
  network unless you explicitly enable LAN pairing.
- **Zero custody.** ExTerm holds no funds and operates no server that receives your orders, balances or keys. It starts in
  PAPER TRADING; LIVE TRADING needs a two-gate arming step you perform yourself.
- **Secrets stay sealed.** API keys are encrypted at rest (AES-256-GCM, PBKDF2-SHA256 key derivation), never written in plain
  text, never echoed back to the page, and never sent anywhere except the venue you configured.
- **Locked-down page.** A strict Content-Security-Policy pins the single inline script and stylesheet by their SHA-256 hashes
  (`default-src 'none'`, no external scripts, frames or inline handlers); `X-Frame-Options: DENY`, `nosniff`, `no-referrer`.
- **Locked-down launcher.** A per-launch token, Host / Origin checks, an outbound host allow-list with redirect re-validation,
  request-size and rate limits.
- **Hardened parsers.** Uploaded screenshots are accepted only as PNG / JPEG / WEBP by magic bytes (≤ 3 MB, ≤ 4096 × 4096 px,
  decoded in memory, never written to disk); market links are accepted only as HTTPS links to an allow-listed venue and are
  never fetched by the launcher (SSRF-proof).

## Verify your download

Every runtime ships `dist/SHA256SUMS.txt`, which lists the SHA-256 of every file in the runtime. Check your files before
running them:

| System | Command (run inside the extracted `ExTerm-v18.9.0-Runtime` folder) |
|---|---|
| Windows (PowerShell) | `Get-FileHash dist\exterm.min.html -Algorithm SHA256`, then compare with its line in `dist\SHA256SUMS.txt` |
| macOS | `shasum -a 256 -c dist/SHA256SUMS.txt` |
| Linux | `sha256sum -c dist/SHA256SUMS.txt` |

Also compare the SHA-256 of the ZIP itself with the checksum printed in the GitHub release notes.

The latest sanitized audit summary is in [`SECURITY-AUDIT.md`](SECURITY-AUDIT.md).
