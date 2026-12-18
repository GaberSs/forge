import { forwardRef } from 'react';

/** Sandboxed iframe that renders the composed document. */
export const Preview = forwardRef<HTMLIFrameElement, { srcDoc: string }>(function Preview({ srcDoc }, ref) {
  return (
    <iframe
      ref={ref}
      title="Pré-visualização"
      srcDoc={srcDoc}
      sandbox="allow-scripts allow-modals"
      className="h-full w-full border-0 bg-white"
    />
  );
});
