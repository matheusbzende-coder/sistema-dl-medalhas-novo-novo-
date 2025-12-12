export type RibbonType = 'simples' | 'personalizada';

export interface Order {
  id: string;
  orderNumber: string;
  quantity: number;
  size: string;
  ribbonType: RibbonType;
  ribbonColor?: string; // Only if ribbonType is 'simples'
  
  // PDF
  pdfFileUrl?: string; // URL temporária para visualização (não salva no DB)
  pdfFileName?: string;
  pdfAssetId?: string; // ID do arquivo salvo no IndexedDB

  // Image
  imageUrl?: string; // URL temporária para visualização (não salva no DB)
  imageName?: string;
  imageAssetId?: string; // ID do arquivo salvo no IndexedDB

  createdAt: string;
  eventDate?: string;
  deliveryDate?: string; // Data de entrega
}

export interface ColumnData {
  id: string;
  title: string;
  colorBorder: string; // Tailwind class for visual distinction
  orderIds: string[];
}

export interface BoardData {
  orders: { [key: string]: Order };
  columns: { [key: string]: ColumnData };
  columnOrder: string[];
}