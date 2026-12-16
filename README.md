# Sensory Shelf

An interactive 3D coffee sample tracker built for Food Tech R&D teams. Organize samples across multiple themed cafe shelves, inspect sensory notes and live shelf-life countdowns, and sync data directly to Google Sheets + Google Drive with zero backend servers.

![Sensory Shelf 3D Preview](./assets/preview-3d.png)

## What's Included

- **Interactive 3D Cafe Shelf** — Bright Scandinavian sunlit studio with smooth orbit/zoom camera controls, soft shadows, and live LED status beacons (`Fresh`, `Check Soon`, `Expired`) beneath every slot.
- **8 Cute Clay-Style 3D Coffee Objects** — Pure color-block procedural meshes (no noisy text on the 3D objects):
  - Bean Window Bag (`pouch`)
  - Gable Bean Bag (`kraft_bag`)
  - Zip-Lock Pouch (`zip_pouch`)
  - Cafe Takeaway Cup (`cup`)
  - Ceramic Mug with Latte & Saucer (`mug`)
  - RTD Can (`can`)
  - Squat Milk Bottle (`bottle`)
  - Frosted Bean Jar (`jar`)
- **Custom Object Colors** — Pick from 10 curated cafe swatches or any custom hex color; accent tones (sleeves, ribbons, bands) harmonize automatically.
- **Multi-Shelf Cafe Wall** — Create and organize unlimited named shelves (e.g., *Main Shelf*, *Cold Brew*, *Competitors*) in 5 wood/pastel styles (**Honey Birch**, **Matcha Sage**, **Peach Cream**, **Oat Sky**, **Espresso Walnut**). Glide smoothly between shelves via bottom pill tabs, edge arrows, `←` / `→` keys, or clicking neighboring shelves in 3D.
- **Product Inspector & Live Shelf-Life Tracker** — Click any coffee to focus the camera and open the slide-over drawer showing its reference photo, elapsed time on shelf, expiry countdown, progress bar, sensory/taste tags, and R&D remarks.
- **Passcode-Protected Edit Mode** — Anyone with the link can browse freely; R&D teammates unlock Edit Mode to add, edit, move, or delete samples and upload auto-compressed product photos.
- **2D Table View, Search, Filters & CSV Export** — Search across names, origins, taste notes, batches, and shelves; filter by freshness status or storage condition; toggle to a 2D spreadsheet view with 1-click Excel-compatible CSV export.
- **Zero-Backend Data Sync** — Connects to Google Sheets + Google Drive via a lightweight Google Apps Script Web App, with an automatic **Local Demo Mode** (`localStorage`) when `VITE_APPS_SCRIPT_URL` is left blank.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide Icons
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Data & Image Storage:** Google Sheets + Google Drive via Google Apps Script Web App

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173/`.

- **Local Demo Mode:** Leave `VITE_APPS_SCRIPT_URL` blank in `.env` (default Edit Mode passcode: `RD2026`).
- **Live Google Sheets Mode:** Set `VITE_APPS_SCRIPT_URL` in `.env` to your deployed Google Apps Script Web App URL.

## Build

```bash
npm run build
npm run preview
```
