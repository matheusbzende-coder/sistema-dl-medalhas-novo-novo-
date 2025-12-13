import { BoardData, Order } from '../types';
import { INITIAL_DATA } from '../constants';

// URL da sua API Node.js (Backend)
// Quando subir para produção, altere para o IP ou Domínio do servidor
const API_URL = 'http://localhost:3001/api';

export const db = {
  // Carrega o quadro da API
  loadBoard: async (): Promise<BoardData> => {
    try {
      const response = await fetch(`${API_URL}/board`);
      
      if (!response.ok) {
        if (response.status === 404) {
          // Se não existir, salva o inicial e retorna
          await db.saveBoard(INITIAL_DATA);
          return INITIAL_DATA;
        }
        throw new Error('Falha ao conectar com o servidor');
      }

      const data = await response.json();
      
      // O backend retorna o JSON salvo na coluna 'data' do MySQL
      if (data) {
        return data;
      }

      return INITIAL_DATA;

    } catch (error) {
      console.error("Erro ao carregar da API:", error);
      // Fallback para não quebrar a tela se o servidor estiver offline
      return INITIAL_DATA;
    }
  },

  // Salva o JSON completo do quadro via API
  saveBoard: async (data: BoardData): Promise<void> => {
    try {
      // Limpa URLs temporárias de blob antes de salvar
      const sanitizedOrders = Object.entries(data.orders).reduce((acc, [key, order]) => {
        acc[key] = {
          ...order,
          // Mantemos as URLs se elas já vierem do servidor (começam com http), 
          // mas removemos blobs locais para não salvar lixo no JSON
          imageUrl: order.imageUrl?.startsWith('blob:') ? undefined : order.imageUrl,
          pdfFileUrl: order.pdfFileUrl?.startsWith('blob:') ? undefined : order.pdfFileUrl,
        };
        return acc;
      }, {} as { [key: string]: Order });

      const sanitizedData = { ...data, orders: sanitizedOrders };

      await fetch(`${API_URL}/board`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sanitizedData),
      });

    } catch (error) {
      console.error("Erro ao salvar na API:", error);
    }
  },

  // Faz upload de arquivo para o servidor via FormData
  saveAsset: async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Erro no upload');
      }

      const result = await response.json();
      // O servidor deve retornar { url: 'http://localhost:3001/uploads/nome-arquivo.png' }
      return result.url; 
    } catch (error) {
      console.error("Erro no upload:", error);
      throw error;
    }
  },

  // Deleta arquivo (opcional)
  deleteAsset: async (url: string): Promise<void> => {
    if (!url) return;
    try {
      // Extrai o nome do arquivo da URL para enviar ao backend
      const filename = url.split('/').pop();
      if (!filename) return;

      await fetch(`${API_URL}/upload/${filename}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.warn("Erro ao deletar asset:", error);
    }
  },
  
  // Compatibilidade
  getAsset: async (id: string): Promise<Blob | null> => {
    return null;
  }
};