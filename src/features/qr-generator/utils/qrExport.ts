import QRCode from 'qrcode';
import type { ErrorCorrectionLevel, QRCodeItem } from '../types';

/**
 * Export/encode helpers for QR artifacts.
 *
 * - `getQrEncodeError` validates that a value fits into a QR code before an
 *   item is created or a canvas render is attempted (fixes silent stale
 *   previews when a value exceeds QR capacity).
 * - `exportItemFile` produces the per-item artifact in the item's declared
 *   format (PNG / SVG / PDF).
 * - `exportBatchZip` bundles every item of a batch into a dependency-free
 *   store-method ZIP archive.
 */

// Quiet zone of 4 modules (ISO/IEC 18004) so exported artifacts stay scannable.
const EXPORT_MARGIN = 4;

/** Hex '#rrggbb' → PDF `rg` color operands (0..1 components). */
function pdfRgb(hex: string): string {
  const value = parseInt(hex.replace(/^#/, ''), 16);
  const channel = (raw: number) => (raw / 255).toFixed(3);
  return `${channel((value >> 16) & 0xff)} ${channel((value >> 8) & 0xff)} ${channel(value & 0xff)}`;
}

/**
 * Returns a human-readable error when `value` cannot be encoded into a QR
 * code at the requested error-correction level, or `null` when it encodes
 * cleanly. Capacity depends on the level, so validation must use the same
 * level the renderer will use.
 */
export function getQrEncodeError(value: string, errorCorrectionLevel: ErrorCorrectionLevel): string | null {
  try {
    QRCode.create(value, { errorCorrectionLevel });
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : 'Value cannot be encoded as a QR code';
  }
}

export type ExportFile = { blob: Blob; filename: string };

function sanitizeFilename(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+/, '') || 'qr-code';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapePdfText(text: string): string {
  // Keep the PDF string literal safe and ASCII-only (offsets are byte-exact).
  return text
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/([()\\])/g, '\\$1');
}

async function renderPngBytes(item: QRCodeItem): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  await QRCode.toCanvas(canvas, item.value, {
    width: item.size,
    margin: EXPORT_MARGIN,
    color: { dark: item.colorDark, light: item.colorLight },
    errorCorrectionLevel: item.errorCorrection
  });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');
  return new Uint8Array(await blob.arrayBuffer());
}

async function renderSvgText(item: QRCodeItem): Promise<string> {
  const svg = await QRCode.toString(item.value, {
    type: 'svg',
    width: item.size,
    margin: EXPORT_MARGIN,
    color: { dark: item.colorDark, light: item.colorLight },
    errorCorrectionLevel: item.errorCorrection
  });
  // Embed the encoded value as accessible title so the artifact is
  // self-describing and machine-verifiable.
  return svg.replace(/^<svg([^>]*)>/, `<svg$1><title>${escapeXml(item.value)}</title>`);
}

