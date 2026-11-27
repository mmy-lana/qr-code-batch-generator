// INFRA-001: unit tests for the export artifact pipeline (regression guard for
// the BUG-003 export implementation): file signatures, entry counts, filenames.
// PNG rendering is covered by the browser pipeline only (it requires a DOM
// <canvas>); SVG and PDF bytes are fully verifiable in Node.
import { describe, it, expect } from 'vitest';
import { getQrEncodeError, exportItemFile, exportBatchZip } from '../features/qr-generator/utils/qrExport';
import type { QRCodeItem } from '../features/qr-generator/types';

function item(overrides: Partial<QRCodeItem> = {}): QRCodeItem {
  return {
    id: 'QR-0000000000000001',
    name: 'unit-1',
    value: 'https://example.com/unit-1',
    batchName: 'Unit Batch',
    status: 'active',
    scanCount: 0,
    createdAt: '2026-01-01 00:00',
    format: 'SVG',
    size: 180,
    errorCorrection: 'Q',
    colorDark: '#000000',
    colorLight: '#ffffff',
    ...overrides,
  };
}

describe('getQrEncodeError', () => {
  it('accepts values within QR capacity at the requested level', () => {
    expect(getQrEncodeError('https://example.com/unit-1', 'Q')).toBeNull();
  });

  it('rejects values beyond maximum QR capacity', () => {
    expect(getQrEncodeError(`https://example.com/${'x'.repeat(3000)}`, 'Q')).toBeTruthy();
  });

  it('enforces the same error-correction level the renderer uses', () => {
    const value = 'x'.repeat(1300);
    expect(getQrEncodeError(value, 'L')).toBeNull();
    expect(getQrEncodeError(value, 'H')).toBeTruthy();
  });
});

describe('exportItemFile', () => {
  it('produces a self-describing SVG artifact', async () => {
    const file = await exportItemFile(item());
    expect(file.filename).toBe('unit-1.svg');
    expect(file.blob.type).toBe('image/svg+xml');
    const text = await file.blob.text();
    expect(text.startsWith('<?xml') || text.startsWith('<svg')).toBe(true);
    expect(text).toContain('<title>https://example.com/unit-1</title>');
  });

  it('produces a PDF artifact with a valid header', async () => {
    const file = await exportItemFile(item({ format: 'PDF' }));
    expect(file.filename).toBe('unit-1.pdf');
    expect(file.blob.type).toBe('application/pdf');
    const bytes = new Uint8Array(await file.blob.arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 8))).toBe('%PDF-1.4');
  });

  it('sanitizes unsafe filename characters', async () => {
    const file = await exportItemFile(item({ name: '../../weird name??' }));
    expect(file.filename).toBe('weird-name-.svg');
    expect(file.filename).not.toContain('/');
    expect(file.filename).not.toContain('..');
  });
});

describe('exportBatchZip', () => {
  it('bundles one ZIP entry per item with a PK signature', async () => {
    const items = [
      item({ id: 'QR-0000000000000001', name: 'unit-1' }),
      item({ id: 'QR-0000000000000002', name: 'unit-2' }),
      item({ id: 'QR-0000000000000003', name: 'unit-3', format: 'PDF' }),
    ];
    const file = await exportBatchZip(items, 'Unit Batch');
    expect(file.filename).toBe('Unit-Batch.zip');
    expect(file.blob.type).toBe('application/zip');
    const bytes = new Uint8Array(await file.blob.arrayBuffer());
    // Local-file-header signature 'PK\x03\x04'
    expect([bytes[0], bytes[1], bytes[2], bytes[3]]).toEqual([0x50, 0x4b, 0x03, 0x04]);
    // One central-directory record ('PK\x01\x02') per entry
    let entries = 0;
    for (let i = 0; i + 3 < bytes.length; i++) {
      if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x01 && bytes[i + 3] === 0x02) entries++;
    }
    expect(entries).toBe(items.length);
  });

  it('de-duplicates entry names within one archive', async () => {
    const items = [item({ id: 'A', name: 'dup' }), item({ id: 'B', name: 'dup' })];
    const file = await exportBatchZip(items, 'Dup');
    const bytes = new Uint8Array(await file.blob.arrayBuffer());
    const text = String.fromCharCode(...bytes);
    expect(text).toContain('dup.svg');
    expect(text).toContain('dup-2.svg');
  });
});
