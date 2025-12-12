import { BoardData } from './types';

export const INITIAL_DATA: BoardData = {
  orders: {
    'order-1': {
      id: 'order-1',
      orderNumber: 'PED-1024',
      quantity: 500,
      size: '50mm',
      ribbonType: 'simples',
      ribbonColor: 'Azul Marinho',
      createdAt: new Date().toISOString(),
      eventDate: '2024-05-15',
    },
    'order-2': {
      id: 'order-2',
      orderNumber: 'PED-1025',
      quantity: 120,
      size: '70mm',
      ribbonType: 'personalizada',
      createdAt: new Date().toISOString(),
      eventDate: '2024-06-01',
    },
    'order-3': {
      id: 'order-3',
      orderNumber: 'PED-1026',
      quantity: 50,
      size: '60mm',
      ribbonType: 'simples',
      ribbonColor: 'Vermelho Ouro',
      createdAt: new Date().toISOString(),
      eventDate: '2024-05-20',
    },
  },
  columns: {
    'col-1': {
      id: 'col-1',
      title: 'Corte de Molde',
      colorBorder: 'border-t-slate-500',
      orderIds: ['order-1'],
    },
    'col-2': {
      id: 'col-2',
      title: 'Fundição',
      colorBorder: 'border-t-orange-500',
      orderIds: ['order-2'],
    },
    'col-3': {
      id: 'col-3',
      title: 'Acabamento',
      colorBorder: 'border-t-yellow-500',
      orderIds: [],
    },
    'col-4': {
      id: 'col-4',
      title: 'Polimento',
      colorBorder: 'border-t-cyan-500',
      orderIds: ['order-3'],
    },
    'col-5': {
      id: 'col-5',
      title: 'Montagem Fita',
      colorBorder: 'border-t-purple-500',
      orderIds: [],
    },
    'col-6': {
      id: 'col-6',
      title: 'Embalagem',
      colorBorder: 'border-t-pink-500',
      orderIds: [],
    },
    'col-7': {
      id: 'col-7',
      title: 'Enviado',
      colorBorder: 'border-t-green-600',
      orderIds: [],
    },
  },
  columnOrder: ['col-1', 'col-2', 'col-3', 'col-4', 'col-5', 'col-6', 'col-7'],
};