// ===== ROLES & PERMISSIONS =====
export type RoleName = 'Administrador Principal' | 'Administrador de Ventas' | 'Gestor de Inventario' | 'Analista de Sistemas' | 'Soporte Comercial';

export type Permission =
  | 'dashboard.view'
  | 'usuarios.view' | 'usuarios.manage' | 'usuarios.delete'
  | 'clientes.view' | 'clientes.manage' | 'clientes.assign'
  | 'inventario.view' | 'inventario.manage' | 'inventario.delete'
  | 'proyectos.view' | 'proyectos.manage'
  | 'comercial.view' | 'comercial.manage' | 'comercial.facturar'
  | 'pagos.view' | 'pagos.manage'
  | 'reportes.view' | 'reportes.manage'
  | 'cotizaciones.view' | 'cotizaciones.manage' | 'cotizaciones.respond'
  | 'pedidos.view' | 'pedidos.manage' | 'pedidos.process'
  | 'catalogo.view' | 'catalogo.manage' | 'catalogo.delete'
  | 'configuracion.view' | 'configuracion.manage'
  | 'all';

export const rolePermissions: Record<RoleName, Permission[]> = {
  'Administrador Principal': ['all'],
  'Administrador de Ventas': [
    'dashboard.view', 'clientes.view', 'clientes.manage', 'clientes.assign',
    'comercial.view', 'comercial.manage', 'comercial.facturar',
    'cotizaciones.view', 'cotizaciones.manage', 'cotizaciones.respond',
    'pedidos.view', 'pedidos.manage', 'pedidos.process',
    'pagos.view', 'pagos.manage',
    'proyectos.view', 'proyectos.manage',
    'catalogo.view', 'catalogo.manage',
    'reportes.view',
  ],
  'Gestor de Inventario': [
    'dashboard.view', 'inventario.view', 'inventario.manage', 'inventario.delete',
    'catalogo.view', 'catalogo.manage', 'catalogo.delete',
    'clientes.view', 'pedidos.view', 'pedidos.process',
    'reportes.view',
  ],
  'Analista de Sistemas': [
    'dashboard.view', 'inventario.view', 'reportes.view', 'reportes.manage',
    'usuarios.view', 'catalogo.view', 'configuracion.view',
  ],
  'Soporte Comercial': [
    'dashboard.view', 'clientes.view', 'clientes.manage',
    'cotizaciones.view', 'cotizaciones.respond',
    'catalogo.view',
    'pedidos.view',
    'pagos.view',
    'reportes.view',
  ],
};

export function hasPermission(role: RoleName, permission: Permission): boolean {
  const perms = rolePermissions[role];
  if (perms.includes('all')) return true;
  return perms.includes(permission);
}

export function canAccessModule(role: RoleName, module: string): boolean {
  return hasPermission(role, `${module}.view` as Permission);
}

// ===== TYPES =====
export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: RoleName;
  status: 'activo' | 'pendiente';
  avatar: string;
  assignedClientIds?: string[];
};

export type Client = {
  id: string;
  name: string;
  email?: string;
  phone: string;
  company?: string;
  status: 'activo' | 'pendiente';
  dateAdded?: string;
  assignedAdminId?: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  description?: string;
  brand?: string;
  model?: string;
  imageUrl?: string;
  stock: number;
  priceNumber: number;
  price: string;
  minStock?: number;
  supplier?: string;
};

export type Project = {
  id: string;
  name: string;
  client: string;
  status: 'Activo' | 'Finalizado' | 'En proceso';
  budget?: number;
  startDate?: string;
  completionRate?: number;
  assignedAdminId?: string;
};

export type SalesPoint = {
  month: string;
  amount: number;
  target?: number;
};

export type Payment = {
  id: string;
  client: string;
  concept: string;
  amount: number;
  date: string;
  status: 'Pagado' | 'Pendiente' | 'Atrasado';
  method: 'Tarjeta' | 'Transferencia' | 'Efectivo';
  assignedAdminId?: string;
};

export type SaleRecord = {
  id: string;
  client: string;
  product: string;
  amount: number;
  date: string;
  status: 'Completado' | 'Procesando' | 'Cancelado';
  assignedAdminId?: string;
  invoiceId?: string;
};

