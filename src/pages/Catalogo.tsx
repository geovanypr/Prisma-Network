import React, { useState, useMemo, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNotifications } from '../context/NotificationsContext';
import {
  Package, Plus, Search, Star, Eye, EyeOff, Trash2, Edit3, X,
  Image, Upload, Link as LinkIcon, Check, Globe, ShoppingBag,
  Tag, DollarSign, ToggleLeft, ToggleRight, AlertTriangle, ChevronRight,
  Sparkles, Filter
} from 'lucide-react';
import { RoleName, hasPermission, Product } from '../data/sampleData';

const CATEGORIES = ['Laptops', 'Accesorios', 'Pantallas', 'Redes & Servidores', 'Componentes', 'Periféricos'];

export const Catalogo: React.FC = () => {
  const { user } = useAuth();
  const { products, addProduct, updateProduct, deleteProduct, toggleProductActive, toggleProductFeatured } = useData();
  const { addNotification } = useNotifications();

  const adminData = user?.type === 'admin' ? user.data : null;
  const role = (adminData?.role || 'Administrador Principal') as RoleName;
  const canManage = hasPermission(role, 'catalogo.manage');
  const canDelete = hasPermission(role, 'catalogo.delete');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'activo' | 'inactivo'>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  // Form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Accesorios');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  const [price, setPrice] = useState(0);
  const [stock, setStock] = useState(0);
  const [image, setImage] = useState('');
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setName(''); setCategory('Accesorios'); setBrand(''); setModel('');
    setDescription(''); setSpecs(''); setPrice(0); setStock(0);
    setImage(''); setImageMode('url'); setIsActive(true); setIsFeatured(false);
  };

  const openAdd = () => { resetForm(); setEditId(null); setIsModalOpen(true); };

  const openEdit = (p: Product) => {
    setEditId(p.id);
    setName(p.name); setCategory(p.category); setBrand(p.brand); setModel(p.model);
    setDescription(p.description); setSpecs(p.specs); setPrice(p.price); setStock(p.stock);
    setImage(p.image); setImageMode('url'); setIsActive(p.isActive); setIsFeatured(p.featured);
    setIsModalOpen(true);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => setImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = ev => { setImage(ev.target?.result as string); setImageMode('upload'); };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;
    const data = { name, category, brand, model, description, specs, price: Number(price), stock: Number(stock), image, isActive, featured: isFeatured };
    if (editId) {
      updateProduct(editId, data);
      addNotification({ title: 'Producto actualizado', message: `"${name}" fue actualizado en el catálogo.`, type: 'success', link: '/catalogo' });
    } else {
      addProduct(data);
      addNotification({ title: 'Producto publicado', message: `"${name}" está ahora disponible en el portal para clientes.`, type: 'success', link: '/catalogo' });
    }
    resetForm(); setIsModalOpen(false); setEditId(null);
  };

  const handleDelete = (id: string) => {
    const p = products.find(x => x.id === id);
    deleteProduct(id);
    if (p) addNotification({ title: 'Producto eliminado', message: `"${p.name}" fue retirado del catálogo.`, type: 'warning', link: '/catalogo' });
    setDeleteModal(null);
  };

  const handleToggleActive = (p: Product) => {
    toggleProductActive(p.id);
    addNotification({
      title: p.isActive ? 'Producto desactivado' : 'Producto publicado',
      message: `"${p.name}" ${p.isActive ? 'fue ocultado del portal' : 'ya es visible para los clientes'}.`,
      type: p.isActive ? 'warning' : 'success',
      link: '/catalogo',
    });
  };

  const handleToggleFeatured = (p: Product) => {
    toggleProductFeatured(p.id);
    addNotification({
      title: p.featured ? 'Quitado de destacados' : 'Marcado como destacado',
      message: `"${p.name}" ${p.featured ? 'ya no aparece como destacado' : 'ahora aparece en productos destacados del portal'}.`,
      type: 'info',
      link: '/catalogo',
    });
  };

  const categories = ['Todas', ...CATEGORIES];
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === 'Todas' || p.category === categoryFilter;
      const matchStatus = statusFilter === 'todos' || (statusFilter === 'activo' ? p.isActive : !p.isActive);
      return matchSearch && matchCat && matchStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const activeCount = products.filter(p => p.isActive).length;
  const featuredCount = products.filter(p => p.featured).length;
  const inactiveCount = products.filter(p => !p.isActive).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 p-6 sm:p-8 rounded-3xl text-white border border-indigo-700/40 shadow-xl">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 -bottom-10 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/20 text-xs font-semibold uppercase tracking-wider mb-2">
              <Globe size={13} /> Catálogo del Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Gestión de Productos</h1>
            <p className="text-slate-300 text-sm mt-1">Publica y administra los productos visibles para los clientes en el portal.</p>
          </div>
          {canManage && (
            <button onClick={openAdd}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 text-sm shrink-0">
              <Plus size={18} /> Publicar Producto
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><Package size={22} /></div>
          <div><p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Total</p><p className="text-2xl font-black text-slate-900">{products.length}</p></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Globe size={22} /></div>
          <div><p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Publicados</p><p className="text-2xl font-black text-emerald-700">{activeCount}</p></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><Star size={22} /></div>
          <div><p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Destacados</p><p className="text-2xl font-black text-amber-700">{featuredCount}</p></div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0"><EyeOff size={22} /></div>
          <div><p className="text-xs text-slate-500 font-bold uppercase tracking-wide">Ocultos</p><p className="text-2xl font-black text-red-600">{inactiveCount}</p></div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="Buscar por nombre, marca, categoría..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(['todos', 'activo', 'inactivo'] as const).map(opt => (
              <button key={opt} onClick={() => setStatusFilter(opt)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${statusFilter === opt ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                {opt === 'todos' ? 'Todos' : opt === 'activo' ? '✓ Publicados' : '✕ Ocultos'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${categoryFilter === cat ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {cat}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-400 font-medium">{filteredProducts.length} producto(s) encontrado(s)</p>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200 border-dashed">
            <Package size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-bold text-slate-600">No se encontraron productos</p>
            <p className="text-xs text-slate-400 mt-1">Intenta con otros filtros o publica un nuevo producto.</p>
          </div>
        ) : (
          filteredProducts.map(p => (
            <div key={p.id} className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-lg transition-all group flex flex-col ${!p.isActive ? 'opacity-70 border-slate-200' : 'border-slate-200 hover:border-indigo-200'}`}>
              {/* Image */}
              <div className="relative bg-slate-50 flex items-center justify-center h-48 overflow-hidden border-b border-slate-100">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="h-40 object-contain group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-300">
                    <Image size={40} />
                    <span className="text-xs">Sin imagen</span>
                  </div>
                )}
                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.isActive ? 'bg-emerald-500 text-white' : 'bg-slate-400 text-white'}`}>
                    {p.isActive ? '● Publicado' : '● Oculto'}
                  </span>
                  {p.featured && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-white flex items-center gap-0.5">
                      <Star size={9} fill="currentColor" /> Destacado
                    </span>
                  )}
                </div>
                {/* Stock badge */}
                <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${p.stock === 0 ? 'bg-red-100 text-red-700' : p.stock <= 5 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {p.stock === 0 ? 'Agotado' : `${p.stock} uds`}
                </div>
              </div>

              {/* Info */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">{p.category}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{p.brand}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-tight line-clamp-2 group-hover:text-indigo-700 transition-colors">{p.name}</p>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{p.description || p.specs}</p>
                </div>

                <div>
                  <p className="text-lg font-extrabold text-indigo-700 font-mono">RD$ {p.price.toLocaleString('es-DO')}</p>
                  {/* Actions */}
                  <div className="flex items-center gap-1 mt-3">
                    <button onClick={() => setPreviewProduct(p)} title="Vista previa"
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1">
                      <Eye size={13} /> Ver
                    </button>
                    {canManage && (
                      <>
                        <button onClick={() => openEdit(p)} title="Editar"
                          className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1">
                          <Edit3 size={13} /> Editar
                        </button>
                        <button onClick={() => handleToggleActive(p)} title={p.isActive ? 'Ocultar' : 'Publicar'}
                          className={`p-2 rounded-xl transition-all ${p.isActive ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>
                          {p.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        <button onClick={() => handleToggleFeatured(p)} title={p.featured ? 'Quitar destacado' : 'Destacar'}
                          className={`p-2 rounded-xl transition-all ${p.featured ? 'bg-amber-100 text-amber-600 hover:bg-amber-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                          <Star size={14} fill={p.featured ? 'currentColor' : 'none'} />
                        </button>
                      </>
                    )}
                    {canDelete && (
                      <button onClick={() => setDeleteModal(p.id)} title="Eliminar"
                        className="p-2 bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 rounded-xl transition-all">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 max-h-[95vh] overflow-y-auto">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-6 border-b border-slate-100 rounded-t-3xl">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{editId ? 'Editar Producto' : 'Publicar Nuevo Producto'}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Los productos activos aparecen automáticamente en el portal de clientes</p>
              </div>
              <button onClick={() => { setIsModalOpen(false); setEditId(null); resetForm(); }} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Nombre del Producto *</label>
                <input type="text" required placeholder="Ej: Laptop Dell Inspiron 15" value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" />
              </div>

              {/* Brand / Model */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Marca</label>
                  <input type="text" placeholder="Dell, Cisco, Samsung..." value={brand} onChange={e => setBrand(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Modelo</label>
                  <input type="text" placeholder="Ej: Inspiron 3520" value={model} onChange={e => setModel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Descripción para Clientes</label>
                <textarea placeholder="Describe el producto: características, beneficios, uso recomendado..."
                  value={description} onChange={e => setDescription(e.target.value)} rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>

              {/* Specs */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Especificaciones Técnicas</label>
                <textarea placeholder="Ej: 15.6&quot; FHD, Intel Core i5, 8GB RAM, 512GB SSD, Windows 11"
                  value={specs} onChange={e => setSpecs(e.target.value)} rows={2}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              </div>

              {/* Image */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                  <span className="flex items-center gap-1.5"><Image size={13} /> Imagen del Producto</span>
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-300 mb-2 text-xs font-bold">
                  <button type="button" onClick={() => setImageMode('url')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${imageMode === 'url' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <LinkIcon size={12} /> URL
                  </button>
                  <button type="button" onClick={() => setImageMode('upload')}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${imageMode === 'upload' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <Upload size={12} /> Subir / Arrastrar
                  </button>
                </div>
                {imageMode === 'url' ? (
                  <input type="url" placeholder="https://ejemplo.com/imagen.jpg" value={image} onChange={e => setImage(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                ) : (
                  <div
                    onDrop={handleDrop}
                    onDragOver={e => e.preventDefault()}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 border-2 border-dashed border-slate-300 rounded-xl text-sm text-slate-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50/30 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload size={24} className="text-slate-300" />
                    <p className="font-semibold text-slate-500">Arrastra una imagen aquí</p>
                    <p className="text-xs text-slate-400">o haz clic para seleccionar desde tu equipo</p>
                    <p className="text-[10px] text-slate-300">PNG, JPG, WEBP • Máx. 10MB</p>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                {image && (
                  <div className="mt-3 flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <img src={image} alt="preview" className="h-16 w-16 object-contain rounded-lg border border-slate-200 bg-white" />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-700">Vista previa</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Así verán los clientes la imagen del producto</p>
                    </div>
                    <button type="button" onClick={() => setImage('')} className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50">
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Category / Price / Stock */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Categoría</label>
                  <select value={category} onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Precio (RD$) *</label>
                  <input type="number" required min="1" value={price} onChange={e => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">Stock</label>
                  <input type="number" min="0" value={stock} onChange={e => setStock(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${isActive ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}
                  onClick={() => setIsActive(!isActive)}>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Publicar en Portal</p>
                    <p className="text-xs text-slate-500 mt-0.5">{isActive ? 'Visible para clientes' : 'Oculto del portal'}</p>
                  </div>
                  {isActive ? <ToggleRight size={28} className="text-emerald-500" /> : <ToggleLeft size={28} className="text-slate-300" />}
                </div>
                <div className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${isFeatured ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-200'}`}
                  onClick={() => setIsFeatured(!isFeatured)}>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Destacado</p>
                    <p className="text-xs text-slate-500 mt-0.5">{isFeatured ? 'Aparece en inicio' : 'No destacado'}</p>
                  </div>
                  <Star size={24} className={isFeatured ? 'text-amber-400 fill-amber-400' : 'text-slate-300'} />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => { setIsModalOpen(false); setEditId(null); resetForm(); }}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">Cancelar</button>
                <button type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-sm shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all">
                  {editId ? <><Edit3 size={14} /> Guardar Cambios</> : <><Globe size={14} /> Publicar Producto</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Eliminar Producto</h3>
              <button onClick={() => setDeleteModal(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"><X size={20} /></button>
            </div>
            <div className="mt-4 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3">
              <AlertTriangle size={16} className="text-red-600 mt-0.5 shrink-0" />
              <p className="text-xs text-red-700">
                ¿Eliminar <strong>{products.find(p => p.id === deleteModal)?.name}</strong> del catálogo? Esta acción no se puede deshacer y el producto dejará de estar disponible para los clientes.
              </p>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setDeleteModal(null)} className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100">Cancelar</button>
              <button onClick={() => handleDelete(deleteModal!)}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-white text-sm shadow-md flex items-center gap-2 transition-all">
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Preview Modal (like Amazon detail) */}
      {previewProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPreviewProduct(null)}>
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                <Eye size={13} /> Vista previa del cliente
              </p>
              <button onClick={() => setPreviewProduct(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-xl"><X size={18} /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {/* Image side */}
              <div className="bg-slate-50 flex items-center justify-center p-8 border-r border-slate-100 min-h-64">
                {previewProduct.image ? (
                  <img src={previewProduct.image} alt={previewProduct.name} className="max-h-64 object-contain rounded-xl" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-300">
                    <Image size={56} />
                    <span className="text-sm">Sin imagen</span>
                  </div>
                )}
              </div>

              {/* Info side */}
              <div className="p-6 space-y-4">
                <div>
                  <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full">{previewProduct.category}</span>
                  {previewProduct.featured && <span className="ml-2 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">⭐ Destacado</span>}
                </div>
                <h2 className="text-xl font-bold text-slate-900">{previewProduct.name}</h2>
                <p className="text-sm text-slate-500">por <span className="font-bold text-slate-700">{previewProduct.brand}</span> · {previewProduct.model}</p>

                <div className="flex items-center gap-1 text-amber-400">
                  {'★★★★★'.split('').map((s, i) => <span key={i} className="text-lg">{s}</span>)}
                  <span className="text-xs text-slate-400 ml-1">(4.9) • 127 reseñas</span>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-2xl font-extrabold text-indigo-700 font-mono">RD$ {previewProduct.price.toLocaleString('es-DO')}<span className="text-sm">.00</span></p>
                  <p className="text-xs text-slate-500 mt-0.5">+ ITBIS incluido en la compra</p>
                </div>

                <div>
                  <p className={`text-xs font-bold flex items-center gap-1 ${previewProduct.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {previewProduct.stock > 0 ? <><Check size={13} /> En stock ({previewProduct.stock} disponibles)</> : '✕ Agotado'}
                  </p>
                </div>

                <div className="space-y-2">
                  <button className="w-full py-3 bg-indigo-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2">
                    <ShoppingBag size={16} /> Agregar al Carrito
                  </button>
                  <button className="w-full py-2.5 bg-amber-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2">
                    Comprar Ahora
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{previewProduct.description}</p>
                {previewProduct.specs && (
                  <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 border border-slate-100">
                    <p className="font-bold text-slate-700 mb-1">Especificaciones:</p>
                    <p className="leading-relaxed">{previewProduct.specs}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">Así ve el cliente este producto en el Portal de Clientes</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
