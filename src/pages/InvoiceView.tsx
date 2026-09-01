import React from 'react';
import { useData } from '../context/DataContext';
import { Printer, Download, ArrowLeft, CheckCircle2 } from 'lucide-react';

type Props = {
  invoiceId: string;
  onBack: () => void;
};

export const InvoiceView: React.FC<Props> = ({ invoiceId, onBack }) => {
  const { invoices } = useData();
  const invoice = invoices.find((i) => i.id === invoiceId);

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Factura no encontrada.</p>
        <button onClick={onBack} className="mt-4 text-indigo-600 text-sm font-semibold hover:underline">
          ← Volver
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Actions */}
      <div className="flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          <ArrowLeft size={18} /> Volver a Pedidos
        </button>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition-all"
          >
            <Printer size={16} /> Imprimir Factura
          </button>
        </div>
      </div>

      {/* Invoice Document */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-8 sm:p-12 max-w-3xl mx-auto invoice-print">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b-2 border-slate-900">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md">
                P
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">PRISMA NETWORK</h1>
                <p className="text-[11px] text-slate-500 font-medium">Sistema de Gestión Comercial</p>
              </div>
            </div>
            <div className="text-xs text-slate-500 space-y-0.5 mt-3">
              <p>RNC: 1-23-45678-9</p>
              <p>Av. Abraham Lincoln #567, Torre Empresarial Piso 8</p>
              <p>Santo Domingo, DN 10101, República Dominicana</p>
              <p>Tel: (809) 555-0199 | info@prismanetwork.com.do</p>
            </div>
          </div>

          <div className="text-right">
            <div className="inline-block bg-slate-900 text-white px-5 py-2.5 rounded-xl mb-3">
              <p className="text-xs font-bold uppercase tracking-wider">Factura</p>
              <p className="text-lg font-extrabold">{invoice.id}</p>
            </div>
            <div className="text-xs text-slate-500 space-y-1">
              <p><span className="font-bold text-slate-700">Fecha:</span> {invoice.date}</p>
              <p><span className="font-bold text-slate-700">Vencimiento:</span> {invoice.dueDate}</p>
              <div className="mt-2">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                  invoice.status === 'Pagada' ? 'bg-emerald-100 text-emerald-700' :
                  invoice.status === 'Anulada' ? 'bg-red-100 text-red-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {invoice.status === 'Pagada' && <CheckCircle2 size={12} />}
                  {invoice.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="py-6 border-b border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Facturar a:</p>
          <div className="text-sm text-slate-800 space-y-0.5">
            <p className="font-bold text-base">{invoice.customerName}</p>
            {invoice.customerEmail && <p className="text-slate-500">{invoice.customerEmail}</p>}
            {invoice.customerPhone && <p className="text-slate-500">{invoice.customerPhone}</p>}
          </div>
        </div>

        {/* Items Table */}
        <div className="py-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wider font-bold">
                <th className="py-3 px-4 text-left rounded-l-xl">Descripción</th>
                <th className="py-3 px-4 text-center">Cantidad</th>
                <th className="py-3 px-4 text-right">Precio Unitario</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{item.description}</td>
                  <td className="py-3.5 px-4 text-center text-slate-700">{item.quantity}</td>
                  <td className="py-3.5 px-4 text-right text-slate-700">RD$ {item.unitPrice.toLocaleString('es-DO')}.00</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">RD$ {(item.quantity * item.unitPrice).toLocaleString('es-DO')}.00</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end pb-6">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal:</span>
              <span className="font-semibold text-slate-800">RD$ {invoice.subtotal.toLocaleString('es-DO')}.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">ITBIS (18%):</span>
              <span className="font-semibold text-slate-800">RD$ {invoice.itbis.toLocaleString('es-DO')}.00</span>
            </div>
            <div className="flex justify-between text-base pt-2 border-t-2 border-slate-900">
              <span className="font-extrabold text-slate-900">TOTAL A PAGAR:</span>
              <span className="font-extrabold text-indigo-600 text-lg">RD$ {invoice.grandTotal.toLocaleString('es-DO')}.00</span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="py-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Método de Pago</p>
            <p className="text-sm font-bold text-slate-800">{invoice.paymentMethod}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Notas</p>
            <p className="text-xs text-slate-500">
              {invoice.notes || 'Gracias por su compra. Esta factura tiene validez fiscal. Pago dentro de 30 días calendario.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-200 text-center text-[11px] text-slate-400 space-y-1">
          <p className="font-bold text-slate-500">PRISMA NETWORK SRL</p>
          <p>Esta factura fue generada electrónicamente desde el Sistema de Gestión Comercial.</p>
          <p>RNC: 1-23-45678-9 | NCF: {invoice.id.replace('FAC', 'B01000')} | Resolución DGII: 2024-12345</p>
        </div>
      </div>
    </div>
  );
};
