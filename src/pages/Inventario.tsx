import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  DollarSign,
  Trash2,
  Minus,
  X,
  Layers,
  ArrowDownCircle,
  ArrowUpCircle,
  ClipboardList,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Filter,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  BarChart2,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type ActiveTab = 'equipos' | 'movimientos';
type ModalMode = 'agregar' | 'entrada' | 'salida' | null;

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning';
}

// ─── Toast Component ──────────────────────────────────────────────────────────
const ToastNotification: React.FC<{ toast: Toast; onDismiss: (id: number) => void }> = ({
  toast,
  onDismiss,
}) => {
  const styles = {
    success: 'bg-emerald-50 border-emerald-400 text-emerald-800',
    error: 'bg-red-50 border-red-400 text-red-800',
    warning: 'bg-amber-50 border-amber-400 text-amber-800',
  };
  const icons = {
    success: <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />,
    error: <XCircle size={16} className="text-red-500 shrink-0" />,
    warning: <AlertTriangle size={16} className="text-amber-500 shrink-0" />,
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium animate-in slide-in-from-right-8 duration-300 ${styles[toast.type]}`}
    >
      {icons[toast.type]}
      <span>{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        className="ml-auto p-0.5 opacity-60 hover:opacity-100 transition-opacity"
      >
        <X size={14} />
      </button>
    </div>
  );
};

// ─── Stock Badge ──────────────────────────────────────────────────────────────
const StockBadge: React.FC<{ stock: number; minStock: number }> = ({ stock, minStock }) => {
  if (stock === 0)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Agotado
      </span>
    );
  if (stock <= minStock)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Stock Bajo
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Disponible
    </span>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export const Inventario: React.FC = () => {
  const {
    inventory,
    movements,
    addInventoryItem,
    updateStock,
    deleteInventoryItem,
    registerMovement,
    totalInventoryValue,
    lowStockItemsCount,
    totalEntradasCount,
    totalSalidasCount,
  } = useData();

  // ── UI State ────────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<ActiveTab>('equipos');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [toastCounter, setToastCounter] = useState(0);

  // ── Table Filters ───────────────────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [stockFilter, setStockFilter] = useState<'todos' | 'bajo' | 'agotado' | 'ok'>('todos');

  // ── Movement Filters ────────────────────────────────────────────────────────
  const [movSearch, setMovSearch] = useState('');
  const [movTypeFilter, setMovTypeFilter] = useState<'todos' | 'entrada' | 'salida'>('todos');

  // ── Add Product Form ────────────────────────────────────────────────────────
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Accesorios');
  const [formStock, setFormStock] = useState(10);
  const [formPrice, setFormPrice] = useState(1500);
  const [formMinStock, setFormMinStock] = useState(5);
  const [formSupplier, setFormSupplier] = useState('');

  // ── Movement Form ───────────────────────────────────────────────────────────
  const [movItemId, setMovItemId] = useState('');
  const [movQty, setMovQty] = useState(1);
  const [movReason, setMovReason] = useState('');
  const [movResponsible, setMovResponsible] = useState('');

  // ── Toast helpers ────────────────────────────────────────────────────────────
  const pushToast = (message: string, type: Toast['type'] = 'success') => {
    const id = toastCounter + 1;
    setToastCounter(id);
    setToasts((prev) => [...prev, { id, message, type }]);
  };
  const dismissToast = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Auto-dismiss toasts after 4 s
  useEffect(() => {
    if (toasts.length === 0) return;
    const last = toasts[toasts.length - 1];
    const timer = setTimeout(() => dismissToast(last.id), 4000);
    return () => clearTimeout(timer);
  }, [toasts]);

  // ── Derived Data ─────────────────────────────────────────────────────────────
  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(inventory.map((i) => i.category)))],
    [inventory]
  );

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const q = search.toLowerCase();
      const matchSearch =
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.supplier ?? '').toLowerCase().includes(q);
      const matchCat = selectedCategory === 'Todas' || item.category === selectedCategory;
      const min = item.minStock ?? 5;
      const matchStock =
        stockFilter === 'todos' ||
        (stockFilter === 'agotado' && item.stock === 0) ||
        (stockFilter === 'bajo' && item.stock > 0 && item.stock <= min) ||
        (stockFilter === 'ok' && item.stock > min);
      return matchSearch && matchCat && matchStock;
    });
  }, [inventory, search, selectedCategory, stockFilter]);

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      const q = movSearch.toLowerCase();
      const matchSearch =
        m.itemName.toLowerCase().includes(q) ||
        m.responsible.toLowerCase().includes(q) ||
        m.reason.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q);
      const matchType = movTypeFilter === 'todos' || m.type === movTypeFilter;
      return matchSearch && matchType;
    });
  }, [movements, movSearch, movTypeFilter]);

  // ── Actions ──────────────────────────────────────────────────────────────────
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    addInventoryItem({
      name: formName.trim(),
      category: formCategory,
      stock: formStock,
      priceNumber: formPrice,
      price: `RD$ ${formPrice.toLocaleString('es-DO')}`,
      minStock: formMinStock,
      supplier: formSupplier.trim() || undefined,
    });
    pushToast(`Producto "${formName.trim()}" agregado al inventario.`, 'success');
    setFormName(''); setFormStock(10); setFormPrice(1500);
    setFormMinStock(5); setFormSupplier('');
    setModalMode(null);
  };

  const handleRegisterMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const item = inventory.find((i) => i.id === movItemId);
    if (!item || movQty < 1 || !movReason.trim() || !movResponsible.trim()) return;

    if (modalMode === 'salida' && item.stock < movQty) {
      pushToast(`Stock insuficiente. Solo hay ${item.stock} unidades disponibles.`, 'error');
      return;
    }

    registerMovement({
      itemId: item.id,
      itemName: item.name,
      type: modalMode === 'entrada' ? 'entrada' : 'salida',
      quantity: movQty,
      reason: movReason.trim(),
      responsible: movResponsible.trim(),
      date: new Date().toISOString().split('T')[0],
    });

    const verb = modalMode === 'entrada' ? 'Entrada' : 'Salida';
    pushToast(`${verb} de ${movQty} u. de "${item.name}" registrada exitosamente.`, 'success');

    // Check if stock now low
    const newStock = modalMode === 'entrada' ? item.stock + movQty : item.stock - movQty;
    const min = item.minStock ?? 5;
    if (newStock <= min && newStock > 0 && modalMode === 'salida') {
      setTimeout(() => pushToast(`⚠️ "${item.name}" alcanzó stock bajo (${newStock} u.).`, 'warning'), 600);
    }
    if (newStock === 0 && modalMode === 'salida') {
      setTimeout(() => pushToast(`🔴 "${item.name}" quedó agotado.`, 'error'), 900);
    }

    setMovItemId(''); setMovQty(1); setMovReason(''); setMovResponsible('');
    setModalMode(null);
  };

  const handleDeleteItem = (id: string, name: string) => {
    deleteInventoryItem(id);
    pushToast(`"${name}" eliminado del inventario.`, 'warning');
  };

  const handleInlineStock = (id: string, currentStock: number, delta: number) => {
    const item = inventory.find((i) => i.id === id);
    if (!item) return;
    if (delta < 0 && currentStock === 0) return;
    updateStock(id, currentStock + delta);
  };

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-16 relative">

      {/* ── Toast Stack ─────────────────────────────────────────────────────── */}
      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 w-80">
        {toasts.map((t) => (
          <ToastNotification key={t.id} toast={t} onDismiss={dismissToast} />
        ))}
      </div>

      {/* ── Header Banner ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-xl">
        {/* decorative blobs */}
        <div className="pointer-events-none absolute -top-10 -right-10 w-52 h-52 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 w-40 h-40 rounded-full bg-violet-600/10 blur-3xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 text-xs font-semibold uppercase tracking-wider mb-3">
              <Package size={13} /> Gestión de Almacén
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Inventario de Equipos
            </h1>
            <p className="text-slate-300 text-sm mt-1.5 max-w-lg">
              Administración centralizada de productos, control de entradas y salidas,
              y alertas de reabastecimiento en tiempo real.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => { setMovItemId(''); setMovQty(1); setMovReason(''); setMovResponsible(''); setModalMode('entrada'); }}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-2xl shadow-lg shadow-emerald-700/30 transition-all hover:scale-105 active:scale-95 text-sm"
            >
              <ArrowDownCircle size={16} /> Registrar Entrada
            </button>
            <button
              onClick={() => { setMovItemId(''); setMovQty(1); setMovReason(''); setMovResponsible(''); setModalMode('salida'); }}
              className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2.5 rounded-2xl shadow-lg shadow-rose-700/30 transition-all hover:scale-105 active:scale-95 text-sm"
            >
              <ArrowUpCircle size={16} /> Registrar Salida
            </button>
            <button
              onClick={() => setModalMode('agregar')}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm"
            >
              <Plus size={16} /> Nuevo Producto
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total productos */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Productos</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{inventory.length}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{filteredInventory.length} visibles</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Layers size={22} />
          </div>
        </div>

        {/* Valor total */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Valor Inventario</p>
            <h3 className="text-xl font-black text-slate-900 mt-0.5">
              RD$ {totalInventoryValue.toLocaleString('es-DO')}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">valor en stock</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign size={22} />
          </div>
        </div>

        {/* Alertas */}
        <div className={`rounded-2xl p-5 border shadow-sm flex items-center justify-between gap-3 ${lowStockItemsCount > 0 ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Alertas Stock</p>
            <h3 className={`text-2xl font-black mt-0.5 ${lowStockItemsCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {lowStockItemsCount}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">bajo/agotado</p>
          </div>
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${lowStockItemsCount > 0 ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
            <AlertTriangle size={22} />
          </div>
        </div>

        {/* Movimientos */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Movimientos</p>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{movements.length}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-0.5">
                <TrendingDown size={11} /> +{totalEntradasCount}
              </span>
              <span className="text-[11px] text-rose-600 font-semibold flex items-center gap-0.5">
                <TrendingUp size={11} /> -{totalSalidasCount}
              </span>
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <BarChart2 size={22} />
          </div>
        </div>
      </div>

      {/* ── Tab Bar ──────────────────────────────────────────────────────────── */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('equipos')}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'equipos'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Package size={16} /> Equipos & Componentes
        </button>
        <button
          onClick={() => setActiveTab('movimientos')}
          className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all relative ${
            activeTab === 'movimientos'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ClipboardList size={16} /> Historial de Movimientos
          {movements.length > 0 && (
            <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-600">
              {movements.length}
            </span>
          )}
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB: EQUIPOS & COMPONENTES
      ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'equipos' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Filters Bar */}
          <div className="p-5 border-b border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">

              {/* Search */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar por nombre, ID, proveedor..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
                {search && (
                  <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Right-side filters */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Category pills */}
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedCategory === cat
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Stock filter dropdown */}
                <div className="relative">
                  <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value as typeof stockFilter)}
                    className="appearance-none pl-3 pr-7 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="ok">Disponible</option>
                    <option value="bajo">Stock Bajo</option>
                    <option value="agotado">Agotado</option>
                  </select>
                  <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                {/* Reset filters */}
                {(search || selectedCategory !== 'Todas' || stockFilter !== 'todos') && (
                  <button
                    onClick={() => { setSearch(''); setSelectedCategory('Todas'); setStockFilter('todos'); }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-all"
                  >
                    <RefreshCw size={12} /> Limpiar
                  </button>
                )}
              </div>
            </div>

            {/* Results count */}
            <p className="text-xs text-slate-400 font-medium">
              Mostrando <span className="text-slate-700 font-bold">{filteredInventory.length}</span> de{' '}
              <span className="text-slate-700 font-bold">{inventory.length}</span> productos
            </p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-5">Código</th>
                  <th className="py-3.5 px-5">Producto / Proveedor</th>
                  <th className="py-3.5 px-5">Categoría</th>
                  <th className="py-3.5 px-5">Precio Unit.</th>
                  <th className="py-3.5 px-5 text-center">Unidades</th>
                  <th className="py-3.5 px-5 text-center">Estado</th>
                  <th className="py-3.5 px-5">
                    <div className="flex items-center gap-1">
                      <BarChart2 size={12} /> Progreso Stock
                    </div>
                  </th>
                  <th className="py-3.5 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Filter size={32} className="opacity-30" />
                        <p className="font-semibold">Sin resultados</p>
                        <p className="text-xs">Prueba ajustando los filtros de búsqueda.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const min = item.minStock ?? 5;
                    const isLow = item.stock > 0 && item.stock <= min;
                    const isZero = item.stock === 0;
                    // stock bar: cap at max = minStock * 3 for visual
                    const barMax = Math.max(min * 3, item.stock, 1);
                    const barPct = Math.min(100, Math.round((item.stock / barMax) * 100));
                    const barColor = isZero
                      ? 'bg-red-400'
                      : isLow
                      ? 'bg-amber-400'
                      : 'bg-emerald-500';

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/60 transition-colors group">
                        {/* ID */}
                        <td className="py-3.5 px-5">
                          <span className="font-bold text-indigo-600 text-xs bg-indigo-50 px-2 py-1 rounded-lg">
                            {item.id}
                          </span>
                        </td>

                        {/* Name + supplier */}
                        <td className="py-3.5 px-5 max-w-[200px]">
                          <p className="font-bold text-slate-900 truncate">{item.name}</p>
                          {item.supplier && (
                            <p className="text-[11px] text-slate-400 font-normal mt-0.5">{item.supplier}</p>
                          )}
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-5">
                          <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200">
                            {item.category}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-5 font-bold text-slate-900 whitespace-nowrap">
                          {item.price}
                        </td>

                        {/* Counter */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleInlineStock(item.id, item.stock, -1)}
                              disabled={item.stock === 0}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-red-100 hover:text-red-600 text-slate-600 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                              title="Restar 1"
                            >
                              <Minus size={12} />
                            </button>
                            <span className={`min-w-[32px] text-center font-black text-sm ${isZero ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-slate-900'}`}>
                              {item.stock}
                            </span>
                            <button
                              onClick={() => handleInlineStock(item.id, item.stock, 1)}
                              className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-emerald-100 hover:text-emerald-600 text-slate-600 transition-colors"
                              title="Sumar 1"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </td>

                        {/* Status badge */}
                        <td className="py-3.5 px-5 text-center">
                          <StockBadge stock={item.stock} minStock={min} />
                        </td>

                        {/* Progress bar */}
                        <td className="py-3.5 px-5 min-w-[140px]">
                          <div className="space-y-1">
                            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                            <p className="text-[10px] text-slate-400 font-medium">
                              {item.stock} / mín {min}
                            </p>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              title="Registrar entrada"
                              onClick={() => { setMovItemId(item.id); setMovQty(1); setMovReason(''); setMovResponsible(''); setModalMode('entrada'); }}
                              className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                            >
                              <ArrowDownCircle size={15} />
                            </button>
                            <button
                              title="Registrar salida"
                              onClick={() => { setMovItemId(item.id); setMovQty(1); setMovReason(''); setMovResponsible(''); setModalMode('salida'); }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            >
                              <ArrowUpCircle size={15} />
                            </button>
                            <button
                              title="Eliminar producto"
                              onClick={() => handleDeleteItem(item.id, item.name)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          {filteredInventory.length > 0 && (
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400 font-medium">
              <span>
                Valor filtrado: <strong className="text-slate-700">
                  RD$ {filteredInventory.reduce((s, i) => s + i.priceNumber * i.stock, 0).toLocaleString('es-DO')}
                </strong>
              </span>
              <span>
                {filteredInventory.filter((i) => i.stock === 0).length} agotados ·{' '}
                {filteredInventory.filter((i) => i.stock > 0 && i.stock <= (i.minStock ?? 5)).length} bajo stock
              </span>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          TAB: HISTORIAL DE MOVIMIENTOS
      ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'movimientos' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Filters */}
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Buscar por producto, responsable..."
                value={movSearch}
                onChange={(e) => setMovSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              {(['todos', 'entrada', 'salida'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setMovTypeFilter(t)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    movTypeFilter === t
                      ? t === 'entrada'
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30'
                        : t === 'salida'
                        ? 'bg-rose-600 text-white shadow-md shadow-rose-500/30'
                        : 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t === 'todos' ? 'Todos' : t === 'entrada' ? '↓ Entradas' : '↑ Salidas'}
                </button>
              ))}
            </div>
          </div>

          {/* Movements Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-5">ID</th>
                  <th className="py-3.5 px-5">Tipo</th>
                  <th className="py-3.5 px-5">Producto</th>
                  <th className="py-3.5 px-5 text-center">Cantidad</th>
                  <th className="py-3.5 px-5">Stock Antes → Después</th>
                  <th className="py-3.5 px-5">Motivo</th>
                  <th className="py-3.5 px-5">Responsable</th>
                  <th className="py-3.5 px-5">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <ClipboardList size={32} className="opacity-30" />
                        <p className="font-semibold">Sin movimientos registrados</p>
                        <p className="text-xs">Registra una entrada o salida para verla aquí.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((mov) => (
                    <tr key={mov.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* ID */}
                      <td className="py-3.5 px-5">
                        <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                          {mov.id}
                        </span>
                      </td>

                      {/* Type pill */}
                      <td className="py-3.5 px-5">
                        {mov.type === 'entrada' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                            <ArrowDownCircle size={12} /> Entrada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200">
                            <ArrowUpCircle size={12} /> Salida
                          </span>
                        )}
                      </td>

                      {/* Item name */}
                      <td className="py-3.5 px-5 font-semibold text-slate-800 max-w-[180px] truncate">
                        {mov.itemName}
                        <p className="text-[11px] text-slate-400 font-normal">{mov.itemId}</p>
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-5 text-center">
                        <span className={`font-black text-base ${mov.type === 'entrada' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {mov.type === 'entrada' ? '+' : '-'}{mov.quantity}
                        </span>
                      </td>

                      {/* Stock flow */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-1.5 text-sm">
                          <span className="font-bold text-slate-500">{mov.stockBefore}</span>
                          <span className="text-slate-300">→</span>
                          <span className={`font-black ${mov.stockAfter === 0 ? 'text-red-600' : mov.stockAfter <= 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                            {mov.stockAfter}
                          </span>
                        </div>
                      </td>

                      {/* Reason */}
                      <td className="py-3.5 px-5 text-slate-600 max-w-[180px] truncate" title={mov.reason}>
                        {mov.reason}
                      </td>

                      {/* Responsible */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-black flex items-center justify-center uppercase shrink-0">
                            {mov.responsible.charAt(0)}
                          </div>
                          <span className="text-slate-700 font-medium text-xs">{mov.responsible}</span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-5 text-slate-500 text-xs font-medium whitespace-nowrap">
                        {mov.date}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer summary */}
          {filteredMovements.length > 0 && (
            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400 font-medium">
              <span>
                {filteredMovements.length} registro{filteredMovements.length !== 1 ? 's' : ''} encontrado{filteredMovements.length !== 1 ? 's' : ''}
              </span>
              <div className="flex gap-4">
                <span className="text-emerald-600 font-bold">
                  +{filteredMovements.filter((m) => m.type === 'entrada').reduce((s, m) => s + m.quantity, 0)} entradas
                </span>
                <span className="text-rose-600 font-bold">
                  -{filteredMovements.filter((m) => m.type === 'salida').reduce((s, m) => s + m.quantity, 0)} salidas
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODALS
      ═══════════════════════════════════════════════════════════════════════ */}

      {/* ── Modal: Nuevo Producto ─────────────────────────────────────────── */}
      {modalMode === 'agregar' && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-xl font-black text-slate-900">Agregar Nuevo Producto</h3>
                <p className="text-xs text-slate-400 mt-0.5">Completa los datos del equipo o componente.</p>
              </div>
              <button onClick={() => setModalMode(null)} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Nombre del Producto *
                </label>
                <input
                  type="text" required
                  placeholder="Ej: Laptop Lenovo ThinkPad X1"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Categoría</label>
                  <select
                    value={formCategory} onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option>Laptops</option>
                    <option>Accesorios</option>
                    <option>Pantallas</option>
                    <option>Redes & Servidores</option>
                    <option>Componentes</option>
                    <option>Otros</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Precio (RD$) *</label>
                  <input
                    type="number" required min="1"
                    value={formPrice} onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Stock Inicial *</label>
                  <input
                    type="number" required min="0"
                    value={formStock} onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Stock Mínimo</label>
                  <input
                    type="number" min="0"
                    value={formMinStock} onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">Proveedor</label>
                <input
                  type="text"
                  placeholder="Ej: Dell Caribe, Cisco Systems..."
                  value={formSupplier} onChange={(e) => setFormSupplier(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Preview pill */}
              {formName.trim() && (
                <div className="flex items-center gap-2 p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-xs text-indigo-700">
                  <Package size={14} />
                  <span className="font-semibold">{formName}</span> — {formStock} u. · RD$ {formPrice.toLocaleString('es-DO')}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalMode(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
                <button type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-95">
                  <Plus size={15} className="inline mr-1.5" />Agregar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal: Entrada / Salida ───────────────────────────────────────── */}
      {(modalMode === 'entrada' || modalMode === 'salida') && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200">

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${modalMode === 'entrada' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {modalMode === 'entrada' ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Registrar {modalMode === 'entrada' ? 'Entrada' : 'Salida'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {modalMode === 'entrada' ? 'Ingreso de unidades al almacén.' : 'Egreso de unidades del almacén.'}
                  </p>
                </div>
              </div>
              <button onClick={() => setModalMode(null)} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRegisterMovement} className="space-y-4">

              {/* Item selector */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Producto *
                </label>
                <select
                  required
                  value={movItemId}
                  onChange={(e) => setMovItemId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">— Seleccionar producto —</option>
                  {inventory.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{item.id}] {item.name} (stock: {item.stock})
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected item card */}
              {movItemId && (() => {
                const sel = inventory.find((i) => i.id === movItemId);
                if (!sel) return null;
                const min = sel.minStock ?? 5;
                return (
                  <div className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
                    sel.stock === 0 ? 'bg-red-50 border-red-200 text-red-700' :
                    sel.stock <= min ? 'bg-amber-50 border-amber-200 text-amber-700' :
                    'bg-slate-50 border-slate-200 text-slate-700'
                  }`}>
                    <span>Stock actual: <strong>{sel.stock}</strong> u.</span>
                    <StockBadge stock={sel.stock} minStock={min} />
                  </div>
                );
              })()}

              {/* Quantity */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Cantidad *
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMovQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-lg transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    type="number" required min="1"
                    value={movQty}
                    onChange={(e) => setMovQty(Math.max(1, Number(e.target.value)))}
                    className="flex-1 text-center px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-lg font-black focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setMovQty((q) => q + 1)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-lg transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {/* Preview of resulting stock */}
                {movItemId && (() => {
                  const sel = inventory.find((i) => i.id === movItemId);
                  if (!sel) return null;
                  const result = modalMode === 'entrada'
                    ? sel.stock + movQty
                    : Math.max(0, sel.stock - movQty);
                  const insufficient = modalMode === 'salida' && movQty > sel.stock;
                  return (
                    <p className={`text-xs mt-1.5 font-semibold ${insufficient ? 'text-red-600' : 'text-slate-400'}`}>
                      {insufficient
                        ? `⚠️ Stock insuficiente — solo hay ${sel.stock} u.`
                        : `Stock resultante: ${sel.stock} → `}
                      {!insufficient && <strong className={result === 0 ? 'text-red-600' : result <= (sel.minStock ?? 5) ? 'text-amber-600' : 'text-emerald-600'}>{result} u.</strong>}
                    </p>
                  );
                })()}
              </div>

              {/* Reason */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Motivo *
                </label>
                <input
                  type="text" required
                  placeholder={modalMode === 'entrada' ? 'Ej: Reabastecimiento proveedor' : 'Ej: Entrega proyecto PR-004'}
                  value={movReason}
                  onChange={(e) => setMovReason(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Responsible */}
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-1.5">
                  Responsable *
                </label>
                <select
                  required
                  value={movResponsible}
                  onChange={(e) => setMovResponsible(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">— Seleccionar —</option>
                  <option>Geovany</option>
                  <option>Juanluis</option>
                  <option>OliverR</option>
                  <option>OliverF</option>
                  <option>Yatsee</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalMode(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 ${
                    modalMode === 'entrada'
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/30'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-500/30'
                  }`}
                >
                  {modalMode === 'entrada' ? <ArrowDownCircle size={15} className="inline mr-1.5" /> : <ArrowUpCircle size={15} className="inline mr-1.5" />}
                  Confirmar {modalMode === 'entrada' ? 'Entrada' : 'Salida'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
