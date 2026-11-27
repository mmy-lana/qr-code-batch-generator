# Nexus QR Batch Engine

A client-side demo tool for generating, previewing, and exporting batches of scannable QR codes. Everything runs in your browser — there is no backend, no telemetry, and no data leaves your device.

**[Live Demo](https://qr-code-batch-generator-phi.vercel.app/)**

---

## Key Features

* **Real-Time Scannable Generation:** Renders true QR symbols on `<canvas>` via the `qrcode` engine with an ISO/IEC 18004 4-module quiet zone. Rendered output has been cross-checked pixel-for-pixel against independent `qrcode` encoder matrices (see Known Limitations for the real-device scanning caveat).
* **Per-Item & Batch Export:** Download any code as **PNG** (bitmap), **SVG** (vector, self-describing), or **PDF** (vector), or export the whole batch as a **ZIP** archive (one entry per code, deterministic filenames).
* **Custom Routing / Base URLs:** Configure the target base URL per batch — including plain-HTTP LAN addresses such as `http://192.168.x.x:5173` for cross-device Wi-Fi testing. ID generation is insecure-context-safe, so the documented device workflow works on `http://` origins.
* **Configurable Codes:** Export format, resolution, error-correction level (L/M/Q/H), and foreground/background colors. Low-contrast color pairs (below 4.5:1) are rejected up front so every generated code stays scannable.
* **Enforced Input Contract:** Generation Count is validated to a whole number in `1–100`, sequence starts must be non-negative whole numbers, and values that exceed QR capacity are rejected or skipped with a visible message — never rendered as a stale preview.
* **Accessible Dashboard UI:** Keyboard-operable batch rows (Tab + Enter/Space), labelled icon buttons, and a dense Tailwind CSS v4 layout.

**Honesty notes:** the bundled sample rows and scan counts are illustrative demo data; row identifiers are random `QR-` + 16 hex characters from `crypto.getRandomValues` (collision-resistant in practice at batch scale, but not collision-proof); the app is single-page with no persistence — a reload resets the workspace.

---

## Technology Stack

* **Frontend Framework:** [Svelte 5](https://svelte.dev) (utilizing `$state`, `$derived`, and `$effect` Runes)
* **Styling Engine:** [Tailwind CSS v4](https://tailwindcss.com) (modern CSS-variable configuration, zero config JS)
* **Build System:** [Vite](https://vite.dev) 8
* **Language:** TypeScript
* **Core Generator:** `qrcode`
* **Tests:** [Vitest](https://vitest.dev) 5

---

## Prerequisites

* **Node.js `^20.19.0 || >=22.12.0`** (declared in `package.json` `engines`; required by Vite 8)
* **npm** — the lockfile (`package-lock.json`) is committed; use `npm ci` for reproducible installs.

---

## Local Development

### 1. Installation
Install all project dependencies:
```bash
npm install
```

### 2. Run the Local Development Server
To test QR code scanning on physical devices, you must **expose the Vite server** to your local area network (LAN):
```bash
npm run dev -- --host
```
This outputs your computer's local network IP (e.g., `http://192.168.1.22:5173`). Connect your phone to the same Wi-Fi network and enter this IP inside the **Target Base URL** field on the dashboard.

### 3. Checks and Tests
```bash
npm run check   # svelte-check + tsc
npm test        # unit tests (generation contract, selection, export artifacts)
```

### 4. Build for Production
Compiles optimized assets into the `/dist` directory for zero-config hosting platforms:
```bash
npm run build
```

---

## Architecture Overview

The codebase is built bottom-up following **Atomic Design** and **Domain-Driven Design (DDD)** patterns:

```text
src/
├── components/              # Global UI Primitives (Atoms & Layout)
│   ├── ui/                  # Reusable low-level widgets (Button, Input, Card, Badge)
│   └── layout/              # Structural shell views (Navbar, Footer)
├── features/                # Domain-Driven Feature Modules
│   └── qr-generator/        # QR Code Domain
│       ├── components/      # Specific organisms (GeneratorForm, BatchList, QRPreview)
│       ├── state/           # Svelte 5 Store State Management (generator.svelte.ts)
│       ├── utils/           # Export/encode pipeline (qrExport.ts: PNG/SVG/PDF/ZIP)
│       └── types.ts         # Strictly-typed TypeScript interfaces
├── lib/                     # Unit tests (generator.test.ts, qrExport.test.ts)
├── App.svelte               # Main Page Orchestrator & Dashboard Shell
└── main.ts                  # Svelte 5 Entrypoint (using mount())
```

---

## Testing & CI

* `npm test` runs the Vitest unit suites: the batch-generation input contract (count/sequence/prefix/contrast limits), row key/selection/deletion behavior, and export artifacts (SVG/PDF signatures, ZIP `PK` header and entry counts).
* **GitHub Actions** (`.github/workflows/ci.yml`) runs `npm ci`, `npm run check`, `npm test`, and `npm run build` on every push to `main` and on pull requests.

---

## Deployment

This project is configured for deployment on **Vercel**:
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **Platform config:** [`vercel.json`](./vercel.json) is committed. It defines the security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`) and a SPA rewrite so client-side deep links serve the app shell instead of a hard 404. See [`SECURITY_RUNBOOK.md`](./SECURITY_RUNBOOK.md) for the header rollout notes.

---

## Security Reporting

See [`SECURITY_RUNBOOK.md`](./SECURITY_RUNBOOK.md) for the security posture of this repository (toolchain audit status, header configuration) and how to report vulnerabilities.

---

## Known Limitations

* **Real-device scanning is not yet validated.** QR fidelity is evidenced by a pixel-exact cross-check against the `qrcode` encoder matrices; a physical phone-camera scan pass is still recommended before production use.
* **PNG export requires a browser `<canvas>`**; SVG/PDF/ZIP generation is pure JS.
* **No persistence and no backend:** state lives in memory only; sample rows and scan counts are demo data.
* **Single page, no router.** Deep links fall through to the app shell (SPA rewrite) but there are no additional routes.

---

## Asset Provenance

* `public/favicon.svg` is first-party artwork committed with this repository; no third-party license obligations are known. If a third-party origin is ever identified, replace the file and record attribution here.
* The Vite/Svelte scaffold leftovers and an unattributed third-party icon sprite previously sitting in `public/` have been removed rather than shipped without license documentation.
* All runtime dependencies are permissively licensed (MIT, ISC, Apache-2.0, BSD-3-Clause); see their package metadata for exact terms.

---

## Contributing

Before opening a pull request, make sure `npm run check`, `npm test`, and `npm run build` all pass — the same gates run in CI.

---

## License

Released under the [MIT License](./LICENSE).
