import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { 
  Package, 
  Plus, 
  Search, 
  AlertTriangle, 
  DollarSign, 
  Trash2, 
  CheckCircle2, 
  Minus, 
  X,
  Layers,
  Edit3,
  Eye,
  Image,
  Upload,
  Check,
  Link as LinkIcon
} from 'lucide-react';
import { RoleName, hasPermission } from '../data/sampleData';

export const Inventario: React.FC = () => {
  const { user } = useAuth();
  const { 
    inventory, 
    addInventoryItem,
    updateInventoryItem,
    updateStock, 
    deleteInventoryItem, 
    totalInventoryValue,
    lowStockItemsCount 
  } = useData();
  const { addNotification } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;
  const canManage = hasPermission(role, 'inventario.manage');
  const canDelete = hasPermission(role, 'inventario.delete');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<string | null>(null);
  const [detailModal, setDetailModal] = useState<string | null>(null);
  // Inline price editing
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [inlinePrice, setInlinePrice] = useState<number>(0);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Accesorios');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [stock, setStock] = useState(10);
  const [priceNumber, setPriceNumber] = useState(1500);
  const [minStock, setMinStock] = useState(5);
  const [supplier, setSupplier] = useState('Distribuidor General');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['Todas', 'Laptops', 'Accesorios', 'Pantallas', 'Redes & Servidores', 'Componentes', 'Periféricos'];

  const filteredItems = useMemo(() => {
    return inventory.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(search.toLowerCase())) ||
        (item.description && item.description.toLowerCase().includes(search.toLowerCase()));
      const matchesCat = selectedCategory === 'Todas' || item.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [inventory, search, selectedCategory]);

  const resetForm = () => {
    setName('');
    setCategory('Accesorios');
    setDescription('');
    setBrand('');
    setModel('');
    setImageUrl('');
    setImageMode('url');
    setStock(10);
    setPriceNumber(1500);
    setMinStock(5);
    setSupplier('Distribuidor General');
  };

  const openAddModal = () => {
    resetForm();
    setEditItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (itemId: string) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;
    setEditItem(itemId);
    setName(item.name);
    setCategory(item.category);
    setDescription(item.description || '');
    setBrand(item.brand || '');
    setModel(item.model || '');
    setImageUrl(item.imageUrl || '');
    setImageMode('url');
    setStock(item.stock);
    setPriceNumber(item.priceNumber);
    setMinStock(item.minStock || 5);
    setSupplier(item.supplier || '');
    setIsModalOpen(true);
  };

  // Handle file upload to base64
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Solo se permiten archivos de imagen.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImageUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Inline price save
  const handleSaveInlinePrice = (id: string) => {
    const item = inventory.find(i => i.id === id);
    if (!item) return;
    updateInventoryItem(id, {
      priceNumber: inlinePrice,
      price: `RD$ ${Number(inlinePrice).toLocaleString('es-DO')}`,
    });
    addNotification({
      title: 'Precio actualizado',
      message: `El precio de "${item.name}" se actualizó a RD$ ${Number(inlinePrice).toLocaleString('es-DO')}.`,
      type: 'success',
      link: '/inventario',
    });
    setEditingPriceId(null);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const itemData = {
      name,
      category,
      description,
      brand,
      model,
      imageUrl,
      stock: Number(stock),
      priceNumber: Number(priceNumber),
      price: `RD$ ${Number(priceNumber).toLocaleString('es-DO')}`,
      minStock: Number(minStock),
      supplier,
    };

    if (editItem) {
      updateInventoryItem(editItem, itemData);
      addNotification({
        title: 'Producto actualizado',
        message: `"${name}" fue actualizado en el inventario.`,
        type: 'success',
        link: '/inventario',
      });
    } else {
      addInventoryItem(itemData);
      addNotification({
        title: 'Nuevo producto agregado',
        message: `"${name}" fue agregado al inventario con ${stock} unidades.`,
        type: 'success',
        link: '/inventario',
      });
    }

    resetForm();
    setIsModalOpen(false);
    setEditItem(null);
  };

  const handleDeleteItem = (id: string) => {
    const item = inventory.find(i => i.id === id);
    deleteInventoryItem(id);
    if (item) {
      addNotification({
        title: 'Producto eliminado',
        message: `"${item.name}" fue eliminado del inventario.`,
        type: 'warning',
        link: '/inventario',
      });
    }
    setDeleteModal(null);
  };

  const detailItem = detailModal ? inventory.find(i => i.id === detailModal) : null;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-slate-800 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
            <Package size={14} /> Gestión de Almacén
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Inventario de Productos</h1>
          <p className="text-slate-300 text-sm mt-1">
            Administración centralizada de productos, unidades disponibles y alertas de reabastecimiento.
          </p>
        </div>

        {canManage && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm"
          >
            <Plus size={18} />
            <span>+ Nuevo Producto</span>
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total de Productos</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{inventory.length} tipos</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Layers size={20} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Valor del Inventario</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">RD$ {totalInventoryValue.toLocaleString('es-DO')}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stock Bajo / Crítico</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{lowStockItemsCount} alertas</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre, marca, categoría o ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Código</th>
                <th className="py-3.5 px-4">Producto</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Precio Unitario</th>
                <th className="py-3.5 px-4 text-center">Unidades</th>
                <th className="py-3.5 px-4 text-center">Estado Stock</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    No se encontraron productos en el inventario.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = item.stock <= (item.minStock || 5);
                  const isZero = item.stock === 0;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-indigo-600">{item.id}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                              <Package size={16} />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900">{item.name}</p>
                            {item.brand && <p className="text-xs text-slate-400">{item.brand} {item.model}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {editingPriceId === item.id && canManage ? (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-500">RD$</span>
                            <input
                              type="number"
                              value={inlinePrice}
                              onChange={e => setInlinePrice(Number(e.target.value))}
                              className="w-24 px-2 py-1 border border-indigo-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
                              autoFocus
                              onKeyDown={e => {
                                if (e.key === 'Enter') handleSaveInlinePrice(item.id);
                                if (e.key === 'Escape') setEditingPriceId(null);
                              }}
                            />
                            <button onClick={() => handleSaveInlinePrice(item.id)} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"><Check size={14} /></button>
                            <button onClick={() => setEditingPriceId(null)} className="p-1 text-red-400 hover:bg-red-50 rounded"><X size={14} /></button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 group/price">
                            <span>{item.price}</span>
                            {canManage && (
                              <button
                                onClick={() => { setEditingPriceId(item.id); setInlinePrice(item.priceNumber); }}
                                className="opacity-0 group-hover/price:opacity-100 p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                                title="Editar precio"
                              >
                                <Edit3 size={12} />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold">
                        <div className="inline-flex items-center gap-2 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                          {canManage && (
                            <button
                              onClick={() => updateStock(item.id, item.stock - 1)}
                              className="p-1 hover:bg-slate-200 rounded text-slate-700"
                              title="Restar 1"
                            >
                              <Minus size={12} />
                            </button>
                          )}
                          <span className="min-w-[20px] text-slate-900">{item.stock}</span>
                          {canManage && (
                            <button
                              onClick={() => updateStock(item.id, item.stock + 1)}
                              className="p-1 hover:bg-slate-200 rounded text-slate-700"
                              title="Sumar 1"
                            >
                              <Plus size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isZero ? (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-red-100 text-red-700 border border-red-200">
                            Agotado
                          </span>
                        ) : isLow ? (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                            Stock Bajo
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Disponible
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setDetailModal(item.id)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                            title="Ver detalle"
                          >
                            <Eye size={16} />
                          </button>
                          {canManage && (
                            <button
                              onClick={() => openEditModal(item.id)}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                              title="Editar"
                            >
                              <Edit3 size={16} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => setDeleteModal(item.id)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add / Edit Product */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">{editItem ? 'Editar Producto' : 'Agregar Nuevo Producto'}</h3>
              <button onClick={() => { setIsModalOpen(false); setEditItem(null); resetForm(); }} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Servidor Rack 2U"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Marca</label>
                  <input type="text" placeholder="Ej: Dell, Cisco, Samsung" value={brand} onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Modelo</label>
                  <input type="text" placeholder="Ej: PowerEdge R350" value={model} onChange={(e) => setModel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Descripción</label>
                <textarea
                  placeholder="Describe las características principales del producto..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  <span className="flex items-center gap-1"><Image size={12} /> Imagen del Producto</span>
                </label>
                {/* Mode selector */}
                <div className="flex rounded-xl overflow-hidden border border-slate-300 mb-2 text-xs font-bold">
                  <button type="button"
                    onClick={() => setImageMode('url')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${imageMode === 'url' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <LinkIcon size={12} /> URL
                  </button>
                  <button type="button"
                    onClick={() => setImageMode('upload')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${imageMode === 'upload' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <Upload size={12} /> Subir archivo
                  </button>
                </div>
                {imageMode === 'url' ? (
                  <input type="url" placeholder="https://ejemplo.com/imagen.jpg" value={imageUrl} onChange={e => setImageUrl(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                ) : (
                  <div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                      <Upload size={16} />
                      {imageUrl && imageUrl.startsWith('data:') ? 'Cambiar imagen' : 'Seleccionar imagen desde tu equipo'}
                    </button>
                  </div>
                )}
                {/* Preview */}
                {imageUrl && (
                  <div className="mt-3 flex items-center gap-3">
                    <img src={imageUrl} alt="preview" className="h-16 w-16 object-contain rounded-xl border border-slate-200 bg-slate-50" />
                    <div className="text-xs text-slate-500">
                      <p className="font-semibold text-slate-700">Vista previa</p>
                      <button type="button" onClick={() => setImageUrl('')} className="text-red-400 hover:text-red-600 mt-1 flex items-center gap-1">
                        <X size={11} /> Quitar imagen
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Categoría</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="Laptops">Laptops</option>
                    <option value="Accesorios">Accesorios</option>
                    <option value="Pantallas">Pantallas</option>
                    <option value="Redes & Servidores">Redes & Servidores</option>
                    <option value="Componentes">Componentes</option>
                    <option value="Periféricos">Periféricos</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Precio (RD$)</label>
                  <input type="number" required min="1" value={priceNumber} onChange={(e) => setPriceNumber(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Stock Inicial</label>
                  <input type="number" required min="0" value={stock} onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Stock Mínimo</label>
                  <input type="number" required min="1" value={minStock} onChange={(e) => setMinStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Proveedor</label>
                <input type="text" placeholder="Ej: Cisco LATAM" value={supplier} onChange={(e) => setSupplier(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => { setIsModalOpen(false); setEditItem(null); resetForm(); }}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">
                  Cancelar
                </button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md shadow-indigo-600/30 flex items-center gap-2">
                  <Package size={14} /> {editItem ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Eliminar Producto</h3>
              <button onClick={() => setDeleteModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertTriangle size={16} className="text-red-600 mt-0.5 shrink-0" />
                <p className="text-xs text-red-700">
                  ¿Estás seguro de eliminar <strong>{inventory.find(i => i.id === deleteModal)?.name}</strong>? Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setDeleteModal(null)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">
                Cancelar
              </button>
              <button onClick={() => handleDeleteItem(deleteModal)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-white text-sm shadow-md transition-all flex items-center gap-2">
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Product Detail */}
      {detailItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">Detalle del Producto</h3>
              <button onClick={() => setDetailModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              {detailItem.imageUrl && (
                <img src={detailItem.imageUrl} alt="" className="w-full h-48 object-contain rounded-xl border border-slate-200 bg-slate-50" />
              )}
              <div>
                <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200">
                  {detailItem.category}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{detailItem.name}</h2>
              {detailItem.brand && <p className="text-sm text-slate-500">Marca: {detailItem.brand} | Modelo: {detailItem.model}</p>}
              {detailItem.description && <p className="text-sm text-slate-600 leading-relaxed">{detailItem.description}</p>}
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-slate-500">Precio:</span>
                  <span className="font-bold text-indigo-600 ml-2">{detailItem.price}</span>
                </div>
                <div>
                  <span className="text-slate-500">Stock:</span>
                  <span className={`font-bold ml-2 ${detailItem.stock === 0 ? 'text-red-600' : detailItem.stock <= (detailItem.minStock || 5) ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {detailItem.stock} unidades
                  </span>
                </div>
              </div>
              {detailItem.supplier && <p className="text-xs text-slate-500">Proveedor: {detailItem.supplier}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
