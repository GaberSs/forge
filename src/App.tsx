import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Share2, Zap } from 'lucide-react';
import { MODE_FILES, STARTERS, type Mode } from '@/lib/starter';
import { buildReactSrcDoc, buildSrcDoc, type ConsoleEntry } from '@/lib/preview';
import { transpileJsx } from '@/lib/transpile';
import { readSharedProject, shareUrl, type Project } from '@/lib/share';
import { CodeEditor } from '@/components/CodeEditor';
import { Preview } from '@/components/Preview';
import { ConsolePanel } from '@/components/ConsolePanel';
import { ShareModal } from '@/components/ShareModal';

const STORAGE_KEY = 'forge-project';

function freshProject(): Project {
  return { mode: 'vanilla', filesByMode: { vanilla: { ...STARTERS.vanilla }, react: { ...STARTERS.react } } };
}

function loadProject(): Project {
  const shared = readSharedProject();
  if (shared) return shared;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p?.filesByMode?.vanilla && p?.filesByMode?.react) return p;
    }
  } catch {
    /* ignore */
  }
  return freshProject();
}

export default function App() {
  const [project, setProject] = useState<Project>(loadProject);
  const { mode, filesByMode } = project;
  const files = filesByMode[mode];
  const [active, setActive] = useState<string>(MODE_FILES[mode][0].key);
  const [srcDoc, setSrcDoc] = useState('');
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const counter = useRef(0);

  // Debounced auto-run. React mode transpiles JSX first (Babel, lazy-loaded).
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      setEntries([]);
      if (mode === 'vanilla') {
        setSrcDoc(buildSrcDoc(files));
      } else {
        const result = await transpileJsx(files.jsx);
        if (cancelled) return;
        if (result.error) {
          setSrcDoc(buildReactSrcDoc(files.css, `console.error(${JSON.stringify('Erro de compilação: ' + result.error)});`));
        } else {
          setSrcDoc(buildReactSrcDoc(files.css, result.code ?? ''));
        }
      }
    }, 450);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      /* ignore */
    }
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [project, files, mode]);

  // Collect console output / errors from the preview iframe.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const data = e.data;
      if (!data || !data.__forge) return;
      setEntries((prev) => [
        ...prev.slice(-199),
        { id: counter.current++, level: data.level, text: (data.args ?? []).join(' ') },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const update = (value: string) =>
    setProject((p) => ({ ...p, filesByMode: { ...p.filesByMode, [p.mode]: { ...p.filesByMode[p.mode], [active]: value } } }));

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setProject((p) => ({ ...p, mode: next }));
    setActive(MODE_FILES[next][0].key);
  };

  const reset = () => {
    setProject((p) => ({ ...p, filesByMode: { ...p.filesByMode, [p.mode]: { ...STARTERS[p.mode] } } }));
    setActive(MODE_FILES[mode][0].key);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Zap className="size-4" />
          </span>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold">Forge</h1>
            <p className="text-xs text-muted-foreground">Playground de código com preview ao vivo</p>
          </div>
          <div className="ml-3 flex rounded-lg border border-border p-0.5 text-xs">
            {(['vanilla', 'react'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={
                  'rounded-md px-2.5 py-1 font-medium transition-colors ' +
                  (mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')
                }
              >
                {m === 'vanilla' ? 'Vanilla' : 'React'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareLink(shareUrl(project))}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Share2 className="size-3.5" />
            Compartilhar
          </button>
          <button
            onClick={reset}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Resetar
          </button>
        </div>
      </header>
      {shareLink !== null && <ShareModal url={shareLink} onClose={() => setShareLink(null)} />}

      <main className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        <section className="flex min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex shrink-0 items-center gap-1 border-b border-border px-2 py-1.5">
            {MODE_FILES[mode].map((f) => (
              <button
                key={f.key}
                onClick={() => setActive(f.key)}
                className={
                  'rounded-md px-3 py-1.5 font-mono text-xs transition-colors ' +
                  (active === f.key ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground')
                }
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor
              path={MODE_FILES[mode].find((f) => f.key === active)!.label}
              language={MODE_FILES[mode].find((f) => f.key === active)!.language}
              value={files[active] ?? ''}
              onChange={update}
            />
          </div>
        </section>

        <section className="grid min-h-0 grid-rows-[1.6fr_1fr]">
          <div className="min-h-0 border-b border-border">
            <Preview srcDoc={srcDoc} />
          </div>
          <div className="min-h-0">
            <ConsolePanel entries={entries} onClear={() => setEntries([])} />
          </div>
        </section>
      </main>
    </div>
  );
}
