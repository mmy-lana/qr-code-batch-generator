import type { QRCodeItem, BatchSettings, ErrorCorrectionLevel } from '../types';
import { getQrEncodeError } from '../utils/qrExport';

/**
 * Insecure-context-safe id generation. `crypto.randomUUID` is
 * secure-context-only and crashes on plain-HTTP LAN origins (the documented
 * device-testing workflow), so derive ids from `crypto.getRandomValues`,
 * which is available in every context.
 */
function makeItemId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return `QR-${hex.toUpperCase()}`;
}

// ---------------------------------------------------------------------------
// Input contract (BUG-002 / BUG-004). Single source of truth for the form's
// inline errors and the store's boundary rejection — never two messages.
// ---------------------------------------------------------------------------

export function getCountError(count: number): string | null {
  if (!Number.isInteger(count)) return 'Generation Count must be a whole number.';
  if (count < 1) return 'Generation Count must be at least 1.';
  if (count > 100) return 'Generation Count cannot exceed 100 (Max 100 per run).';
  return null;
}

export function getSequenceError(startSequence: number): string | null {
  if (!Number.isInteger(startSequence)) return 'Sequence Start must be a whole number.';
  if (startSequence < 0) return 'Sequence Start cannot be negative.';
  return null;
}

export function getPrefixError(prefix: string): string | null {
  return prefix.trim() === '' ? 'Code Prefix must not be empty.' : null;
}

