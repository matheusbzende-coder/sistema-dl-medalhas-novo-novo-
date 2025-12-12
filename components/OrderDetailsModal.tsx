import React from 'react';
import { X, Award, Package, ImageOff } from 'lucide-react';
import { Order } from '../types';

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row h-auto max-h-[90vh]">
        
        {/* Left Side: Image Preview */}
        <div className="w-full md:w-2/3 bg-gray-100 flex items-center justify-center min-h-[300px] border-b md:border-b-0 md:border-r border-gray-200 p-4 relative">
          {order.imageUrl ? (
            <img 
              src={order.imageUrl} 
              alt={`Modelo do pedido ${order.orderNumber}`} 
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-sm"
            />
          ) : (
            <div className="flex flex-col items-center text-gray-400">
              <ImageOff size={64} className="mb-4 opacity-50" />
              <p className="text-lg font-medium">Sem imagem disponível</p>
            </div>
          )}
          
          {/* Close button for mobile overlay usually, keeping consistent UI */}
          <button 
            onClick={onClose}
            className="md:hidden absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Right Side: Details */}
        <div className="w-full md:w-1/3 flex flex-col bg-white">
          <div className="p-6 border-b border-gray-100 flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">#{order.orderNumber}</h2>
              <p className="text-sm text-gray-500 mt-1">Detalhes de Produção</p>
            </div>
            <button 
              onClick={onClose}
              className="hidden md:block text-gray-400 hover:text-gray-800 transition-colors p-1"
            >
              <X size={24} />
            </button>
          </div>

          <div className="p-6 space-y-8 overflow-y-auto flex-1">
            
            {/* Quantidade */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500 font-medium uppercase text-xs tracking-wider">
                <Package size={16} />
                Quantidade
              </div>
              <p className="text-4xl font-bold text-gray-900">
                {order.quantity} <span className="text-lg font-normal text-gray-500">unidades</span>
              </p>
            </div>

            <hr className="border-gray-100" />

            {/* Fita */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-500 font-medium uppercase text-xs tracking-wider">
                <Award size={16} />
                Estilo da Fita
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                {order.ribbonType === 'personalizada' ? (
                  <div>
                    <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 font-bold rounded-lg text-sm mb-2">
                      Personalizada
                    </span>
                    <p className="text-gray-600 text-sm">Fita exclusiva conforme design do cliente.</p>
                  </div>
                ) : (
                  <div>
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 font-bold rounded-lg text-sm mb-2">
                      Fita Simples
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-gray-600">Cor:</span>
                      <span className="font-semibold text-gray-900">{order.ribbonColor}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Size */}
             <div className="space-y-2">
               <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Tamanho da Medalha</p>
               <p className="text-lg font-medium text-gray-800">{order.size}</p>
             </div>

          </div>

          <div className="p-6 border-t border-gray-100 bg-gray-50 mt-auto">
             <button 
              onClick={onClose}
              className="w-full py-3 bg-white border border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
             >
               Fechar
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;