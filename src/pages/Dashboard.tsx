import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Users, Building2, Briefcase, DollarSign, TrendingUp,
  AlertTriangle, ArrowUpRight, CheckCircle2, Package, RefreshCw,
  Sparkles, FileText, ShoppingCart, Shield, Bell, ArrowDownRight,
  Clock, Target
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: RD$ {Number(p.value).toLocaleString('es-DO')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const {
    clients, inventory, projects, salesData, saleRecords,
    currentMonthSales, salesGrowthPercent, lowStockItems, updateStock,
    getFilteredClients, getFilteredProjects, getFilteredSaleRecords,
    getFilteredQuotations, getFilteredPortalOrders, quotations, portalOrders,
    payments,
  } = useData();
  const { notifications, unreadCount } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const filteredClients = useMemo(() => adminData ? getFilteredClients(adminData.id, role) : clients, [adminData, role, clients]);
  const filteredProjects = useMemo(() => adminData ? getFilteredProjects(adminData.id, role) : projects, [adminData, role, projects]);
  const filteredSaleRecords = useMemo(() => adminData ? getFilteredSaleRecords(adminData.id, role) : saleRecords, [adminData, role, saleRecords]);
  const filteredQuotations = useMemo(() => adminData ? getFilteredQuotations(adminData.id, role) : quotations, [adminData, role, quotations]);
  const filteredOrders = useMemo(() => adminData ? getFilteredPortalOrders(adminData.id, role) : portalOrders, [adminData, role, portalOrders]);

  const pendingQuotations = filteredQuotations.filter(q => q.status === 'Pendiente' || q.status === 'En revisión').length;
  const newOrders = filteredOrders.filter(o => o.status === 'Recibido').length;

  const monthlyTarget = 800000;
  const progressPercent = Math.min(100, Math.round((currentMonthSales / monthlyTarget) * 100));

  // Inventory by category for pie chart
  const inventoryByCategory = useMemo(() => {
    const cats: Record<string, number> = {};
    inventory.forEach(item => {
      cats[item.category] = (cats[item.category] || 0) + item.stock;
    });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }, [inventory]);

  // Payment status for bar chart
  const paymentStatusData = useMemo(() => [
    { status: 'Pagado', count: payments.filter(p => p.status === 'Pagado').length, amount: payments.filter(p => p.status === 'Pagado').reduce((s, p) => s + p.amount, 0) },
    { status: 'Pendiente', count: payments.filter(p => p.status === 'Pendiente').length, amount: payments.filter(p => p.status === 'Pendiente').reduce((s, p) => s + p.amount, 0) },
    { status: 'Atrasado', count: payments.filter(p => p.status === 'Atrasado').length, amount: payments.filter(p => p.status === 'Atrasado').reduce((s, p) => s + p.amount, 0) },
  ], [payments]);

  // Quotation status for mini pie
  const quotationStatusData = useMemo(() => {
    const statuses = ['Pendiente', 'En revisión', 'Aprobada', 'Rechazada'];
    return statuses.map(s => ({ name: s, value: filteredQuotations.filter(q => q.status === s).length })).filter(d => d.value > 0);
  }, [filteredQuotations]);

  const SALES_AREA_DATA = salesData.map(d => ({ ...d, target: d.target || 0 }));

  return (
    <div className="space-y-6 pb-10">

      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 sm:p-8 text-white shadow-xl border border-indigo-700/40">
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -bottom-16 w-60 h-60 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
              <Sparkles size={14} className="text-indigo-300 animate-pulse" /> Panel de Control Comercial
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Bienvenido, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-white">{adminData?.name || 'Admin'}</span>
            </h1>
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-indigo-300" />
              <span className="text-xs text-indigo-300 font-semibold">{role}</span>
            </div>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
              Monitoreo en tiempo real de métricas comerciales, inventario y proyectos activos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Meta Progress */}
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 text-center min-w-[130px]">
              <div className="flex items-center gap-1 justify-center mb-1">
                <Target size={12} className="text-indigo-300" />
                <p className="text-xs text-indigo-200 font-medium">Meta Mensual</p>
              </div>
              <p className="text-lg font-bold text-white">{progressPercent}%</p>
              <div className="w-full bg-white/20 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-400 to-emerald-300 h-full rounded-full transition-all duration-700" style={{ width: `${progressPercent}%` }} />
              </div>
              <p className="text-[10px] text-indigo-300 mt-1">RD$ {currentMonthSales.toLocaleString('es-DO')}</p>
            </div>

            {/* Notifications quick */}
            {unreadCount > 0 && (
              <div className="bg-red-500/20 border border-red-400/30 rounded-2xl px-4 py-3 text-center">
                <Bell size={16} className="text-red-300 mx-auto mb-1" />
                <p className="text-lg font-bold text-white">{unreadCount}</p>
                <p className="text-[10px] text-red-200">Sin leer</p>
              </div>
            )}

            {hasPermission(role, 'cotizaciones.view') && (
              <Link to="/cotizaciones" className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-4 py-3 rounded-2xl transition-all shadow-lg hover:scale-105">
                <FileText size={16} />
                <span>Cotizaciones ({pendingQuotations})</span>
              </Link>
            )}
            {hasPermission(role, 'pedidos.view') && (
              <Link to="/pedidos-admin" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-3 rounded-2xl transition-all shadow-lg hover:scale-105">
                <ShoppingCart size={16} />
                <span>Pedidos ({newOrders})</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {hasPermission(role, 'clientes.view') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mis Clientes</span>
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users size={22} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <h3 className="text-3xl font-black text-slate-900">{filteredClients.length}</h3>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                <ArrowUpRight size={12} /> {filteredClients.filter(c => c.status === 'activo').length} activos
              </span>
            </div>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full transition-all" style={{ width: `${Math.min(100, (filteredClients.filter(c => c.status === 'activo').length / Math.max(filteredClients.length, 1)) * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">{role === 'Administrador Principal' ? 'Base total de clientes' : 'Clientes asignados a ti'}</p>
          </div>
        )}

        {hasPermission(role, 'inventario.view') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Inventario</span>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Package size={22} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <h3 className="text-3xl font-black text-slate-900">{inventory.length}</h3>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${lowStockItems.length > 0 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                {lowStockItems.length > 0 ? `${lowStockItems.length} alertas` : 'Stock OK'}
              </span>
            </div>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, ((inventory.length - lowStockItems.length) / Math.max(inventory.length, 1)) * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">Productos registrados</p>
          </div>
        )}

        {hasPermission(role, 'proyectos.view') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Proyectos</span>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Briefcase size={22} />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <h3 className="text-3xl font-black text-slate-900">{filteredProjects.length}</h3>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-200">
                {filteredProjects.filter(p => p.status === 'Activo' || p.status === 'En proceso').length} activos
              </span>
            </div>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full rounded-full" style={{ width: `${Math.min(100, (filteredProjects.filter(p => p.status === 'Activo' || p.status === 'En proceso').length / Math.max(filteredProjects.length, 1)) * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">Proyectos asignados</p>
          </div>
        )}

        {hasPermission(role, 'comercial.view') && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ventas del Mes</span>
              <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-md shadow-indigo-600/30">
                <DollarSign size={22} />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-black text-slate-900">RD$ {currentMonthSales.toLocaleString('es-DO')}</h3>
            </div>
            <div className="mt-3 flex items-center gap-2">
              {salesGrowthPercent >= 0 ? (
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                  <ArrowUpRight size={12} /> +{salesGrowthPercent}% vs mes anterior
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
                  <ArrowDownRight size={12} /> {salesGrowthPercent}% vs mes anterior
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* Area Chart — Sales Trend */}
        {hasPermission(role, 'comercial.view') && (
          <div className="xl:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp size={20} className="text-indigo-600" /> Tendencia de Ventas
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Ventas mensuales vs meta establecida</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />Ventas</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />Meta</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={SALES_AREA_DATA} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="target" name="Meta" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" fill="url(#targetGrad)" dot={false} />
                <Area type="monotone" dataKey="amount" name="Ventas" stroke="#6366f1" strokeWidth={3} fill="url(#salesGrad)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Low Stock Alerts */}
        {hasPermission(role, 'inventario.view') && (
          <div className="xl:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900">Alertas Stock</h2>
              </div>
              <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">{lowStockItems.length}</span>
            </div>
            <div className="space-y-3 mt-4 flex-1 overflow-y-auto max-h-64">
              {lowStockItems.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Stock óptimo</p>
                  <p className="text-xs text-slate-400">Todos los productos con buen nivel</p>
                </div>
              ) : (
                lowStockItems.map(item => {
                  const isZero = item.stock === 0;
                  return (
                    <div key={item.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">{item.name}</h4>
                          <p className="text-[11px] text-slate-500">{item.category}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${isZero ? 'bg-red-100 text-red-700 border-red-200' : 'bg-amber-100 text-amber-800 border-amber-200'}`}>
                          {isZero ? 'AGOTADO' : 'BAJO'}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${isZero ? 'bg-red-500' : 'bg-amber-500'}`}
                            style={{ width: `${Math.min(100, (item.stock / (item.minStock || 5)) * 100)}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium shrink-0">{item.stock}/{item.minStock}</span>
                        {hasPermission(role, 'inventario.manage') && (
                          <button onClick={() => updateStock(item.id, item.stock + 5)}
                            className="shrink-0 text-[10px] font-bold bg-white hover:bg-indigo-600 hover:text-white text-indigo-700 border border-indigo-200 px-2 py-1 rounded-lg transition-all flex items-center gap-0.5">
                            <RefreshCw size={10} /> +5
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Bar Chart — Payments */}
        {hasPermission(role, 'pagos.view') && (
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <DollarSign size={20} className="text-emerald-600" /> Estado de Pagos
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Distribución por estado de cobro</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={paymentStatusData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" name="Monto" radius={[8, 8, 0, 0]}>
                  {paymentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`}
                      fill={entry.status === 'Pagado' ? '#10b981' : entry.status === 'Pendiente' ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {paymentStatusData.map(d => (
                <div key={d.status} className="text-center p-2 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-black text-slate-900">{d.count}</p>
                  <p className="text-[10px] text-slate-500">{d.status}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pie Chart — Inventory by Category */}
        {hasPermission(role, 'inventario.view') && (
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Package size={20} className="text-indigo-600" /> Inventario por Categoría
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Distribución de unidades en stock</p>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={inventoryByCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {inventoryByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any, name: any) => [`${value} uds`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1.5">
              {inventoryByCategory.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-slate-600 truncate">{cat.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{cat.value} uds</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quotations Status Mini Pie + Projects */}
        <div className="lg:col-span-3 space-y-4">
          {hasPermission(role, 'cotizaciones.view') && quotationStatusData.length > 0 && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                <FileText size={16} className="text-amber-500" /> Cotizaciones
              </h3>
              <ResponsiveContainer width="100%" height={100}>
                <PieChart>
                  <Pie data={quotationStatusData} cx="50%" cy="50%" outerRadius={45} dataKey="value" paddingAngle={2}>
                    {quotationStatusData.map((entry, index) => (
                      <Cell key={index} fill={
                        entry.name === 'Pendiente' ? '#f59e0b' :
                        entry.name === 'En revisión' ? '#3b82f6' :
                        entry.name === 'Aprobada' ? '#10b981' : '#ef4444'
                      } />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {quotationStatusData.map(d => (
                  <div key={d.name} className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{d.name}</span>
                    <span className="font-bold text-slate-800">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {hasPermission(role, 'proyectos.view') && (
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                <Briefcase size={16} className="text-purple-500" /> Proyectos Activos
              </h3>
              <div className="space-y-2">
                {filteredProjects.filter(p => p.status !== 'Finalizado').slice(0, 3).map(p => (
                  <div key={p.id}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-700 font-semibold truncate pr-2">{p.name}</span>
                      <span className="text-slate-500 shrink-0">{p.completionRate || 0}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${p.completionRate || 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      {hasPermission(role, 'comercial.view') && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Últimas Transacciones</h3>
              <p className="text-xs text-slate-500">Historial reciente de ventas</p>
            </div>
            <Link to="/comercial" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              Ver todas <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 rounded-l-xl">Folio</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Producto</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Monto</th>
                  <th className="py-3 px-4 rounded-r-xl text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredSaleRecords.slice(0, 5).map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-indigo-600">{sale.id}</td>
                    <td className="py-3.5 px-4 text-slate-900 font-semibold">{sale.client}</td>
                    <td className="py-3.5 px-4 text-slate-600">{sale.product}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      <span className="flex items-center gap-1"><Clock size={11} />{sale.date}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">RD$ {sale.amount.toLocaleString('es-DO')}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                        sale.status === 'Completado' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        sale.status === 'Procesando' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {sale.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
