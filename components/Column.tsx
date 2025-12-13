import React, { useState, useRef, useEffect } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Pencil, Check, X } from 'lucide-react';
import { ColumnData, Order } from '../types';
import OrderCard from './OrderCard';

interface ColumnProps {
  column: ColumnData;
  orders: Order[];
  onFinalizeOrder: (orderId: string) => void;
  onOrderClick: (order: Order) => void;
  onUpdateTitle: (columnId: string, newTitle: string) => void;
}

const Column: React.FC<ColumnProps> = ({ 
  column, 
  orders, 
  onFinalizeOrder, 
  onOrderClick,
  onUpdateTitle 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (title.trim()) {
      onUpdateTitle(column.id, title.trim());
    } else {
      setTitle(column.title); // Reverte se estiver vazio
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTitle(column.title);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  return (
    <div className="flex flex-col w-80 min-w-[320px] bg-gray-100 rounded-lg h-full max-h-full border border-gray-200 shadow-sm flex-shrink-0 group/column">
      {/* Header */}
      <div className={`p-3 font-bold text-gray-800 border-t-4 rounded-t-lg bg-white shadow-sm flex justify-between items-center ${column.colorBorder}`}>
        
        {isEditing ? (
          <div className="flex items-center gap-1 w-full">
            <input
              ref={inputRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              className="flex-1 text-sm px-2 py-1 border border-blue-400 rounded outline-none"
            />
            <button onMouseDown={handleSave} className="text-green-600 hover:bg-green-50 p-1 rounded">
              <Check size={14} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full group-hover/column:pr-1">
            <h2 
              className="uppercase tracking-wide text-sm truncate cursor-pointer hover:text-blue-600 transition-colors"
              onDoubleClick={() => setIsEditing(true)}
              title="Clique duplo para editar"
            >
              {column.title}
            </h2>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsEditing(true)}
                className="opacity-0 group-hover/column:opacity-100 text-gray-400 hover:text-blue-500 transition-opacity p-1"
                title="Renomear coluna"
              >
                <Pencil size={12} />
              </button>
              <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full font-medium">
                {orders.length}
              </span>
            </div>
          </div>
        )}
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