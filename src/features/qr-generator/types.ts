export interface QRCodeItem {
  id: string;
  name: string;
  value: string;
  batchName: string;
  status: 'active' | 'archived' | 'expired';
  scanCount: number;
  createdAt: string;
  format: 'PNG' | 'SVG' | 'PDF';
  size: number; // in pixels
}

export interface BatchSettings {
  batchName: string;
  prefix: string;
  baseUrl: string; // Added to capture custom routing targets
  startSequence: number;
  count: number;
  format: 'PNG' | 'SVG' | 'PDF';
  size: number;
  errorCorrection: 'L' | 'M' | 'Q' | 'H';
}