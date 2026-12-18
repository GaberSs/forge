import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { FileMap, Mode } from '@/lib/starter';

const PREFIX = '#code=';

export interface Project {
  mode: Mode;
  filesByMode: Record<Mode, FileMap>;
}

export function encodeProject(project: Project): string {
  return compressToEncodedURIComponent(JSON.stringify(project));
}

export function shareUrl(project: Project): string {
  const base = location.href.split('#')[0];
  return base + PREFIX + encodeProject(project);
}

function valid(p: unknown): p is Project {
  const o = p as Project;
  return !!o && (o.mode === 'vanilla' || o.mode === 'react') && !!o.filesByMode?.vanilla && !!o.filesByMode?.react;
}

/** Read a shared project from the URL hash, if present and valid. */
export function readSharedProject(): Project | null {
  if (!location.hash.startsWith(PREFIX)) return null;
  try {
    const json = decompressFromEncodedURIComponent(location.hash.slice(PREFIX.length));
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (valid(parsed)) return parsed;
  } catch {
    /* malformed link */
  }
  return null;
}
