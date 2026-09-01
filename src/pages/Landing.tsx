import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Package, BarChart3, Users, ChevronRight, Star,
  Zap, Globe, Clock, CheckCircle2, ShoppingCart, FileText,
  ArrowRight, Menu, X, Phone, Mail, MapPin, Wifi, Server,
  Laptop, Monitor, Headphones, TrendingUp, Award, Truck,
  MessageCircle, Lock
} from 'lucide-react';

const NAV_LINKS = ['Inicio', 'Servicios', 'Productos', 'Nosotros', 'Contacto'];

const FEATURES = [
  { icon: Package, title: 'Inventario en Tiempo Real', desc: 'Control total del stock con alertas automáticas de reabastecimiento y seguimiento por categoría.', color: 'from-indigo-500 to-blue-600' },
  { icon: Users, title: 'Gestión de Clientes', desc: 'Administra tu cartera de clientes, asigna comerciales y registra todo el historial de interacciones.', color: 'from-emerald-500 to-teal-600' },
  { icon: BarChart3, title: 'Reportes & Analíticas', desc: 'Visualiza métricas de ventas, proyectos activos y pagos pendientes con dashboards interactivos.', color: 'from-purple-500 to-pink-600' },
  { icon: Shield, title: 'Roles & Permisos', desc: '5 roles configurados con accesos diferenciados. Cada usuario ve y gestiona sólo lo que le corresponde.', color: 'from-amber-500 to-orange-600' },
  { icon: ShoppingCart, title: 'Portal de Clientes', desc: 'Tus clientes tienen acceso a catálogo, pedidos, cotizaciones y facturas desde su propio panel.', color: 'from-blue-500 to-cyan-600' },
  { icon: FileText, title: 'Cotizaciones & Pedidos', desc: 'Flujo completo: el cliente solicita, el admin responde y genera la factura con ITBIS automático.', color: 'from-rose-500 to-red-600' },
];

const PRODUCTS = [
  { icon: Laptop, name: 'Laptops & Computadoras', desc: 'Dell, HP, Lenovo y más marcas líderes', badge: '12+ modelos' },
  { icon: Monitor, name: 'Monitores & Pantallas', desc: 'Full HD, 4K, Gaming y profesionales', badge: 'Desde 24"' },
  { icon: Server, name: 'Redes & Servidores', desc: 'Cisco, Dell PowerEdge y soluciones cloud', badge: 'Empresarial' },
  { icon: Headphones, name: 'Periféricos & Accesorios', desc: 'Teclados, mouses, headsets y cables', badge: 'Stock disponible' },
  { icon: Wifi, name: 'Conectividad & Redes', desc: 'Switches, routers y Access Points', badge: 'PoE & Gigabit' },
  { icon: Zap, name: 'Componentes', desc: 'SSDs, RAM, tarjetas madre y más', badge: 'Garantía incluida' },
];

const TESTIMONIALS = [
  { name: 'María González', company: 'Soluciones González', text: 'El portal de clientes nos ahorra tiempo. Hacemos pedidos y cotizaciones sin llamar. Excelente servicio.', stars: 5, avatar: 'MG' },
  { name: 'Carlos Ramírez', company: 'Tech Solutions SRL', text: 'La gestión de inventario es impecable. Las alertas de stock nos han evitado quiebres en producción.', stars: 5, avatar: 'CR' },
  { name: 'Ana Torres', company: 'Innovación Digital', text: 'Desde que usamos Prisma Network, el seguimiento de proyectos es mucho más transparente y organizado.', stars: 5, avatar: 'AT' },
];

