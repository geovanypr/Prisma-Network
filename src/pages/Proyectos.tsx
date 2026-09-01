import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import {
  Briefcase, Plus, CheckCircle2, Clock, Building2, DollarSign,
  Trash2, X, TrendingUp, Zap, Edit3, Target
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

const STATUS_CONFIG = {
  Activo:     { color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', bar: '#6366f1', dot: 'bg-indigo-500' },
  'En proceso': { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', bar: '#f59e0b', dot: 'bg-amber-500' },
  Finalizado: { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', bar: '#10b981', dot: 'bg-emerald-500' },
};

export const Proyectos: React.FC = () => {
  const { user } = useAuth();
  const { projects, addProject, updateProjectStatus, deleteProject,
    activeProjectsCount, completedProjectsCount, getFilteredProjects } = useData();
  const { addNotification } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const filteredProjects = useMemo(() => {
    if (!adminData) return projects;
    return getFilteredProjects(adminData.id, role);
  }, [adminData, role, projects]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'Todos' | 'Activo' | 'En proceso' | 'Finalizado'>('Todos');

  const [name, setName] = useState('');
  const [client, setClient] = useState('Tech Solutions SRL');
  const [budget, setBudget] = useState(350000);
  const [status, setStatus] = useState<'Activo' | 'Finalizado' | 'En proceso'>('Activo');
  const [completion, setCompletion] = useState(30);

  const displayedProjects = filterStatus === 'Todos'
    ? filteredProjects
    : filteredProjects.filter(p => p.status === filterStatus);

  // Budget chart data
  const budgetData = useMemo(() =>
    filteredProjects.map(p => ({
      name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
      budget: p.budget || 0,
      completion: p.completionRate || 0,
      status: p.status,
    })), [filteredProjects]);

  // Radar data — project health
  const radarData = useMemo(() => [
    { subject: 'Activos', value: filteredProjects.filter(p => p.status === 'Activo').length },
    { subject: 'En proceso', value: filteredProjects.filter(p => p.status === 'En proceso').length },
    { subject: 'Finalizados', value: filteredProjects.filter(p => p.status === 'Finalizado').length },
    { subject: 'Con presupuesto', value: filteredProjects.filter(p => (p.budget || 0) > 0).length },
    { subject: '+50% avance', value: filteredProjects.filter(p => (p.completionRate || 0) >= 50).length },
  ], [filteredProjects]);

  const totalBudget = filteredProjects.reduce((s, p) => s + (p.budget || 0), 0);
  const avgCompletion = filteredProjects.length > 0
    ? Math.round(filteredProjects.reduce((s, p) => s + (p.completionRate || 0), 0) / filteredProjects.length)
    : 0;

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    addProject({ name, client, budget: Number(budget), status, completionRate: status === 'Finalizado' ? 100 : Number(completion) });
    addNotification({
      title: 'Nuevo proyecto creado',
      message: `El proyecto "${name}" para ${client} fue registrado.`,
      type: 'success',
      link: '/proyectos',
    });
    setName(''); setBudget(350000); setCompletion(30);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const proj = projects.find(p => p.id === id);
    deleteProject(id);
    if (proj) {
      addNotification({ title: 'Proyecto eliminado', message: `"${proj.name}" fue eliminado.`, type: 'warning', link: '/proyectos' });
    }
  };

  return (
    <div className="space-y-6 pb-12">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Briefcase size={14} /> Gestión de Proyectos
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Proyectos & Entregables</h1>
          <p className="text-slate-300 text-sm mt-1">Seguimiento de avance, presupuestos y clientes asociados.</p>
        </div>
        {hasPermission(role, 'proyectos.manage') && (
          <button onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm">
            <Plus size={18} /> + Nuevo Proyecto
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: filteredProjects.length, unit: 'proyectos', icon: Briefcase, colorClass: 'bg-indigo-50 text-indigo-600' },
          { label: 'En Ejecución', value: activeProjectsCount, unit: 'activos', icon: Zap, colorClass: 'bg-amber-50 text-amber-600' },
          { label: 'Completados', value: completedProjectsCount, unit: 'finalizados', icon: CheckCircle2, colorClass: 'bg-emerald-50 text-emerald-600' },
          { label: 'Avance Promedio', value: `${avgCompletion}%`, unit: '', icon: Target, colorClass: 'bg-purple-50 text-purple-600' },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs group hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{k.label}</span>
              <div className={`w-9 h-9 rounded-xl ${k.colorClass} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <k.icon size={18} />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900">{k.value}</p>
            {k.unit && <p className="text-xs text-slate-500 mt-0.5">{k.unit}</p>}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Budget Bar Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DollarSign size={18} className="text-indigo-600" /> Presupuesto por Proyecto
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Total asignado: RD$ {totalBudget.toLocaleString('es-DO')}</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={budgetData} margin={{ top: 0, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`RD$ ${Number(v).toLocaleString('es-DO')}`, 'Presupuesto']} />
              <Bar dataKey="budget" name="Presupuesto" radius={[8, 8, 0, 0]}>
                {budgetData.map((d, i) => (
                  <Cell key={i} fill={STATUS_CONFIG[d.status as keyof typeof STATUS_CONFIG]?.bar || '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar — Project Health */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-purple-600" /> Salud del Portfolio
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        {(['Todos', 'Activo', 'En proceso', 'Finalizado'] as const).map(f => (
          <button key={f} onClick={() => setFilterStatus(f)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              filterStatus === f ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}>
            {f}
            <span className="ml-1.5 text-[10px] opacity-70">
              {f === 'Todos' ? filteredProjects.length : filteredProjects.filter(p => p.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayedProjects.map(p => {
          const rate = p.completionRate || (p.status === 'Finalizado' ? 100 : 45);
          const cfg = STATUS_CONFIG[p.status] || STATUS_CONFIG['Activo'];
          return (
            <div key={p.id} className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-4 group">
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">{p.id}</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${cfg.dot} mr-1`} />
                      {p.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">{p.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Building2 size={11} /> {p.client}
                  </p>
                </div>
                <select value={p.status} onChange={e => updateProjectStatus(p.id, e.target.value as any)}
                  className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer shrink-0">
                  <option value="Activo">Activo</option>
                  <option value="En proceso">En proceso</option>
                  <option value="Finalizado">Finalizado</option>
                </select>
              </div>

              {/* Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-600">Avance del Proyecto</span>
                  <span className="font-black text-slate-900">{rate}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-700`}
                    style={{ width: `${rate}%`, backgroundColor: cfg.bar }} />
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Presupuesto</p>
                  <p className="font-black text-slate-900 text-sm">RD$ {(p.budget || 250000).toLocaleString('es-DO')}</p>
                </div>
                {p.startDate && (
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Inicio</p>
                    <p className="text-xs font-semibold text-slate-600">{p.startDate}</p>
                  </div>
                )}
                {hasPermission(role, 'proyectos.manage') && (
                  <button onClick={() => handleDelete(p.id)}
                    className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors ml-2"
                    title="Eliminar proyecto">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {displayedProjects.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400">
            <Briefcase size={40} className="mx-auto mb-3 opacity-40" />
            <p className="font-semibold">No hay proyectos en esta categoría.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Registrar Proyecto</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddProject} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Nombre del Proyecto *</label>
                <input type="text" required placeholder="Ej: Migración de Servidores Cloud" value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Cliente Asignado *</label>
                <input type="text" required placeholder="Ej: Tech Solutions SRL" value={client} onChange={e => setClient(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Presupuesto (RD$)</label>
                  <input type="number" required min="1" value={budget} onChange={e => setBudget(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Estado</label>
                  <select value={status} onChange={e => setStatus(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="Activo">Activo</option>
                    <option value="En proceso">En proceso</option>
                    <option value="Finalizado">Finalizado</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Avance Inicial: {completion}%
                </label>
                <input type="range" min="0" max="100" value={status === 'Finalizado' ? 100 : completion}
                  onChange={e => setCompletion(Number(e.target.value))}
                  disabled={status === 'Finalizado'}
                  className="w-full accent-indigo-600" />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">Cancelar</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md">Guardar Proyecto</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
