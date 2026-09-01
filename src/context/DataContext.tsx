import React, { createContext, useContext, useState, useMemo } from 'react';
import {
  User,
  Client,
  InventoryItem,
  Project,
  SalesPoint,
  Payment,
  SaleRecord,
  Quotation,
  QuotationItem,
  PortalOrder,
  PortalOrderItem,
  Invoice,
  Product,
  PortalCustomer,
  RoleName,
  initialAdmins,
  initialClients,
  initialInventory,
  initialProjects,
  initialSalesPoints,
  initialPayments,
  initialSaleRecords,
  initialQuotations,
  initialPortalOrders,
  initialInvoices,
  initialPortalCustomers,
  initialProducts,
} from '../data/sampleData';

interface DataContextType {
  // Lists
  clients: Client[];
  inventory: InventoryItem[];
  projects: Project[];
  salesData: SalesPoint[];
  payments: Payment[];
  saleRecords: SaleRecord[];
  admins: User[];
  quotations: Quotation[];
  portalOrders: PortalOrder[];
  invoices: Invoice[];
  portalCustomers: PortalCustomer[];
  products: Product[];
  
  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  // Client Actions
  addClient: (c: Omit<Client, 'id'>) => void;
  updateClientStatus: (id: string, status: 'activo' | 'pendiente') => void;
  deleteClient: (id: string) => void;
  assignClientToAdmin: (clientId: string, adminId: string) => void;

  // Inventory Actions
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
  updateStock: (id: string, newStock: number) => void;
  deleteInventoryItem: (id: string) => void;

  // Project Actions
  addProject: (p: Omit<Project, 'id'>) => void;
  updateProjectStatus: (id: string, status: 'Activo' | 'Finalizado' | 'En proceso') => void;
  deleteProject: (id: string) => void;

  // Payment Actions
  addPayment: (p: Omit<Payment, 'id'>) => void;
  updatePaymentStatus: (id: string, status: 'Pagado' | 'Pendiente' | 'Atrasado') => void;

  // Sale Actions
  addSaleRecord: (s: Omit<SaleRecord, 'id'>) => void;

  // Admin Actions
  addAdminUser: (u: Omit<User, 'id'>) => void;
  deleteAdminUser: (id: string) => void;
  toggleAdminStatus: (id: string) => void;

  // Quotation Actions
  addQuotation: (q: Omit<Quotation, 'id' | 'date' | 'status'>) => void;
  updateQuotationStatus: (id: string, status: Quotation['status'], adminResponse?: string) => void;

  // Portal Order Actions
  addPortalOrder: (o: Omit<PortalOrder, 'id' | 'date' | 'status'>) => void;
  updatePortalOrderStatus: (id: string, status: PortalOrder['status']) => void;

  // Invoice Actions
  addInvoice: (inv: Omit<Invoice, 'id' | 'date'>) => void;

