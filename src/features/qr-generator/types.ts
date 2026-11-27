export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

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
  errorCorrection: ErrorCorrectionLevel;
  colorDark: string; // QR module (foreground) color, hex
  colorLight: string; // background / quiet-zone color, hex
}

export interface BatchSettings {
  batchName: string;
  prefix: string;
  baseUrl: string; // Added to capture custom routing targets
  startSequence: number;
  count: number;
  format: 'PNG' | 'SVG' | 'PDF';
  size: number;
  errorCorrection: ErrorCorrectionLevel;
  colorDark: string;
  colorLight: string;
}