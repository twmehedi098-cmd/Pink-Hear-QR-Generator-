# MHN QR Generator

Made by Mehedi.

A free, standalone QR code generator — plain Vite + React + TypeScript + Tailwind,
using the same `qr-code-styling` rendering engine as the original project. No Lovable,
no TanStack Start, no backend. Fully static, so it can be hosted anywhere (Vercel,
Netlify, GitHub Pages, or any static file host).

## Features

- **8 content types**: URL, Text, Email, Phone, SMS, WiFi, vCard, Event (calendar invite)
- **Dot styles**: square, dots, rounded, extra-rounded, classy, classy-rounded
- **Corner square & corner dot styles**, each with its own color
- **Solid or gradient** fill (linear or radial, adjustable rotation), transparent background option
- **Center logo upload** with adjustable size and automatic error-correction boost
- **Frames**: none, rounded, badge, circle — with an optional caption, baked into the exported image
- **Heart shape mask** for the QR body
- **Adjustable margin, error-correction level (L/M/Q/H), and export size**
- **Templates gallery** — 17 ready-made styles you can apply and then tweak
- **Guides tab** with usage tips and FAQ
- Export as PNG, JPG, or SVG; copy raw encoded data

## Run locally

```sh
npm install
npm run dev
```

## Build for production

```sh
npm run build
```

This outputs a static site to `dist/` — upload that folder to any static host.

## Note on templates

The template styles are original color/shape combinations. None of them reproduce
any third-party company's actual logo or trademark — where the original project
referenced specific brands, these have been renamed to describe the visual style
instead (e.g. "Neon Nights" rather than a company name).
