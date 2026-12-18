import reactUMD from '@/vendor/react.umd.js?raw';
import reactDOMUMD from '@/vendor/react-dom.umd.js?raw';
import type { FileMap } from '@/lib/starter';

/**
 * Script injected into the preview iframe. It forwards console output and
 * runtime errors to the parent window so the playground can show them.
 */
const CONSOLE_BRIDGE = `
(function () {
  var send = function (level, args) {
    try {
      parent.postMessage({ __forge: true, level: level, args: Array.prototype.map.call(args, function (a) {
        try { return typeof a === 'object' ? JSON.stringify(a, null, 0) : String(a); }
        catch (e) { return String(a); }
      }) }, '*');
    } catch (e) {}
  };
  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (lvl) {
    var orig = console[lvl];
    console[lvl] = function () { send(lvl, arguments); if (orig) orig.apply(console, arguments); };
  });
  window.addEventListener('error', function (e) {
    send('error', [e.message + (e.lineno ? '  (linha ' + e.lineno + ':' + e.colno + ')' : '')]);
  });
  window.addEventListener('unhandledrejection', function (e) {
    send('error', ['Promise não tratada: ' + (e.reason && e.reason.message ? e.reason.message : e.reason)]);
  });
})();
`;

export function buildSrcDoc(files: FileMap): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${files.css}</style>
</head>
<body>
${files.html}
<script>${CONSOLE_BRIDGE}</script>
<script>
try { ${files.js} } catch (err) { console.error(err && err.message ? err.message : err); }
</script>
</body>
</html>`;
}

/** React preview: inject React/ReactDOM (UMD) + the already-transpiled user code. */
export function buildReactSrcDoc(css: string, transpiledJs: string): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${reactUMD}</script>
<script>${reactDOMUMD}</script>
<script>${CONSOLE_BRIDGE}</script>
<script>
try { ${transpiledJs} } catch (err) { console.error(err && err.message ? err.message : err); }
</script>
</body>
</html>`;
}

export interface ConsoleEntry {
  id: number;
  level: 'log' | 'info' | 'warn' | 'error' | 'debug';
  text: string;
}