  // Product Actions (Portal Catalog)
  addProduct: (p: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  toggleProductFeatured: (id: string) => void;

  // Portal Customer Actions
  addPortalCustomer: (c: Omit<PortalCustomer, 'id' | 'avatar' | 'registeredDate'>) => boolean;

  // Computed stats
  totalClientsCount: number;
  activeClientsCount: number;
  totalInventoryCount: number;
  lowStockItemsCount: number;
  lowStockItems: InventoryItem[];
  totalInventoryValue: number;
  activeProjectsCount: number;
  completedProjectsCount: number;
  currentMonthSales: number;
  salesGrowthPercent: number;
  totalPendingPayments: number;
  totalCollectedPayments: number;
  activeProductsCount: number;

  // Role-aware filtered data
  getFilteredClients: (adminId: string, role: RoleName) => Client[];
  getFilteredProjects: (adminId: string, role: RoleName) => Project[];
  getFilteredPayments: (adminId: string, role: RoleName) => Payment[];
  getFilteredSaleRecords: (adminId: string, role: RoleName) => SaleRecord[];
  getFilteredQuotations: (adminId: string, role: RoleName) => Quotation[];
  getFilteredPortalOrders: (adminId: string, role: RoleName) => PortalOrder[];
  getFilteredInvoices: (adminId: string, role: RoleName) => Invoice[];

  // Portal customer methods
  getPortalCustomerOrders: (customerId: string) => PortalOrder[];
  getPortalCustomerQuotations: (customerId: string) => Quotation[];
  getPortalCustomerInvoices: (customerId: string) => Invoice[];
}

import { hasPermission, canAccessModule } from '../data/sampleData';

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [salesData, setSalesData] = useState<SalesPoint[]>(initialSalesPoints);
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [saleRecords, setSaleRecords] = useState<SaleRecord[]>(initialSaleRecords);
  const [admins, setAdmins] = useState<User[]>(initialAdmins);
  const [quotations, setQuotations] = useState<Quotation[]>(initialQuotations);
  const [portalOrders, setPortalOrders] = useState<PortalOrder[]>(initialPortalOrders);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [portalCustomers, setPortalCustomers] = useState<PortalCustomer[]>(initialPortalCustomers);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [globalSearch, setGlobalSearch] = useState('');

  const canSeeAll = (role: RoleName) => role === 'Administrador Principal' || role === 'Analista de Sistemas';

  // ===== CLIENT ACTIONS =====
  const addClient = (c: Omit<Client, 'id'>) => {
    const newId = `CL-${String(clients.length + 1).padStart(3, '0')}`;
    setClients((prev) => [{ ...c, id: newId, dateAdded: new Date().toISOString().split('T')[0] }, ...prev]);
  };

  const updateClientStatus = (id: string, status: 'activo' | 'pendiente') => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  const assignClientToAdmin = (clientId: string, adminId: string) => {
    setClients((prev) => prev.map((c) => (c.id === clientId ? { ...c, assignedAdminId: adminId } : c)));
  };

