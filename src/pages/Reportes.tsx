import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, LineChart, Line, Legend
} from 'recharts';
import {
  BarChart3, Download, TrendingUp, DollarSign, CheckCircle2,
  FileSpreadsheet, Package, Users, Briefcase, ArrowUpRight,
  ArrowDownRight, CreditCard, Activity, Target, Zap
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700 text-xs">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-semibold">
            {p.name}: {typeof p.value === 'number' && p.value > 999 ? `RD$ ${p.value.toLocaleString('es-DO')}` : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const Reportes: React.FC = () => {
  const { user } = useAuth();
  const {
    salesData, currentMonthSales, totalInventoryValue,
    totalCollectedPayments, totalPendingPayments,
    clients, projects, inventory, payments, saleRecords, quotations, portalOrders
  } = useData();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const [reportPeriod, setReportPeriod] = useState<'Mensual' | 'Trimestral' | 'Anual'>('Mensual');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleExport = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  // Sales vs Target data
  const salesVsTarget = salesData.map(d => ({
    month: d.month,
    Ventas: d.amount,
    Meta: d.target || 0,
    Diferencia: (d.amount - (d.target || 0)),
  }));

  // Sales growth MoM
  const salesGrowthData = salesData.map((d, i) => {
    if (i === 0) return { month: d.month, growth: 0 };
    const prev = salesData[i - 1].amount;
    return { month: d.month, growth: Math.round(((d.amount - prev) / prev) * 100) };
  });

  // Category revenue (from inventory prices × sales)
  const categoryRevenue = useMemo(() => {
    const map: Record<string, number> = {};
    inventory.forEach(item => {
      map[item.category] = (map[item.category] || 0) + item.priceNumber * item.stock;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [inventory]);

  // Project completion data
  const projectCompletion = projects.map(p => ({
    name: p.name.length > 20 ? p.name.slice(0, 20) + '…' : p.name,
    completion: p.completionRate || 0,
    budget: p.budget || 0,
  }));

  // Payment methods breakdown
  const paymentMethods = useMemo(() => {
    const map: Record<string, number> = {};
    payments.forEach(p => { map[p.method] = (map[p.method] || 0) + p.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [payments]);

  // Monthly orders vs quotations
  const activityData = [
    { name: 'Ventas', value: saleRecords.filter(s => s.status === 'Completado').length, fill: '#6366f1' },
    { name: 'Cotizaciones', value: quotations.length, fill: '#10b981' },
    { name: 'Pedidos', value: portalOrders.length, fill: '#f59e0b' },
    { name: 'Clientes', value: clients.filter(c => c.status === 'activo').length, fill: '#3b82f6' },
  ];

  const salesTotal = salesData.reduce((s, d) => s + d.amount, 0);
  const avgMonthly = Math.round(salesTotal / salesData.length);
  const bestMonth = salesData.reduce((a, b) => a.amount > b.amount ? a : b, salesData[0]);

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <BarChart3 size={14} /> Analítica & Reportes
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Centro de Reportes</h1>
          <p className="text-slate-300 text-sm mt-1">Análisis completo de ingresos, inventario, proyectos y rendimiento comercial.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 bg-slate-800 p-1 rounded-xl">
            {(['Mensual', 'Trimestral', 'Anual'] as const).map(p => (
              <button key={p} onClick={() => setReportPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${reportPeriod === p ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
                {p}
              </button>
            ))}
          </div>
          <button onClick={handleExport}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-2xl shadow-md transition-all text-xs">
            <Download size={16} /> Exportar PDF
          </button>
          <button onClick={handleExport}
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-2xl border border-slate-700 transition-all text-xs">
            <FileSpreadsheet size={16} /> Excel
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-sm font-semibold animate-in fade-in">
          <CheckCircle2 size={18} className="text-emerald-600" /> ¡Reporte generado exitosamente!
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Facturación Mensual', value: `RD$ ${currentMonthSales.toLocaleString('es-DO')}`, icon: DollarSign, color: 'bg-indigo-50 text-indigo-600', trend: '+8%', up: true },
          { label: 'Valor de Inventario', value: `RD$ ${totalInventoryValue.toLocaleString('es-DO')}`, icon: Package, color: 'bg-emerald-50 text-emerald-600', trend: 'Activo', up: true },
          { label: 'Ingresos Cobrados', value: `RD$ ${totalCollectedPayments.toLocaleString('es-DO')}`, icon: CheckCircle2, color: 'bg-blue-50 text-blue-600', trend: 'Cobrado', up: true },
          { label: 'Cuentas por Cobrar', value: `RD$ ${totalPendingPayments.toLocaleString('es-DO')}`, icon: CreditCard, color: 'bg-amber-50 text-amber-600', trend: 'Pendiente', up: false },
        ].map(kpi => (
          <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider leading-tight">{kpi.label}</p>
              <div className={`w-9 h-9 rounded-xl ${kpi.color} flex items-center justify-center`}>
                <kpi.icon size={18} />
              </div>
            </div>
            <h3 className="text-lg font-black text-slate-900">{kpi.value}</h3>
            <span className={`inline-flex items-center gap-0.5 text-xs font-semibold mt-1 ${kpi.up ? 'text-emerald-600' : 'text-amber-600'}`}>
              {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />} {kpi.trend}
            </span>
          </div>
        ))}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total acumulado', value: `RD$ ${salesTotal.toLocaleString('es-DO')}`, icon: Zap },
          { label: 'Promedio mensual', value: `RD$ ${avgMonthly.toLocaleString('es-DO')}`, icon: Activity },
          { label: 'Mejor mes', value: `${bestMonth?.month} — RD$ ${(bestMonth?.amount || 0).toLocaleString('es-DO')}`, icon: Target },
          { label: 'Proyectos activos', value: `${projects.filter(p => p.status !== 'Finalizado').length} / ${projects.length}`, icon: Briefcase },
        ].map(s => (
          <div key={s.label} className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl p-4 text-white">
            <s.icon size={18} className="text-indigo-200 mb-2" />
            <p className="text-[11px] text-indigo-200 font-semibold uppercase tracking-wider">{s.label}</p>
            <p className="text-sm font-black mt-0.5 leading-tight">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* Area Chart — Sales Trend */}
        <div className="xl:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-indigo-600" /> Ventas vs Meta Mensual
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Comparativa de ingresos reales frente a objetivos</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />Ventas</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />Meta</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={salesVsTarget} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="rptSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="rptTarget" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Meta" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" fill="url(#rptTarget)" dot={false} />
              <Area type="monotone" dataKey="Ventas" stroke="#6366f1" strokeWidth={3} fill="url(#rptSales)" dot={{ fill: '#6366f1', r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Radial — Activity Metrics */}
        <div className="xl:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Activity size={18} className="text-purple-600" /> Actividad Global
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Resumen de operaciones registradas</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <RadialBarChart cx="50%" cy="50%" innerRadius={30} outerRadius={80} data={activityData}>
              <RadialBar dataKey="value" cornerRadius={6} label={{ position: 'insideStart', fill: '#fff', fontSize: 10, fontWeight: 700 }} />
              <Tooltip formatter={(v: any) => [v, 'Total']} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {activityData.map(d => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.fill }} />
                  <span className="text-slate-600">{d.name}</span>
                </div>
                <span className="font-black text-slate-900">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Bar Chart — Category Revenue */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package size={18} className="text-emerald-600" /> Valor de Inventario por Categoría
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Stock × precio unitario por categoría</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categoryRevenue} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Valor" radius={[8, 8, 0, 0]}>
                {categoryRevenue.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie — Payment Methods */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CreditCard size={18} className="text-blue-600" /> Métodos de Pago
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribución por método</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={paymentMethods} cx="50%" cy="50%" outerRadius={70} paddingAngle={3} dataKey="value">
                {paymentMethods.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [`RD$ ${Number(v).toLocaleString('es-DO')}`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {paymentMethods.map((m, i) => (
              <div key={m.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-slate-600">{m.name}</span>
                </div>
                <span className="font-bold text-slate-900">RD$ {m.value.toLocaleString('es-DO')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Line Chart — MoM Growth */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-600" /> Crecimiento Mensual (%)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Variación porcentual mes a mes</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={salesGrowthData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={(v: any) => [`${v}%`, 'Crecimiento']} />
              <Line type="monotone" dataKey="growth" name="Crecimiento" stroke="#6366f1" strokeWidth={3}
                dot={{ fill: '#6366f1', r: 5, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 7 }} />
              {/* Zero line reference */}
              <CartesianGrid horizontal={false} stroke="transparent" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bar — Project Budget & Progress */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Briefcase size={18} className="text-amber-600" /> Avance de Proyectos
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Porcentaje de completitud por proyecto</p>
          </div>
          <div className="space-y-4">
            {projectCompletion.map((p, i) => (
              <div key={p.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 truncate pr-2">{p.name}</span>
                  <span className="font-black text-slate-900 shrink-0">{p.completion}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${p.completion}%`,
                      backgroundColor: COLORS[i % COLORS.length],
                    }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Presupuesto: RD$ {p.budget.toLocaleString('es-DO')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
