import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip
} from 'recharts';
import { 
  Building2, Plus, Search, Phone, Mail, UserCheck, UserX, Trash2, X,
  Briefcase, UserCog, Shield, TrendingUp, ArrowUpRight, Calendar
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

export const Clientes: React.FC = () => {
  const { user } = useAuth();
  const { clients, admins, addClient, updateClientStatus, deleteClient, assignClientToAdmin, getFilteredClients } = useData();
  const { addNotification } = useNotifications();
  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todos' | 'activo' | 'pendiente'>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'activo' | 'pendiente'>('activo');
  const [assignedAdmin, setAssignedAdmin] = useState('');

  const filteredClients = useMemo(() => {
    if (!adminData) return clients;
    const list = getFilteredClients(adminData.id, role);
    return list.filter((client) => {
      const matchesSearch =
        client.name.toLowerCase().includes(search.toLowerCase()) ||
        client.phone.includes(search) ||
        (client.company && client.company.toLowerCase().includes(search.toLowerCase())) ||
        client.id.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'todos' || client.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [clients, search, filter, adminData, role, getFilteredClients]);

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    addClient({
      name, company: company || 'Cliente Particular', phone,
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@ejemplo.com`,
      status, assignedAdminId: assignedAdmin || adminData?.id,
    });
    addNotification({
      title: 'Nuevo cliente registrado',
      message: `"${name}" fue agregado como cliente${company ? ` de ${company}` : ''}.`,
      type: 'success', link: '/clientes',
    });
    setName(''); setCompany(''); setPhone(''); setEmail(''); setAssignedAdmin('');
    setIsModalOpen(false);
  };

  const handleAssign = (clientId: string, adminId: string) => {
    assignClientToAdmin(clientId, adminId);
    setAssignModal(null);
  };

  const getAdminName = (adminId?: string) => {
    if (!adminId) return 'Sin asignar';
    const a = admins.find(a => a.id === adminId);
    return a ? a.name : 'Desconocido';
  };

  const totalClients = getFilteredClients(adminData?.id || '', role).length;
  const activeClients = getFilteredClients(adminData?.id || '', role).filter(c => c.status === 'activo').length;

  const pieData = [
    { name: 'Activos', value: activeClients, fill: '#10b981' },
    { name: 'Pendientes', value: Math.max(0, totalClients - activeClients), fill: '#f59e0b' },
  ].filter(d => d.value > 0);

  // Admin workload
  const adminWorkload = useMemo(() => admins.map(a => ({
    name: a.name,
    count: clients.filter(c => c.assignedAdminId === a.id).length,
    avatar: a.avatar,
    role: a.role,
  })).sort((a, b) => b.count - a.count), [admins, clients]);

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white border border-indigo-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Building2 size={14} /> Directorio de Clientes
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Gestión de Clientes</h1>
          <p className="text-slate-300 text-sm mt-1">
            {role === 'Administrador Principal' 
              ? 'Gestión completa de todos los clientes del sistema.'
              : 'Clientes asignados a tu perfil. Cada cliente es atendido por su admin asignado.'}
          </p>
        </div>

        {hasPermission(role, 'clientes.manage') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm"
          >
            <Plus size={18} />
            <span>+ Nuevo Cliente</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Clientes</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{totalClients} registrados</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Building2 size={20} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Activos</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{activeClients} activos</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <UserCheck size={20} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pendientes</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{totalClients - activeClients} pendientes</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <UserX size={20} />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut — Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex items-center gap-6">
          <ResponsiveContainer width={130} height={130}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={58} paddingAngle={4} dataKey="value">
                {pieData.map(d => <Cell key={d.name} fill={d.fill} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [v, 'Clientes']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Estado del Directorio</h3>
            {pieData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs mb-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.fill }} />
                  <span className="text-slate-600 font-semibold">{d.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900">{d.value}</span>
                  <span className="text-slate-400">({totalClients > 0 ? Math.round((d.value / totalClients) * 100) : 0}%)</span>
                </div>
              </div>
            ))}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1 text-xs text-emerald-600 font-semibold">
              <ArrowUpRight size={13} /> {activeClients} clientes activos de {totalClients} total
            </div>
          </div>
        </div>

        {/* Admin workload */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Clientes por Administrador</h3>
          <div className="space-y-3">
            {adminWorkload.slice(0, 4).map(a => (
              <div key={a.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-[10px]">{a.avatar}</div>
                    <span className="font-semibold text-slate-700 truncate">{a.name}</span>
                  </div>
                  <span className="font-black text-slate-900 shrink-0">{a.count} clientes</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${clients.length > 0 ? (a.count / clients.length) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre, empresa, teléfono..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            {(['todos', 'activo', 'pendiente'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all capitalize ${
                  filter === opt
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt === 'todos' ? 'Todos' : opt}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Nombre / Empresa</th>
                <th className="py-3.5 px-4">Contacto</th>
                <th className="py-3.5 px-4">Admin Asignado</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredClients.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-indigo-600">{c.id}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Briefcase size={12} className="text-slate-400" /> {c.company || 'Empresa Privada'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-slate-900 font-semibold flex items-center gap-1.5 text-xs">
                      <Phone size={12} className="text-slate-400" /> {c.phone}
                    </p>
                    {c.email && (
                      <p className="text-slate-500 text-xs flex items-center gap-1.5 mt-0.5">
                        <Mail size={12} className="text-slate-400" /> {c.email}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold">
                        {getAdminName(c.assignedAdminId).charAt(0)}
                      </div>
                      <span className="text-xs font-semibold text-slate-700">{getAdminName(c.assignedAdminId)}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {hasPermission(role, 'clientes.manage') ? (
                      <button
                        onClick={() => updateClientStatus(c.id, c.status === 'activo' ? 'pendiente' : 'activo')}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold border transition-all ${
                          c.status === 'activo'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {c.status === 'activo' ? 'Activo' : 'Pendiente'}
                      </button>
                    ) : (
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
                        c.status === 'activo'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {c.status === 'activo' ? 'Activo' : 'Pendiente'}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {hasPermission(role, 'clientes.assign') && (
                        <button
                          onClick={() => setAssignModal(c.id)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                          title="Reasignar admin"
                        >
                          <UserCog size={16} />
                        </button>
                      )}
                      {hasPermission(role, 'clientes.manage') && (
                        <button
                          onClick={() => deleteClient(c.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Client */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Registrar Nuevo Cliente</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Nombre Completo</label>
                <input type="text" required placeholder="Ej: Lic. Roberto Valdez" value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Empresa</label>
                <input type="text" placeholder="Ej: Valdez Telecom SRL" value={company} onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Teléfono</label>
                  <input type="text" required placeholder="809-555-0199" value={phone} onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Estado</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="activo">Activo</option>
                    <option value="pendiente">Pendiente</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Correo Electrónico</label>
                <input type="email" placeholder="rvaldez@empresa.com" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              {hasPermission(role, 'clientes.assign') && (
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    <span className="flex items-center gap-1"><Shield size={12} /> Asignar a Admin</span>
                  </label>
                  <select value={assignedAdmin} onChange={(e) => setAssignedAdmin(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">Sin asignar (se asigna automáticamente)</option>
                    {admins.filter(a => a.status === 'activo').map(a => (
                      <option key={a.id} value={a.id}>{a.name} — {a.role}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md shadow-indigo-600/30">
                  Guardar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Assign Admin */}
      {assignModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Reasignar Cliente</h3>
              <button onClick={() => setAssignModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">Selecciona el administrador que será responsable de este cliente:</p>
              {admins.filter(a => a.status === 'activo').map(a => (
                <button
                  key={a.id}
                  onClick={() => handleAssign(assignModal, a.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 transition-all text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    {a.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
