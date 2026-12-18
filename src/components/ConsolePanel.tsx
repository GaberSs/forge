import { Terminal, Trash2 } from 'lucide-react';
import type { ConsoleEntry } from '@/lib/preview';

const LEVEL_STYLES: Record<ConsoleEntry['level'], string> = {
  log: 'text-foreground',
  info: 'text-sky-400',
  debug: 'text-muted-foreground',
  warn: 'text-amber-400',
  error: 'text-red-400',
};

export function ConsolePanel({ entries, onClear }: { entries: ConsoleEntry[]; onClear: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-border px-3 py-1.5 text-xs">
        <Terminal className="size-3.5 text-muted-foreground" />
        <span className="font-medium">Console</span>
        {entries.length > 0 && (
          <span className="rounded-full bg-muted px-1.5 text-[10px] text-muted-foreground">{entries.length}</span>
        )}
        <button
          onClick={onClear}
          title="Limpar console"
          className="ml-auto grid size-6 place-items-center rounded text-muted-foreground transition-colors hover:text-foreground"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-1.5 font-mono text-xs leading-relaxed">
        {entries.length === 0 ? (
          <p className="py-2 text-muted-foreground">O console está limpo. Use console.log no seu script.</p>
        ) : (
          entries.map((e) => (
            <div key={e.id} className={'whitespace-pre-wrap border-b border-border/40 py-1 ' + LEVEL_STYLES[e.level]}>
              <span className="mr-2 select-none text-muted-foreground/60">›</span>
              {e.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
