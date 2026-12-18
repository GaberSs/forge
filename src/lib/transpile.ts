let babelPromise: Promise<typeof import('@babel/standalone')> | null = null;

function getBabel() {
  if (!babelPromise) babelPromise = import('@babel/standalone');
  return babelPromise;
}

export interface TranspileResult {
  code?: string;
  error?: string;
}

/** Transpile JSX to classic React.createElement calls (React is a global). */
export async function transpileJsx(source: string): Promise<TranspileResult> {
  try {
    const Babel = await getBabel();
    const out = Babel.transform(source, {
      presets: [['react', { runtime: 'classic' }]],
      filename: 'App.jsx',
    });
    return { code: out?.code ?? '' };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
