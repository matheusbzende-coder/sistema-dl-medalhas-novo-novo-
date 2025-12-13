import React, { useState, useCallback, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { PlusCircle, Medal, Loader2, Layout, Plus } from 'lucide-react';
import Column from './components/Column';
import OrderForm from './components/OrderForm';
import ConfirmationModal from './components/ConfirmationModal';
import OrderDetailsModal from './components/OrderDetailsModal';
import { INITIAL_DATA } from './constants';
import { BoardData, Order, ColumnData } from './types';
import { db } from './utils/db';

const App: React.FC = () => {
  const [data, setData] = useState<BoardData>(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // State for Confirmation Modal
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [orderIdToFinalize, setOrderIdToFinalize] = useState<string | null>(null);

  // State for Details Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // 1. Carregar dados do banco na inicialização
  useEffect(() => {
    const init = async () => {
      try {
        const boardData = await db.loadBoard();
        setData(boardData);
      } catch (e) {
        console.error("Falha ao carregar DB", e);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  // 2. Salvar dados automaticamente sempre que o estado 'data' mudar
  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        db.saveBoard(data).catch(err => console.error("Erro ao salvar board", err));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [data, isLoading]);

  const onDragEnd = useCallback((result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const startColumn = data.columns[source.droppableId];
    const finishColumn = data.columns[destination.droppableId];

    // Moving within the same column
    if (startColumn === finishColumn) {
      const newOrderIds = Array.from(startColumn.orderIds);
      newOrderIds.splice(source.index, 1);
      newOrderIds.splice(destination.index, 0, draggableId);

      const newColumn = {
        ...startColumn,
        orderIds: newOrderIds,
      };

      setData((prev) => ({
        ...prev,
        columns: {
          ...prev.columns,
          [newColumn.id]: newColumn,
        },
      }));
      return;
    }

    // Moving from one column to another
    const startOrderIds = Array.from(startColumn.orderIds);
    startOrderIds.splice(source.index, 1);
    const newStart = {
      ...startColumn,
      orderIds: startOrderIds,
    };

    const finishOrderIds = Array.from(finishColumn.orderIds);
    finishOrderIds.splice(destination.index, 0, draggableId);
    const newFinish = {
      ...finishColumn,
      orderIds: finishOrderIds,
    };

    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [newStart.id]: newStart,
        [newFinish.id]: newFinish,
      },
    }));
  }, [data]);

  const addOrder = async (
    newOrderData: Omit<Order, 'id' | 'createdAt'>, 
    imageFile?: File, 
    pdfFile?: File
  ) => {
    const newId = `order-${Date.now()}`;
    
    // Salvar arquivos no DB se existirem
    let imageAssetId: string | undefined;
    let imageUrl: string | undefined;
    
    let pdfAssetId: string | undefined;
    let pdfFileUrl: string | undefined;

    if (imageFile) {
      imageAssetId = await db.saveAsset(imageFile);
      imageUrl = URL.createObjectURL(imageFile); // URL imediata para UI
    }

    if (pdfFile) {
      pdfAssetId = await db.saveAsset(pdfFile);
      pdfFileUrl = URL.createObjectURL(pdfFile); // URL imediata para UI
    }

    const newOrder: Order = {
      id: newId,
      createdAt: new Date().toISOString(),
      ...newOrderData,
      imageAssetId,
      imageUrl,
      pdfAssetId,
      pdfFileUrl
    };

    const firstColumnId = data.columnOrder[0];

    setData((prev) => {
      const newColumns = { ...prev.columns };
      const newOrderList = [newId, ...newColumns[firstColumnId].orderIds];
      
      newColumns[firstColumnId] = {
        ...newColumns[firstColumnId],
        orderIds: newOrderList,
      };

      return {
        ...prev,
        orders: {
          ...prev.orders,
          [newId]: newOrder,
        },
        columns: newColumns,
      };
    });
  };

  // Funções de Gerenciamento de Colunas
  const addNewColumn = () => {
    const title = window.prompt("Nome da nova etapa (coluna):");
    if (!title || title.trim() === "") return;

    const newColumnId = `col-${Date.now()}`;
    // Lista de cores para rotacionar
    const colors = [
      'border-t-slate-500', 'border-t-orange-500', 'border-t-yellow-500', 
      'border-t-cyan-500', 'border-t-purple-500', 'border-t-pink-500', 
      'border-t-green-600', 'border-t-red-500', 'border-t-indigo-500'
    ];
    // Escolhe uma cor aleatória
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newColumn: ColumnData = {
      id: newColumnId,
      title: title.trim(),
      colorBorder: randomColor,
      orderIds: [],
    };

    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [newColumnId]: newColumn,
      },
      columnOrder: [...prev.columnOrder, newColumnId],
    }));
  };

  const updateColumnTitle = (columnId: string, newTitle: string) => {
    setData((prev) => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          title: newTitle,
        },
      },
    }));
  };

  // Called when clicking the checkmark button on the card
  const requestFinalizeOrder = (orderId: string) => {
    setOrderIdToFinalize(orderId);
    setIsConfirmModalOpen(true);
  };

  // Called when clicking the card body
  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  // Called when confirming in the modal
  const confirmFinalization = () => {
    if (!orderIdToFinalize) return;
    
    const orderToDelete = data.orders[orderIdToFinalize];

    // Limpar assets do DB para não ocupar espaço
    if (orderToDelete) {
      if (orderToDelete.imageAssetId) db.deleteAsset(orderToDelete.imageAssetId);
      if (orderToDelete.pdfAssetId) db.deleteAsset(orderToDelete.pdfAssetId);
    }

    setData((prev) => {
      const newOrders = { ...prev.orders };
      delete newOrders[orderIdToFinalize];

      const newColumns = { ...prev.columns };
      
      // Find and remove orderId from its column
      Object.keys(newColumns).forEach((colId) => {
        const col = newColumns[colId];
        if (col.orderIds.includes(orderIdToFinalize)) {
          newColumns[colId] = {
            ...col,
            orderIds: col.orderIds.filter(id => id !== orderIdToFinalize)
          };
        }
      });

      return {
        ...prev,
        orders: newOrders,
        columns: newColumns
      };
    });

    setOrderIdToFinalize(null);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-yellow-500" />
          <p className="text-gray-600 font-medium">Carregando quadro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 overflow-hidden">
      {/* Navbar */}
      <header className="bg-gray-900 text-white shadow-lg z-10">
        <div className="max-w-[1920px] mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-500 p-2 rounded-lg">
              <Medal className="text-gray-900 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white leading-none">Dl MEDALHAS</h1>
              <span className="text-xs text-gray-400 font-medium tracking-wide uppercase">Controle de Produção</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={addNewColumn}
              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2.5 rounded-lg font-medium transition-all shadow-sm active:scale-95 border border-gray-600"
            >
              <Layout size={18} />
              <span className="hidden sm:inline">Nova Etapa</span>
            </button>

            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 px-5 py-2.5 rounded-lg font-bold transition-all shadow-md active:scale-95"
            >
              <PlusCircle size={20} />
              <span className="hidden sm:inline">Novo Pedido</span>
            </button>
          </div>
        </div>
      </header>

      {/* Kanban Board Area */}
      <main className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="h-full p-6 inline-flex items-start gap-6 min-w-full">
          <DragDropContext onDragEnd={onDragEnd}>
            {data.columnOrder.map((columnId) => {
              const column = data.columns[columnId];
              const orders = column.orderIds.map((orderId) => data.orders[orderId]);

              return (
                <Column 
                  key={column.id} 
                  column={column} 
                  orders={orders} 
                  onFinalizeOrder={requestFinalizeOrder}
                  onOrderClick={openOrderDetails}
                  onUpdateTitle={updateColumnTitle}
                />
              );
            })}
          </DragDropContext>
          
          {/* Add Column Button at the end of the board as well */}
          <button
            onClick={addNewColumn}
            className="h-12 min-w-[320px] rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-500 font-medium hover:border-yellow-400 hover:text-yellow-600 hover:bg-yellow-50 transition-all flex-shrink-0"
          >
            <Plus size={20} className="mr-2" />
            Adicionar Etapa
          </button>
        </div>
      </main>

      {/* Modals */}
      <OrderForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onAddOrder={addOrder} 
      />

      <ConfirmationModal 
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={confirmFinalization}
        title="Finalizar Pedido"
        message="Tem certeza que deseja finalizar este pedido? Ele será removido do quadro de produção permanentemente."
      />

      <OrderDetailsModal 
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        order={selectedOrder}
      />
    </div>
  );
};

export default App;