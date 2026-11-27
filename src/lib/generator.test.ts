// INFRA-001: unit tests for the batch-generation contract and selection flow
// (regression guard for BUG-001 / BUG-002 / BUG-004 fixes).
import { describe, it, expect, beforeEach } from 'vitest';
import {
  qrStore,
  getCountError,
  getSequenceError,
  getPrefixError,
  getColorContrastError,
} from '../features/qr-generator/state/generator.svelte';
import type { BatchSettings } from '../features/qr-generator/types';

function settings(overrides: Partial<BatchSettings> = {}): BatchSettings {
  return {
    batchName: 'Unit Batch',
    baseUrl: 'https://example.com',
    prefix: 'unit',
    startSequence: 1,
    count: 3,
    format: 'SVG',
    size: 180,
    errorCorrection: 'Q',
    colorDark: '#000000',
    colorLight: '#ffffff',
    ...overrides,
  };
}

beforeEach(() => {
  qrStore.items = [];
  qrStore.selectedId = null;
  qrStore.lastError = null;
});

describe('input contract validators', () => {
  it('rejects non-integer, zero, negative and over-limit counts', () => {
    expect(getCountError(0)).toMatch(/at least 1/);
    expect(getCountError(-5)).toMatch(/at least 1/);
    expect(getCountError(2.5)).toMatch(/whole number/);
    expect(getCountError(1000)).toMatch(/cannot exceed 100/);
    expect(getCountError(1)).toBeNull();
    expect(getCountError(100)).toBeNull();
  });

  it('rejects fractional or negative sequence starts', () => {
    expect(getSequenceError(1.5)).toMatch(/whole number/);
    expect(getSequenceError(-1)).toMatch(/negative/);
    expect(getSequenceError(0)).toBeNull();
  });

  it('rejects an empty prefix', () => {
    expect(getPrefixError('   ')).toMatch(/must not be empty/);
    expect(getPrefixError('ok')).toBeNull();
  });

  it('rejects low-contrast color pairs', () => {
    expect(getColorContrastError('#777777', '#888888')).toMatch(/contrast/i);
    expect(getColorContrastError('#000000', '#ffffff')).toBeNull();
  });
});

describe('generateBatch', () => {
  it('creates exactly `count` rows with sequenced names and linked values', () => {
    qrStore.generateBatch(settings());
    expect(qrStore.items).toHaveLength(3);
    expect(qrStore.items.map((i) => i.name)).toEqual(['unit-1', 'unit-2', 'unit-3']);
    expect(qrStore.items[0].value).toBe('https://example.com/unit-1');
    expect(qrStore.lastError).toBeNull();
  });

  it('normalizes a missing trailing slash on the base URL', () => {
    qrStore.generateBatch(settings({ baseUrl: 'https://example.com/base', count: 1 }));
    expect(qrStore.items[0].value).toBe('https://example.com/base/unit-1');
  });

  it('gives every row a unique QR-<16 hex> id and selects the first new row', () => {
    qrStore.generateBatch(settings({ count: 50 }));
    const ids = qrStore.items.map((i) => i.id);
    expect(new Set(ids).size).toBe(50);
    for (const id of ids) expect(id).toMatch(/^QR-[0-9A-F]{16}$/);
    expect(qrStore.selectedId).toBe(ids[0]);
    expect(qrStore.selectedItem?.name).toBe('unit-1');
  });

  it('rejects out-of-contract requests with a visible error and zero rows', () => {
    for (const bad of [
      settings({ count: 0 }),
      settings({ count: -5 }),
      settings({ count: 2.5 }),
      settings({ count: 1000 }),
      settings({ startSequence: -1 }),
      settings({ prefix: '' }),
    ]) {
      qrStore.generateBatch(bad);
      expect(qrStore.items).toHaveLength(0);
      expect(qrStore.lastError).toBeTruthy();
    }
  });

  it('accepts the documented boundary of 100 rows per run', () => {
    qrStore.generateBatch(settings({ count: 100 }));
    expect(qrStore.items).toHaveLength(100);
    expect(qrStore.lastError).toBeNull();
  });

  it('skips over-capacity values instead of creating stale-preview rows', () => {
    qrStore.generateBatch(settings({ baseUrl: `https://example.com/${'x'.repeat(3000)}`, count: 2 }));
    expect(qrStore.items).toHaveLength(0);
    expect(qrStore.lastError).toMatch(/QR code capacity/);
    expect(qrStore.selectedId).toBeNull();
  });
});

describe('selection and deletion flow', () => {
  it('reselects the first remaining row when the selected row is deleted', () => {
    qrStore.generateBatch(settings());
    const [first, second, third] = qrStore.items;
    qrStore.selectedId = second.id;
    qrStore.deleteItem(second.id);
    expect(qrStore.items.map((i) => i.id)).toEqual([first.id, third.id]);
    expect(qrStore.selectedId).toBe(first.id);
  });

  it('clears the selection when the last row is deleted', () => {
    qrStore.generateBatch(settings({ count: 1 }));
    qrStore.deleteItem(qrStore.items[0].id);
    expect(qrStore.items).toHaveLength(0);
    expect(qrStore.selectedId).toBeNull();
    expect(qrStore.selectedItem).toBeNull();
  });
});