function hexLuminance(hex: string): number {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return NaN;
  const value = parseInt(match[1], 16);
  const channel = (raw: number) => {
    const s = raw / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel((value >> 16) & 0xff)
    + 0.7152 * channel((value >> 8) & 0xff)
    + 0.0722 * channel(value & 0xff);
}

/**
 * Once colors are user-configurable, low-contrast pairs become reachable and
 * would produce QR symbols that fail to scan — reject them up front.
 */
export function getColorContrastError(colorDark: string, colorLight: string): string | null {
  const dark = hexLuminance(colorDark);
  const light = hexLuminance(colorLight);
  if (Number.isNaN(dark) || Number.isNaN(light)) return 'QR colors must be 6-digit hex colors.';
  const ratio = (Math.max(dark, light) + 0.05) / (Math.min(dark, light) + 0.05);
  return ratio >= 4.5
    ? null
    : `QR colors need a contrast ratio of at least 4.5:1 for reliable scanning (currently ${ratio.toFixed(2)}:1).`;
}

// Mock SaaS QR codes generated out-of-the-box
const mockQRData: QRCodeItem[] = [
  {
    id: 'QR-9182',
    name: 'vcard-sequoia-001',
    value: 'https://vcard.seq.co/s/001',
    batchName: 'Sequoia Sales VCards',
    status: 'active',
    scanCount: 142,
    createdAt: '2026-07-10 14:32',
    format: 'SVG',
    size: 512,
    errorCorrection: 'Q',
    colorDark: '#09090b',
    colorLight: '#ffffff'
  },
  {
    id: 'QR-9183',
    name: 'vcard-sequoia-002',
    value: 'https://vcard.seq.co/s/002',
    batchName: 'Sequoia Sales VCards',
    status: 'active',
    scanCount: 98,
    createdAt: '2026-07-10 14:32',
    format: 'SVG',
    size: 512,
    errorCorrection: 'Q',
    colorDark: '#09090b',
    colorLight: '#ffffff'
  },
  {
    id: 'QR-9184',
    name: 'vcard-sequoia-003',
    value: 'https://vcard.seq.co/s/003',
    batchName: 'Sequoia Sales VCards',
    status: 'archived',
    scanCount: 12,
    createdAt: '2026-07-10 14:32',
    format: 'SVG',
    size: 512,
    errorCorrection: 'Q',
    colorDark: '#09090b',
    colorLight: '#ffffff'
  },
  {
    id: 'QR-1044',
    name: 'promo-summer-2026',
    value: 'https://promo.seq.co/summer26?ref=instore',
    batchName: 'Summer Promo Campaign',
    status: 'active',
    scanCount: 840,
    createdAt: '2026-06-22 09:15',
    format: 'PNG',
    size: 1024,
    errorCorrection: 'Q',
    colorDark: '#09090b',
    colorLight: '#ffffff'
  },
  {
    id: 'QR-1045',
    name: 'promo-winter-2025',
    value: 'https://promo.seq.co/winter25?ref=instore',
    batchName: 'Winter Promo Campaign',
    status: 'expired',
    scanCount: 2311,
    createdAt: '2025-11-01 10:00',
    format: 'PDF',
    size: 2048,
    errorCorrection: 'Q',
    colorDark: '#09090b',
    colorLight: '#ffffff'
  }
];

class QRStore {
  items = $state<QRCodeItem[]>(mockQRData);
  /** User-visible error from the last generation attempt (e.g. over-capacity values). */
  lastError = $state<string | null>(null);
  private _selectedId = $state<string | null>('QR-9182');

  get selectedId() {
    return this._selectedId;
  }

  /** Selecting a row dismisses any stale generation error. */
  set selectedId(id: string | null) {
    this._selectedId = id;
    this.lastError = null;
  }

  get selectedItem() {
    return this.items.find(item => item.id === this.selectedId) || null;
  }

  generateBatch(settings: BatchSettings) {
    // Input contract (BUG-002): reject invalid requests with visible messaging
    // and zero rows instead of silently generating nothing or fractional/absurd
    // row counts. The form shows the same messages inline and disables Generate.
    const contractError = [
      getCountError(settings.count),
      getSequenceError(settings.startSequence),
      getPrefixError(settings.prefix),
      getColorContrastError(settings.colorDark, settings.colorLight)
    ].filter((message): message is string => message !== null).join(' ');
    if (contractError) {
      this.lastError = contractError;
      return;
    }

    const newItems: QRCodeItem[] = [];
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    // Normalize trailing slash
    const base = settings.baseUrl.endsWith('/') ? settings.baseUrl : `${settings.baseUrl}/`;

    let attempted = 0;
    let skipped = 0;
    for (let i = 0; i < settings.count; i++) {
      attempted++;
      const sequenceNum = settings.startSequence + i;
      const id = makeItemId();
      const name = `${settings.prefix}-${sequenceNum}`;
      const value = `${base}${name}`; // Dynamically links to your custom URL

      // Reject values that cannot be encoded into a QR code instead of
      // creating items whose preview would silently show a stale code.
      if (getQrEncodeError(value, settings.errorCorrection) !== null) {
        skipped++;
        continue;
      }

      newItems.push({
        id,
        name,
        value,
        batchName: settings.batchName || 'Default Batch',
        status: 'active',
        scanCount: 0,
        createdAt: timestamp,
        format: settings.format,
        size: settings.size,
        errorCorrection: settings.errorCorrection,
        colorDark: settings.colorDark,
        colorLight: settings.colorLight
      });
    }

    this.items = [...newItems, ...this.items];
    if (newItems.length > 0) {
      this._selectedId = newItems[0].id;
    } else if (skipped > 0) {
      // Nothing valid was produced: never leave a stale code on screen.
      this._selectedId = null;
    }
    this.lastError = skipped > 0
      ? (newItems.length > 0
          ? `Skipped ${skipped} of ${attempted} item(s): the encoded URL exceeds the maximum QR code capacity.`
          : 'Batch not generated: the encoded URL exceeds the maximum QR code capacity. Shorten the Target Base URL or Code Prefix.')
      : null;
  }

  deleteItem(id: string) {
    this.items = this.items.filter(item => item.id !== id);
    if (this._selectedId === id) {
      this._selectedId = this.items[0]?.id || null;
    }
    this.lastError = null;
  }
}

export const qrStore = new QRStore();