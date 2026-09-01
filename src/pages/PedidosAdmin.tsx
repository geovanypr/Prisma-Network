import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  ShoppingCart, Search, Package, Truck, CheckCircle2, XCircle,
  Eye, ChevronDown, ChevronUp, X, User, Mail, MapPin,
  CreditCard, FileText, Printer
} from 'lucide-react';
import { RoleName, PortalOrder } from '../data/sampleData';
import { InvoiceView } from './InvoiceView';

export const PedidosAdmin: React.FC = () => {
  const { user } = useAuth();
  const { getFilteredPortalOrders, updatePortalOrderStatus, invoices, addInvoice } = useData();
  const { addNotification } = useNotifications();
  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todos' | PortalOrder['status']>('todos');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<PortalOrder | null>(null);
  const [showInvoiceView, setShowInvoiceView] = useState<string | null>(null);

  const { portalOrders: allPortalOrders } = useData();
  const filteredOrders = useMemo(() => {
    if (!adminData) return [];
    const list = getFilteredPortalOrders(adminData.id, role);
    return list.filter((o) => {
      const matchSearch =
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.id.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'todos' || o.status === filter;
      return matchSearch && matchFilter;
    });
  }, [adminData, role, search, filter, allPortalOrders, getFilteredPortalOrders]);

  const pendingCount = filteredOrders.filter(o => o.status === 'Recibido').length;
  const processingCount = filteredOrders.filter(o => o.status === 'En proceso').length;
  const shippedCount = filteredOrders.filter(o => o.status === 'Enviado').length;
  const completedCount = filteredOrders.filter(o => o.status === 'Completado').length;

  const statusColor = (s: string) => {
    switch (s) {
      case 'Recibido': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'En proceso': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Enviado': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Completado': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelado': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleGenerateInvoice = (order: PortalOrder) => {
    const newInvoice = {
      orderId: order.id,
      customerId: order.customerId,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      items: order.items.map(i => ({ description: i.productName, quantity: i.quantity, unitPrice: i.unitPrice })),
      subtotal: order.subtotal,
      itbis: order.itbis,
      grandTotal: order.grandTotal,
      status: 'Emitida' as const,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentMethod: order.paymentMethod || 'Pendiente',
      assignedAdminId: order.assignedAdminId,
    };
    addInvoice(newInvoice);
    updatePortalOrderStatus(order.id, 'Completado');
    addNotification({
      title: 'Factura generada',
      message: `Factura emitida para el pedido ${order.id} de ${order.customerName} por RD$ ${order.grandTotal.toLocaleString('es-DO')}.`,
      type: 'success',
      link: '/pedidos-admin',
    });
    setInvoiceModal(null);
  };

  if (showInvoiceView) {
    return <InvoiceView invoiceId={showInvoiceView} onBack={() => setShowInvoiceView(null)} />;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <ShoppingCart size={14} /> Gestión de Pedidos
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Pedidos del Portal</h1>
          <p className="text-slate-300 text-sm mt-1">
            Administra los pedidos recibidos del portal de clientes. Cada pedido llega al admin asignado.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recibidos</p>
            <h3 className="text-2xl font-black text-blue-600 mt-1">{pendingCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Package size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">En Proceso</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{processingCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Truck size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Enviados</p>
            <h3 className="text-2xl font-black text-indigo-600 mt-1">{shippedCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Truck size={20} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completados</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{completedCount}</h3>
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
              placeholder="Buscar por cliente o ID de pedido..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto flex-wrap">
            {(['todos', 'Recibido', 'En proceso', 'Enviado', 'Completado', 'Cancelado'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filter === opt
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt === 'todos' ? 'Todos' : opt}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <ShoppingCart size={48} className="mx-auto mb-3 opacity-40" />
              <p className="font-semibold text-slate-600">No hay pedidos</p>
              <p className="text-sm">Los pedidos del portal de clientes aparecerán aquí.</p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const isExpanded = expandedId === order.id;
              const orderInvoice = invoices.find(i => i.orderId === order.id);
              return (
                <div key={order.id} className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all">
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50/70 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                        {order.customerName.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-indigo-600 text-sm">{order.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColor(order.status)}`}>
                            {order.status}
                          </span>
                          {orderInvoice && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {orderInvoice.id}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-slate-900 mt-0.5">{order.customerName}</p>
                        <p className="text-xs text-slate-500">{order.items.length} producto(s) • {order.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="font-extrabold text-slate-900">RD$ {order.grandTotal.toLocaleString('es-DO')}</p>
                      </div>
                      {isExpanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50/50 p-5 space-y-4 animate-fade-in">
                      {/* Customer Info */}
                      <div className="flex flex-wrap gap-4 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <User size={14} className="text-slate-400" />
                          <span className="font-semibold">{order.customerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          <span>{order.customerEmail}</span>
                        </div>
                        {order.shippingAddress && (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <MapPin size={14} className="text-slate-400" />
                            <span>{order.shippingAddress}</span>
                          </div>
                        )}
                        {order.paymentMethod && (
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <CreditCard size={14} className="text-slate-400" />
                            <span>{order.paymentMethod}</span>
                          </div>
                        )}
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
                            {order.items.map((item, i) => (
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
                          <div className="flex justify-between"><span className="text-slate-500">Subtotal:</span><span className="font-bold">RD$ {order.subtotal.toLocaleString('es-DO')}</span></div>
                          <div className="flex justify-between"><span className="text-slate-500">ITBIS (18%):</span><span className="font-bold">RD$ {order.itbis.toLocaleString('es-DO')}</span></div>
                          <div className="flex justify-between pt-1 border-t border-slate-200"><span className="font-bold text-slate-900">Total:</span><span className="font-extrabold text-indigo-600 text-sm">RD$ {order.grandTotal.toLocaleString('es-DO')}</span></div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap justify-end gap-2 pt-2">
                        {order.status === 'Recibido' && (
                          <>
                            <button
                              onClick={() => updatePortalOrderStatus(order.id, 'Cancelado')}
                              className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-xl border border-red-200 transition-all flex items-center gap-1.5"
                            >
                              <XCircle size={13} /> Cancelar
                            </button>
                            <button
                              onClick={() => updatePortalOrderStatus(order.id, 'En proceso')}
                              className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                            >
                              <Package size={13} /> Procesar Pedido
                            </button>
                          </>
                        )}
                        {order.status === 'En proceso' && (
                          <button
                            onClick={() => updatePortalOrderStatus(order.id, 'Enviado')}
                            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            <Truck size={13} /> Marcar Enviado
                          </button>
                        )}
                        {order.status === 'Enviado' && !orderInvoice && (
                          <button
                            onClick={() => setInvoiceModal(order)}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            <FileText size={13} /> Generar Factura
                          </button>
                        )}
                        {orderInvoice && (
                          <button
                            onClick={() => setShowInvoiceView(orderInvoice.id)}
                            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                          >
                            <Printer size={13} /> Ver Factura
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Invoice Generation Confirmation Modal */}
      {invoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Generar Factura</h3>
              <button onClick={() => setInvoiceModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p className="text-slate-600">Se generará una factura oficial para el pedido <strong className="text-indigo-600">{invoiceModal.id}</strong> del cliente <strong>{invoiceModal.customerName}</strong>.</p>
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <div className="flex justify-between text-xs"><span className="text-slate-500">Subtotal:</span><span className="font-bold">RD$ {invoiceModal.subtotal.toLocaleString('es-DO')}</span></div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">ITBIS:</span><span className="font-bold">RD$ {invoiceModal.itbis.toLocaleString('es-DO')}</span></div>
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-slate-200"><span>Total a Facturar:</span><span className="text-indigo-600">RD$ {invoiceModal.grandTotal.toLocaleString('es-DO')}</span></div>
              </div>
              <p className="text-xs text-slate-500">El pedido cambiará a estado <strong>Completado</strong> tras generar la factura.</p>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setInvoiceModal(null)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">
                Cancelar
              </button>
              <button
                onClick={() => handleGenerateInvoice(invoiceModal)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-white text-sm shadow-md transition-all flex items-center gap-2"
              >
                <FileText size={14} /> Confirmar y Facturar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
