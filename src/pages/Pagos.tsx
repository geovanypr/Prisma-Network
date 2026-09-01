import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import { useAuth } from '../context/AuthContext';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import {
  CreditCard, Plus, DollarSign, Clock, AlertCircle, CheckCircle2, X,
  TrendingUp, ArrowUpRight, Banknote, RefreshCw
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

const STATUS_COLORS: Record<string, string> = {
  Pagado: '#10b981',
  Pendiente: '#f59e0b',
  Atrasado: '#ef4444',
};
const METHOD_COLORS: Record<string, string> = {
  Transferencia: '#6366f1',
  Tarjeta: '#3b82f6',
  Efectivo: '#10b981',
};

export const Pagos: React.FC = () => {
  const { user } = useAuth();
  const { payments, addPayment, updatePaymentStatus, getFilteredPayments,
    totalPendingPayments, totalCollectedPayments } = useData();
  const { addNotification } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const filteredPayments = useMemo(() => {
    if (!adminData) return payments;
    return getFilteredPayments(adminData.id, role);
  }, [adminData, role, payments]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'Todos' | 'Pagado' | 'Pendiente' | 'Atrasado'>('Todos');

  const [client, setClient] = useState('Tech Solutions SRL');
  const [concept, setConcept] = useState('Servicios de Infraestructura');
  const [amount, setAmount] = useState(120000);
  const [method, setMethod] = useState<'Tarjeta' | 'Transferencia' | 'Efectivo'>('Transferencia');
  const [status, setStatus] = useState<'Pagado' | 'Pendiente' | 'Atrasado'>('Pagado');

  // Chart data
  const statusChartData = useMemo(() => [
    { name: 'Pagado', value: filteredPayments.filter(p => p.status === 'Pagado').length, amount: filteredPayments.filter(p => p.status === 'Pagado').reduce((s, p) => s + p.amount, 0) },
    { name: 'Pendiente', value: filteredPayments.filter(p => p.status === 'Pendiente').length, amount: filteredPayments.filter(p => p.status === 'Pendiente').reduce((s, p) => s + p.amount, 0) },
    { name: 'Atrasado', value: filteredPayments.filter(p => p.status === 'Atrasado').length, amount: filteredPayments.filter(p => p.status === 'Atrasado').reduce((s, p) => s + p.amount, 0) },
  ], [filteredPayments]);

  const methodChartData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredPayments.forEach(p => { map[p.method] = (map[p.method] || 0) + p.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredPayments]);

  const displayedPayments = filterStatus === 'Todos'
    ? filteredPayments
    : filteredPayments.filter(p => p.status === filterStatus);

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client || !concept) return;
    addPayment({ client, concept, amount: Number(amount), date: new Date().toISOString().split('T')[0], method, status });
    addNotification({
      title: status === 'Atrasado' ? 'Pago atrasado registrado' : 'Pago registrado',
      message: `Pago de RD$ ${Number(amount).toLocaleString('es-DO')} para ${client} registrado como "${status}".`,
      type: status === 'Atrasado' ? 'warning' : status === 'Pagado' ? 'success' : 'info',
      link: '/pagos',
    });
    setClient('Tech Solutions SRL');
    setConcept('Servicios de Infraestructura');
    setAmount(120000);
    setIsModalOpen(false);
  };

  const handleStatusChange = (id: string, newStatus: 'Pagado' | 'Pendiente' | 'Atrasado') => {
    updatePaymentStatus(id, newStatus);
    if (newStatus === 'Pagado') {
      addNotification({
        title: 'Pago marcado como cobrado',
        message: `El recibo ${id} fue actualizado a "Pagado".`,
        type: 'success',
        link: '/pagos',
      });
    }
  };

  const collectionRate = useMemo(() => {
    const total = totalCollectedPayments + totalPendingPayments;
    return total > 0 ? Math.round((totalCollectedPayments / total) * 100) : 0;
  }, [totalCollectedPayments, totalPendingPayments]);

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <CreditCard size={14} /> Cobros & Facturación
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Gestión de Pagos</h1>
          <p className="text-slate-300 text-sm mt-1">Control de cuentas por cobrar, pagos recibidos y vencimientos.</p>
        </div>
        {hasPermission(role, 'pagos.manage') && (
          <button onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm">
            <Plus size={18} /> + Registrar Pago
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cobrado</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <h3 className="text-xl font-black text-emerald-600">RD$ {totalCollectedPayments.toLocaleString('es-DO')}</h3>
          <p className="text-xs text-slate-500 mt-1">{statusChartData[0].value} pagos confirmados</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Por Cobrar</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Clock size={18} />
            </div>
          </div>
          <h3 className="text-xl font-black text-amber-600">RD$ {totalPendingPayments.toLocaleString('es-DO')}</h3>
          <p className="text-xs text-slate-500 mt-1">{statusChartData[1].value + statusChartData[2].value} pendientes</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Atrasados</span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertCircle size={18} />
            </div>
          </div>
          <h3 className="text-xl font-black text-red-600">
            RD$ {statusChartData[2].amount.toLocaleString('es-DO')}
          </h3>
          <p className="text-xs text-slate-500 mt-1">{statusChartData[2].value} recibos vencidos</p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl p-5 shadow-md group hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">Tasa Cobro</span>
            <TrendingUp size={18} className="text-indigo-200" />
          </div>
          <h3 className="text-3xl font-black text-white">{collectionRate}%</h3>
          <div className="mt-2 h-1.5 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-700" style={{ width: `${collectionRate}%` }} />
          </div>
          <p className="text-xs text-indigo-200 mt-1">del total facturado</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut — Status Distribution */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Distribución por Estado</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={statusChartData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                  {statusChartData.map(d => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => [v, 'Recibos']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {statusChartData.map(d => (
                <div key={d.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.name] }} />
                      <span className="font-semibold text-slate-700">{d.name}</span>
                    </div>
                    <span className="font-black text-slate-900">{d.value} recibos</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${filteredPayments.length > 0 ? (d.value / filteredPayments.length) * 100 : 0}%`, backgroundColor: STATUS_COLORS[d.name] }} />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 text-right">RD$ {d.amount.toLocaleString('es-DO')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar — Payment Methods */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Montos por Método de Pago</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={methodChartData} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`RD$ ${Number(v).toLocaleString('es-DO')}`, 'Monto']} />
              <Bar dataKey="value" name="Monto" radius={[8, 8, 0, 0]}>
                {methodChartData.map((d, i) => <Cell key={i} fill={METHOD_COLORS[d.name] || '#6366f1'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {methodChartData.map(d => (
              <div key={d.name} className="text-center p-2 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs font-black text-slate-900">RD$ {(d.value / 1000).toFixed(0)}k</p>
                <p className="text-[10px] text-slate-500">{d.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter + Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-900">Historial de Pagos</h3>
          <div className="flex gap-2 flex-wrap">
            {(['Todos', 'Pagado', 'Pendiente', 'Atrasado'] as const).map(f => (
              <button key={f} onClick={() => setFilterStatus(f)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${
                  filterStatus === f ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}>
                {f}
                <span className="ml-1.5 text-[10px] opacity-70">
                  {f === 'Todos' ? filteredPayments.length : filteredPayments.filter(p => p.status === f).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Concepto</th>
                <th className="py-3.5 px-4">Método</th>
                <th className="py-3.5 px-4">Fecha</th>
                <th className="py-3.5 px-4">Monto</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {displayedPayments.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-indigo-600">{p.id}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{p.client}</td>
                  <td className="py-3.5 px-4 text-slate-600 text-xs">{p.concept}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold">{p.method}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 text-xs">{p.date}</td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900">RD$ {p.amount.toLocaleString('es-DO')}</td>
                  <td className="py-3.5 px-4 text-center">
                    <select value={p.status} onChange={e => handleStatusChange(p.id, e.target.value as any)}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border cursor-pointer transition-all ${
                        p.status === 'Pagado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        p.status === 'Pendiente' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        'bg-red-50 text-red-700 border-red-200'
                      }`}>
                      <option value="Pagado">Pagado</option>
                      <option value="Pendiente">Pendiente</option>
                      <option value="Atrasado">Atrasado</option>
                    </select>
                  </td>
                </tr>
              ))}
              {displayedPayments.length === 0 && (
                <tr><td colSpan={7} className="text-center py-10 text-slate-400">No hay pagos en esta categoría.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Registrar Nuevo Pago</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddPayment} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Cliente</label>
                <input type="text" required placeholder="Ej: Tech Solutions SRL" value={client} onChange={e => setClient(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Concepto</label>
                <input type="text" required placeholder="Ej: Anticipo Proyecto ERP" value={concept} onChange={e => setConcept(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Monto (RD$)</label>
                  <input type="number" required min="1" value={amount} onChange={e => setAmount(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Método</label>
                  <select value={method} onChange={e => setMethod(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="Transferencia">Transferencia</option>
                    <option value="Tarjeta">Tarjeta</option>
                    <option value="Efectivo">Efectivo</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Estado</label>
                <select value={status} onChange={e => setStatus(e.target.value as any)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="Pagado">Pagado</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="Atrasado">Atrasado</option>
                </select>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">Cancelar</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
