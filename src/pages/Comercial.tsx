import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  TrendingUp, DollarSign, Plus, ShoppingBag, ArrowUpRight, 
  CheckCircle2, X, FileText, Printer, BarChart3, Clock
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';
import { InvoiceView } from './InvoiceView';

export const Comercial: React.FC = () => {
  const { user } = useAuth();
  const { saleRecords, addSaleRecord, currentMonthSales, salesGrowthPercent, getFilteredSaleRecords, addInvoice, invoices, salesData } = useData();
  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;
  const { addNotification } = useNotifications();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showInvoice, setShowInvoice] = useState<string | null>(null);

  const [client, setClient] = useState('Tech Solutions SRL');
  const [product, setProduct] = useState('Laptop Dell Inspiron 15');
  const [amount, setAmount] = useState(28500);

  const filteredRecords = useMemo(() => {
    if (!adminData) return saleRecords;
    return getFilteredSaleRecords(adminData.id, role);
  }, [adminData, role, saleRecords, getFilteredSaleRecords]);

  const handleAddSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client || !product) return;
    addSaleRecord({
      client,
      product,
      amount: Number(amount),
      date: new Date().toISOString().split('T')[0],
      status: 'Completado',
      assignedAdminId: adminData?.id,
    });
    addNotification({
      title: 'Nueva venta registrada',
      message: `Venta de "${product}" a ${client} por RD$ ${Number(amount).toLocaleString('es-DO')} registrada.`,
      type: 'success',
      link: '/comercial',
    });
    setClient('Tech Solutions SRL');
    setProduct('Laptop Dell Inspiron 15');
    setAmount(28500);
    setIsModalOpen(false);
  };

  const handleGenerateInvoice = (sale: any) => {
    const subtotal = Math.round(sale.amount / 1.18);
    const itbis = sale.amount - subtotal;
    addInvoice({
      orderId: sale.id,
      customerId: sale.client,
      customerName: sale.client,
      customerEmail: `${sale.client.toLowerCase().replace(/\s+/g, '')}@ejemplo.com`,
      items: [{ description: sale.product, quantity: 1, unitPrice: subtotal }],
      subtotal,
      itbis,
      grandTotal: sale.amount,
      status: 'Emitida',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentMethod: 'Transferencia',
      assignedAdminId: adminData?.id,
    });
  };

  if (showInvoice) {
    return <InvoiceView invoiceId={showInvoice} onBack={() => setShowInvoice(null)} />;
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <TrendingUp size={14} /> Módulo Comercial
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Gestión de Ventas & Facturación</h1>
          <p className="text-slate-300 text-sm mt-1">
            {role === 'Administrador Principal' ? 'Registro de todas las operaciones comerciales.' : 'Tus ventas y facturación asignadas.'}
          </p>
        </div>

        {hasPermission(role, 'comercial.manage') && (
          <button onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm">
            <Plus size={18} /> + Registrar Venta
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ventas Acumuladas</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">RD$ {currentMonthSales.toLocaleString('es-DO')}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold"><DollarSign size={20} /></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Crecimiento</p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">+{salesGrowthPercent}%</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold"><ArrowUpRight size={20} /></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Transacciones</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{filteredRecords.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold"><ShoppingBag size={20} /></div>
        </div>
      </div>

      {/* Mini Sales Chart */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={18} className="text-indigo-600" />
          <h3 className="text-base font-bold text-slate-900">Tendencia de Ventas — Últimos 8 meses</h3>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={salesData} margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: any) => [`RD$ ${Number(v).toLocaleString('es-DO')}`, 'Ventas']} />
            <Bar dataKey="amount" name="Ventas" radius={[6, 6, 0, 0]}>
              {salesData.map((_, i) => (
                <Cell key={i} fill={i === salesData.length - 1 ? '#6366f1' : '#c7d2fe'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Sales Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">Registro de Ventas</h3>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Folio</th>
                <th className="py-3.5 px-4">Cliente</th>
                <th className="py-3.5 px-4">Producto</th>
                <th className="py-3.5 px-4">Fecha</th>
                <th className="py-3.5 px-4">Monto</th>
                <th className="py-3.5 px-4 text-center">Estado</th>
                <th className="py-3.5 px-4 text-center">Factura</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRecords.map((sale) => {
                const saleInvoice = invoices.find(i => i.orderId === sale.id);
                return (
                  <tr key={sale.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-indigo-600">{sale.id}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{sale.client}</td>
                    <td className="py-3.5 px-4 text-slate-600">{sale.product}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-xs">{sale.date}</td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-900">RD$ {sale.amount.toLocaleString('es-DO')}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">{sale.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {saleInvoice ? (
                        <button onClick={() => setShowInvoice(saleInvoice.id)}
                          className="p-1.5 text-[#2E75B6] hover:bg-[#DEEAF6] rounded-lg"><Printer size={16} /></button>
                      ) : hasPermission(role, 'comercial.facturar') ? (
                        <button onClick={() => handleGenerateInvoice(sale)}
                          className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition-all">
                          Generar FAC
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Registrar Venta</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddSale} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Cliente</label>
                <input type="text" required value={client} onChange={(e) => setClient(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Producto/Servicio</label>
                <input type="text" required value={product} onChange={(e) => setProduct(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Monto (RD$)</label>
                <input type="number" required min="1" value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">Cancelar</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md shadow-indigo-600/30">Guardar Venta</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
