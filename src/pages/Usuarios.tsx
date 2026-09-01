import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { 
  Users, UserPlus, ShieldCheck, Mail, CheckCircle2, X,
  UserCheck, UserX, Shield, Trash2, AlertCircle, Lock
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

export const Usuarios: React.FC = () => {
  const { user } = useAuth();
  const { admins, addAdminUser, deleteAdminUser, toggleAdminStatus } = useData();
  const { addNotification } = useNotifications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<string | null>(null);

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;
  const isPrincipal = role === 'Administrador Principal';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleSelect, setRoleSelect] = useState<RoleName>('Administrador de Ventas');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    addAdminUser({ name, email, password: '123', role: roleSelect, status: 'activo', avatar: name.charAt(0).toUpperCase() });
    addNotification({
      title: 'Nuevo administrador creado',
      message: `${name} fue agregado con el rol "${roleSelect}".`,
      type: 'success', link: '/usuarios',
    });
    setName(''); setEmail(''); setIsModalOpen(false);
  };

  const handleDeleteUser = (id: string) => {
    const target = admins.find(a => a.id === id);
    if (target?.role === 'Administrador Principal') return;
    deleteAdminUser(id);
    if (target) {
      addNotification({ title: 'Admin eliminado', message: `${target.name} fue eliminado del sistema.`, type: 'warning', link: '/usuarios' });
    }
    setDeleteModal(null);
  };

  const roleBadgeColor = (r: RoleName) => {
    switch (r) {
      case 'Administrador Principal': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'Administrador de Ventas': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Gestor de Inventario': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Analista de Sistemas': return 'bg-sky-100 text-sky-700 border-sky-200';
      case 'Soporte Comercial': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <ShieldCheck size={14} /> Equipo de Trabajo
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Administradores del Sistema</h1>
          <p className="text-slate-300 text-sm mt-1">
            {isPrincipal 
              ? 'Gestión completa de usuarios administrativos. Puedes agregar y eliminar admins.'
              : 'Solo el Administrador Principal puede agregar o eliminar usuarios.'}
          </p>
        </div>

        {isPrincipal && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm"
          >
            <UserPlus size={18} />
            <span>+ Agregar Administrador</span>
          </button>
        )}
      </div>

      {/* Info Banner for non-principal */}
      {!isPrincipal && (
        <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-200 text-indigo-800 p-4 rounded-2xl text-sm">
          <AlertCircle size={18} className="shrink-0 text-indigo-500 mt-0.5" />
          <div>
            <p className="font-semibold">Solo lectura</p>
            <p className="text-xs text-indigo-600 mt-1">Tu rol ({role}) no tiene permisos para agregar o eliminar administradores. Solo el Administrador Principal puede realizar estas acciones.</p>
          </div>
        </div>
      )}

      {/* Admin Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {admins.map((u) => {
          const isActive = u.status === 'activo';
          const isProtected = u.role === 'Administrador Principal';
          return (
            <div
              key={u.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-indigo-600/30">
                    {u.avatar}
                  </div>
                  <div className="flex items-center gap-2">
                    {isProtected && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-600 border border-indigo-200 flex items-center gap-1">
                        <Lock size={10} /> Protegido
                      </span>
                    )}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {isActive ? 'Activo' : 'Pendiente'}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="text-lg font-bold text-slate-900">{u.name}</h3>
                  <p className={`text-xs font-semibold mt-0.5 flex items-center gap-1 ${roleBadgeColor(u.role)} inline-flex px-2.5 py-1 rounded-full border`}>
                    <Shield size={12} /> {u.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                    <Mail size={12} className="text-slate-400" /> {u.email}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">ID: ADM-00{u.id}</span>
                <div className="flex items-center gap-2">
                  {isPrincipal && !isProtected && (
                    <button
                      onClick={() => setDeleteModal(u.id)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-all flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Eliminar
                    </button>
                  )}
                  <button
                    onClick={() => toggleAdminStatus(u.id)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                      isActive
                        ? 'text-slate-600 bg-slate-100 hover:bg-slate-200 border-slate-200'
                        : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                    }`}
                  >
                    {isActive ? 'Desactivar' : 'Activar'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Agregar Usuario */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Nuevo Administrador</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Carlos Eduardo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  placeholder="carlos@prisma.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Rol de Permisos
                </label>
                <select
                  value={roleSelect}
                  onChange={(e) => setRoleSelect(e.target.value as RoleName)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Administrador de Ventas">Administrador de Ventas</option>
                  <option value="Gestor de Inventario">Gestor de Inventario</option>
                  <option value="Analista de Sistemas">Analista de Sistemas</option>
                  <option value="Soporte Comercial">Soporte Comercial</option>
                </select>
              </div>

              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <p>La contraseña por defecto será <strong>123</strong>. El admin deberá cambiarla en la primera sesión.</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md shadow-indigo-600/30 flex items-center gap-2"
                >
                  <UserPlus size={14} /> Crear Administrador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Eliminar Administrador</h3>
              <button onClick={() => setDeleteModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle size={16} className="text-red-600 mt-0.5 shrink-0" />
                <p className="text-xs text-red-700">
                  Esta acción eliminará permanentemente al administrador <strong>{admins.find(a => a.id === deleteModal)?.name}</strong> del sistema. Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setDeleteModal(null)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">
                Cancelar
              </button>
              <button
                onClick={() => handleDeleteUser(deleteModal)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-white text-sm shadow-md transition-all flex items-center gap-2"
              >
                <Trash2 size={14} /> Eliminar Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
