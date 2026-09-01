import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useNotifications, NotificationType } from '../context/NotificationsContext';

const ICONS: Record<NotificationType, React.FC<any>> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Info,
};

const STYLES: Record<NotificationType, { bar: string; icon: string; bg: string; border: string; shadow: string }> = {
  success: { bar: 'bg-emerald-500', icon: 'text-emerald-500', bg: 'bg-white', border: 'border-emerald-200', shadow: 'shadow-emerald-100' },
  warning: { bar: 'bg-amber-500',   icon: 'text-amber-500',   bg: 'bg-white', border: 'border-amber-200',  shadow: 'shadow-amber-100' },
  error:   { bar: 'bg-red-500',     icon: 'text-red-500',     bg: 'bg-white', border: 'border-red-200',    shadow: 'shadow-red-100' },
  info:    { bar: 'bg-blue-500',    icon: 'text-blue-500',    bg: 'bg-white', border: 'border-blue-200',   shadow: 'shadow-blue-100' },
};

interface ToastEntry {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  visible: boolean;
}

export const ToastContainer: React.FC = () => {
  const { toastQueue, dismissToast } = useNotifications();
  const [displayed, setDisplayed] = useState<ToastEntry[]>([]);
  const seenRef = React.useRef<Set<string>>(new Set());

  useEffect(() => {
    toastQueue.forEach(n => {
      if (!seenRef.current.has(n.id)) {
        seenRef.current.add(n.id);
        const entry: ToastEntry = { id: n.id, title: n.title, message: n.message, type: n.type, visible: true };
        setDisplayed(prev => [entry, ...prev].slice(0, 4));
        // Auto dismiss after 5s
        setTimeout(() => {
          setDisplayed(prev => prev.map(t => t.id === n.id ? { ...t, visible: false } : t));
          setTimeout(() => {
            setDisplayed(prev => prev.filter(t => t.id !== n.id));
            dismissToast(n.id);
          }, 400);
        }, 5000);
      }
    });
  }, [toastQueue]);

  const dismiss = (id: string) => {
    setDisplayed(prev => prev.map(t => t.id === id ? { ...t, visible: false } : t));
    setTimeout(() => {
      setDisplayed(prev => prev.filter(t => t.id !== id));
      dismissToast(id);
    }, 400);
  };

  if (displayed.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
      {displayed.map(toast => {
        const Icon = ICONS[toast.type];
        const style = STYLES[toast.type];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto w-80 ${style.bg} border ${style.border} rounded-2xl shadow-xl ${style.shadow} overflow-hidden transition-all duration-400 ${
              toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Progress bar */}
            <div className={`h-1 ${style.bar}`} style={{ animation: 'shrinkBar 5s linear forwards' }} />
            <div className="flex items-start gap-3 p-4">
              <div className={`shrink-0 mt-0.5 ${style.icon}`}>
                <Icon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 leading-tight">{toast.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{toast.message}</p>
              </div>
              <button
                onClick={() => dismiss(toast.id)}
                className="shrink-0 p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
