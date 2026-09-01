# Rol: Administrador de Ventas
**Usuario de ejemplo:** Juanluis (`juanluis@prisma.com`)  
**Clientes asignados:** CL-001, CL-002, CL-006

---

## 1. Acceso y autenticación

- Inicia sesión desde `/login` con su correo y contraseña.
- Al autenticarse es redirigido al Dashboard (`/dashboard`).
- Solo ve y opera sobre los datos que le corresponden según su asignación.

---

## 2. Dashboard — Panel de control

Ve las métricas filtradas a sus clientes, proyectos, ventas, cotizaciones y pedidos asignados.

### KPIs visibles
| Tarjeta | Qué muestra |
|---|---|
| Mis Clientes | Solo sus clientes asignados (3 clientes) y cuántos activos |
| Proyectos | Solo proyectos asignados a él |
| Ventas del Mes | Monto total del mes actual |

> ⚠️ No ve la tarjeta de Inventario (no tiene `inventario.view`).

### Gráficos visibles
- Tendencia de Ventas, Estado de Pagos, Cotizaciones (sus asignadas), Proyectos Activos (sus asignados), Últimas Transacciones (sus ventas).

### Accesos rápidos
- Botón a Cotizaciones con contador de sus pendientes.
- Botón a Pedidos con contador de sus pedidos nuevos.

---

## 3. Usuarios — Solo lectura

Ruta: `/usuarios`

- **Ver** las tarjetas de todos los administradores.
- **No puede** agregar ni eliminar administradores.
- Ve aviso de "Solo lectura".

---

## 4. Clientes — Sus clientes asignados

Ruta: `/clientes`

- **Ver** solo sus clientes (CL-001 María González, CL-002 Carlos Ramírez, CL-006 Grupo Caribe).
- **Registrar** nuevos clientes y asignarlos a un admin (`clientes.assign`).
- **Cambiar estado**, **reasignar** y **eliminar** clientes.

---

## 5. Catálogo — Ver y editar

Ruta: `/catalogo`

- **Ver, agregar y editar** productos del catálogo.
- **No puede eliminar** productos (`catalogo.delete` no disponible).

---

## 6. Proyectos — Sus proyectos

Ruta: `/proyectos`

- **Ver, agregar y editar** sus proyectos asignados.

---

## 7. Comercial — Sus ventas con facturación

Ruta: `/comercial`

- **Ver** su historial de ventas.
- **Registrar** nuevas ventas.
- **Generar facturas** desde registros de venta.

---

## 8. Pagos — Sus cobros

Ruta: `/pagos`

- **Ver** sus pagos asignados.
- **Registrar** nuevos pagos y actualizar estados.

---

## 9. Reportes — Solo lectura

Ruta: `/reportes`

- **Ver** los reportes disponibles. No puede administrarlos.

---

## 10. Cotizaciones — Gestión y respuesta

Ruta: `/cotizaciones`

- **Ver** sus cotizaciones asignadas.
- **Marcar en Revisión**, **Aprobar** y **Rechazar** con respuesta al cliente.

---

## 11. Pedidos del Portal

Ruta: `/pedidos-admin`

- **Ver** sus pedidos asignados.
- **Procesar**, **Cancelar**, **Marcar como Enviado**, **Generar Factura** y **Ver Factura**.

---

## 12. Configuración

- **Perfil**: editar nombre y correo.
- **Notificaciones**: gestionar preferencias e historial.
- **Seguridad**: cambiar contraseña.
- **Sistema**: ver parámetros (solo lectura).

---

## 13. Módulos accesibles (resumen)

| Módulo | Acceso |
|---|---|
| Dashboard | ✅ Filtrado a sus datos |
| Usuarios | 👁️ Solo lectura |
| Clientes | ✅ Solo sus clientes asignados |
| Inventario | ❌ Sin acceso |
| Catálogo | ✅ Ver y editar (no eliminar) |
| Proyectos | ✅ Solo sus proyectos |
| Comercial | ✅ Sus ventas, con facturación |
| Pagos | ✅ Sus pagos |
| Reportes | 👁️ Solo lectura |
| Cotizaciones | ✅ Sus cotizaciones (ver, aprobar, rechazar) |
| Pedidos | ✅ Sus pedidos (procesar, enviar, facturar) |
| Configuración | ✅ Perfil propio |
