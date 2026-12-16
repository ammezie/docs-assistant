---
title: Installation
---

# Installation

Kestrel needs Node.js 22 or later. Check your version before you start.

```bash
node --version
```

## Create a project

Create a new project with the starter kit. The installer asks which database you use and whether you want server-rendered views.

```bash
npm create kestrel@latest my-app
cd my-app
npm run dev
```

The development server listens on port 3333 and restarts when a file changes.

## Environment variables

Configuration lives in a `.env` file at the project root. The `APP_KEY` variable signs cookies and encrypted values, so generate a random one for every environment and never commit it.