const STATS = [
  { value: '150+', label: 'Clientes activos', icon: Users },
  { value: '5,000+', label: 'Productos gestionados', icon: Package },
  { value: '99.9%', label: 'Uptime garantizado', icon: Zap },
  { value: '24/7', label: 'Soporte técnico', icon: Clock },
];

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('Inicio');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#050B18] text-white font-sans antialiased overflow-x-hidden">

      {/* ===== NAVBAR ===== */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#050B18]/95 backdrop-blur-xl border-b border-white/10 shadow-2xl' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-xl shadow-lg shadow-indigo-600/40">P</div>
            <div>
              <span className="font-black text-white tracking-wider text-base leading-none">PRISMA NETWORK</span>
              <p className="text-[10px] text-indigo-300 font-medium">Gestión & Tecnología</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(link => (
              <a key={link} href={`#${link.toLowerCase()}`}
                onClick={() => setActiveSection(link)}
                className={`text-sm font-semibold transition-colors hover:text-indigo-300 ${activeSection === link ? 'text-indigo-300' : 'text-slate-300'}`}>
                {link}
              </a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button onClick={() => navigate('/portal')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white border border-white/20 rounded-xl hover:bg-white/10 transition-all">
              <ShoppingCart size={15} /> Portal Cliente
            </button>
            <button onClick={() => navigate('/login')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/30 transition-all">
              <Lock size={14} /> Admin
            </button>
          </div>

          {/* Mobile menu */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-white hover:bg-white/10 rounded-xl">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {menuOpen && (
          <div className="md:hidden bg-[#0B132B]/98 backdrop-blur-xl border-t border-white/10 px-6 py-4 space-y-3">
            {NAV_LINKS.map(link => (
              <a key={link} href={`#${link.toLowerCase()}`} onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors">{link}</a>
            ))}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <button onClick={() => navigate('/portal')} className="w-full py-2.5 text-sm font-bold text-white border border-white/20 rounded-xl">Portal Cliente</button>
              <button onClick={() => navigate('/login')} className="w-full py-2.5 text-sm font-bold bg-indigo-600 text-white rounded-xl">Acceso Admin</button>
            </div>
          </div>
        )}
      </nav>

      {/* ===== HERO ===== */}
      <section id="inicio" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[160px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/15 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)`, backgroundSize: '32px 32px' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Soluciones Tecnológicas Empresariales — República Dominicana
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-none">
            <span className="text-white">Gestiona tu empresa</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-400 to-blue-500">
              como un profesional
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed">
            Prisma Network es la plataforma all-in-one para empresas tecnológicas en RD. Inventario, clientes, proyectos, cotizaciones y pedidos — todo en un solo lugar.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button onClick={() => navigate('/portal')}
              className="group flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base rounded-2xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95">
              <ShoppingCart size={20} />
              Acceder al Portal de Clientes
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button onClick={() => navigate('/login')}
              className="flex items-center gap-3 px-8 py-4 text-white font-bold text-base border border-white/20 rounded-2xl hover:bg-white/10 transition-all backdrop-blur-sm">
              <Lock size={18} />
              Acceso Administrativo
            </button>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-8">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm hover:bg-white/10 transition-all">
                <Icon size={20} className="text-indigo-400 mx-auto mb-2" />
                <p className="text-2xl font-black text-white">{value}</p>
                <p className="text-xs text-slate-400 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-60">
          <span className="text-xs text-slate-400 font-medium">Descubrir más</span>
          <div className="w-5 h-9 border-2 border-slate-500 rounded-full flex items-start justify-center p-1">
            <div className="w-1.5 h-2.5 bg-indigo-400 rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* ===== SERVICIOS ===== */}
      <section id="servicios" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-widest">
              Nuestros Servicios
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight">
              Todo lo que necesita <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-sky-400">tu negocio</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto text-base">
              Una plataforma centralizada para gestionar cada aspecto de tu operación comercial.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title}
                className="group bg-white/5 border border-white/10 rounded-3xl p-7 hover:bg-white/8 hover:border-white/20 transition-all hover:-translate-y-1 cursor-default">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg mb-5 group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRODUCTOS ===== */}
      <section id="productos" className="py-24 px-6 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3">
              <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-widest">
                Catálogo
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                Tecnología de <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">primera calidad</span>
              </h2>
              <p className="text-slate-400 text-base max-w-lg">Distribuimos las mejores marcas del mercado con garantía y soporte técnico local.</p>
            </div>
            <button onClick={() => navigate('/portal')}
              className="shrink-0 flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg transition-all">
              Ver catálogo completo <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRODUCTS.map(({ icon: Icon, name, desc, badge }) => (
              <div key={name}
                className="group flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/8 hover:border-emerald-500/30 transition-all cursor-pointer"
                onClick={() => navigate('/portal')}>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Icon size={22} className="text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-sm">{name}</h3>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">{badge}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button onClick={() => navigate('/portal')}
              className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-2xl shadow-xl transition-all hover:scale-105">
              <ShoppingCart size={18} />
              Explorar Catálogo y Comprar
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ===== NOSOTROS ===== */}
      <section id="nosotros" className="py-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-widest">
              Sobre Nosotros
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Impulsando empresas con
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400"> tecnología inteligente</span>
            </h2>
            <p className="text-slate-300 text-base leading-relaxed">
              Prisma Network es una empresa tecnológica dominicana especializada en distribución de equipos, soluciones de infraestructura de red y software de gestión empresarial. Desde 2020 apoyamos a PyMES y grandes empresas con herramientas diseñadas para su realidad.
            </p>
            <div className="space-y-3">
              {[
                'Equipo certificado en Cisco, Dell y Microsoft',
                'Distribución oficial con garantía local',
                'Soporte técnico post-venta en todo el país',
                'Integración con facturación electrónica (DGII)',
              ].map(item => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span className="text-slate-300 text-sm">{item}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black text-white">6+</p>
                <p className="text-xs text-slate-400">Años de experiencia</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black text-white">15+</p>
                <p className="text-xs text-slate-400">Marcas distribuidas</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-center">
                <p className="text-2xl font-black text-white">500+</p>
                <p className="text-xs text-slate-400">Proyectos completados</p>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <Award size={18} className="text-amber-400" />
              <span className="text-sm font-bold text-slate-300">Lo que dicen nuestros clientes</span>
            </div>
            {TESTIMONIALS.map(({ name, company, text, stars, avatar }) => (
              <div key={name} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/8 transition-all">
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center border border-indigo-500/30">{avatar}</div>
                  <div>
                    <p className="text-white text-xs font-bold">{name}</p>
                    <p className="text-slate-400 text-[11px]">{company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CONTACTO ===== */}
      <section id="contacto" className="py-24 px-6 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-14">
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-widest">
              Contacto
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              ¿Listo para <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">empezar?</span>
            </h2>
            <p className="text-slate-400 max-w-md mx-auto">Contáctanos hoy y descubre cómo Prisma Network puede transformar tu gestión empresarial.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { icon: Phone, label: 'Teléfono', value: '+1 (809) 555-0100', sub: 'Lun-Vie 8am - 6pm' },
              { icon: Mail, label: 'Correo', value: 'ventas@prismanetwork.do', sub: 'Respuesta en 24h' },
              { icon: MapPin, label: 'Dirección', value: 'Av. Winston Churchill, Santo Domingo', sub: 'República Dominicana' },
            ].map(({ icon: Icon, label, value, sub }) => (
              <div key={label} className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center hover:bg-white/8 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} className="text-indigo-400" />
                </div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">{label}</p>
                <p className="text-white font-semibold text-sm">{value}</p>
                <p className="text-slate-500 text-xs mt-1">{sub}</p>
              </div>
            ))}
          </div>

          {/* CTA final */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-10 text-center border border-indigo-700/30">
            <div className="absolute -top-20 -left-20 w-60 h-60 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-blue-500/15 rounded-full blur-3xl" />
            <div className="relative z-10 space-y-6">
              <h3 className="text-2xl sm:text-3xl font-black text-white">¿Eres cliente? Accede a tu portal ahora</h3>
              <p className="text-slate-300 text-sm max-w-lg mx-auto">Revisa tus pedidos, descarga facturas, solicita cotizaciones y mucho más desde el Portal de Clientes.</p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button onClick={() => navigate('/portal')}
                  className="group flex items-center justify-center gap-3 px-8 py-4 bg-white text-indigo-900 font-black text-sm rounded-2xl shadow-xl hover:bg-indigo-50 transition-all hover:scale-105">
                  <ShoppingCart size={18} />
                  Entrar al Portal de Clientes
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => navigate('/login')}
                  className="flex items-center justify-center gap-3 px-8 py-4 text-white font-bold text-sm border border-white/30 rounded-2xl hover:bg-white/10 transition-all">
                  <Lock size={16} />
                  Acceso Administrativo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-white/10 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-black text-sm">P</div>
            <div>
              <span className="font-black text-white text-sm">PRISMA NETWORK</span>
              <p className="text-[10px] text-slate-500">© {new Date().getFullYear()} Todos los derechos reservados.</p>
            </div>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-400">
            <a href="#" className="hover:text-white transition-colors">Términos de Servicio</a>
            <a href="#" className="hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Soporte</a>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/portal')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all">Portal Clientes</button>
            <button onClick={() => navigate('/login')} className="px-4 py-2 border border-white/20 hover:bg-white/10 text-white text-xs font-bold rounded-xl transition-all">Admin</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
