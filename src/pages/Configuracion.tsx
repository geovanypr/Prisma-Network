import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  Settings, User, ShieldCheck, Bell, Save, CheckCircle2, Key,
  Globe, Trash2, Moon, Sun, Monitor, AlertTriangle, Info, XCircle,
  RefreshCw, Shield, Mail, Phone, Building2
} from 'lucide-react';
import { formatRelativeTime } from '../context/NotificationsContext';

export const Configuracion: React.FC = () => {
  const { user } = useAuth();
  const { notifications, markAllAsRead, clearAll, unreadCount, addNotification } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const [userName, setUserName] = useState(adminData?.name || 'Geovany');
  const [email, setEmail] = useState(adminData?.email || 'geovany@prisma.com');
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [stockAlerts, setStockAlerts] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState<'perfil' | 'notificaciones' | 'seguridad' | 'sistema'>('perfil');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    addNotification({ title: 'Configuración guardada', message: 'Tus preferencias han sido actualizadas.', type: 'success' });
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTestNotification = () => {
    addNotification({
      title: 'Notificación de prueba',
      message: 'El sistema de notificaciones está funcionando correctamente.',
      type: 'info',
    });
  };

  const sections: { id: 'perfil' | 'notificaciones' | 'seguridad' | 'sistema'; label: string; icon: React.FC<any>; badge?: number }[] = [
    { id: 'perfil', label: 'Perfil', icon: User },
    { id: 'notificaciones', label: 'Notificaciones', icon: Bell, badge: unreadCount },
    { id: 'seguridad', label: 'Seguridad', icon: Shield },
    { id: 'sistema', label: 'Sistema', icon: Settings },
  ];

  const typeIcon = { info: Info, warning: AlertTriangle, error: XCircle, success: CheckCircle2 };
  const typeColor = { info: 'text-blue-500', warning: 'text-amber-500', error: 'text-red-500', success: 'text-emerald-500' };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
          <Settings size={14} /> Preferencias del Sistema
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Configuración de Cuenta</h1>
        <p className="text-slate-300 text-sm mt-1">Gestión de perfil, alertas, seguridad y parámetros del sistema.</p>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-sm font-semibold animate-fade-in">
          <CheckCircle2 size={18} className="text-emerald-600" /> ¡Cambios guardados exitosamente!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar nav */}
        <div className="lg:col-span-1">
          <nav className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-2 space-y-1">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all relative ${
                  activeSection === s.id ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}>
                <s.icon size={17} />
                <span>{s.label}</span>
                {s.badge && s.badge > 0 && (
                  <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeSection === s.id ? 'bg-white text-indigo-600' : 'bg-red-500 text-white'}`}>
                    {s.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Profile mini card */}
          <div className="mt-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 text-center">
            <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/30 mb-3">
              {adminData?.avatar || 'G'}
            </div>
            <p className="font-bold text-slate-900 text-sm">{adminData?.name || 'Admin'}</p>
            <p className="text-xs text-indigo-600 font-semibold mt-0.5">{adminData?.role}</p>
            <p className="text-[11px] text-slate-400 mt-1">{adminData?.email}</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSave}>

            {/* === PERFIL === */}
            {activeSection === 'perfil' && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <User size={20} className="text-indigo-600" />
                  <h3 className="text-lg font-bold text-slate-900">Información de Perfil</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Nombre completo</label>
                    <input type="text" value={userName} onChange={e => setUserName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Correo electrónico</label>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Rol</label>
                    <input type="text" readOnly value={adminData?.role || ''}
                      className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Zona Horaria</label>
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
                      <Globe size={15} className="text-slate-400 shrink-0" />
                      America/Santo_Domingo (GMT-4)
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm">
                    <Save size={16} /> Guardar Cambios
                  </button>
                </div>
              </div>
            )}

            {/* === NOTIFICACIONES === */}
            {activeSection === 'notificaciones' && (
              <div className="space-y-4">
                {/* Preferences */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <Bell size={20} className="text-indigo-600" />
                      <h3 className="text-lg font-bold text-slate-900">Preferencias</h3>
                    </div>
                    <button type="button" onClick={handleTestNotification}
                      className="text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 transition-all flex items-center gap-1.5">
                      <RefreshCw size={12} /> Probar notificación
                    </button>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: 'Alertas de stock bajo', sub: 'Notificar cuando un producto llegue al mínimo', value: stockAlerts, set: setStockAlerts },
                      { label: 'Notificaciones en pantalla', sub: 'Mostrar alertas en el panel de notificaciones', value: notifEnabled, set: setNotifEnabled },
                      { label: 'Sonido de alertas', sub: 'Reproducir sonido al recibir nuevas notificaciones', value: soundEnabled, set: setSoundEnabled },
                    ].map(p => (
                      <label key={p.label} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl cursor-pointer hover:bg-slate-100/70 transition-all">
                        <div>
                          <p className="text-sm font-bold text-slate-900">{p.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{p.sub}</p>
                        </div>
                        <div className={`w-11 h-6 rounded-full transition-all duration-300 relative cursor-pointer ${p.value ? 'bg-indigo-600' : 'bg-slate-300'}`}
                          onClick={() => p.set(!p.value)}>
                          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${p.value ? 'left-6' : 'left-1'}`} />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notification Log */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <h3 className="text-base font-bold text-slate-900">
                      Historial de Notificaciones
                      {unreadCount > 0 && (
                        <span className="ml-2 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">{unreadCount} sin leer</span>
                      )}
                    </h3>
                    <div className="flex gap-2">
                      {unreadCount > 0 && (
                        <button type="button" onClick={markAllAsRead}
                          className="text-xs font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 transition-all">
                          Marcar todas
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button type="button" onClick={clearAll}
                          className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200 transition-all">
                          Borrar todo
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-400">
                        <Bell size={32} className="mx-auto mb-2 opacity-40" />
                        <p className="text-sm font-semibold">Sin notificaciones</p>
                      </div>
                    ) : (
                      notifications.map(n => {
                        const Icon = typeIcon[n.type];
                        return (
                          <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl border text-xs transition-all ${!n.read ? 'bg-indigo-50/50 border-indigo-100' : 'bg-slate-50 border-slate-100'}`}>
                            <Icon size={14} className={`${typeColor[n.type]} shrink-0 mt-0.5`} />
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-900 truncate">{n.title}</p>
                              <p className="text-slate-500 mt-0.5 line-clamp-1">{n.message}</p>
                            </div>
                            <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTime(n.timestamp)}</span>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-1" />}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* === SEGURIDAD === */}
            {activeSection === 'seguridad' && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <Shield size={20} className="text-indigo-600" />
                  <h3 className="text-lg font-bold text-slate-900">Seguridad de Acceso</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Contraseña actual</label>
                    <input type="password" placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Nueva contraseña</label>
                      <input type="password" placeholder="••••••••"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Confirmar contraseña</label>
                      <input type="password" placeholder="••••••••"
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <AlertTriangle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800">Las contraseñas deben tener al menos 8 caracteres. Usa una combinación de letras, números y símbolos para mayor seguridad.</p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 size={15} className="text-emerald-600" />
                      <p className="text-xs font-bold text-emerald-800">Última sesión activa</p>
                    </div>
                    <p className="text-xs text-emerald-700">Hoy {new Date().toLocaleTimeString('es-DO')} — Santo Domingo, RD</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button type="submit" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-sm">
                    <Key size={16} /> Actualizar Contraseña
                  </button>
                </div>
              </div>
            )}

            {/* === SISTEMA === */}
            {activeSection === 'sistema' && (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <Settings size={20} className="text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900">Parámetros del Sistema</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: 'Versión del sistema', value: 'Enterprise v2.0.1' },
                      { label: 'Entorno', value: 'Producción' },
                      { label: 'Base de datos', value: 'In-Memory (Demo)' },
                      { label: 'Zona horaria', value: 'America/Santo_Domingo' },
                      { label: 'Moneda base', value: 'Peso Dominicano (RD$)' },
                      { label: 'ITBIS configurado', value: '18%' },
                    ].map(item => (
                      <div key={item.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Shield size={17} className="text-emerald-600" /> Estado del Sistema
                  </h3>
                  {[
                    { label: 'API de datos', status: 'Operativo', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                    { label: 'Sistema de notificaciones', status: 'Operativo', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                    { label: 'Portal de clientes', status: 'Operativo', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                    { label: 'Motor de reportes', status: 'Operativo', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center justify-between">
                      <span className="text-sm text-slate-700 font-medium">{s.label}</span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${s.color} flex items-center gap-1`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> {s.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </form>
        </div>
      </div>
    </div>
  );
};
