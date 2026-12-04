import { getSystemStrings } from './systemMessagesI18n';
import { resolveDeviceLocale } from './pushService';

export function escapeHtml(value: unknown): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSafeMediaUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return true;
  }
  if (/^data:application\/pdf;base64,[a-zA-Z0-9+/=\s]+$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function openSafeProofWindow(url: string): void {
  if (!isSafeMediaUrl(url)) {
    alert(getSystemStrings(resolveDeviceLocale()).invalidProofFileUrl);
    return;
  }

  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (!win) return;

  const doc = win.document;
  doc.open();
  doc.close();
  doc.body.style.margin = '0';
  doc.body.style.background = '#0f172a';
  doc.body.style.display = 'flex';
  doc.body.style.alignItems = 'center';
  doc.body.style.justifyContent = 'center';
  doc.body.style.minHeight = '100vh';

  if (url.trim().toLowerCase().startsWith('data:application/pdf')) {
    const iframe = doc.createElement('iframe');
    iframe.src = url;
    iframe.style.width = '100vw';
    iframe.style.height = '100vh';
    iframe.style.border = 'none';
    iframe.setAttribute('sandbox', 'allow-same-origin');
    doc.body.appendChild(iframe);
  } else {
    const img = doc.createElement('img');
    img.src = url;
    img.alt = 'Comprovativo';
    img.style.maxWidth = '100%';
    img.style.maxHeight = '100vh';
    img.style.objectFit = 'contain';
    doc.body.appendChild(img);
  }
}
