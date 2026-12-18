import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Share2, Zap } from 'lucide-react';
import { FILE_META, STARTER, type FileKey, type Files } from '@/lib/starter';
import { buildSrcDoc, type ConsoleEntry } from '@/lib/preview';
import { readSharedFiles, shareUrl } from '@/lib/share';
import { CodeEditor } from '@/components/CodeEditor';
import { Preview } from '@/components/Preview';
import { ConsolePanel } from '@/components/ConsolePanel';
import { ShareModal } from '@/components/ShareModal';

const STORAGE_KEY = 'forge-files';
const FILE_KEYS: FileKey[] = ['html', 'css', 'js'];

function loadFiles(): Files {
  const shared = readSharedFiles();
  if (shared) return shared;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.html != null && parsed.css != null && parsed.js != null) return parsed;
    }
  } catch {
    /* ignore */
  }
  return STARTER;
}

export default function App() {
  const [files, setFiles] = useState<Files>(loadFiles);
  const [active, setActive] = useState<FileKey>('html');
  const [srcDoc, setSrcDoc] = useState('');
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const counter = useRef(0);

  // Debounced auto-run: rebuild the preview and clear the console when code changes.
  useEffect(() => {
    const t = setTimeout(() => {
      setEntries([]);
      setSrcDoc(buildSrcDoc(files));
    }, 400);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch {
      /* ignore */
    }
    return () => clearTimeout(t);
  }, [files]);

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

  const update = (value: string) => setFiles((f) => ({ ...f, [active]: value }));
  const reset = () => {
    setFiles(STARTER);
    setActive('html');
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
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShareLink(shareUrl(files))}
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
        {/* Editor */}
        <section className="flex min-h-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex shrink-0 items-center gap-1 border-b border-border px-2 py-1.5">
            {FILE_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={
                  'rounded-md px-3 py-1.5 font-mono text-xs transition-colors ' +
                  (active === key ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground')
                }
              >
                {FILE_META[key].label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">
            <CodeEditor file={active} value={files[active]} onChange={update} />
          </div>
        </section>

        {/* Preview + console */}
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