  // ===== INVENTORY ACTIONS =====
  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    const newId = `IT-${String(inventory.length + 1).padStart(3, '0')}`;
    setInventory((prev) => [{ ...item, id: newId }, ...prev]);
  };

  const updateInventoryItem = (id: string, updates: Partial<InventoryItem>) => {
    setInventory((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const updateStock = (id: string, newStock: number) => {
    setInventory((prev) => prev.map((item) => (item.id === id ? { ...item, stock: Math.max(0, newStock) } : item)));
  };

  const deleteInventoryItem = (id: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
  };

  // ===== PROJECT ACTIONS =====
  const addProject = (p: Omit<Project, 'id'>) => {
    const newId = `PR-${String(projects.length + 1).padStart(3, '0')}`;
    setProjects((prev) => [{ ...p, id: newId, startDate: new Date().toISOString().split('T')[0] }, ...prev]);
  };

  const updateProjectStatus = (id: string, status: 'Activo' | 'Finalizado' | 'En proceso') => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status, completionRate: status === 'Finalizado' ? 100 : p.completionRate } : p))
    );
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // ===== PAYMENT ACTIONS =====
  const addPayment = (p: Omit<Payment, 'id'>) => {
    const newId = `PAY-${String(payments.length + 101)}`;
    setPayments((prev) => [{ ...p, id: newId }, ...prev]);
  };

  const updatePaymentStatus = (id: string, status: 'Pagado' | 'Pendiente' | 'Atrasado') => {
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
  };

  // ===== SALE ACTIONS =====
  const addSaleRecord = (s: Omit<SaleRecord, 'id'>) => {
    const newId = `VEN-${String(saleRecords.length + 501)}`;
    setSaleRecords((prev) => [{ ...s, id: newId }, ...prev]);
    setSalesData((prev) => {
      const lastIdx = prev.length - 1;
      const updated = [...prev];
      updated[lastIdx] = { ...updated[lastIdx], amount: updated[lastIdx].amount + s.amount };
      return updated;
    });
  };

  // ===== ADMIN ACTIONS =====
  const addAdminUser = (u: Omit<User, 'id'>) => {
    const newId = String(admins.length + 1);
    setAdmins((prev) => [...prev, { ...u, id: newId }]);
  };

  const deleteAdminUser = (id: string) => {
    setAdmins((prev) => prev.filter((u) => u.id !== id));
  };

  const toggleAdminStatus = (id: string) => {
    setAdmins((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === 'activo' ? 'pendiente' : 'activo' } : u))
    );
  };

  // ===== QUOTATION ACTIONS =====
  const addQuotation = (q: Omit<Quotation, 'id' | 'date' | 'status'>) => {
    const newId = `COT-${String(quotations.length + 1).padStart(3, '0')}`;
    setQuotations((prev) => [{ ...q, id: newId, date: new Date().toISOString().split('T')[0], status: 'Pendiente' }, ...prev]);
  };

  const updateQuotationStatus = (id: string, status: Quotation['status'], adminResponse?: string) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status, adminResponse: adminResponse || q.adminResponse } : q)));
  };

  // ===== PORTAL ORDER ACTIONS =====
  const addPortalOrder = (o: Omit<PortalOrder, 'id' | 'date' | 'status'>) => {
    const newId = `PED-${String(portalOrders.length + 1).padStart(3, '0')}`;
    setPortalOrders((prev) => [{ ...o, id: newId, date: new Date().toISOString().split('T')[0], status: 'Recibido' }, ...prev]);
  };

  const updatePortalOrderStatus = (id: string, status: PortalOrder['status']) => {
    setPortalOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  // ===== INVOICE ACTIONS =====
  const addInvoice = (inv: Omit<Invoice, 'id' | 'date'>) => {
    const newId = `FAC-${String(invoices.length + 1).padStart(3, '0')}`;
    setInvoices((prev) => [{ ...inv, id: newId, date: new Date().toISOString().split('T')[0] }, ...prev]);
  };

  // ===== PRODUCT ACTIONS (CATALOG) =====
  const addProduct = (p: Omit<Product, 'id'>) => {
    const newId = `PROD-${String(products.length + 1).padStart(3, '0')}`;
    setProducts((prev) => [{ ...p, id: newId }, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleProductActive = (id: string) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p)));
  };

  const toggleProductFeatured = (id: string) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)));
  };

  // ===== PORTAL CUSTOMER ACTIONS =====
  const addPortalCustomer = (c: Omit<PortalCustomer, 'id' | 'avatar' | 'registeredDate'>): boolean => {
    // Check if email already exists
    const exists = portalCustomers.some(pc => pc.email === c.email);
    if (exists) return false;
    
    const newId = `PC-${String(portalCustomers.length + 1).padStart(3, '0')}`;
    const avatar = c.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    setPortalCustomers((prev) => [
      ...prev,
      { ...c, id: newId, avatar, registeredDate: new Date().toISOString().split('T')[0] },
    ]);
    return true;
  };

  // ===== ROLE-AWARE FILTERING =====
  const getFilteredClients = (adminId: string, role: RoleName): Client[] => {
    if (canSeeAll(role)) return clients;
    return clients.filter((c) => c.assignedAdminId === adminId);
  };

  const getFilteredProjects = (adminId: string, role: RoleName): Project[] => {
    if (canSeeAll(role)) return projects;
    return projects.filter((p) => p.assignedAdminId === adminId);
  };

  const getFilteredPayments = (adminId: string, role: RoleName): Payment[] => {
    if (canSeeAll(role)) return payments;
    return payments.filter((p) => p.assignedAdminId === adminId);
  };

  const getFilteredSaleRecords = (adminId: string, role: RoleName): SaleRecord[] => {
    if (canSeeAll(role)) return saleRecords;
    return saleRecords.filter((s) => s.assignedAdminId === adminId);
  };

  const getFilteredQuotations = (adminId: string, role: RoleName): Quotation[] => {
    if (canSeeAll(role)) return quotations;
    return quotations.filter((q) => q.assignedAdminId === adminId);
  };

  const getFilteredPortalOrders = (adminId: string, role: RoleName): PortalOrder[] => {
    if (canSeeAll(role)) return portalOrders;
    return portalOrders.filter((o) => o.assignedAdminId === adminId);
  };

  const getFilteredInvoices = (adminId: string, role: RoleName): Invoice[] => {
    if (canSeeAll(role)) return invoices;
    return invoices.filter((i) => i.assignedAdminId === adminId);
  };

  // ===== PORTAL CUSTOMER METHODS =====
  const getPortalCustomerOrders = (customerId: string): PortalOrder[] => {
    return portalOrders.filter((o) => o.customerId === customerId);
  };

  const getPortalCustomerQuotations = (customerId: string): Quotation[] => {
    return quotations.filter((q) => q.customerId === customerId);
  };

  const getPortalCustomerInvoices = (customerId: string): Invoice[] => {
    return invoices.filter((i) => i.customerId === customerId);
  };

  // ===== COMPUTED STATS =====
  const totalClientsCount = clients.length;
  const activeClientsCount = clients.filter((c) => c.status === 'activo').length;
  
  const totalInventoryCount = inventory.length;
  const lowStockItems = useMemo(() => inventory.filter((item) => item.stock <= (item.minStock || 5)), [inventory]);
  const lowStockItemsCount = lowStockItems.length;
  
  const totalInventoryValue = useMemo(() => {
    return inventory.reduce((sum, item) => sum + item.priceNumber * item.stock, 0);
  }, [inventory]);

  const activeProjectsCount = projects.filter((p) => p.status === 'Activo' || p.status === 'En proceso').length;
  const completedProjectsCount = projects.filter((p) => p.status === 'Finalizado').length;

  const currentMonthSales = useMemo(() => {
    if (salesData.length === 0) return 0;
    return salesData[salesData.length - 1].amount;
  }, [salesData]);

  const salesGrowthPercent = useMemo(() => {
    if (salesData.length < 2) return 12;
    const current = salesData[salesData.length - 1].amount;
    const prev = salesData[salesData.length - 2].amount;
    return Math.round(((current - prev) / prev) * 100);
  }, [salesData]);

  const totalPendingPayments = useMemo(() => {
    return payments
      .filter((p) => p.status === 'Pendiente' || p.status === 'Atrasado')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const totalCollectedPayments = useMemo(() => {
    return payments
      .filter((p) => p.status === 'Pagado')
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const activeProductsCount = useMemo(() => products.filter((p) => p.isActive).length, [products]);

  return (
    <DataContext.Provider
      value={{
        clients, inventory, projects, salesData, payments, saleRecords, admins,
        quotations, portalOrders, invoices, portalCustomers, products,
        globalSearch, setGlobalSearch,
        addClient, updateClientStatus, deleteClient, assignClientToAdmin,
        addInventoryItem, updateInventoryItem, updateStock, deleteInventoryItem,
        addProject, updateProjectStatus, deleteProject,
        addPayment, updatePaymentStatus,
        addSaleRecord,
        addAdminUser, deleteAdminUser, toggleAdminStatus,
        addQuotation, updateQuotationStatus,
        addPortalOrder, updatePortalOrderStatus,
        addInvoice,
        addProduct, updateProduct, deleteProduct, toggleProductActive, toggleProductFeatured,
        addPortalCustomer,
        totalClientsCount, activeClientsCount,
        totalInventoryCount, lowStockItemsCount, lowStockItems, totalInventoryValue,
        activeProjectsCount, completedProjectsCount,
        currentMonthSales, salesGrowthPercent,
        totalPendingPayments, totalCollectedPayments,
        activeProductsCount,
        getFilteredClients, getFilteredProjects, getFilteredPayments,
        getFilteredSaleRecords, getFilteredQuotations, getFilteredPortalOrders,
        getFilteredInvoices,
        getPortalCustomerOrders, getPortalCustomerQuotations, getPortalCustomerInvoices,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
