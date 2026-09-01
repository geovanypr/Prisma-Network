# Rol: Gestor de Inventario
**Usuario de ejemplo:** OliverR (`oliverr@prisma.com`)  
**Clientes asignados:** CL-003, CL-004

---

## 1. Acceso y autenticación

- Inicia sesión desde `/login` con su correo y contraseña.
- Al autenticarse es redirigido al Dashboard (`/dashboard`).
- Solo ve los datos correspondientes a sus clientes asignados.

---

## 2. Dashboard — Panel de control

### KPIs visibles
| Tarjeta | Qué muestra |
|---|---|
| Mis Clientes | Sus clientes asignados (CL-003 Ana Torres, CL-004 Geovany Corp) |
| Inventario | Total de productos, alertas de stock bajo/agotado |

> ⚠️ No ve Proyectos ni Ventas del Mes.

### Gráficos visibles
- **Alertas de Stock** — con botón **+5** para reponer stock directamente (`inventario.manage`).
- **Inventario por Categoría** — gráfico de dona.

---

## 3. Usuarios — Solo lectura

- **Ver** las tarjetas de todos los admins. No puede crear, eliminar ni activar/desactivar.

---

## 4. Clientes — Solo lectura de sus clientes

Ruta: `/clientes`

- **Ver** sus clientes asignados.
- **No puede** agregar, cambiar estado, reasignar ni eliminar clientes.

---

## 5. Inventario — Gestión completa ⭐

Ruta: `/inventario`

Este es su módulo principal. Tiene **control total** sobre el inventario.

### Lo que puede hacer
- **Ver** todos los productos con todos sus campos.
- **Buscar y filtrar** por categoría o estado de stock.
- **Agregar** nuevos productos (nombre, categoría, descripción, marca, modelo, imagen, stock, precio, stock mínimo, proveedor).
- **Editar** cualquier producto existente.
- **Actualizar el stock** directamente.
- **Eliminar** productos del inventario (`inventario.delete`).
- Ver alertas visuales de stock bajo (naranja) y agotado (rojo).

---

## 6. Catálogo — Gestión completa

Ruta: `/catalogo`

- **Ver, agregar, editar y eliminar** productos del catálogo (`catalogo.delete` disponible).
- Activar/desactivar y marcar como destacados.

---

## 7. Pedidos del Portal — Procesamiento logístico

Ruta: `/pedidos-admin`

- **Ver** sus pedidos asignados.
- **Procesar**, **Cancelar**, **Marcar como Enviado**, **Generar Factura** y **Ver Factura**.

---

## 8. Reportes — Solo lectura

- **Ver** los reportes disponibles. No puede administrarlos.

---

## 9. Configuración

- **Perfil**: editar nombre y correo.
- **Notificaciones**: gestionar preferencias e historial.
- **Seguridad**: cambiar contraseña.
- **Sistema**: ver parámetros.

---

## 10. Módulos accesibles (resumen)

| Módulo | Acceso |
|---|---|
| Dashboard | ✅ Filtrado — métricas de inventario y sus clientes |
| Usuarios | 👁️ Solo lectura |
| Clientes | 👁️ Solo sus clientes, sin editar |
| Inventario | ✅ Completo (ver, crear, editar, eliminar, reponer stock) |
| Catálogo | ✅ Completo (ver, crear, editar, eliminar) |
| Proyectos | ❌ Sin acceso |
| Comercial | ❌ Sin acceso |
| Pagos | ❌ Sin acceso |
| Reportes | 👁️ Solo lectura |
| Cotizaciones | ❌ Sin acceso |
| Pedidos | ✅ Procesamiento logístico y facturación |
| Configuración | ✅ Perfil propio |
