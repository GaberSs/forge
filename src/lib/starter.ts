export type Mode = 'vanilla' | 'react';

export interface FileDef {
  key: string;
  label: string;
  language: string;
}

export type FileMap = Record<string, string>;

export const MODE_FILES: Record<Mode, FileDef[]> = {
  vanilla: [
    { key: 'html', label: 'index.html', language: 'html' },
    { key: 'css', label: 'styles.css', language: 'css' },
    { key: 'js', label: 'script.js', language: 'javascript' },
  ],
  react: [
    { key: 'jsx', label: 'App.jsx', language: 'javascript' },
    { key: 'css', label: 'styles.css', language: 'css' },
  ],
};

const SHARED_CSS = `* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 30% 20%, #1e293b, #020617);
  font-family: ui-sans-serif, system-ui, sans-serif;
  color: #e2e8f0;
}
.card {
  width: min(360px, 90vw);
  padding: 28px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  text-align: center;
}
.eyebrow { margin: 0; letter-spacing: 0.3em; font-size: 12px; color: #818cf8; }
h1 { margin: 6px 0 2px; font-size: 44px; font-variant-numeric: tabular-nums; }
.sub { margin: 0 0 16px; font-size: 13px; color: #94a3b8; }
button {
  margin-top: 8px;
  padding: 10px 18px;
  border: 0;
  border-radius: 10px;
  background: #6366f1;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.1s;
}
button:active { transform: scale(0.96); }`;

export const STARTERS: Record<Mode, FileMap> = {
  vanilla: {
    html: `<main class="card">
  <p class="eyebrow">Forge</p>
  <h1 id="clock">--:--:--</h1>
  <p class="sub">Edite o código — o preview atualiza sozinho.</p>
  <canvas id="stage" width="320" height="120"></canvas>
  <button id="ping">Logar no console</button>
</main>`,
    css: SHARED_CSS + `
canvas { width: 100%; border-radius: 12px; background: #0b1220; }`,
    js: `// Relógio ao vivo
const clock = document.getElementById('clock');
setInterval(() => {
  clock.textContent = new Date().toLocaleTimeString('pt-BR');
}, 1000);

// Bolinha quicando no canvas
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
let x = 40, y = 60, vx = 2.4, vy = 1.8;
function frame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  x += vx; y += vy;
  if (x < 10 || x > canvas.width - 10) vx *= -1;
  if (y < 10 || y > canvas.height - 10) vy *= -1;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#818cf8';
  ctx.fill();
  requestAnimationFrame(frame);
}
frame();

let count = 0;
document.getElementById('ping').addEventListener('click', () => {
  count++;
  console.log('Clique nº', count, '— tudo funcionando ✨');
});

console.info('Forge pronto. Edite e veja a mágica.');`,
  },
  react: {
    // React e ReactDOM estão disponíveis como globais — sem imports.
    jsx: `function App() {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    console.info('Componente React montado ✨');
  }, []);

  return (
    <main className="card">
      <p className="eyebrow">Forge · React</p>
      <h1>{count}</h1>
      <p className="sub">JSX transpilado no navegador, ao vivo.</p>
      <button onClick={() => setCount((c) => c + 1)}>Incrementar</button>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);`,
    css: SHARED_CSS,
  },
};
