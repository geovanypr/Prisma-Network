import React, { useState, useMemo } from 'react'; 
import { 
  Search, ShoppingCart, FileText, Package, 
  CreditCard, CheckCircle2, LogOut, Plus, 
  Minus, Trash2, Check, Send, X,
  MapPin, Printer, Shield, AlertCircle, Star,
  UserPlus, Phone, Building2, ChevronRight, User, Mail,
  Edit3, Save, Home, Eye, EyeOff, Lock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Product, CartItem, Invoice } from '../data/sampleData';

// Helper: determine which admin gets assigned
function getAssignedAdminId(): string {
  const salesAdmins = ['2', '1'];
  return salesAdmins[Math.floor(Math.random() * salesAdmins.length)];
}

// ===== PROFILE TAB COMPONENT =====
interface ProfileTabProps {
  portalCustomer: import('../data/sampleData').PortalCustomer;
  updatePortalCustomer: (id: string, updates: Partial<import('../data/sampleData').PortalCustomer>) => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ portalCustomer, updatePortalCustomer }) => {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form fields
  const [name, setName] = useState(portalCustomer.name);
  const [phone, setPhone] = useState(portalCustomer.phone);
  const [company, setCompany] = useState(portalCustomer.company || '');
  const [rnc, setRnc] = useState(portalCustomer.rnc || '');
  const [address, setAddress] = useState(portalCustomer.address || '');

  // Password change
  const [changingPass, setChangingPass] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSaved, setPassSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    updatePortalCustomer(portalCustomer.id, {
      name: name.trim(),
      phone: phone.trim(),
      company: company.trim() || undefined,
      rnc: rnc.trim() || undefined,
      address: address.trim() || undefined,
    });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCancel = () => {
    setName(portalCustomer.name);
    setPhone(portalCustomer.phone);
    setCompany(portalCustomer.company || '');
    setRnc(portalCustomer.rnc || '');
    setAddress(portalCustomer.address || '');
    setEditing(false);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    if (currentPass !== portalCustomer.password) {
      setPassError('La contraseña actual es incorrecta.');
      return;
    }
    if (newPass.length < 3) {
      setPassError('La nueva contraseña debe tener al menos 3 caracteres.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Las contraseñas nuevas no coinciden.');
      return;
    }
    updatePortalCustomer(portalCustomer.id, { password: newPass });
    setChangingPass(false);
    setCurrentPass(''); setNewPass(''); setConfirmPass('');
    setPassSaved(true);
    setTimeout(() => setPassSaved(false), 3000);
  };

  const inputClass = `w-full px-4 py-2.5 bg-[#F8F9FA] border border-[#DEE2E6] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1F4E79] focus:bg-white transition-all`;
  const readClass = `w-full px-4 py-2.5 bg-slate-50 border border-transparent rounded-xl text-sm font-semibold text-[#212529] cursor-default`;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1F4E79]">Mi Perfil</h1>
          <p className="text-xs text-[#6C757D] mt-0.5">Gestiona tu información personal y de cuenta</p>
        </div>
      </div>

      {/* Success banners */}
      {saved && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl text-sm font-semibold animate-fade-in">
          <Check size={16} /> Perfil actualizado correctamente.
        </div>
      )}
      {passSaved && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl text-sm font-semibold animate-fade-in">
          <Check size={16} /> Contraseña actualizada correctamente.
        </div>
      )}

      {/* Avatar + info card */}
      <div className="bg-white rounded-3xl border border-[#DEE2E6] shadow-xs overflow-hidden">
        {/* Top banner */}
        <div className="h-20 bg-gradient-to-r from-[#1A3A5C] to-[#2E75B6]" />
        <div className="px-8 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-5">
            <div className="w-20 h-20 rounded-full bg-[#DEEAF6] text-[#1F4E79] font-black text-2xl flex items-center justify-center border-4 border-white shadow-lg">
              {portalCustomer.avatar}
            </div>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs rounded-xl shadow-md transition-all"
              >
                <Edit3 size={13} /> Editar Perfil
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleCancel}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center gap-1.5">
                  <X size={13} /> Cancelar
                </button>
              </div>
            )}
          </div>

          <div className="mb-1">
            <h2 className="text-xl font-bold text-[#212529]">{portalCustomer.name}</h2>
            <p className="text-xs text-[#6C757D]">
              {portalCustomer.company ? `${portalCustomer.company} · ` : ''}
              Cliente desde {portalCustomer.registeredDate}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#6C757D] mt-1">
            <Mail size={12} />
            <span>{portalCustomer.email}</span>
            <span className="text-slate-300 mx-1">·</span>
            <span className="text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 text-[10px]">
              ✓ Cuenta activa
            </span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white rounded-3xl border border-[#DEE2E6] shadow-xs p-6 md:p-8">
        <h3 className="text-sm font-bold text-[#1F4E79] uppercase tracking-wider mb-5 flex items-center gap-2">
          <User size={15} /> Información Personal
        </h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Nombre Completo *
              </label>
              {editing ? (
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  className={inputClass} placeholder="Tu nombre completo" />
              ) : (
                <div className={readClass}>{portalCustomer.name}</div>
              )}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Correo Electrónico
              </label>
              <div className={`${readClass} flex items-center gap-2`}>
                <span className="flex-1 truncate">{portalCustomer.email}</span>
                <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg shrink-0">No editable</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                <span className="flex items-center gap-1"><Phone size={11} /> Teléfono *</span>
              </label>
              {editing ? (
                <input type="tel" required value={phone} onChange={e => setPhone(e.target.value)}
                  className={inputClass} placeholder="809-555-0000" />
              ) : (
                <div className={readClass}>{portalCustomer.phone}</div>
              )}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                <span className="flex items-center gap-1"><Building2 size={11} /> Empresa</span>
              </label>
              {editing ? (
                <input type="text" value={company} onChange={e => setCompany(e.target.value)}
                  className={inputClass} placeholder="Nombre de tu empresa (opcional)" />
              ) : (
                <div className={readClass}>{portalCustomer.company || <span className="text-slate-400 font-normal">—</span>}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                <span className="flex items-center gap-1"><Shield size={11} /> RNC</span>
              </label>
              {editing ? (
                <input type="text" value={rnc} onChange={e => setRnc(e.target.value)}
                  className={inputClass} placeholder="Ej: 1-23-45678-9 (opcional)" />
              ) : (
                <div className={readClass}>{portalCustomer.rnc || <span className="text-slate-400 font-normal">—</span>}</div>
              )}
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                <span className="flex items-center gap-1"><MapPin size={11} /> Dirección de Envío</span>
              </label>
              {editing ? (
                <input type="text" value={address} onChange={e => setAddress(e.target.value)}
                  className={inputClass} placeholder="Tu dirección principal (opcional)" />
              ) : (
                <div className={readClass}>{portalCustomer.address || <span className="text-slate-400 font-normal">—</span>}</div>
              )}
            </div>
          </div>

          {editing && (
            <div className="pt-4 border-t border-[#DEE2E6] flex justify-end gap-3">
              <button type="button" onClick={handleCancel}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100 transition-all">
                Cancelar
              </button>
              <button type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#2E75B6] font-bold text-white text-sm shadow-md transition-all flex items-center gap-2">
                <Save size={14} /> Guardar Cambios
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Password change section */}
      <div className="bg-white rounded-3xl border border-[#DEE2E6] shadow-xs p-6 md:p-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-[#1F4E79] uppercase tracking-wider flex items-center gap-2">
            <Lock size={15} /> Seguridad
          </h3>
          {!changingPass && (
            <button
              onClick={() => { setChangingPass(true); setPassError(''); }}
              className="text-xs font-bold text-[#1F4E79] hover:text-[#2E75B6] transition-colors flex items-center gap-1.5 bg-[#DEEAF6] px-3 py-1.5 rounded-xl border border-[#5B9BD5]/30"
            >
              <Edit3 size={12} /> Cambiar Contraseña
            </button>
          )}
        </div>

        {!changingPass ? (
          <div className="flex items-center gap-3 text-sm text-[#6C757D]">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center">
              <Lock size={16} className="text-slate-400" />
            </div>
            <div>
              <p className="font-semibold text-[#212529]">Contraseña establecida</p>
              <p className="text-xs text-[#6C757D]">Usa el botón para actualizar tu contraseña de acceso al portal</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {passError && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-xs font-semibold">
                <AlertCircle size={14} /> {passError}
              </div>
            )}
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                Contraseña Actual *
              </label>
              <input type="password" required value={currentPass} onChange={e => setCurrentPass(e.target.value)}
                className={inputClass} placeholder="Tu contraseña actual" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Nueva Contraseña *
                </label>
                <div className="relative">
                  <input type={showNewPass ? 'text' : 'password'} required value={newPass}
                    onChange={e => setNewPass(e.target.value)} className={`${inputClass} pr-10`}
                    placeholder="Mínimo 3 caracteres" />
                  <button type="button" onClick={() => setShowNewPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
                    {showNewPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Confirmar Nueva Contraseña *
                </label>
                <input type="password" required value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
                  className={inputClass} placeholder="Repite la nueva contraseña" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-[#DEE2E6]">
              <button type="button"
                onClick={() => { setChangingPass(false); setCurrentPass(''); setNewPass(''); setConfirmPass(''); setPassError(''); }}
                className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600 text-sm hover:bg-slate-100 transition-all">
                Cancelar
              </button>
              <button type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#1F4E79] hover:bg-[#2E75B6] font-bold text-white text-sm shadow-md transition-all flex items-center gap-2">
                <Save size={14} /> Actualizar Contraseña
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Account info + Go to landing */}
      <div className="bg-white rounded-3xl border border-[#DEE2E6] shadow-xs p-6 md:p-8">
        <h3 className="text-sm font-bold text-[#1F4E79] uppercase tracking-wider mb-4 flex items-center gap-2">
          <Shield size={15} /> Información de Cuenta
        </h3>
        <div className="space-y-3 text-xs text-[#6C757D]">
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="font-semibold text-slate-500">ID de cliente</span>
            <span className="font-mono font-bold text-[#1F4E79] bg-[#DEEAF6] px-2.5 py-1 rounded-lg">{portalCustomer.id}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-100">
            <span className="font-semibold text-slate-500">Miembro desde</span>
            <span className="font-bold text-[#212529]">{portalCustomer.registeredDate}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="font-semibold text-slate-500">Estado de cuenta</span>
            <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">Activa ✓</span>
          </div>
        </div>

        {/* Go to landing button — removed, moved to login screen */}
      </div>
    </div>
  );
};

export const ClientPortal: React.FC = () => {
  const navigate = useNavigate();
  const { addQuotation, addPortalOrder, addInvoice, getPortalCustomerOrders, getPortalCustomerQuotations, getPortalCustomerInvoices, products } = useData();
  const { user, logout, loginAsCustomer, registerCustomer, portalCustomers, updatePortalCustomer } = useAuth();

  const activeProducts = useMemo(() => products.filter(p => p.isActive), [products]);

  // Get the logged-in customer from auth context
  const portalCustomer = user?.type === 'customer' ? user.data : null!;

  // Login/register state (only used if user is not authenticated yet — shouldn't happen due to routing but kept as fallback)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const handlePortalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = loginAsCustomer(loginEmail, loginPass);
    if (!success) {
      setLoginError('Credenciales inválidas. Verifica tu correo y contraseña.');
    } else {
      setLoginError('');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    if (!regName || !regEmail || !regPassword || !regPhone) {
      setRegError('Completa todos los campos obligatorios.');
      return;
    }
    if (regPassword.length < 3) {
      setRegError('La contraseña debe tener al menos 3 caracteres.');
      return;
    }
    const ok = registerCustomer({ name: regName, email: regEmail, password: regPassword, phone: regPhone, company: regCompany || undefined, address: regAddress || undefined });
    if (!ok) {
      setRegError('Este correo ya está registrado. Intenta con otro.');
      return;
    }
    setRegSuccess('¡Cuenta creada! Ya puedes iniciar sesión.');
    setRegName(''); setRegEmail(''); setRegPassword(''); setRegPhone(''); setRegCompany(''); setRegAddress('');
    setShowRegister(false);
  };

  // Navigation
  const [activeTab, setActiveTab] = useState<'inicio' | 'catalogo' | 'detalle-producto' | 'carrito' | 'cotizaciones' | 'nueva-cotizacion' | 'pedidos' | 'pagos' | 'perfil'>('inicio');
  const [selectedProduct, setSelectedProduct] = useState<Product>(activeProducts[0] || products[0]);

  // Cart
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartNotification, setCartNotification] = useState('');

  // Catalog filters
  const [catalogCategory, setCatalogCategory] = useState('Todos');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'name'>('default');

  // Quotation form
  const [quoteDescription, setQuoteDescription] = useState('');
  const [quoteItems, setQuoteItems] = useState<{ productName: string; quantity: number; unitPrice: number }[]>([]);

  // Order form
  const [orderAddress, setOrderAddress] = useState('');
  const [orderPaymentMethod, setOrderPaymentMethod] = useState('Tarjeta de Crédito');

  // Sync orderAddress with customer data when logged in
  React.useEffect(() => {
    if (portalCustomer?.address && !orderAddress) {
      setOrderAddress(portalCustomer.address);
    }
  }, [portalCustomer?.id]);

  // Purchase simulation
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [purchaseInvoice, setPurchaseInvoice] = useState<Invoice | null>(null);

  // Customer data
  const customerOrders = useMemo(() => portalCustomer ? getPortalCustomerOrders(portalCustomer.id) : [], [portalCustomer?.id]);
  const customerQuotations = useMemo(() => portalCustomer ? getPortalCustomerQuotations(portalCustomer.id) : [], [portalCustomer?.id]);
  const customerInvoices = useMemo(() => portalCustomer ? getPortalCustomerInvoices(portalCustomer.id) : [], [portalCustomer?.id]);

  // Cart actions
  const addToCart = (product: Product, qty: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setCartNotification(`${product.name} agregado al carrito`);
    setTimeout(() => setCartNotification(''), 2500);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[]
    );
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartItbis = Math.round(cartSubtotal * 0.18);
  const cartTotal = cartSubtotal + cartItbis;
  const totalCartBadge = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Get unique categories from products
  const productCategories = useMemo(() => {
    const cats = new Set(activeProducts.map(p => p.category));
    return ['Todos', ...Array.from(cats)];
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    let result = activeProducts;
    if (catalogCategory !== 'Todos') {
      result = result.filter(p => p.category === catalogCategory);
    }
    if (catalogSearch) {
      result = result.filter(p => 
        p.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        p.brand.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(catalogSearch.toLowerCase())
      );
    }
    switch (sortBy) {
      case 'price-asc': result = [...result].sort((a, b) => a.price - b.price); break;
      case 'price-desc': result = [...result].sort((a, b) => b.price - a.price); break;
      case 'name': result = [...result].sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return result;
  }, [activeProducts, catalogCategory, catalogSearch, sortBy]);

  // ===== PURCHASE =====
  const handlePurchase = () => {
    if (cart.length === 0) return;

    const orderItems = cart.map(item => ({
      productName: item.product.name,
      quantity: item.quantity,
      unitPrice: item.product.price,
      productId: item.product.id,
    }));

    const assignedAdminId = getAssignedAdminId();

    addPortalOrder({
      customerId: portalCustomer.id,
      customerName: portalCustomer.name,
      customerEmail: portalCustomer.email,
      items: orderItems,
      subtotal: cartSubtotal,
      itbis: cartItbis,
      grandTotal: cartTotal,
      assignedAdminId,
      shippingAddress: orderAddress,
      paymentMethod: orderPaymentMethod,
    });

    const invoiceId = `FAC-${String(Date.now()).slice(-6)}`;
    const newInvoice: Invoice = {
      id: invoiceId,
      orderId: `PED-${String(Date.now()).slice(-6)}`,
      customerId: portalCustomer.id,
      customerName: portalCustomer.name,
      customerEmail: portalCustomer.email,
      customerPhone: portalCustomer.phone,
      items: orderItems.map(i => ({ description: i.productName, quantity: i.quantity, unitPrice: i.unitPrice })),
      subtotal: cartSubtotal,
      itbis: cartItbis,
      grandTotal: cartTotal,
      status: 'Pagada',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      paymentMethod: orderPaymentMethod,
      notes: 'Compra realizada desde el Portal del Cliente. Gracias por su preferencia.',
      assignedAdminId,
    };
    addInvoice(newInvoice);

    setPurchaseInvoice(newInvoice);
    setPurchaseSuccess(true);
    setCart([]);
  };

  // ===== QUOTATION SUBMIT =====
  const handleQuoteSubmit = () => {
    if (quoteItems.length === 0) return;
    const subtotal = quoteItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const itbis = Math.round(subtotal * 0.18);
    addQuotation({
      customerId: portalCustomer.id,
      customerName: portalCustomer.name,
      customerEmail: portalCustomer.email,
      description: quoteDescription || 'Solicitud de cotización general',
      items: quoteItems,
      subtotal,
      itbis,
      grandTotal: subtotal + itbis,
      assignedAdminId: getAssignedAdminId(),
    });
    setQuoteDescription('');
    setQuoteItems([]);
    setActiveTab('cotizaciones');
  };

  // ===== IF NOT LOGGED IN — Full portal auth screen =====
  if (!portalCustomer) {
    return (
      <div className="min-h-screen bg-[#050B18] flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Background blobs */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-[400px] h-[400px] bg-blue-500/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.5) 1px, transparent 0)`, backgroundSize: '28px 28px' }} />

        <div className="w-full max-w-4xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 relative z-10">

          {/* Left — Branding */}
          <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-indigo-900/80 to-slate-900/80 border-r border-white/10">
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-xl text-white shadow-lg shadow-indigo-600/40">P</div>
                <div>
                  <p className="font-black text-white tracking-wider text-base leading-none">PRISMA NETWORK</p>
                  <p className="text-[11px] text-indigo-300 font-medium mt-0.5">Portal de Clientes</p>
                </div>
              </div>
              <h2 className="text-2xl font-black text-white leading-tight mb-3">
                Tu tienda tecnológica <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-sky-300">en línea</span>
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Accede a nuestro catálogo completo, realiza pedidos, solicita cotizaciones y gestiona tus facturas desde un solo lugar.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { icon: Package, text: 'Catálogo de +50 productos tecnológicos' },
                { icon: FileText, text: 'Cotizaciones y pedidos en tiempo real' },
                { icon: CreditCard, text: 'Facturas automáticas con ITBIS' },
                { icon: Shield, text: 'Cuenta segura y privada' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <Icon size={14} className="text-indigo-300" />
                  </div>
                  {text}
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-white/10 text-xs text-slate-500 space-y-3">
              <p>© {new Date().getFullYear()} Prisma Network SRL — República Dominicana</p>
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-semibold group"
              >
                <div className="w-6 h-6 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Home size={12} />
                </div>
                ← Volver a la página principal
              </button>
            </div>
          </div>

          {/* Right — Auth Form */}
          <div className="p-8 sm:p-10 flex flex-col justify-center bg-slate-900">
            <div className="text-center mb-6 lg:hidden">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-xl text-white mx-auto mb-3">P</div>
              <p className="font-black text-white">PRISMA NETWORK</p>
            </div>

            <h1 className="text-2xl font-bold text-white mb-1">
              {showRegister ? 'Crear cuenta' : 'Iniciar sesión'}
            </h1>
            <p className="text-slate-400 text-sm mb-6">
              {showRegister ? 'Regístrate gratis para comprar en línea' : 'Accede a tu portal de cliente'}
            </p>

            {/* Success banner */}
            {regSuccess && !showRegister && (
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl text-xs mb-4">
                <CheckCircle2 size={15} /> {regSuccess}
              </div>
            )}

            {/* Error banners */}
            {loginError && !showRegister && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-xl text-xs mb-4">
                <AlertCircle size={15} /> {loginError}
              </div>
            )}
            {regError && showRegister && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-300 p-3 rounded-xl text-xs mb-4">
                <AlertCircle size={15} /> {regError}
              </div>
            )}

            {!showRegister ? (
              <>
                <form onSubmit={handlePortalLogin} className="space-y-4">
                  {[
                    { label: 'Correo Electrónico', type: 'email', value: loginEmail, onChange: setLoginEmail, placeholder: 'tu@correo.com' },
                    { label: 'Contraseña', type: 'password', value: loginPass, onChange: setLoginPass, placeholder: '••••••••' },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">{f.label}</label>
                      <input type={f.type} required value={f.value} onChange={e => f.onChange(e.target.value)} placeholder={f.placeholder}
                        className="w-full px-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all" />
                    </div>
                  ))}
                  <button type="submit"
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 group">
                    Entrar al Portal
                    <Send size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>

                {/* Demo accounts */}
                <div className="mt-5 pt-4 border-t border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Cuentas de demostración:</p>
                  <div className="space-y-1.5">
                    {portalCustomers.slice(0, 3).map(c => (
                      <button key={c.id} type="button"
                        onClick={() => { setLoginEmail(c.email); setLoginPass(c.password); }}
                        className="w-full flex items-center gap-3 p-2 rounded-xl text-left text-xs hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-all">
                        <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-[10px] flex items-center justify-center border border-indigo-500/30 shrink-0">{c.avatar}</div>
                        <div>
                          <p className="font-bold text-slate-200">{c.name}</p>
                          <p className="text-slate-500">{c.email} · pass: {c.password}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <button onClick={() => { setShowRegister(true); setRegError(''); setRegSuccess(''); }}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center justify-center gap-1.5 mx-auto">
                    <UserPlus size={14} /> ¿No tienes cuenta? Regístrate gratis
                  </button>
                </div>
              </>
            ) : (
              <>
                <form onSubmit={handleRegister} className="space-y-3">
                  {[
                    { label: 'Nombre Completo *', value: regName, onChange: setRegName, type: 'text', placeholder: 'Juan Pérez', req: true },
                    { label: 'Correo Electrónico *', value: regEmail, onChange: setRegEmail, type: 'email', placeholder: 'tu@correo.com', req: true },
                    { label: 'Contraseña *', value: regPassword, onChange: setRegPassword, type: 'password', placeholder: 'Mínimo 3 caracteres', req: true },
                    { label: 'Teléfono *', value: regPhone, onChange: setRegPhone, type: 'tel', placeholder: '809-555-0100', req: true },
                    { label: 'Empresa (opcional)', value: regCompany, onChange: setRegCompany, type: 'text', placeholder: 'Nombre de empresa', req: false },
                    { label: 'Dirección (opcional)', value: regAddress, onChange: setRegAddress, type: 'text', placeholder: 'Dirección de envío', req: false },
                  ].map(f => (
                    <div key={f.label}>
                      <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">{f.label}</label>
                      <input type={f.type} required={f.req} value={f.value} onChange={e => f.onChange(e.target.value)} placeholder={f.placeholder}
                        className="w-full px-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                    </div>
                  ))}
                  <button type="submit"
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 mt-2">
                    <UserPlus size={16} /> Crear Cuenta
                  </button>
                </form>
                <div className="mt-4 text-center">
                  <button onClick={() => { setShowRegister(false); setRegError(''); }}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition-colors">
                    ← Volver al inicio de sesión
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ===== PURCHASE SUCCESS / INVOICE VIEW =====
  if (purchaseSuccess && purchaseInvoice) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] p-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-3xl p-8 text-white text-center mb-6 shadow-lg">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={40} />
            </div>
            <h1 className="text-2xl font-extrabold">¡Compra Realizada con Éxito!</h1>
            <p className="text-sm text-emerald-100 mt-2">Tu pedido ha sido procesado y la factura ha sido generada.</p>
            <p className="text-xs text-emerald-200 mt-1">Pedido: <strong>{purchaseInvoice.orderId}</strong> | Factura: <strong>{purchaseInvoice.id}</strong></p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-8">
            <div className="flex justify-between items-start pb-6 border-b-2 border-slate-900">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#1F4E79] flex items-center justify-center text-white font-black text-lg">P</div>
                  <div>
                    <h2 className="font-extrabold text-slate-900">PRISMA NETWORK</h2>
                    <p className="text-[10px] text-slate-500">RNC: 1-23-45678-9</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <span className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold">FACTURA</span>
                <p className="font-mono font-bold text-lg mt-1">{purchaseInvoice.id}</p>
                <p className="text-[11px] text-slate-500">{purchaseInvoice.date}</p>
              </div>
            </div>

            <div className="py-4 border-b border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Facturar a:</p>
              <p className="text-sm font-bold">{purchaseInvoice.customerName}</p>
              <p className="text-xs text-slate-500">{purchaseInvoice.customerEmail}</p>
              {purchaseInvoice.customerPhone && <p className="text-xs text-slate-500">{purchaseInvoice.customerPhone}</p>}
            </div>

            <table className="w-full text-xs my-4">
              <thead className="bg-slate-100 text-slate-600 uppercase font-bold">
                <tr>
                  <th className="py-2.5 px-4 text-left rounded-l-xl">Descripción</th>
                  <th className="py-2.5 px-4 text-center">Cant.</th>
                  <th className="py-2.5 px-4 text-right">Precio</th>
                  <th className="py-2.5 px-4 text-right rounded-r-xl">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchaseInvoice.items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-2.5 px-4 font-semibold">{item.description}</td>
                    <td className="py-2.5 px-4 text-center">{item.quantity}</td>
                    <td className="py-2.5 px-4 text-right font-mono">RD$ {item.unitPrice.toLocaleString('es-DO')}</td>
                    <td className="py-2.5 px-4 text-right font-bold font-mono">RD$ {(item.quantity * item.unitPrice).toLocaleString('es-DO')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-1 text-xs">
                <div className="flex justify-between"><span className="text-slate-500">Subtotal:</span><span className="font-bold">RD$ {purchaseInvoice.subtotal.toLocaleString('es-DO')}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">ITBIS (18%):</span><span className="font-bold">RD$ {purchaseInvoice.itbis.toLocaleString('es-DO')}</span></div>
                <div className="flex justify-between pt-2 border-t-2 border-slate-900 text-sm"><span className="font-extrabold">TOTAL:</span><span className="font-extrabold text-[#1F4E79]">RD$ {purchaseInvoice.grandTotal.toLocaleString('es-DO')}</span></div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 text-[10px] text-slate-400 text-center mt-6">
              <p>Gracias por su compra. Esta factura tiene validez fiscal.</p>
              <p>NCF: {purchaseInvoice.id.replace('FAC', 'B01000')} | PRISMA NETWORK SRL</p>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-6 no-print">
            <button onClick={() => window.print()} className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2">
              <Printer size={16} /> Imprimir Factura
            </button>
            <button onClick={() => { setPurchaseSuccess(false); setPurchaseInvoice(null); setActiveTab('inicio'); }} className="px-6 py-3 bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs rounded-xl shadow-md">
              Volver al Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== CART NOTIFICATION =====
  const CartNotification = () => cartNotification ? (
    <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg animate-fade-in flex items-center gap-2">
      <Check size={14} /> {cartNotification}
    </div>
  ) : null;

  // ===== MAIN PORTAL LAYOUT =====
  const TabButton = ({ id, label, icon: Icon }: { id: string; label: string; icon: any }) => {
    const isActive = activeTab === id;
    return (
      <button onClick={() => setActiveTab(id as any)}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
          isActive ? 'bg-[#2E75B6] text-white shadow-md font-semibold' : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`}>
        <Icon size={18} /> <span>{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] font-sans text-[#212529] flex flex-col antialiased">
      <CartNotification />

      {/* Top Navbar */}
      <header className="bg-white border-b border-[#DEE2E6] sticky top-0 z-30 px-6 py-3 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-4 flex-1 max-w-xl">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6C757D]" size={18} />
            <input type="text" placeholder="Buscar productos, marcas, categorías..." value={catalogSearch}
              onChange={(e) => { setCatalogSearch(e.target.value); if (activeTab !== 'catalogo') setActiveTab('catalogo'); }}
              className="w-full pl-10 pr-4 py-2 bg-[#F8F9FA] border border-[#DEE2E6] rounded-xl text-sm focus:outline-none focus:border-[#1F4E79] focus:bg-white transition-all" />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab('cotizaciones')}
            className="hidden sm:flex items-center gap-2 bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-xs">
            <FileText size={15} /> Solicitar Cotización
          </button>

          <button onClick={() => setActiveTab('carrito')}
            className="p-2 text-[#6C757D] hover:text-[#1F4E79] rounded-xl hover:bg-[#F8F9FA] transition-colors relative">
            <ShoppingCart size={20} />
            {totalCartBadge > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-[#1F4E79] text-white text-[10px] font-bold rounded-full flex items-center justify-center">{totalCartBadge}</span>
            )}
          </button>

          <div onClick={() => setActiveTab('perfil')} className="flex items-center gap-3 pl-3 border-l border-[#DEE2E6] cursor-pointer hover:opacity-90">
            <div className="w-9 h-9 rounded-full bg-[#DEEAF6] text-[#1F4E79] font-bold text-sm flex items-center justify-center border border-[#5B9BD5]">{portalCustomer.avatar}</div>
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-bold text-[#212529]">{portalCustomer.name}</p>
              <p className="text-[11px] text-[#6C757D]">Cliente</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-[#1A3A5C] text-white flex flex-col justify-between p-4 shrink-0 shadow-lg">
          <div>
            <div className="p-3 mb-6 flex items-center gap-3 border-b border-white/10">
              <div className="w-9 h-9 rounded-xl bg-[#5B9BD5] flex items-center justify-center font-black text-xl shadow-md text-white">P</div>
              <div>
                <h1 className="font-bold text-base tracking-wider leading-none">PRISMA NETWORK</h1>
                <p className="text-[11px] text-[#DEEAF6] mt-1 font-medium">Portal del Cliente</p>
              </div>
            </div>
            <nav className="space-y-1">
              <TabButton id="inicio" label="Inicio" icon={ChevronRight} />
              <TabButton id="catalogo" label="Catálogo" icon={Package} />
              <TabButton id="cotizaciones" label="Mis Cotizaciones" icon={FileText} />
              <TabButton id="pedidos" label="Mis Pedidos" icon={ShoppingCart} />
              <TabButton id="pagos" label="Pagos / Facturas" icon={CreditCard} />
              <TabButton id="perfil" label="Mi Perfil" icon={User} />
            </nav>
          </div>
          <div className="space-y-3">
            <div className="bg-[#1F4E79]/80 border border-[#5B9BD5]/30 rounded-2xl p-4 text-xs text-[#DEEAF6]">
              <p className="font-bold text-white mb-1">Compra fácil y segura</p>
              <p className="text-[11px] opacity-90 leading-relaxed">Explora el catálogo y realiza tu pedido en línea. ¡Recibe tu factura al instante!</p>
            </div>
            <button onClick={() => { logout(); }}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-red-500/20 hover:text-red-200 transition-colors border border-white/10">
              <LogOut size={16} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">

          {/* ===== INICIO ===== */}
          {activeTab === 'inicio' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#1F4E79]">Hola, {portalCustomer.name.split(' ')[0]} 👋</h1>
                  <p className="text-xs text-[#6C757D] mt-1">Bienvenido a Prisma Network. Aquí tienes un resumen de tu actividad.</p>
                </div>
                <button onClick={() => setActiveTab('catalogo')} className="bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md transition-all self-start">
                  Explorar Catálogo
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-[#DEE2E6] shadow-xs flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DEEAF6] text-[#1F4E79] flex items-center justify-center shrink-0"><FileText size={20} /></div>
                  <div><p className="text-xs text-[#6C757D] font-medium">Cotizaciones</p><p className="text-lg font-bold text-[#212529]">{customerQuotations.length}</p></div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DEE2E6] shadow-xs flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DEEAF6] text-[#1F4E79] flex items-center justify-center shrink-0"><ShoppingCart size={20} /></div>
                  <div><p className="text-xs text-[#6C757D] font-medium">Pedidos</p><p className="text-lg font-bold text-[#212529]">{customerOrders.length}</p></div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DEE2E6] shadow-xs flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><CreditCard size={20} /></div>
                  <div><p className="text-xs text-[#6C757D] font-medium">Facturas</p><p className="text-lg font-bold text-[#212529]">{customerInvoices.length}</p></div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-[#DEE2E6] shadow-xs flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><Package size={20} /></div>
                  <div><p className="text-xs text-[#6C757D] font-medium">Catálogo</p><p className="text-lg font-bold text-[#212529]">{activeProducts.length} productos</p></div>
                </div>
              </div>

              {/* Featured Products */}
              {activeProducts.filter(p => p.featured).length > 0 && (
                <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs">
                  <h2 className="font-bold text-[#1F4E79] text-sm pb-3 border-b border-[#DEE2E6] flex items-center gap-2">
                    <Star size={16} className="text-amber-500" /> Productos Destacados
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    {activeProducts.filter(p => p.featured).slice(0, 3).map(product => (
                      <div key={product.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => { setSelectedProduct(product); setActiveTab('detalle-producto'); }}>
                        <img src={product.image} alt="" className="w-16 h-16 object-contain rounded-lg border border-slate-200 bg-slate-50" />
                        <div className="flex-1">
                          <p className="font-bold text-xs text-[#212529]">{product.name}</p>
                          <p className="text-[10px] text-[#6C757D]">{product.brand}</p>
                          <p className="font-extrabold text-[#1F4E79] text-sm font-mono mt-1">RD$ {product.price.toLocaleString('es-DO')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-5 border border-[#DEE2E6] shadow-xs">
                  <h2 className="font-bold text-[#1F4E79] text-sm pb-3 border-b border-[#DEE2E6]">Pedidos Recientes</h2>
                  {customerOrders.length === 0 ? (
                    <p className="text-xs text-[#6C757D] py-4 text-center">No tienes pedidos aún</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {customerOrders.slice(0, 3).map(o => (
                        <div key={o.id} className="py-3 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#1F4E79]">{o.id}</span>
                            <p className="text-[#6C757D] text-[11px]">{o.date}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              o.status === 'Completado' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                            }`}>{o.status}</span>
                            <span className="font-bold font-mono">RD$ {o.grandTotal.toLocaleString('es-DO')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#DEE2E6] shadow-xs">
                  <h2 className="font-bold text-[#1F4E79] text-sm pb-3 border-b border-[#DEE2E6]">Cotizaciones Recientes</h2>
                  {customerQuotations.length === 0 ? (
                    <p className="text-xs text-[#6C757D] py-4 text-center">No tienes cotizaciones aún</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {customerQuotations.slice(0, 3).map(q => (
                        <div key={q.id} className="py-3 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#1F4E79]">{q.id}</span>
                            <p className="text-[#6C757D] text-[11px]">{q.description}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              q.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' :
                              q.status === 'Aprobada' ? 'bg-emerald-100 text-emerald-700' :
                              q.status === 'Rechazada' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                            }`}>{q.status}</span>
                            <span className="font-bold font-mono">RD$ {q.grandTotal.toLocaleString('es-DO')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ===== CATÁLOGO ===== */}
          {activeTab === 'catalogo' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-gradient-to-r from-[#1A3A5C] via-[#1F4E79] to-[#2E75B6] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border border-[#5B9BD5]/30 relative overflow-hidden">
                <div className="space-y-2 max-w-xl z-10">
                  <span className="bg-white/20 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">⚡ Ofertas & Tecnología de Vanguardia</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Tienda Prisma Network</h2>
                  <p className="text-xs sm:text-sm text-[#DEEAF6] leading-relaxed">Explora nuestro catálogo con garantía local y entrega rápida.</p>
                </div>
                <div className="flex gap-3 z-10 shrink-0">
                  <button onClick={() => setCatalogCategory('Laptops')} className="bg-white text-[#1F4E79] font-bold text-xs px-5 py-3 rounded-xl shadow-md hover:bg-[#DEEAF6] transition-all">Ver Laptops</button>
                  <button onClick={() => setCatalogCategory('Componentes')} className="bg-[#2E75B6] text-white font-bold text-xs px-5 py-3 rounded-xl border border-white/30 hover:bg-[#5B9BD5] transition-all">Componentes</button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2 pb-2 border-b border-[#DEE2E6]">
                {productCategories.map(cat => (
                  <button key={cat} onClick={() => setCatalogCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${catalogCategory === cat ? 'bg-[#1F4E79] text-white shadow-xs' : 'bg-white text-[#212529] border border-[#DEE2E6] hover:bg-[#F8F9FA]'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#6C757D] font-medium">{filteredProducts.length} productos encontrados</p>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}
                  className="px-3 py-1.5 bg-white border border-[#DEE2E6] rounded-xl text-xs font-semibold text-[#212529] focus:outline-none">
                  <option value="default">Destacados primero</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="name">Nombre A-Z</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white rounded-3xl border border-[#DEE2E6] overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col justify-between group relative cursor-pointer"
                    onClick={() => { setSelectedProduct(product); setActiveTab('detalle-producto'); }}>
                    {/* Badges */}
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                      {product.stock === 0 ? (
                        <span className="text-white text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-500">Agotado</span>
                      ) : product.stock <= 5 ? (
                        <span className="text-white text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-500">Últimas {product.stock} uds</span>
                      ) : null}
                      {product.featured && (
                        <span className="bg-amber-400 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-0.5">
                          <Star size={9} fill="currentColor" /> Destacado
                        </span>
                      )}
                    </div>
                    {/* Wishlist/quick-add */}
                    <button
                      className="absolute top-3 right-3 z-10 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md border border-slate-100 opacity-0 group-hover:opacity-100 transition-all"
                      onClick={e => { e.stopPropagation(); addToCart(product, 1); }}
                      title="Agregar al carrito">
                      <ShoppingCart size={14} className="text-[#1F4E79]" />
                    </button>
                    <div className="p-6 bg-[#F8F9FA] flex items-center justify-center border-b border-slate-100 group-hover:bg-slate-100/60 transition-colors min-h-[192px]">
                      {product.image ? (
                        product.externalLink ? (
                          <a href={product.externalLink} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="block h-44 w-full">
                            <img src={product.image} alt={product.name} className="h-44 w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                          </a>
                        ) : (
                          <img src={product.image} alt={product.name} className="h-44 w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                        )
                      ) : (
                        <div className="h-44 w-full flex items-center justify-center text-slate-300">
                          <Package size={56} />
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span className="uppercase tracking-wider text-[#17A2B8] font-bold">{product.category}</span>
                          <span className="text-[#6C757D]">{product.brand}</span>
                        </div>
                        <h3 className="font-bold text-[#212529] text-sm mt-1.5 group-hover:text-[#1F4E79] transition-colors leading-snug line-clamp-2">{product.name}</h3>
                        <div className="flex items-center gap-1 mt-1.5 text-amber-400 text-sm">
                          {'★★★★★'.split('').map((s, i) => <span key={i}>{s}</span>)}
                          <span className="text-[#6C757D] text-[10px] ml-1">(4.9)</span>
                        </div>
                        <p className="text-xs text-[#6C757D] line-clamp-2 mt-1.5 leading-relaxed">{product.description || product.specs}</p>
                      </div>
                      <div className="pt-3 border-t border-[#DEE2E6]">
                        <p className="font-extrabold text-[#1F4E79] text-xl font-mono">RD$ {product.price.toLocaleString('es-DO')}<span className="text-sm">.00</span></p>
                        <p className="text-[10px] text-[#6C757D] mt-0.5">ITBIS incluido · Envío gratis +RD$ 10,000</p>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <button onClick={e => { e.stopPropagation(); setSelectedProduct(product); setActiveTab('detalle-producto'); }}
                            className="py-2.5 px-3 bg-[#DEEAF6] hover:bg-[#5B9BD5] hover:text-white text-[#1F4E79] font-bold text-xs rounded-xl transition-all text-center">
                            Ver más
                          </button>
                          <button onClick={e => { e.stopPropagation(); addToCart(product, 1); }} disabled={product.stock === 0}
                            className="py-2.5 px-3 bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                            <ShoppingCart size={13} /> {product.stock === 0 ? 'Agotado' : 'Al Carrito'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredProducts.length === 0 && (
                  <div className="col-span-full text-center py-16">
                    <Package size={52} className="mx-auto text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-slate-600">No se encontraron productos</p>
                    <p className="text-xs text-[#6C757D]">Intenta con otros filtros de búsqueda</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== DETALLE PRODUCTO ===== */}
          {activeTab === 'detalle-producto' && selectedProduct && (
            <div className="space-y-6 animate-fade-in max-w-5xl">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-xs text-[#6C757D]">
                <button onClick={() => setActiveTab('catalogo')} className="hover:text-[#1F4E79] font-medium transition-colors">Catálogo</button>
                <span>/</span>
                <span className="text-[#1F4E79] font-semibold">{selectedProduct.category}</span>
                <span>/</span>
                <span className="text-[#212529] font-semibold truncate max-w-xs">{selectedProduct.name}</span>
              </div>

              <div className="bg-white rounded-3xl border border-[#DEE2E6] shadow-sm overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                  {/* Image panel */}
                  <div className="md:col-span-5 bg-slate-50 flex flex-col items-center justify-center p-8 border-r border-[#DEE2E6] min-h-72">
                    {selectedProduct.image ? (
                      selectedProduct.externalLink ? (
                        <a href={selectedProduct.externalLink} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="block w-full">
                          <img src={selectedProduct.image} alt={selectedProduct.name}
                            className="max-h-72 w-full object-contain rounded-2xl transition-transform hover:scale-105 duration-300" />
                        </a>
                      ) : (
                        <img src={selectedProduct.image} alt={selectedProduct.name}
                          className="max-h-72 w-full object-contain rounded-2xl transition-transform hover:scale-105 duration-300" />
                      )
                    ) : (
                      <div className="w-48 h-48 rounded-2xl bg-slate-200 flex items-center justify-center">
                        <Package size={56} className="text-slate-400" />
                      </div>
                    )}
                    {selectedProduct.featured && (
                      <div className="mt-4 flex items-center gap-1.5 text-amber-600 text-xs font-bold bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                        <Star size={12} fill="currentColor" /> Producto Destacado
                      </div>
                    )}
                  </div>

                  {/* Info panel */}
                  <div className="md:col-span-7 p-6 md:p-8 space-y-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-[#17A2B8] bg-[#D1ECF1] px-2.5 py-1 rounded-full uppercase">{selectedProduct.category}</span>
                      <span className="text-xs text-[#6C757D] font-medium">{selectedProduct.brand}</span>
                      <span className="text-[10px] text-slate-400">|</span>
                      <span className="text-xs text-slate-400 font-medium">Modelo: {selectedProduct.model}</span>
                    </div>

                    <h1 className="text-xl md:text-2xl font-bold text-[#212529] leading-snug">{selectedProduct.name}</h1>

                    {/* Rating */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="currentColor" />)}
                      </div>
                      <span className="text-sm font-bold text-[#1F4E79]">4.9</span>
                      <span className="text-xs text-[#6C757D]">· 127 reseñas · Vendido por <strong>Prisma Network</strong></span>
                    </div>

                    <div className="border-t border-[#DEE2E6] pt-4">
                      <p className="text-3xl font-extrabold text-[#1F4E79] font-mono">
                        RD$ {selectedProduct.price.toLocaleString('es-DO')}<span className="text-lg">.00</span>
                      </p>
                      <p className="text-xs text-[#6C757D] mt-1">ITBIS (18%) incluido en el precio de compra</p>
                    </div>

                    {/* Stock */}
                    <div className={`flex items-center gap-2 text-sm font-semibold ${selectedProduct.stock > 0 ? 'text-[#28A745]' : 'text-red-500'}`}>
                      {selectedProduct.stock > 0 ? (
                        <><Check size={16} /> En stock — {selectedProduct.stock} unidades disponibles</>
                      ) : (
                        <><AlertCircle size={16} /> Producto agotado</>
                      )}
                    </div>

                    {/* Delivery info */}
                    <div className="bg-[#F8F9FA] rounded-2xl p-4 space-y-2 border border-[#DEE2E6]">
                      <div className="flex items-center gap-2 text-xs text-[#212529]">
                        <span className="text-xl">🚚</span>
                        <div>
                          <p className="font-bold">Entrega en Santo Domingo: 1-3 días hábiles</p>
                          <p className="text-[#6C757D]">Resto del país: 3-5 días hábiles · Envío gratis en pedidos +RD$ 10,000</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#212529]">
                        <span className="text-xl">🔒</span>
                        <p><span className="font-bold">Garantía oficial</span> · 1 año con Prisma Network · Soporte técnico incluido</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#212529]">
                        <span className="text-xl">🔄</span>
                        <p><span className="font-bold">Devoluciones</span> · 30 días para cambios o devoluciones sin costo</p>
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-2 pt-2">
                      <button onClick={() => addToCart(selectedProduct, 1)}
                        disabled={selectedProduct.stock === 0}
                        className="w-full bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-sm py-3.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg">
                        <ShoppingCart size={18} /> Agregar al Carrito
                      </button>
                      <button onClick={() => { addToCart(selectedProduct, 1); setActiveTab('carrito'); }}
                        disabled={selectedProduct.stock === 0}
                        className="w-full bg-amber-500 hover:bg-amber-400 text-white font-bold text-sm py-3.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                        <CreditCard size={18} /> Comprar Ahora
                      </button>
                      <button onClick={() => setActiveTab('nueva-cotizacion')}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-2xl transition-all flex items-center justify-center gap-2 border border-slate-200">
                        <FileText size={14} /> Solicitar Cotización
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Details tabs */}
              <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs space-y-4">
                <h3 className="font-bold text-[#1F4E79] text-base">Descripción del Producto</h3>
                <p className="text-sm text-[#212529] leading-relaxed">{selectedProduct.description}</p>

                <div className="border-t border-[#DEE2E6] pt-4">
                  <h4 className="font-bold text-[#212529] text-sm mb-3">Especificaciones Técnicas</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-xs">
                    {selectedProduct.specs.split(',').map((spec, i) => (
                      <div key={i} className="flex items-start gap-2 py-1.5 border-b border-slate-100">
                        <Check size={13} className="text-[#28A745] mt-0.5 shrink-0" />
                        <span className="text-[#212529] font-medium leading-relaxed">{spec.trim()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#DEE2E6] pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Marca', value: selectedProduct.brand },
                    { label: 'Modelo', value: selectedProduct.model },
                    { label: 'Categoría', value: selectedProduct.category },
                    { label: 'Garantía', value: '12 meses' },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
                      <p className="text-xs font-bold text-[#212529]">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Related products */}
              {activeProducts.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id).length > 0 && (
                <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs">
                  <h3 className="font-bold text-[#1F4E79] text-base mb-4">Productos Relacionados</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {activeProducts.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id).slice(0, 4).map(p => (
                      <div key={p.id}
                        className="bg-slate-50 rounded-2xl p-3 border border-slate-100 hover:border-[#5B9BD5] hover:shadow-md transition-all cursor-pointer"
                        onClick={() => setSelectedProduct(p)}>
                        <div className="h-24 flex items-center justify-center mb-2">
                          <img src={p.image} alt={p.name} className="h-20 object-contain" />
                        </div>
                        <p className="text-xs font-bold text-[#212529] line-clamp-2">{p.name}</p>
                        <p className="text-sm font-extrabold text-[#1F4E79] font-mono mt-1">RD$ {p.price.toLocaleString('es-DO')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== CARRITO ===== */}
          {activeTab === 'carrito' && (
            <div className="space-y-6 animate-fade-in max-w-4xl">
              <h1 className="text-2xl font-bold text-[#1F4E79]">Carrito de Compras</h1>
              {cart.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-[#DEE2E6] space-y-4">
                  <ShoppingCart size={48} className="mx-auto text-[#6C757D]" />
                  <p className="text-base font-bold text-[#212529]">Tu carrito está vacío</p>
                  <button onClick={() => setActiveTab('catalogo')} className="bg-[#1F4E79] text-white font-bold text-xs px-6 py-3 rounded-xl">Explorar Catálogo</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs space-y-4">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8F9FA] text-[#6C757D] uppercase font-bold border-b border-[#DEE2E6]">
                        <tr><th className="p-3">Producto</th><th className="p-3">Precio</th><th className="p-3 text-center">Cant.</th><th className="p-3 text-right">Total</th><th className="p-3"></th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {cart.map(item => (
                          <tr key={item.product.id}>
                            <td className="p-3 flex items-center gap-3">
                              <img src={item.product.image} alt="" className="w-12 h-12 object-contain rounded-lg border border-slate-200" />
                              <div><p className="font-bold text-[#212529]">{item.product.name}</p><p className="text-[10px] text-[#6C757D]">{item.product.brand}</p></div>
                            </td>
                            <td className="p-3 font-mono">RD$ {item.product.price.toLocaleString('es-DO')}</td>
                            <td className="p-3 text-center">
                              <div className="inline-flex items-center border border-[#DEE2E6] rounded-lg bg-[#F8F9FA]">
                                <button onClick={() => updateCartQty(item.product.id, -1)} className="p-1 hover:bg-[#DEE2E6]"><Minus size={12} /></button>
                                <span className="px-2.5 font-bold">{item.quantity}</span>
                                <button onClick={() => updateCartQty(item.product.id, 1)} className="p-1 hover:bg-[#DEE2E6]"><Plus size={12} /></button>
                              </div>
                            </td>
                            <td className="p-3 text-right font-bold font-mono">RD$ {(item.product.price * item.quantity).toLocaleString('es-DO')}</td>
                            <td className="p-3 text-right">
                              <button onClick={() => setCart(prev => prev.filter(i => i.product.id !== item.product.id))} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs space-y-4">
                    <h3 className="font-bold text-[#1F4E79] text-sm pb-3 border-b border-[#DEE2E6]">Resumen del Pedido</h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between text-[#6C757D]"><span>Subtotal:</span><span className="font-mono font-bold text-[#212529]">RD$ {cartSubtotal.toLocaleString('es-DO')}</span></div>
                      <div className="flex justify-between text-[#6C757D]"><span>ITBIS (18%):</span><span className="font-mono font-bold text-[#212529]">RD$ {cartItbis.toLocaleString('es-DO')}</span></div>
                      <div className="flex justify-between text-sm font-extrabold text-[#1F4E79] pt-2 border-t border-[#DEE2E6]"><span>Total:</span><span className="font-mono">RD$ {cartTotal.toLocaleString('es-DO')}</span></div>
                    </div>

                    <div className="pt-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1"><MapPin size={10} className="inline" /> Dirección de Envío</label>
                      <input type="text" value={orderAddress} onChange={e => setOrderAddress(e.target.value)} placeholder="Tu dirección de entrega..."
                        className="w-full px-3 py-2 bg-[#F8F9FA] border border-[#DEE2E6] rounded-xl text-xs focus:outline-none focus:border-[#1F4E79]" />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Método de Pago</label>
                      <select value={orderPaymentMethod} onChange={e => setOrderPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F9FA] border border-[#DEE2E6] rounded-xl text-xs focus:outline-none">
                        <option>Tarjeta de Crédito</option>
                        <option>Tarjeta de Débito</option>
                        <option>Transferencia Bancaria</option>
                        <option>Pago contra entrega</option>
                      </select>
                    </div>

                    <button onClick={handlePurchase}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2">
                      <CreditCard size={16} /> Comprar Ahora — RD$ {cartTotal.toLocaleString('es-DO')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===== MIS COTIZACIONES ===== */}
          {activeTab === 'cotizaciones' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#1F4E79]">Mis Cotizaciones</h1>
                  <p className="text-xs text-[#6C757D]">Las cotizaciones se envían al admin asignado para revisión.</p>
                </div>
                <button onClick={() => setActiveTab('nueva-cotizacion')} className="bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md transition-all self-start">
                  + Nueva Cotización
                </button>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1F4E79] text-white font-semibold uppercase"><tr>
                    <th className="p-3.5">ID</th><th className="p-3.5">Descripción</th><th className="p-3.5">Fecha</th><th className="p-3.5">Estado</th><th className="p-3.5">Total</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {customerQuotations.map(q => (
                      <tr key={q.id} className="hover:bg-[#F8F9FA]">
                        <td className="p-3.5 font-bold text-[#1F4E79] font-mono">{q.id}</td>
                        <td className="p-3.5 text-[#6C757D]">{q.description}</td>
                        <td className="p-3.5 text-[#6C757D]">{q.date}</td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            q.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' :
                            q.status === 'Aprobada' ? 'bg-emerald-100 text-emerald-700' :
                            q.status === 'Rechazada' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                          }`}>{q.status}</span>
                        </td>
                        <td className="p-3.5 font-bold font-mono">RD$ {q.grandTotal.toLocaleString('es-DO')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customerQuotations.length === 0 && <p className="text-center text-xs text-[#6C757D] py-8">No tienes cotizaciones aún.</p>}
              </div>
            </div>
          )}

          {/* ===== NUEVA COTIZACIÓN ===== */}
          {activeTab === 'nueva-cotizacion' && (
            <div className="space-y-6 animate-fade-in max-w-3xl">
              <div>
                <button onClick={() => setActiveTab('cotizaciones')} className="text-xs font-semibold text-[#2E75B6] hover:underline">&larr; Volver</button>
                <h1 className="text-2xl font-bold text-[#1F4E79] mt-2">Solicitar Nueva Cotización</h1>
                <p className="text-xs text-[#6C757D]">Describe lo que necesitas y será enviada al admin asignado.</p>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Descripción</label>
                  <input type="text" value={quoteDescription} onChange={e => setQuoteDescription(e.target.value)}
                    placeholder="Ej: Actualización de equipos de oficina..."
                    className="w-full px-4 py-2.5 bg-[#F8F9FA] border border-[#DEE2E6] rounded-xl text-sm focus:outline-none focus:border-[#1F4E79]" />
                </div>

                <div className="border border-[#DEE2E6] rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-[#F8F9FA] text-[#6C757D] uppercase font-bold"><tr>
                      <th className="p-3 text-left">Producto</th><th className="p-3 text-center">Cant.</th><th className="p-3 text-right">Precio Unit.</th><th className="p-3"></th>
                    </tr></thead>
                    <tbody className="divide-y divide-slate-100">
                      {quoteItems.map((item, i) => (
                        <tr key={i}>
                          <td className="p-3">{item.productName}</td>
                          <td className="p-3 text-center">{item.quantity}</td>
                          <td className="p-3 text-right font-mono">RD$ {item.unitPrice.toLocaleString('es-DO')}</td>
                          <td className="p-3 text-right"><button onClick={() => setQuoteItems(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600"><X size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {activeProducts.slice(0, 6).map(p => (
                    <button key={p.id} onClick={() => setQuoteItems(prev => [...prev, { productName: p.name, quantity: 1, unitPrice: p.price }])}
                      className="px-3 py-1.5 bg-[#DEEAF6] text-[#1F4E79] text-[10px] font-bold rounded-lg hover:bg-[#5B9BD5] hover:text-white transition-all border border-[#5B9BD5]/30">
                      + {p.name}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#DEE2E6] flex justify-between items-center">
                  <div className="text-xs text-[#6C757D]">{quoteItems.length} producto(s) seleccionado(s)</div>
                  <button onClick={handleQuoteSubmit} disabled={quoteItems.length === 0}
                    className="bg-[#1F4E79] hover:bg-[#2E75B6] text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all disabled:opacity-50 flex items-center gap-2">
                    <Send size={14} /> Enviar Cotización
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ===== MIS PEDIDOS ===== */}
          {activeTab === 'pedidos' && (
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-2xl font-bold text-[#1F4E79]">Mis Pedidos</h1>
              <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1F4E79] text-white font-semibold uppercase"><tr>
                    <th className="p-3.5">ID</th><th className="p-3.5">Productos</th><th className="p-3.5">Fecha</th><th className="p-3.5">Estado</th><th className="p-3.5">Total</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {customerOrders.map(o => (
                      <tr key={o.id} className="hover:bg-[#F8F9FA]">
                        <td className="p-3.5 font-bold text-[#1F4E79] font-mono">{o.id}</td>
                        <td className="p-3.5 text-[#6C757D]">{o.items.map(i => i.productName).join(', ')}</td>
                        <td className="p-3.5 text-[#6C757D]">{o.date}</td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Completado' ? 'bg-emerald-100 text-emerald-700' :
                            o.status === 'Recibido' ? 'bg-blue-100 text-blue-700' :
                            o.status === 'En proceso' ? 'bg-amber-100 text-amber-700' :
                            o.status === 'Enviado' ? 'bg-indigo-100 text-indigo-700' :
                            'bg-red-100 text-red-700'
                          }`}>{o.status}</span>
                        </td>
                        <td className="p-3.5 font-bold font-mono">RD$ {o.grandTotal.toLocaleString('es-DO')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customerOrders.length === 0 && <p className="text-center text-xs text-[#6C757D] py-8">No tienes pedidos aún.</p>}
              </div>
            </div>
          )}

          {/* ===== PAGOS / FACTURAS ===== */}
          {activeTab === 'pagos' && (
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-2xl font-bold text-[#1F4E79]">Mis Facturas</h1>
              <div className="bg-white rounded-3xl p-6 border border-[#DEE2E6] shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#1F4E79] text-white font-semibold uppercase"><tr>
                    <th className="p-3.5">ID</th><th className="p-3.5">Fecha</th><th className="p-3.5">Estado</th><th className="p-3.5">Método</th><th className="p-3.5">Total</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {customerInvoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-[#F8F9FA]">
                        <td className="p-3.5 font-bold text-[#1F4E79] font-mono">{inv.id}</td>
                        <td className="p-3.5 text-[#6C757D]">{inv.date}</td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === 'Pagada' ? 'bg-emerald-100 text-emerald-700' :
                            inv.status === 'Anulada' ? 'bg-red-100 text-red-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>{inv.status}</span>
                        </td>
                        <td className="p-3.5 text-[#6C757D]">{inv.paymentMethod}</td>
                        <td className="p-3.5 font-bold font-mono">RD$ {inv.grandTotal.toLocaleString('es-DO')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customerInvoices.length === 0 && <p className="text-center text-xs text-[#6C757D] py-8">No tienes facturas aún.</p>}
              </div>
            </div>
          )}

          {/* ===== MI PERFIL ===== */}
          {activeTab === 'perfil' && (
            <ProfileTab
              portalCustomer={portalCustomer}
              updatePortalCustomer={updatePortalCustomer}
            />
          )}
        </main>
      </div>
    </div>
  );
};
