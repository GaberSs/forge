import Editor from '@monaco-editor/react';

interface CodeEditorProps {
  path: string;
  language: string;
  value: string;
  onChange: (value: string) => void;
}

export function CodeEditor({ path, language, value, onChange }: CodeEditorProps) {
  return (
    <Editor
      height="100%"
      theme="vs-dark"
      language={language}
      path={path}
      value={value}
      onChange={(v) => onChange(v ?? '')}
      loading={<div className="grid h-full place-items-center text-sm text-muted-foreground">Carregando editor…</div>}
      options={{
        fontSize: 13,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        padding: { top: 14 },
        tabSize: 2,
        smoothScrolling: true,
        automaticLayout: true,
        renderLineHighlight: 'line',
        scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
      }}
    />
  );
}
