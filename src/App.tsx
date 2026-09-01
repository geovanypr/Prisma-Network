import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { NotificationsProvider } from './context/NotificationsContext';
import { ToastContainer } from './components/Toast';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Usuarios } from './pages/Usuarios';
import { Clientes } from './pages/Clientes';
import { Inventario } from './pages/Inventario';
import { Proyectos } from './pages/Proyectos';
import { Comercial } from './pages/Comercial';
import { Pagos } from './pages/Pagos';
import { Reportes } from './pages/Reportes';
import { Configuracion } from './pages/Configuracion';
import { CotizacionesAdmin } from './pages/CotizacionesAdmin';
import { PedidosAdmin } from './pages/PedidosAdmin';
import { ClientPortal } from './pages/ClientPortal';
import { Catalogo } from './pages/Catalogo';

// Admin-only guard: redirects unauthenticated to /login, non-admins to /portal
const AdminOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/portal" replace />;
  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public landing — homepage */}
      <Route path="/" element={<Landing />} />

      {/* Admin login */}
      <Route path="/login" element={<Login />} />

      {/* Client portal — manages its own login/register internally */}
      <Route path="/portal" element={<ClientPortal />} />

      {/* Admin panel — protected */}
      <Route element={<AdminOnlyRoute><Layout /></AdminOnlyRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/proyectos" element={<Proyectos />} />
        <Route path="/comercial" element={<Comercial />} />
        <Route path="/pagos" element={<Pagos />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/cotizaciones" element={<CotizacionesAdmin />} />
        <Route path="/pedidos-admin" element={<PedidosAdmin />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/configuracion" element={<Configuracion />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <NotificationsProvider>
          <Router>
            <AppRoutes />
            <ToastContainer />
          </Router>
        </NotificationsProvider>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
