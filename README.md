<div align="center">

# Forge

**An in-browser code playground — write HTML, CSS and JavaScript and see it run live, with a captured console.**

A Monaco (VS Code) editor on one side, a sandboxed live preview on the other, and a console that catches every `log` and runtime error from your code. React + TypeScript.

[**▶ Live demo**](https://claude.ai/artifact/A2Efrpt1oRMWFDDd6hrvCp)

![React](https://img.shields.io/badge/React-19-087ea4)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![Monaco](https://img.shields.io/badge/Monaco-editor-1f9cf0)

</div>

---

## Features

- **Two modes — Vanilla and React** — switch between an HTML/CSS/JS playground and a **React/JSX** one. In React mode your JSX is transpiled **in the browser** with Babel (lazy-loaded) and rendered with a locally-bundled React/ReactDOM — no build server, no CDN. Compile errors surface in the console.
- **Monaco editor** — the same editor that powers VS Code, bundled locally (no CDN) with its language workers, giving real syntax highlighting and IntelliSense across the files.
- **Live preview** — your three files are composed into a single document and rendered in a **sandboxed iframe** (`sandbox="allow-scripts"`), re-running automatically a fraction of a second after you stop typing.
- **Captured console** — a small bridge injected into the preview forwards every `console.log/info/warn/error`, plus uncaught exceptions and unhandled promise rejections, to a console panel in the app via `postMessage`.
- **Safe by construction** — user code runs in an opaque-origin sandbox with no access to the host page or your data; the playground only receives the messages the bridge chooses to send.
- **Shareable links** — one click packs the whole playground into a URL (compressed with lz-string in the hash); open the link anywhere and the exact code loads back. No backend, no storage.
- **Persistent** — your work is saved to `localStorage`, so a reload keeps your code; one click resets to the starter.

## How it works

```
 Monaco editor ──▶ files { html, css, js }
                         │  (debounced)
                         ▼
          buildSrcDoc()  ──▶  <iframe sandbox srcDoc=…>
                                      │  console bridge
                                      ▼  postMessage
                              Console panel in the app
```

The preview never shares an origin with the app, so it can run arbitrary user JavaScript safely; communication is one-way through `postMessage`.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · monaco-editor (+ `@monaco-editor/react`) · lucide-react

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Project structure

```
src/
  lib/
    monaco.ts    local Monaco setup (language workers, no CDN)
    starter.ts   file model + starters for both modes
    preview.ts   buildSrcDoc / buildReactSrcDoc + the console bridge
    transpile.ts in-browser JSX → JS via @babel/standalone (lazy-loaded)
    share.ts     compress the project into / out of a shareable URL hash
  vendor/        React + ReactDOM UMD builds, injected into the React preview
  components/
    CodeEditor.tsx   Monaco wrapper (language per file)
    Preview.tsx      sandboxed iframe
    ConsolePanel.tsx forwarded logs and errors
    ShareModal.tsx   the shareable link
  App.tsx            tabs, debounced auto-run, console collection, share, persistence
```

## License

MIT
