import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  timestamp: Date;
  read: boolean;
  link?: string;
}

interface NotificationsContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  // Queue for toasts only (new notifications added after initial load)
  toastQueue: Notification[];
  dismissToast: (id: string) => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

// Initial notifications — all start as READ so they don't popup as toasts on load
const initialNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'Stock Bajo — Teclado Mecánico RGB',
    message: 'El producto "Teclado Mecánico RGB" tiene 0 unidades. Se requiere reabastecimiento urgente.',
    type: 'error',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: true,
    link: '/inventario',
  },
  {
    id: 'n2',
    title: 'Nueva Cotización Recibida',
    message: 'Juan Pérez envió una solicitud de cotización (COT-001) por RD$ 264,320.',
    type: 'info',
    timestamp: new Date(Date.now() - 12 * 60 * 1000),
    read: true,
    link: '/cotizaciones',
  },
  {
    id: 'n3',
    title: 'Nuevo Pedido del Portal',
    message: 'Laura Sánchez realizó el pedido PED-003 por RD$ 2,065. Estado: Recibido.',
    type: 'success',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: true,
    link: '/pedidos-admin',
  },
  {
    id: 'n4',
    title: 'Pago Atrasado — Méndez Logística',
    message: 'El pago PAY-105 de RD$ 32,000 está marcado como Atrasado.',
    type: 'warning',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
    link: '/pagos',
  },
  {
    id: 'n5',
    title: 'Monitor Samsung en Stock Bajo',
    message: '"Monitor LED 24\\" Full HD" tiene 5 unidades (mínimo: 6). Considera reponer.',
    type: 'warning',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: true,
    link: '/inventario',
  },
];

export const NotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [toastQueue, setToastQueue] = useState<Notification[]>([]);

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newN: Notification = {
      ...n,
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newN, ...prev]);
    // Only new programmatic notifications go to toast queue
    setToastQueue(prev => [newN, ...prev].slice(0, 4));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToastQueue(prev => prev.filter(t => t.id !== id));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    setToastQueue(prev => prev.filter(t => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setToastQueue([]);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationsContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAll,
      toastQueue,
      dismissToast,
    }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
};

// Helper to format relative time
export function formatRelativeTime(date: Date): string {
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return `hace ${diff}s`;
  if (diff < 3600) return `hace ${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)}h`;
  return `hace ${Math.floor(diff / 86400)}d`;
}
