import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { FileText, Award, Package, Ruler, Calendar, CheckCircle2, Download, Image as ImageIcon, Truck, AlertTriangle } from 'lucide-react';
import { Order } from '../types';

interface OrderCardProps {
  order: Order;
  index: number;
  onFinalizeOrder: (orderId: string) => void;
  onClick: (order: Order) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, index, onFinalizeOrder, onClick }) => {
  // Formata a data para pt-BR se existir
  const formattedEventDate = order.eventDate 
    ? new Date(order.eventDate + 'T12:00:00').toLocaleDateString('pt-BR') 
    : null;

  const formattedDeliveryDate = order.deliveryDate
    ? new Date(order.deliveryDate + 'T12:00:00').toLocaleDateString('pt-BR')
    : null;

  // Lógica para Alerta de Entrega
  let isCritical = false;
  let daysRemaining = null;

  if (order.deliveryDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Adicionamos T12:00:00 para garantir que o dia seja interpretado corretamente independente do fuso
    const delivery = new Date(order.deliveryDate + 'T12:00:00');
    delivery.setHours(0, 0, 0, 0);

    const diffTime = delivery.getTime() - today.getTime();
    daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Considera crítico se faltar 3 dias ou menos (incluindo se estiver atrasado)
    if (daysRemaining <= 3) {
      isCritical = true;
    }
  }

  return (
    <Draggable draggableId={order.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onClick(order)}
          className={`
            mb-3 p-4 rounded-lg shadow-sm border 
            bg-white hover:shadow-md transition-all duration-200
            relative overflow-hidden group cursor-pointer
            ${snapshot.isDragging ? 'ring-2 ring-blue-500 shadow-xl rotate-1' : ''}
            ${isCritical 
              ? 'border-red-500 ring-2 ring-red-500/50 animate-pulse bg-red-50/30' 
              : 'border-gray-200'}
          `}
        >
          {/* Status Indicator Bar on Left */}
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${isCritical ? 'bg-red-600' : 'bg-gray-800'}`} />

          <div className="pl-2">
            <div className="flex justify-between items-start mb-2">
              <div className="flex flex-col">
                <h4 className="text-lg font-bold text-gray-900 leading-tight">
                  #{order.orderNumber}
                </h4>
                {isCritical && (
                  <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider flex items-center gap-1 mt-1">
                    <AlertTriangle size={10} />
                    {daysRemaining !== null && daysRemaining < 0 ? 'Atrasado' : 'Urgente'}
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-1">
                {/* Image Indicator */}
                {order.imageUrl && (
                  <div className="text-purple-500 p-1 mr-1" title="Possui Imagem">
                    <ImageIcon size={16} />
                  </div>
                )}

                {order.pdfFileUrl && (
                  <>
                    <a 
                      href={order.pdfFileUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-gray-400 hover:text-blue-600 transition-colors p-1 rounded hover:bg-blue-50"
                      title="Visualizar PDF"
                    >
                      <FileText size={18} />
                    </a>
                    <a 
                      href={order.pdfFileUrl}
                      download={order.pdfFileName || `pedido-${order.orderNumber}.pdf`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-gray-400 hover:text-orange-600 transition-colors p-1 rounded hover:bg-orange-50"
                      title={`Baixar: ${order.pdfFileName || 'PDF'}`}
                    >
                      <Download size={18} />
                    </a>
                  </>
                )}
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onFinalizeOrder(order.id);
                  }}
                  className="text-gray-400 hover:text-green-600 transition-colors p-1 rounded hover:bg-green-50"
                  title="Finalizar Pedido"
                >
                  <CheckCircle2 size={18} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1.5">
                <Package size={14} className="text-gray-400" />
                <span className="font-medium text-gray-800">{order.quantity} un.</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ruler size={14} className="text-gray-400" />
                <span>{order.size}</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded p-2 text-xs border border-gray-100 mb-2">
              <div className="flex items-center gap-1.5 mb-1 font-semibold text-gray-700">
                <Award size={12} />
                <span>Fita:</span>
              </div>
              <p className="pl-4.5 text-gray-600">
                {order.ribbonType === 'personalizada' ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                    Personalizada
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    Simples
                    <span className="mx-1 text-gray-300">|</span> 
                    <span 
                      className="font-medium"
                      style={{ color: order.ribbonColor?.toLowerCase().includes('branco') ? '#000' : 'inherit' }}
                    >
                      {order.ribbonColor || 'Sem cor'}
                    </span>
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-1 mt-2">
              {formattedEventDate && (
                <div className="flex items-center gap-2 text-xs font-medium text-orange-700 bg-orange-50 p-1.5 rounded border border-orange-100">
                  <Calendar size={12} />
                  <span>Evento: {formattedEventDate}</span>
                </div>
              )}
              
              {formattedDeliveryDate && (
                <div className={`flex items-center gap-2 text-xs font-medium p-1.5 rounded border ${isCritical ? 'bg-red-100 text-red-800 border-red-200' : 'text-blue-700 bg-blue-50 border-blue-100'}`}>
                  <Truck size={12} />
                  <span>Entrega: {formattedDeliveryDate}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default React.memo(OrderCard);