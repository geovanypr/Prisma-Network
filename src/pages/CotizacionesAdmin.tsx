import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  FileText, Search, CheckCircle2, XCircle, Clock,
  Eye, ChevronDown, ChevronUp, X, User, Mail,
  Send, AlertCircle
} from 'lucide-react';
import { RoleName } from '../data/sampleData';

export const CotizacionesAdmin: React.FC = () => {
  const { user } = useAuth();
  const { getFilteredQuotations, updateQuotationStatus } = useData();
  const { addNotification } = useNotifications();
  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todas' | 'Pendiente' | 'En revisión' | 'Aprobada' | 'Rechazada'>('todas');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [responseModal, setResponseModal] = useState<{ id: string; status: 'Aprobada' | 'Rechazada' } | null>(null);
  const [responseText, setResponseText] = useState('');

  const { quotations: allQuotations } = useData();
  const filteredQuotations = useMemo(() => {
    if (!adminData) return [];
    const list = getFilteredQuotations(adminData.id, role);
    return list.filter((q) => {
      const matchSearch =
        q.customerName.toLowerCase().includes(search.toLowerCase()) ||
        q.id.toLowerCase().includes(search.toLowerCase()) ||
        q.description.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'todas' || q.status === filter;
      return matchSearch && matchFilter;
    });
  }, [adminData, role, search, filter, allQuotations, getFilteredQuotations]);

  const pendingCount = filteredQuotations.filter(q => q.status === 'Pendiente').length;
  const reviewCount = filteredQuotations.filter(q => q.status === 'En revisión').length;
  const approvedCount = filteredQuotations.filter(q => q.status === 'Aprobada').length;

  const handleRespond = () => {
    if (!responseModal) return;
    const q = filteredQuotations.find(q => q.id === responseModal.id);
    updateQuotationStatus(responseModal.id, responseModal.status, responseText);
    addNotification({
      title: responseModal.status === 'Aprobada' ? 'Cotización aprobada' : 'Cotización rechazada',
      message: `La cotización ${responseModal.id}${q ? ` de ${q.customerName}` : ''} fue marcada como "${responseModal.status}".`,
      type: responseModal.status === 'Aprobada' ? 'success' : 'warning',
      link: '/cotizaciones',
    });
    setResponseModal(null);
    setResponseText('');
  };

  const statusColor = (s: string) => {
    switch (s) {
      case 'Pendiente': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'En revisión': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Aprobada': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rechazada': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <FileText size={14} /> Gestión de Cotizaciones
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Cotizaciones Recibidas</h1>
          <p className="text-slate-300 text-sm mt-1">
            Revisa, aprueba o rechaza las cotizaciones solicitadas por clientes del portal.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{filteredQuotations.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <FileText size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pendientes</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">En Revisión</p>
            <h3 className="text-2xl font-black text-blue-600 mt-1">{reviewCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Eye size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aprobadas</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{approvedCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={20} />
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por cliente, ID o descripción..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto flex-wrap">
            {(['todas', 'Pendiente', 'En revisión', 'Aprobada', 'Rechazada'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filter === opt
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt === 'todas' ? 'Todas' : opt}
              </button>
            ))}
          </div>
        </div>

        {/* Quotations List */}
        <div className="space-y-3">
          {filteredQuotations.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <FileText size={48} className="mx-auto mb-3 opacity-40" />
              <p className="font-semibold text-slate-600">No hay cotizaciones</p>
              <p className="text-sm">Las cotizaciones solicitadas por clientes aparecerán aquí.</p>
            </div>
          ) : (
            filteredQuotations.map((q) => {
              const isExpanded = expandedId === q.id;
              return (
                <div key={q.id} className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all">
                  {/* Header Row */}
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : q.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                        {q.customerName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-600 text-sm">{q.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColor(q.status)}`}>
                            {q.status}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5">{q.customerName}</p>
                        <p className="text-xs text-slate-500">{q.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-slate-500">Monto Total</p>
                        <p className="font-extrabold text-slate-900">RD$ {q.grandTotal.toLocaleString('es-DO')}</p>
                      </div>
                      <div className="text-right hidden sm:block">
                        <p className="text-xs text-slate-500">Fecha</p>
                        <p className="text-sm font-semibold text-slate-700">{q.date}</p>
                      </div>
                      {isExpanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50/50 p-5 space-y-4 animate-fade-in">
                      {/* Customer Info */}
                      <div className="flex flex-wrap gap-4 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <User size={14} className="text-slate-400" />
                          <span className="font-semibold">{q.customerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          <span>{q.customerEmail}</span>
                        </div>
                      </div>

                      {/* Items Table */}
                      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-100 text-slate-500 font-semibold uppercase tracking-wider">
                            <tr>
                              <th className="py-2.5 px-4 text-left">Producto</th>
                              <th className="py-2.5 px-4 text-center">Cantidad</th>
                              <th className="py-2.5 px-4 text-right">Precio Unit.</th>
                              <th className="py-2.5 px-4 text-right">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {q.items.map((item, i) => (
                              <tr key={i}>
                                <td className="py-2.5 px-4 font-semibold text-slate-900">{item.productName}</td>
                                <td className="py-2.5 px-4 text-center">{item.quantity}</td>
                                <td className="py-2.5 px-4 text-right">RD$ {item.unitPrice.toLocaleString('es-DO')}</td>
                                <td className="py-2.5 px-4 text-right font-bold">RD$ {(item.quantity * item.unitPrice).toLocaleString('es-DO')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Totals */}
                      <div className="flex justify-end">
                        <div className="w-64 space-y-1 text-xs">
                          <div className="flex justify-between"><span className="text-slate-500">Subtotal:</span><span className="font-bold">RD$ {q.subtotal.toLocaleString('es-DO')}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">ITBIS (18%):</span><span className="font-bold">RD$ {q.itbis.toLocaleString('es-DO')}</span></div>
                          <div className="flex justify-between pt-1 border-t border-slate-200"><span className="font-bold text-slate-900">Total:</span><span className="font-extrabold text-indigo-600 text-sm">RD$ {q.grandTotal.toLocaleString('es-DO')}</span></div>
                        </div>
                      </div>

                      {/* Admin Response */}
                      {q.adminResponse && (
                        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-800">
                          <p className="font-bold mb-1">Respuesta del Admin:</p>
                          <p>{q.adminResponse}</p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      {(q.status === 'Pendiente' || q.status === 'En revisión') && (
                        <div className="flex justify-end gap-3 pt-2">
                          {q.status === 'Pendiente' && (
                            <button
                              onClick={() => { setResponseModal({ id: q.id, status: 'Rechazada' }); }}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-all flex items-center gap-1.5"
                            >
                              <XCircle size={14} /> Rechazar
                            </button>
                          )}
                          <button
                            onClick={() => { updateQuotationStatus(q.id, 'En revisión'); }}
                            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-all flex items-center gap-1.5"
                          >
                            <Eye size={14} /> Marcar en Revisión
                          </button>
                          <button
                            onClick={() => { setResponseModal({ id: q.id, status: 'Aprobada' }); }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            <CheckCircle2 size={14} /> Aprobar Cotización
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Response Modal */}
      {responseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {responseModal.status === 'Aprobada' ? 'Aprobar Cotización' : 'Rechazar Cotización'}
              </h3>
              <button onClick={() => { setResponseModal(null); setResponseText(''); }} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className={`flex items-start gap-3 p-3 rounded-xl ${responseModal.status === 'Aprobada' ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                {responseModal.status === 'Aprobada' ? (
                  <CheckCircle2 size={18} className="text-emerald-600 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={18} className="text-red-600 mt-0.5 shrink-0" />
                )}
                <p className="text-xs font-semibold">
                  {responseModal.status === 'Aprobada'
                    ? 'Al aprobar esta cotización, el cliente será notificado y podrá proceder con el pedido.'
                    : 'Al rechazar, se le notificará al cliente con el motivo del rechazo.'}
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Respuesta al Cliente (opcional)
                </label>
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Escribe un mensaje para el cliente..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => { setResponseModal(null); setResponseText(''); }}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleRespond}
                  className={`px-5 py-2.5 rounded-xl font-bold text-white text-sm shadow-md transition-all flex items-center gap-2 ${
                    responseModal.status === 'Aprobada' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
                  }`}
                >
                  <Send size={14} />
                  {responseModal.status === 'Aprobada' ? 'Aprobar' : 'Rechazar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
