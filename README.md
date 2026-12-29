# Offline Toolbox — Survival Knowledge & Offline PC Workstation (<700 MB)

A self-contained, 100% offline emergency knowledge archive and local PC workstation inspired by [Solomon Survival Tech](https://go.solomonsurvivaltech.com/), built with **zero runtime npm dependencies** and a clean Swiss-grid utilitarian interface. The entire system — including Kiwix, 7 offline ZIM wikis, 56 public-domain e-books, 11 vector map layers, native FFmpeg 6.1.1, and local PDF/ZIP/Image/Crypto tools — fits strictly **under 700 MB**.

## Quick Start

```bash
git clone https://github.com/lezmox/Offline-Toolbox.git
cd Offline-Toolbox
npm run setup   # Downloads Kiwix, 7 ZIMs, 56 e-books, 11 map layers, FFmpeg 6.1.1 & builds FTS5 index (~650 MB total)
npm start       # Launches http://127.0.0.1:4173 (or double-click start.bat / ./start.sh)
```

- **Windows:** Double-click `start.bat` (or run `npm start`)
- **macOS / Linux:** Run `./start.sh` (or `npm start`)
- Opens locally at `http://127.0.0.1:4173` — runs 100% offline with zero cloud accounts, CDNs, or telemetry.

> Requires Node.js 22.5+ (uses built-in `node:sqlite`, `node:http`, `node:crypto`, and `node:zlib`).

## Included Modules (<700 MB Total)

### Survival Knowledge System
| Module | What's Inside |
| :--- | :--- |
| **Offline Wikis (Kiwix)** | Bundled `kiwix-serve` engine serving 7 `.zim` archives: **Wikipedia Top 50,000**, **Wikipedia Chemistry**, **Wikipedia Physics**, **Field Medicine** (*Where There Is No Doctor*, WHO emergency surgery), **Food Preservation**, **Water Purification**, and **Knots & Rigging**. |
| **Field Guides** | 16 zero-latency structured emergency protocols (MARCH Trauma, CPR/Choking, Burns & Wound Care, Fractures & Splinting, Water Purification, Heatstroke, Cold Shelter/Firecraft, Snakebites & Poisoning, Nuclear Fallout/CBRN, Outbreak Sanitation, Land Nav, Signaling, Foraging, Blackout Plan, Off-Grid Electrical, Essential Knots) with sticky TOC, bookmarks, print mode, and interactive emergency step-checklist mode. |
| **E-Books Library** | 56 complete curated public-domain manuals across 11 categories (`.txt.gz` compressed) with chapter auto-detection, persistent reading progress, cross-section match navigation, and local PDF/TXT/MD upload. |
| **Offline World Map** | Local **MapLibre GL JS** cartographic atlas (Light Topo & Dark Cartographic themes) with 11 gzipped Natural Earth vector layers (countries, states, rivers, lakes, urban areas, peaks, 893 airports, 1,081 ports, NA railroads, 10° graticules, **7,342 searchable cities**), live DD/DMS/UTM HUD, multi-segment distance/bearing measurement, and persistent waypoints with JSON import/export. |
| **Offline Translate** | 10-language emergency phrasebook (24 phrases + 101 core words with phonetics), word-by-word offline sentence helper, high-contrast fullscreen Show Card mode, and printable cheat sheet. |
| **Encrypted Vault** | Local **AES-256-GCM + scrypt** encrypted vault with passphrase strength meter, atomic passphrase rotation, auto-lock inactivity timer, and drag-and-drop file encryption. |
| **Personal Files** | Local emergency file storage (`data/personal/`) with drag-and-drop upload, inline Markdown/text editor, and Copy/Move to Encrypted Vault. |
| **Survival Utilities** | Water bleach/boil + WHO ORS calculator, Solar & LiFePO4/AGM battery sizer, NOAA Sun Azimuth & Shadow compass dial, Rule-of-Nines burn/Parkland fluid & hydration calculators, Morse code audio/fullscreen visual signaler, searchable emergency radio frequencies, and persistent 72-hour checklist & logbook. |

### Offline PC Workstation
| Module | What's Inside |
| :--- | :--- |
| **Video & Media Studio** | Powered by bundled native **FFmpeg 6.1.1** (`bin/ffmpeg/ffmpeg.exe.gz`, extracted on demand to OS temp). Visual timeline trim bar, instant lossless `-c copy` video cutting, frame-accurate H.264 cut/compress/resize, audio extraction (MP3/WAV/M4A), 2-pass GIF clip maker, still-frame grabber, plus direct zero-copy local disk path mode for multi-GB videos. |
| **PC Tools Workbench** | **PDF Toolkit** (merge, split/extract pages, rotate, scrub metadata, images → PDF), **Image Studio** (batch WebP/JPEG/PNG conversion, resize, automatic EXIF/GPS privacy strip), **ZIP Archiver & Hash Verifier** (SHA-256/SHA-512/SHA-1/MD5), **Offline QR Code & CSPRNG Password/Passphrase Generator**, **Text & Data Lab** (JSON, Base64/URL, CSV↔JSON, Regex, Line Diff, Epoch), and live **PC Hardware & Disk Diagnostics**. |
| **Offline OS & Storage** | Live 700 MB storage budget dashboard, air-gap readiness self-test, USB flash drive portability guide, and optional Ventoy/Alpine rescue Linux instructions. |

## Scripts

```bash
npm start       # Launch local server + Kiwix engine on http://127.0.0.1:4173
npm run setup   # Download/verify all ZIMs, maps, e-books, FFmpeg & vendor libs, and build FTS5 index
npm run index   # Rebuild SQLite FTS5 search index
npm run verify  # Run end-to-end API, Kiwix, FFmpeg, map, and <700 MB size budget verification
```
