import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { Files } from '@/lib/starter';

const PREFIX = '#code=';

/** Compress the three files into a compact, URL-safe string. */
export function encodeFiles(files: Files): string {
  return compressToEncodedURIComponent(JSON.stringify(files));
}

export function shareUrl(files: Files): string {
  const base = location.href.split('#')[0];
  return base + PREFIX + encodeFiles(files);
}

/** Read shared files from the current URL hash, if present. */
export function readSharedFiles(): Files | null {
  if (!location.hash.startsWith(PREFIX)) return null;
  try {
    const json = decompressFromEncodedURIComponent(location.hash.slice(PREFIX.length));
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (parsed.html != null && parsed.css != null && parsed.js != null) return parsed;
  } catch {
    /* malformed link */
  }
  return null;
}