// ===== PORTAL / QUOTATIONS / ORDERS / INVOICES =====
export type Quotation = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  description: string;
  items: QuotationItem[];
  subtotal: number;
  itbis: number;
  grandTotal: number;
  status: 'Pendiente' | 'En revisión' | 'Aprobada' | 'Rechazada';
  date: string;
  assignedAdminId?: string;
  adminResponse?: string;
};

export type QuotationItem = {
  productName: string;
  quantity: number;
  unitPrice: number;
};

export type PortalOrder = {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: PortalOrderItem[];
  subtotal: number;
  itbis: number;
  grandTotal: number;
  status: 'Recibido' | 'En proceso' | 'Enviado' | 'Completado' | 'Cancelado';
  date: string;
  assignedAdminId?: string;
  invoiceId?: string;
  shippingAddress?: string;
  paymentMethod?: string;
};

export type PortalOrderItem = {
  productName: string;
  quantity: number;
  unitPrice: number;
  productId?: string;
};

export type Invoice = {
  id: string;
  orderId?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  itbis: number;
  grandTotal: number;
  status: 'Emitida' | 'Pagada' | 'Anulada';
  date: string;
  dueDate: string;
  paymentMethod: string;
  notes?: string;
  assignedAdminId?: string;
};

export type Product = {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  description: string;
  price: number;
  specs: string;
  stock: number;
  image: string;
  externalLink?: string;
  isActive: boolean;
  featured: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type PortalCustomer = {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  company?: string;
  rnc?: string;
  address?: string;
  avatar: string;
  registeredDate: string;
};

// ===== INITIAL DATA =====
export const initialAdmins: User[] = [
  { id: '1', name: 'Geovany', email: 'geovany@prisma.com', password: '123', role: 'Administrador Principal', status: 'activo', avatar: 'G', assignedClientIds: ['CL-001','CL-002','CL-003','CL-004','CL-005','CL-006'] },
  { id: '2', name: 'Juanluis', email: 'juanluis@prisma.com', password: '123', role: 'Administrador de Ventas', status: 'activo', avatar: 'J', assignedClientIds: ['CL-001','CL-002','CL-006'] },
  { id: '3', name: 'OliverR', email: 'oliverr@prisma.com', password: '123', role: 'Gestor de Inventario', status: 'activo', avatar: 'O', assignedClientIds: ['CL-003','CL-004'] },
  { id: '4', name: 'OliverF', email: 'oliverf@prisma.com', password: '123', role: 'Analista de Sistemas', status: 'activo', avatar: 'O', assignedClientIds: [] },
  { id: '5', name: 'Yatsee', email: 'yatsee@prisma.com', password: '123', role: 'Soporte Comercial', status: 'activo', avatar: 'Y', assignedClientIds: ['CL-005'] },
];

export const admins: User[] = initialAdmins;

export const initialClients: Client[] = [
  { id: 'CL-001', name: 'María González', email: 'maria@empresa.com', phone: '809-555-0101', company: 'Soluciones González', status: 'activo', dateAdded: '2026-01-15', assignedAdminId: '2' },
  { id: 'CL-002', name: 'Carlos Ramírez', email: 'carlos@techsrl.com', phone: '829-555-0144', company: 'Tech Solutions SRL', status: 'activo', dateAdded: '2026-02-10', assignedAdminId: '2' },
  { id: 'CL-003', name: 'Ana Torres', email: 'ana@innovacion.com', phone: '849-555-0123', company: 'Innovación Digital', status: 'pendiente', dateAdded: '2026-03-01', assignedAdminId: '3' },
  { id: 'CL-004', name: 'Geovany Corporación', email: 'contacto@geovanycorp.com', phone: '809-555-0199', company: 'Geovany Corp', status: 'activo', dateAdded: '2026-03-12', assignedAdminId: '3' },
  { id: 'CL-005', name: 'Yolanda Méndez', email: 'ymendez@logistica.com', phone: '829-555-0188', company: 'Méndez Logística', status: 'pendiente', dateAdded: '2026-04-05', assignedAdminId: '5' },
  { id: 'CL-006', name: 'Grupo Empresarial Caribe', email: 'ventas@caribe.com', phone: '809-555-0250', company: 'Grupo Caribe', status: 'activo', dateAdded: '2026-05-20', assignedAdminId: '2' },
];

export const initialInventory: InventoryItem[] = [
  { id: 'IT-001', name: 'Laptop Dell Inspiron 15', category: 'Laptops', description: 'Laptop de 15.6 pulgadas con procesador Intel Core i5 de 12ta generación, ideal para trabajo de oficina y productividad multimedia.', brand: 'Dell', model: 'Inspiron 15 3520', imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80', stock: 3, priceNumber: 28500, price: 'RD$ 28,500', minStock: 5, supplier: 'Dell Caribe' },
  { id: 'IT-002', name: 'Mouse Logitech Wireless G', category: 'Accesorios', description: 'Mouse inalámbrico de alto rendimiento con sensor de 1000 DPI, conexión 2.4GHz y batería de larga duración.', brand: 'Logitech', model: 'M185 Wireless', imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80', stock: 18, priceNumber: 650, price: 'RD$ 650', minStock: 10, supplier: 'Logitech LATAM' },
  { id: 'IT-003', name: 'Teclado Mecánico RGB', category: 'Accesorios', description: 'Teclado mecánico con switches rojos, retroiluminación RGB personalizable y construcción robusta para gaming.', brand: 'Redragon', model: 'Kumara K552', imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80', stock: 0, priceNumber: 1800, price: 'RD$ 1,800', minStock: 5, supplier: 'Redragon' },
  { id: 'IT-004', name: 'Monitor LED 24" Full HD', category: 'Pantallas', description: 'Monitor IPS de 24 pulgadas con resolución 1920x1080, 75Hz de refresco y tecnología AMD FreeSync.', brand: 'Samsung', model: 'Essential S3', imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80', stock: 5, priceNumber: 12400, price: 'RD$ 12,400', minStock: 6, supplier: 'Samsung' },
  { id: 'IT-005', name: 'Headset Stereo Logitech', category: 'Accesorios', description: 'Auriculares estéreo con micrófono integrado, sonido envolvente y diseño cómodo para sesiones prolongadas.', brand: 'Logitech', model: 'H390', imageUrl: 'https://images.unsplash.com/photo-1612478876702-81eda978825b?auto=format&fit=crop&w=600&q=80', stock: 12, priceNumber: 3250, price: 'RD$ 3,250', minStock: 4, supplier: 'Logitech LATAM' },
  { id: 'IT-006', name: 'Servidor Rack 1U PowerEdge', category: 'Redes & Servidores', description: 'Servidor rack de alta densidad con procesador Intel Xeon, ideal para centros de datos y virtualización.', brand: 'Dell', model: 'PowerEdge R350', imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80', stock: 2, priceNumber: 145000, price: 'RD$ 145,000', minStock: 2, supplier: 'Dell Enterprise' },
  { id: 'IT-007', name: 'Switch Administrable 24 Ports', category: 'Redes & Servidores', description: 'Switch administrable de 24 puertos Gigabit Ethernet con soporte VLAN, PoE y gestión centralizada.', brand: 'Cisco', model: 'Catalyst C1000-24T', imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80', stock: 7, priceNumber: 18900, price: 'RD$ 18,900', minStock: 3, supplier: 'Cisco Systems' },
];

export const initialProjects: Project[] = [
  { id: 'PR-001', name: 'Implementación de Redes Cisco', client: 'Tech Solutions SRL', status: 'Activo', budget: 450000, startDate: '2026-02-01', completionRate: 65, assignedAdminId: '2' },
  { id: 'PR-002', name: 'Renovación de Equipos Laptops', client: 'María González', status: 'En proceso', budget: 280000, startDate: '2026-03-10', completionRate: 40, assignedAdminId: '2' },
  { id: 'PR-003', name: 'Desarrollo Sistema ERP Web', client: 'Ana Torres', status: 'Finalizado', budget: 620000, startDate: '2025-11-15', completionRate: 100, assignedAdminId: '3' },
  { id: 'PR-004', name: 'Infraestructura de Servidores Cloud', client: 'Grupo Caribe', status: 'Activo', budget: 890000, startDate: '2026-04-01', completionRate: 25, assignedAdminId: '2' },
];

export const initialSalesPoints: SalesPoint[] = [
  { month: 'Ene', amount: 360000, target: 400000 },
  { month: 'Feb', amount: 410000, target: 400000 },
  { month: 'Mar', amount: 480000, target: 450000 },
  { month: 'Abr', amount: 350000, target: 450000 },
  { month: 'May', amount: 520000, target: 500000 },
  { month: 'Jun', amount: 650000, target: 600000 },
  { month: 'Jul', amount: 760000, target: 700000 },
  { month: 'Ago', amount: 820000, target: 750000 },
];

export const initialPayments: Payment[] = [
  { id: 'PAY-101', client: 'Tech Solutions SRL', concept: 'Anticipo Proyecto Redes', amount: 225000, date: '2026-08-01', status: 'Pagado', method: 'Transferencia', assignedAdminId: '2' },
  { id: 'PAY-102', client: 'María González', concept: 'Compra Laptops Dell', amount: 85500, date: '2026-08-05', status: 'Pagado', method: 'Tarjeta', assignedAdminId: '2' },
  { id: 'PAY-103', client: 'Ana Torres', concept: 'Pago Final ERP Web', amount: 180000, date: '2026-08-10', status: 'Pendiente', method: 'Transferencia', assignedAdminId: '3' },
  { id: 'PAY-104', client: 'Geovany Corp', concept: 'Mantenimiento Servidores', amount: 45000, date: '2026-07-28', status: 'Pagado', method: 'Efectivo', assignedAdminId: '3' },
  { id: 'PAY-105', client: 'Méndez Logística', concept: 'Licencias de Software', amount: 32000, date: '2026-07-15', status: 'Atrasado', method: 'Transferencia', assignedAdminId: '5' },
];

export const initialSaleRecords: SaleRecord[] = [
  { id: 'VEN-501', client: 'Tech Solutions SRL', product: 'Switch Administrable 24 Ports', amount: 56700, date: '2026-08-14', status: 'Completado', assignedAdminId: '2', invoiceId: 'FAC-001' },
  { id: 'VEN-502', client: 'María González', product: 'Laptop Dell Inspiron 15 (x2)', amount: 57000, date: '2026-08-12', status: 'Completado', assignedAdminId: '2', invoiceId: 'FAC-002' },
  { id: 'VEN-503', client: 'Grupo Caribe', product: 'Servidor Rack 1U PowerEdge', amount: 145000, date: '2026-08-10', status: 'Procesando', assignedAdminId: '2' },
  { id: 'VEN-504', client: 'Geovany Corp', product: 'Monitor LED 24" Full HD (x4)', amount: 49600, date: '2026-08-08', status: 'Completado', assignedAdminId: '3', invoiceId: 'FAC-003' },
];

export const initialQuotations: Quotation[] = [
  { id: 'COT-001', customerId: 'PC-001', customerName: 'Juan Pérez', customerEmail: 'juan.perez@gmail.com', description: 'Actualización de oficina completa', items: [{ productName: 'Laptop Dell Inspiron 15', quantity: 5, unitPrice: 35000 }, { productName: 'Monitor Samsung 24" FHD', quantity: 5, unitPrice: 9800 }], subtotal: 224000, itbis: 40320, grandTotal: 264320, status: 'Pendiente', date: '2026-08-10', assignedAdminId: '2' },
  { id: 'COT-002', customerId: 'PC-002', customerName: 'Pedro Martínez', customerEmail: 'pedro@empresa.com', description: 'Equipos para diseño gráfico', items: [{ productName: 'Laptop Dell Inspiron 15', quantity: 3, unitPrice: 35000 }], subtotal: 105000, itbis: 18900, grandTotal: 123900, status: 'Aprobada', date: '2026-08-08', assignedAdminId: '2', adminResponse: 'Cotización aprobada. Proceder con preparación de equipo.' },
  { id: 'COT-003', customerId: 'PC-001', customerName: 'Juan Pérez', customerEmail: 'juan.perez@gmail.com', description: 'Componentes para ensamblaje PC Gaming', items: [{ productName: 'Tarjeta Madre ASUS B760M', quantity: 2, unitPrice: 8450 }, { productName: 'SSD Kingston NV2 1TB', quantity: 2, unitPrice: 4200 }], subtotal: 25300, itbis: 4554, grandTotal: 29854, status: 'En revisión', date: '2026-08-06', assignedAdminId: '3' },
  { id: 'COT-004', customerId: 'PC-003', customerName: 'Laura Sánchez', customerEmail: 'laura@techcorp.com', description: 'Infraestructura de red corporativa', items: [{ productName: 'Switch Administrable 24 Ports', quantity: 3, unitPrice: 18900 }], subtotal: 56700, itbis: 10206, grandTotal: 66906, status: 'Rechazada', date: '2026-08-04', assignedAdminId: '2', adminResponse: 'Presupuesto insuficiente. Se recomienda paquete alternativo.' },
];

export const initialPortalOrders: PortalOrder[] = [
  { id: 'PED-001', customerId: 'PC-001', customerName: 'Juan Pérez', customerEmail: 'juan.perez@gmail.com', items: [{ productName: 'Laptop Dell Inspiron 15', quantity: 1, unitPrice: 35000, productId: 'LAP-DELL-15' }, { productName: 'Mouse Logitech M185', quantity: 1, unitPrice: 850, productId: 'MS-LOGI-W185' }], subtotal: 35850, itbis: 6453, grandTotal: 42303, status: 'En proceso', date: '2026-08-12', assignedAdminId: '2' },
  { id: 'PED-002', customerId: 'PC-002', customerName: 'Pedro Martínez', customerEmail: 'pedro@empresa.com', items: [{ productName: 'Monitor Samsung 24" FHD', quantity: 2, unitPrice: 9800, productId: 'MON-SAMS-24' }], subtotal: 19600, itbis: 3528, grandTotal: 23128, status: 'Completado', date: '2026-08-10', assignedAdminId: '2', invoiceId: 'FAC-004' },
  { id: 'PED-003', customerId: 'PC-003', customerName: 'Laura Sánchez', customerEmail: 'laura@techcorp.com', items: [{ productName: 'Cable HDMI 2.1 3m 8K', quantity: 5, unitPrice: 350, productId: 'CAB-HDMI-3M' }], subtotal: 1750, itbis: 315, grandTotal: 2065, status: 'Recibido', date: '2026-08-14', assignedAdminId: '3' },
];

export const initialInvoices: Invoice[] = [
  { id: 'FAC-001', orderId: 'VEN-501', customerId: 'CL-002', customerName: 'Tech Solutions SRL', customerEmail: 'carlos@techsrl.com', items: [{ description: 'Switch Administrable 24 Ports', quantity: 3, unitPrice: 18900 }], subtotal: 56700, itbis: 10206, grandTotal: 66906, status: 'Pagada', date: '2026-08-14', dueDate: '2026-09-14', paymentMethod: 'Transferencia', assignedAdminId: '2' },
  { id: 'FAC-002', orderId: 'VEN-502', customerId: 'CL-001', customerName: 'María González', customerEmail: 'maria@empresa.com', items: [{ description: 'Laptop Dell Inspiron 15 (x2)', quantity: 2, unitPrice: 28500 }], subtotal: 57000, itbis: 10260, grandTotal: 67260, status: 'Pagada', date: '2026-08-12', dueDate: '2026-09-12', paymentMethod: 'Tarjeta', assignedAdminId: '2' },
  { id: 'FAC-003', orderId: 'VEN-504', customerId: 'CL-004', customerName: 'Geovany Corporación', customerEmail: 'contacto@geovanycorp.com', items: [{ description: 'Monitor LED 24" Full HD (x4)', quantity: 4, unitPrice: 12400 }], subtotal: 49600, itbis: 8928, grandTotal: 58528, status: 'Pagada', date: '2026-08-08', dueDate: '2026-09-08', paymentMethod: 'Efectivo', assignedAdminId: '3' },
  { id: 'FAC-004', orderId: 'PED-002', customerId: 'PC-002', customerName: 'Pedro Martínez', customerEmail: 'pedro@empresa.com', items: [{ description: 'Monitor Samsung 24" FHD (x2)', quantity: 2, unitPrice: 9800 }], subtotal: 19600, itbis: 3528, grandTotal: 23128, status: 'Pagada', date: '2026-08-10', dueDate: '2026-09-10', paymentMethod: 'Tarjeta' },
];

export const initialPortalCustomers: PortalCustomer[] = [
  { id: 'PC-001', name: 'Juan Pérez', email: 'juan.perez@gmail.com', password: '123', phone: '809-555-0200', company: 'Pérez & Asociados', rnc: '1-23-45678-9', address: 'Av. Winston Churchill #45, Santo Domingo', avatar: 'JP', registeredDate: '2026-04-15' },
  { id: 'PC-002', name: 'Pedro Martínez', email: 'pedro@empresa.com', password: '123', phone: '829-555-0300', company: 'Martínez Enterprises', rnc: '1-34-56789-0', address: 'Calle Las Américas #120, Santiago', avatar: 'PM', registeredDate: '2026-05-20' },
  { id: 'PC-003', name: 'Laura Sánchez', email: 'laura@techcorp.com', password: '123', phone: '849-555-0400', company: 'TechCorp Solutions', rnc: '1-45-67890-1', address: 'Av. Independencia #88, San Cristóbal', avatar: 'LS', registeredDate: '2026-06-10' },
];

// ===== PORTAL CATALOG PRODUCTS (synced with admin) =====
export const initialProducts: Product[] = [
  { id: 'LAP-DELL-15', name: 'Laptop Dell Inspiron 15', category: 'Laptops', brand: 'Dell', model: 'Inspiron 15 3520', description: 'Laptop de 15.6 pulgadas con procesador Intel Core i5, 8GB RAM, 512GB SSD. Ideal para trabajo de oficina y productividad.', price: 35000, specs: '15.6" FHD, Intel Core i5-1235U, 8GB DDR4, 512GB NVMe SSD, Windows 11.', stock: 12, image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80', isActive: true, featured: true },
  { id: 'MB-ASUS-B760', name: 'Tarjeta Madre ASUS B760M', category: 'Componentes', brand: 'ASUS', model: 'B760M-A D4', description: 'Tarjeta madre micro-ATX con chipset Intel B760, compatible con procesadores de 12ª y 13ª generación.', price: 8450, specs: 'DDR4, LGA 1700, PCIe 4.0, M.2 NVMe, HDMI, USB 3.2.', stock: 8, image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', isActive: true, featured: false },
  { id: 'SSD-KING-1TB', name: 'SSD Kingston NV2 1TB', category: 'Componentes', brand: 'Kingston', model: 'NV2 M.2 2280', description: 'Disco de estado sólido NVMe de alta velocidad con interfaz PCIe 4.0, perfecto para sistema operativo y aplicaciones.', price: 4200, specs: 'PCIe 4.0 NVMe, Lectura hasta 3500MB/s, Escritura hasta 2100MB/s.', stock: 25, image: 'https://tecdale.com/cdn/shop/files/Kingston_SSD_SNV2S_1000G_1TB_NV2_M.2_2280_NVMe_PCIe_1_skajng_800x.jpg?v=1698676488', isActive: true, featured: true },
  { id: 'MON-SAMS-24', name: 'Monitor Samsung 24" FHD', category: 'Pantallas', brand: 'Samsung', model: 'Essential S3', description: 'Monitor IPS de 24 pulgadas con colores vibrantes, ángulos de visión amplios y tecnología anti-parpadeo.', price: 9800, specs: 'IPS, 1920x1080, 75Hz, AMD FreeSync, HDMI, VGA, Eyesaver Mode.', stock: 15, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80', isActive: true, featured: true },
  { id: 'MS-LOGI-W185', name: 'Mouse Logitech M185', category: 'Periféricos', brand: 'Logitech', model: 'M185 Wireless', description: 'Mouse inalámbrico compacto y ergonómico con receptor USB nano, ideal para uso diario en oficina.', price: 850, specs: 'Inalámbrico 2.4GHz, 1000 DPI, Batería 12 meses, Plug and Play.', stock: 40, image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80', isActive: true, featured: false },
  { id: 'CAB-HDMI-3M', name: 'Cable HDMI 2.1 3m 8K', category: 'Periféricos', brand: 'Ugreen', model: 'HDMI 8K High Speed', description: 'Cable HDMI 2.1 de alta velocidad con soporte para 8K@60Hz y 4K@120Hz, ideal para monitores y TVs de última generación.', price: 350, specs: '48Gbps, conectores dorados, nylon trenzado, compatible 8K/4K.', stock: 50, image: 'https://imgs.search.brave.com/YO6n10dLRVeZ9_04N50JMd1nELuNdSt_M13YXqG54io/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tLm1l/ZGlhLWFtYXpvbi5j/b20vaW1hZ2VzL0kv/NzFGdkphdUtOY1Mu/anBn', externalLink: 'https://a.co/d/0ikQcl19', isActive: true, featured: false },
  { id: 'SRV-DELL-R350', name: 'Servidor Dell PowerEdge R350', category: 'Redes & Servidores', brand: 'Dell', model: 'PowerEdge R350', description: 'Servidor rack 1U de entrada con procesador Intel Xeon E-2300, ideal para PyMES y centros de datos pequeños.', price: 145000, specs: 'Intel Xeon E-2336, 16GB ECC DDR4, 2x 480GB SSD SAS, iDRAC9.', stock: 2, image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80', isActive: true, featured: true },
  { id: 'SW-CISCO-24', name: 'Switch Cisco Catalyst C1000', category: 'Redes & Servidores', brand: 'Cisco', model: 'Catalyst C1000-24T', description: 'Switch administrable de 24 puertos Gigabit con gestión avanzada de red, VLAN y seguridad empresarial.', price: 18900, specs: '24 puertos GE, 2x 10G SFP+, PoE+, CLI/Web, ACLs, SNMP.', stock: 7, image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80', isActive: true, featured: false },
  { id: 'HD-LOGI-H390', name: 'Headset Logitech H390', category: 'Accesorios', brand: 'Logitech', model: 'H390 USB', description: 'Auriculares USB con micrófono de reducción de ruido, sonido estéreo y controles integrados en el cable.', price: 1650, specs: 'USB, micrófono con reducción de ruido, controles en cable, plug & play.', stock: 20, image: 'https://imgs.search.brave.com/EyOUxV_EI2niTVU9OfcaY2mKoWtArB_hanxCM4TLwzc/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pNS53/YWxtYXJ0aW1hZ2Vz/LmNvbS9zZW8vTG9n/aXRlY2gtSDM5MC1X/aXJlZC1VU0ItSGVh/ZHNldC1TdGVyZW8t/SGVhZHBob25lcy13/aXRoLU5vaXNlLUNh/bmNlbGxpbmctTWlj/cm9waG9uZS1VU0It/SW4tTGluZS1Db250/cm9scy1QQy1NYWMt/TGFwdG9wLUJsYWNr/LTk4MS0wMDAzMTBf/YTg5ZDIwNDktMGYy/MS00YjJhLTk0ZTkt/NWNmMTMwNDg3YmYz/LjQ3ZGUzZjBjNjk3/MDU5YWY2NDgxY2Vh/ZTQzNzEzNjk5Lmpw/ZWc_b2RuSGVpZ2h0/PTMyMCZvZG5XaWR0/aD0zMjAmb2RuQmc9/RkZGRkZG', isActive: true, featured: false },
  { id: 'KB-MEC-RGB', name: 'Teclado Mecánico Redragon K552', category: 'Accesorios', brand: 'Redragon', model: 'Kumara K552', description: 'Teclado mecánico compacto TKL con switches mecánicos rojos y retroiluminación RGB personalizable.', price: 2200, specs: 'Switches mecánicos rojos, RGB, TKL, USB-C, Anti-ghosting NKRO.', stock: 15, image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80', isActive: true, featured: true },
];
