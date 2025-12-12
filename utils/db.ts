import { BoardData, Order } from '../types';
import { INITIAL_DATA } from '../constants';

const DB_NAME = 'DlMedalhasDB';
const DB_VERSION = 1;
const STORE_BOARD = 'board';
const STORE_ASSETS = 'assets';

// Tipagem interna
interface AssetRecord {
  id: string;
  file: Blob;
  mimeType: string;
}

export const db = {
  // Abre (ou cria) o banco de dados
  open: (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        // Store para os dados do quadro (JSON)
        if (!db.objectStoreNames.contains(STORE_BOARD)) {
          db.createObjectStore(STORE_BOARD);
        }
        // Store para arquivos (Imagens/PDFs)
        if (!db.objectStoreNames.contains(STORE_ASSETS)) {
          db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
        }
      };

      request.onsuccess = (event) => {
        resolve((event.target as IDBOpenDBRequest).result);
      };

      request.onerror = (event) => {
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  },

  // Salva o estado atual do quadro
  saveBoard: async (data: BoardData): Promise<void> => {
    const dbInstance = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = dbInstance.transaction([STORE_BOARD], 'readwrite');
      const store = transaction.objectStore(STORE_BOARD);
      
      // Removemos as URLs temporárias (blob:...) antes de salvar, pois elas expiram
      const sanitizedOrders = Object.entries(data.orders).reduce((acc, [key, order]) => {
        acc[key] = {
          ...order,
          imageUrl: undefined,
          pdfFileUrl: undefined,
        };
        return acc;
      }, {} as { [key: string]: Order });

      const sanitizedData = { ...data, orders: sanitizedOrders };

      const request = store.put(sanitizedData, 'currentBoard');

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  },

  // Carrega o quadro e regenera as URLs dos arquivos
  loadBoard: async (): Promise<BoardData> => {
    const dbInstance = await db.open();
    
    // 1. Carregar estrutura do board
    const boardData = await new Promise<BoardData | undefined>((resolve, reject) => {
      const transaction = dbInstance.transaction([STORE_BOARD], 'readonly');
      const store = transaction.objectStore(STORE_BOARD);
      const request = store.get('currentBoard');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (!boardData) {
      return INITIAL_DATA;
    }

    // 2. Hidratar as URLs (converter Asset IDs em Blob URLs)
    const hydratedOrders = { ...boardData.orders };
    
    for (const orderId in hydratedOrders) {
      const order = hydratedOrders[orderId];
      
      if (order.imageAssetId) {
        const blob = await db.getAsset(order.imageAssetId);
        if (blob) {
          order.imageUrl = URL.createObjectURL(blob);
        }
      }

      if (order.pdfAssetId) {
        const blob = await db.getAsset(order.pdfAssetId);
        if (blob) {
          order.pdfFileUrl = URL.createObjectURL(blob);
        }
      }
    }

    return { ...boardData, orders: hydratedOrders };
  },

  // Salva um arquivo (Blob) e retorna um ID
  saveAsset: async (file: File): Promise<string> => {
    const dbInstance = await db.open();
    const assetId = crypto.randomUUID();
    
    return new Promise((resolve, reject) => {
      const transaction = dbInstance.transaction([STORE_ASSETS], 'readwrite');
      const store = transaction.objectStore(STORE_ASSETS);
      
      const record: AssetRecord = {
        id: assetId,
        file: file,
        mimeType: file.type
      };

      const request = store.add(record);

      request.onsuccess = () => resolve(assetId);
      request.onerror = () => reject(request.error);
    });
  },

  // Recupera um arquivo pelo ID
  getAsset: async (id: string): Promise<Blob | null> => {
    const dbInstance = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = dbInstance.transaction([STORE_ASSETS], 'readonly');
      const store = transaction.objectStore(STORE_ASSETS);
      const request = store.get(id);

      request.onsuccess = () => {
        const result = request.result as AssetRecord;
        resolve(result ? result.file : null);
      };
      request.onerror = () => reject(request.error);
    });
  },

  // Deleta um arquivo
  deleteAsset: async (id: string): Promise<void> => {
    const dbInstance = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = dbInstance.transaction([STORE_ASSETS], 'readwrite');
      const store = transaction.objectStore(STORE_ASSETS);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
};