# ExTerm v18.9.0 · sanitized security audit summary

**Release:** ExTerm v18.9.0 Runtime (`ExTerm-v18.9.0-Runtime.zip`) · **Date:** 2026-12-03 · **Result: 0 open findings** in the
automated release checks below.

This is a sanitized summary for the public showcase repository. It deliberately omits implementation detail (ExTerm is
proprietary and ships as a compiled runtime only). It records the automated, repeatable checks run by ExTerm Labs before
release; it is not an independent third-party penetration test.

## Architecture under review

| Property | v18.9.0 state |
|---|---|
| Custody | **Zero custody.** No ExTerm server receives orders, balances or keys; the runtime holds no funds. |
| Network exposure | The launcher and its two isolated workers listen on `127.0.0.1` only (`8765`, `8767`, `8768`). |
| Default mode | PAPER TRADING. LIVE needs a two-gate arming step performed by the user on the local machine. |
| Secrets | Encrypted at rest (AES-256-GCM, PBKDF2-SHA256), never echoed back to the page, never logged. |
| Page hardening | Strict CSP with SHA-256-pinned script and stylesheet, `default-src 'none'`, no inline handlers, no external scripts or frames, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`. |
| Launcher hardening | Per-launch token, Host / Origin checks, outbound host allow-list with redirect re-validation, request-size and rate limits. |
| Distribution | Source-free runtime: minified bundle + bytecode-compiled launcher modules + `dist/SHA256SUMS.txt`. |

## Release checks (v18.9.0)

| # | Check | Result |
|---|---|---|
| 1 | Credential scan of the hardened bundle and every launcher module (private keys, cloud / GitHub / AI / chat / payment token patterns) | **0 findings** |
| 2 | Runtime ZIP content scan: no raw `.py` source modules, no `src/`, `test/` or `tools/` trees, no databases, no `.env` / key files | **0 findings** |
| 3 | Zero-PII scan of the runtime ZIP, this repository's documents and all 16 screenshots: no local home-directory paths, API keys, wallet seeds or database records | **0 findings** |
| 4 | Screenshot upload parser: PNG / JPEG / WEBP accepted by **magic-byte** sniffing only (SVG, HTML, PDF, scripts refused); > 3 MB → 413; > 4096 px → 413 (decompression-bomb guard); decoded in memory, never written to disk | **pass** |
| 5 | Market-link parser (**SSRF**): only HTTPS links to allow-listed prediction venues; private, loopback, link-local and cloud-metadata addresses, plain HTTP and look-alike hosts refused; links are never fetched by the launcher | **pass** |
| 6 | Output encoding: parsed titles are XSS-neutral (no `<`, `>`, quotes survive); per-client sliding-window rate limit (15 req / min) | **pass** |
| 7 | Copy-Trade isolation: the 24/7 auto-evolution engine never reads or writes copy-bot (wallet / forecaster mirroring) configuration | **pass** |
| 8 | CSP pin: the served page's script and style hashes match the shipped bundle | **pass** |

## Verify the release yourself (SHA-256)

1. Download `ExTerm-v18.9.0-Runtime.zip` from the GitHub release and compare its SHA-256 with the value in the release notes:
   - Windows (PowerShell): `Get-FileHash ExTerm-v18.9.0-Runtime.zip -Algorithm SHA256`
   - macOS: `shasum -a 256 ExTerm-v18.9.0-Runtime.zip`
   - Linux: `sha256sum ExTerm-v18.9.0-Runtime.zip`
2. Extract it and check every file against the manifest, from inside the `ExTerm-v18.9.0-Runtime` folder:
   - macOS: `shasum -a 256 -c dist/SHA256SUMS.txt`
   - Linux: `sha256sum -c dist/SHA256SUMS.txt`
   - Windows (PowerShell): `Get-FileHash <file> -Algorithm SHA256` for each file and compare with its line in `dist\SHA256SUMS.txt`.
3. Every line must report `OK`. Do not run a build whose hashes differ.

## Reporting

See [`SECURITY.md`](SECURITY.md) for private vulnerability reporting.