function renderPdfBytes(item: QRCodeItem): Uint8Array {
  const qr = QRCode.create(item.value, { errorCorrectionLevel: item.errorCorrection });
  const count = qr.modules.size;
  const data = qr.modules.data;
  const size = item.size;
  const unit = size / (count + EXPORT_MARGIN * 2);
  const fmt = (n: number) => n.toFixed(3);

  // Vector PDF: light-color page, one dark-color rectangle per horizontal run.
  let content = `q ${pdfRgb(item.colorLight)} rg 0 0 ${size} ${size} re f ${pdfRgb(item.colorDark)} rg\n`;
  for (let row = 0; row < count; row++) {
    let col = 0;
    while (col < count) {
      if (data[row * count + col] === 0) {
        col++;
        continue;
      }
      const start = col;
      while (col < count && data[row * count + col] !== 0) col++;
      const x = (start + EXPORT_MARGIN) * unit;
      const y = size - (row + EXPORT_MARGIN + 1) * unit;
      content += `${fmt(x)} ${fmt(y)} ${fmt((col - start) * unit)} ${fmt(unit)} re f\n`;
    }
  }
  content += 'Q';

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${size} ${size}] /Resources << >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    `<< /Title (${escapePdfText(item.value)}) >>`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += `${off.toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new Uint8Array(pdf.split('').map((c) => c.charCodeAt(0)));
}

async function renderItemBytes(item: QRCodeItem): Promise<Uint8Array> {
  if (item.format === 'SVG') {
    return new TextEncoder().encode(await renderSvgText(item));
  }
  if (item.format === 'PDF') {
    return renderPdfBytes(item);
  }
  return renderPngBytes(item);
}

function itemMime(format: QRCodeItem['format']): string {
  return format === 'SVG' ? 'image/svg+xml' : format === 'PDF' ? 'application/pdf' : 'image/png';
}

function itemExtension(format: QRCodeItem['format']): string {
  return format === 'SVG' ? 'svg' : format === 'PDF' ? 'pdf' : 'png';
}

/** Per-item export in the item's declared format (PNG / SVG / PDF). */
export async function exportItemFile(item: QRCodeItem): Promise<ExportFile> {
  const bytes = await renderItemBytes(item);
  return {
    blob: new Blob([bytes as unknown as BlobPart], { type: itemMime(item.format) }),
    filename: `${sanitizeFilename(item.name)}.${itemExtension(item.format)}`
  };
}

/** Batch export: one ZIP entry per item, each in the item's declared format. */
export async function exportBatchZip(items: QRCodeItem[], batchName: string): Promise<ExportFile> {
  const entries: ZipEntry[] = [];
  const usedNames = new Set<string>();
  for (const item of items) {
    let name = `${sanitizeFilename(item.name)}.${itemExtension(item.format)}`;
    for (let n = 2; usedNames.has(name); n++) {
      name = `${sanitizeFilename(item.name)}-${n}.${itemExtension(item.format)}`;
    }
    usedNames.add(name);
    entries.push({ name, bytes: await renderItemBytes(item) });
  }
  return {
    blob: new Blob([buildZip(entries) as unknown as BlobPart], { type: 'application/zip' }),
    filename: `${sanitizeFilename(batchName) || 'qr-batch'}.zip`
  };
}

/** Triggers a browser download for the given artifact. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------
// Minimal dependency-free ZIP writer (store method, no compression).
// ---------------------------------------------------------------------------

type ZipEntry = { name: string; bytes: Uint8Array };

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Fixed DOS timestamp (2026-01-01 00:00) for deterministic archives.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

function buildZip(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.bytes);

    const local = new Uint8Array(30 + nameBytes.length + entry.bytes.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true); // version needed
    localView.setUint16(6, 0x0800, true); // UTF-8 filenames
    localView.setUint16(8, 0, true); // method: stored
    localView.setUint16(10, DOS_TIME, true);
    localView.setUint16(12, DOS_DATE, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, entry.bytes.length, true);
    localView.setUint32(22, entry.bytes.length, true);
    localView.setUint16(26, nameBytes.length, true);
    localView.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    local.set(entry.bytes, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true); // version made by
    centralView.setUint16(6, 20, true); // version needed
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true); // method: stored
    centralView.setUint16(12, DOS_TIME, true);
    centralView.setUint16(14, DOS_DATE, true);
    centralView.setUint32(16, crc, true);
    centralView.setUint32(20, entry.bytes.length, true);
    centralView.setUint32(24, entry.bytes.length, true);
    centralView.setUint16(28, nameBytes.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const eocd = new Uint8Array(22);
  const eocdView = new DataView(eocd.buffer);
  eocdView.setUint32(0, 0x06054b50, true);
  eocdView.setUint16(4, 0, true);
  eocdView.setUint16(6, 0, true);
  eocdView.setUint16(8, entries.length, true);
  eocdView.setUint16(10, entries.length, true);
  eocdView.setUint32(12, centralSize, true);
  eocdView.setUint32(16, offset, true);
  eocdView.setUint16(20, 0, true);

  const out = new Uint8Array(offset + centralSize + eocd.length);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}
