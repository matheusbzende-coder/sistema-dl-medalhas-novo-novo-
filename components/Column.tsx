import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ColumnData, Order } from '../types';
import OrderCard from './OrderCard';

interface ColumnProps {
  column: ColumnData;
  orders: Order[];
  onFinalizeOrder: (orderId: string) => void;
  onOrderClick: (order: Order) => void;
}

const Column: React.FC<ColumnProps> = ({ column, orders, onFinalizeOrder, onOrderClick }) => {
  return (
    <div className="flex flex-col w-80 min-w-[320px] bg-gray-100 rounded-lg h-full max-h-full border border-gray-200 shadow-sm flex-shrink-0">
      {/* Header */}
      <div className={`p-4 font-bold text-gray-800 border-t-4 rounded-t-lg bg-white shadow-sm flex justify-between items-center ${column.colorBorder}`}>
        <h2 className="uppercase tracking-wide text-sm">{column.title}</h2>
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-medium">
          {orders.length}
        </span>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              flex-1 p-2 overflow-y-auto transition-colors duration-200
              ${snapshot.isDraggingOver ? 'bg-blue-50/50' : ''}
            `}
          >
            {orders.map((order, index) => (
              <OrderCard 
                key={order.id} 
                order={order} 
                index={index} 
                onFinalizeOrder={onFinalizeOrder}
                onClick={onOrderClick}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default Column;