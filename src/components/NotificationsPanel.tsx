import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, X, CheckCheck, Trash2, AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react';
import { useNotifications, formatRelativeTime, NotificationType } from '../context/NotificationsContext';

const typeConfig: Record<NotificationType, { icon: React.FC<any>; bg: string; border: string; text: string; dot: string }> = {
  error:   { icon: XCircle,       bg: 'bg-red-50',    border: 'border-red-200',    text: 'text-red-600',    dot: 'bg-red-500' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-50',  border: 'border-amber-200',  text: 'text-amber-600',  dot: 'bg-amber-500' },
  success: { icon: CheckCircle2,  bg: 'bg-emerald-50',border: 'border-emerald-200',text: 'text-emerald-600',dot: 'bg-emerald-500' },
  info:    { icon: Info,          bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-600',   dot: 'bg-blue-500' },
};

interface Props {
  onClose: () => void;
}

export const NotificationsPanel: React.FC<Props> = ({ onClose }) => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, removeNotification, clearAll } = useNotifications();
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // When panel opens, mark ALL as read after a short delay (simulate "seen")
  useEffect(() => {
    const timer = setTimeout(() => {
      markAllAsRead();
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const handleClick = (id: string, link?: string) => {
    markAsRead(id);
    if (link) {
      navigate(link);
      onClose();
    }
  };

  const unread = notifications.filter(n => !n.read);
  const read = notifications.filter(n => n.read);

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-12 w-96 bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-900 to-indigo-950">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-indigo-300" />
          <span className="font-bold text-white text-sm">Notificaciones</span>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
              {unreadCount} nueva{unreadCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} title="Marcar todas como leídas"
              className="p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-semibold">
              <CheckCheck size={15} />
            </button>
          )}
          {notifications.length > 0 && (
            <button onClick={clearAll} title="Borrar todas"
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/10 rounded-lg transition-colors">
              <Trash2 size={15} />
            </button>
          )}
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Notification list */}
      <div className="max-h-[460px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="text-center py-12 px-6">
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <Bell size={24} className="text-slate-300" />
            </div>
            <p className="text-sm font-semibold text-slate-600">Sin notificaciones</p>
            <p className="text-xs text-slate-400 mt-1">Todo está al día por el momento.</p>
          </div>
        ) : (
          <>
            {/* Unread section */}
            {unread.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-indigo-50/60 border-b border-indigo-100 flex items-center justify-between">
                  <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                    Nuevas ({unread.length})
                  </p>
                  <button onClick={markAllAsRead} className="text-[10px] font-bold text-indigo-400 hover:text-indigo-600 transition-colors">
                    Marcar todas leídas
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {unread.map(n => {
                    const cfg = typeConfig[n.type];
                    const Icon = cfg.icon;
                    return (
                      <div
                        key={n.id}
                        onClick={() => handleClick(n.id, n.link)}
                        className="relative px-4 py-3.5 flex items-start gap-3 cursor-pointer transition-colors hover:bg-slate-50 bg-indigo-50/20"
                      >
                        <span className={`absolute top-4 right-3 w-2 h-2 ${cfg.dot} rounded-full notification-dot`} />
                        <div className={`w-9 h-9 rounded-xl ${cfg.bg} border ${cfg.border} flex items-center justify-center shrink-0`}>
                          <Icon size={16} className={cfg.text} />
                        </div>
                        <div className="flex-1 min-w-0 pr-4">
                          <p className="text-xs font-bold text-slate-900 truncate">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1 font-medium">{formatRelativeTime(n.timestamp)}</p>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); removeNotification(n.id); }}
                          className="shrink-0 p-1 text-slate-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors mt-0.5"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Read section */}
            {read.length > 0 && (
              <div>
                {unread.length > 0 && (
                  <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Anteriores</p>
                  </div>
                )}
                <div className="divide-y divide-slate-100">
                  {read.map(n => {
                    const cfg = typeConfig[n.type];
                    const Icon = cfg.icon;
                    return (
                      <div
                        key={n.id}
                        onClick={() => handleClick(n.id, n.link)}
                        className="relative px-4 py-3.5 flex items-start gap-3 cursor-pointer transition-colors hover:bg-slate-50"
                      >
                        <div className={`w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 opacity-60`}>
                          <Icon size={16} className="text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0 pr-4">
                          <p className="text-xs font-semibold text-slate-600 truncate">{n.title}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-300 mt-1 font-medium">{formatRelativeTime(n.timestamp)}</p>
                        </div>
                        <button
                          onClick={e => { e.stopPropagation(); removeNotification(n.id); }}
                          className="shrink-0 p-1 text-slate-200 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors mt-0.5"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">
            {notifications.length} total · {unreadCount > 0 ? `${unreadCount} sin leer` : 'todas leídas ✓'}
          </p>
          <button onClick={clearAll} className="text-[11px] font-bold text-red-400 hover:text-red-600 transition-colors">
            Limpiar todo
          </button>
        </div>
      )}
    </div>
  );
};
