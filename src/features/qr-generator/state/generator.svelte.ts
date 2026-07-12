import type { QRCodeItem, BatchSettings } from '../types';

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
    size: 512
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
    size: 512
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
    size: 512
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
    size: 1024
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
    size: 2048
  }
];

class QRStore {
  items = $state<QRCodeItem[]>(mockQRData);
  selectedId = $state<string | null>('QR-9182');

  get selectedItem() {
    return this.items.find(item => item.id === this.selectedId) || null;
  }

  generateBatch(settings: BatchSettings) {
    const newItems: QRCodeItem[] = [];
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    
    // Normalize trailing slash
    const base = settings.baseUrl.endsWith('/') ? settings.baseUrl : `${settings.baseUrl}/`;

    for (let i = 0; i < settings.count; i++) {
      const sequenceNum = settings.startSequence + i;
      const id = `QR-${crypto.randomUUID().split('-')[0].toUpperCase()}`;
      const name = `${settings.prefix}-${sequenceNum}`;
      
      newItems.push({
        id,
        name,
        value: `${base}${name}`, // Dynamically links to your custom URL
        batchName: settings.batchName || 'Default Batch',
        status: 'active',
        scanCount: 0,
        createdAt: timestamp,
        format: settings.format,
        size: settings.size
      });
    }

    this.items = [...newItems, ...this.items];
    if (newItems.length > 0) {
      this.selectedId = newItems[0].id;
    }
  }

  deleteItem(id: string) {
    this.items = this.items.filter(item => item.id !== id);
    if (this.selectedId === id) {
      this.selectedId = this.items[0]?.id || null;
    }
  }
}

export const qrStore = new QRStore();