# Nexus QR Batch Engine

An enterprise-grade, high-performance corporate SaaS dashboard for generating, managing, and downloading scannable QR code sequences at scale. 

**[Live Demo](https://qr-code-batch-generator-phi.vercel.app/)**

---

## 🚀 Key Features

* **Real-Time Scannable Generation:** Leverages robust canvas rendering via the `qrcode` engine for physical phone-camera compatibility.
* **Custom Routing Injection:** Dynamically configure target base URLs (e.g., local server network IPs like `http://192.168.x.x:5173`) to support cross-device Wi-Fi debugging.
* **Collision-Proof Batches:** Employs cryptographically secure UUID segments for uniquely keyed rows, eliminating Svelte compiler key conflicts.
* **SaaS Dashboard Interface:** Optimized with a modern, dense layout leveraging Tailwind CSS v4.

---

## 🛠️ Technology Stack

* **Frontend Framework:** [Svelte 5](https://svelte.dev) (utilizing `$state`, `$derived`, and `$effect` Runes)
* **Styling Engine:** [Tailwind CSS v4](https://tailwindcss.com) (modern CSS-variable configuration, zero config JS)
* **Build System:** [Vite](https://vite.dev)
* **Language:** TypeScript
* **Core Generator:** `qrcode`

---

## 📁 Architecture Overview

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
│       └── types.ts         # Strictly-typed TypeScript interfaces
├── App.svelte               # Main Page Orchestrator & Dashboard Shell
└── main.ts                  # Svelte 5 Entrypoint (using mount())
```

---

## 💻 Local Development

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

### 3. Build for Production
Compiles optimized assets into the `/dist` directory for zero-config hosting platforms:
```bash
npm run build
```

---

## 🌐 Deployment

This project is configured for seamless deployment on **Vercel** or **Netlify**:
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
