# Rol: Administrador Principal
**Usuario de ejemplo:** Geovany (`geovany@prisma.com`)  
**Permiso especial:** `all` — acceso irrestricto a todo el sistema

---

## 1. Acceso y autenticación

- Inicia sesión desde la pantalla de Login (`/login`) con su correo y contraseña.
- Al autenticarse correctamente es redirigido al Dashboard (`/dashboard`).
- Su nombre y rol aparecen visibles en la barra lateral y en el encabezado del sistema.
- Puede cerrar sesión en cualquier momento desde el botón de la barra lateral.

---

## 2. Dashboard — Panel de control

El Dashboard es su vista central de métricas. Ve **toda** la información del sistema sin restricciones de filtro por admin.

### KPIs visibles
| Tarjeta | Qué muestra |
|---|---|
| Mis Clientes | Total de clientes registrados en el sistema, cuántos están activos y una barra de progreso |
| Inventario | Total de productos registrados, alertas de stock bajo o agotado |
| Proyectos | Total de proyectos, cuántos están activos o en proceso |
| Ventas del Mes | Monto total del mes actual en RD$, variación porcentual vs mes anterior |

### Gráficos disponibles
- **Tendencia de Ventas** — gráfico de área con ventas mensuales vs meta establecida (histórico de 8 meses).
- **Alertas de Stock** — lista de productos con stock bajo o agotado, con botón de +5 unidades para reponer rápidamente.
- **Estado de Pagos** — gráfico de barras con montos pagados, pendientes y atrasados.
- **Inventario por Categoría** — gráfico de dona con distribución de unidades por categoría.
- **Cotizaciones** — mini gráfico de dona con estado de las cotizaciones (Pendiente, En revisión, Aprobada, Rechazada).
- **Proyectos Activos** — lista de los 3 proyectos activos con barra de progreso de completación.
- **Últimas Transacciones** — tabla con las 5 ventas más recientes (folio, cliente, producto, fecha, monto, estado).

### Acciones directas desde el Dashboard
- Botón de acceso rápido a **Cotizaciones** con contador de pendientes.
- Botón de acceso rápido a **Pedidos** con contador de pedidos nuevos.
- Indicador de **Meta Mensual** con porcentaje de cumplimiento y barra de progreso.
- Indicador de **notificaciones sin leer**.

---

## 3. Usuarios — Gestión del equipo administrativo

Ruta: `/usuarios`

Es el **único rol** con acceso completo a la gestión de usuarios.

### Lo que puede hacer
- **Ver** la tarjeta de cada administrador del sistema (nombre, rol, correo, estado, ID).
- **Agregar** un nuevo administrador:
  - Nombre completo, correo electrónico, rol asignado.
  - Contraseña por defecto: `123`.
- **Eliminar** cualquier administrador (excepto a sí mismo, que está marcado como "Protegido").
- **Activar / Desactivar** cualquier administrador.
- Recibe notificación interna al crear o eliminar un admin.

---

## 4. Clientes — Directorio completo

Ruta: `/clientes`

### Lo que puede hacer
- **Ver todos** los clientes del sistema sin filtro por admin asignado.
- **Buscar** por nombre, empresa, teléfono o ID.
- **Filtrar** por estado: Todos / Activo / Pendiente.
- **Registrar** un nuevo cliente (nombre, empresa, teléfono, correo, estado, admin asignado).
- **Cambiar el estado** de un cliente (Activo ↔ Pendiente) con un clic.
- **Reasignar** un cliente a otro administrador.
- **Eliminar** un cliente.
- Ver gráfico de distribución Activos/Pendientes y carga de trabajo de cada admin.

---

## 5. Inventario — Gestión completa

Ruta: `/inventario`

### Lo que puede hacer
- Ver, buscar y filtrar todos los productos del inventario.
- **Agregar** nuevos productos con todos los campos.
- **Editar** cualquier producto existente.
- **Eliminar** productos del inventario.
- Ver alertas de productos con stock bajo o agotado.
- Reponer stock desde la alerta en el Dashboard.

---

## 6. Catálogo

Ruta: `/catalogo`

### Lo que puede hacer
- Ver, agregar, editar y eliminar productos del catálogo público.
- Activar/desactivar productos y marcarlos como "destacados".
- Los cambios se sincronizan con el portal de clientes.

---

## 7. Proyectos

Ruta: `/proyectos`

### Lo que puede hacer
- Ver **todos** los proyectos sin restricción.
- Agregar, editar y ver el progreso de todos los proyectos.

---

## 8. Comercial — Historial de ventas

Ruta: `/comercial`

### Lo que puede hacer
- Ver **todo** el historial de ventas del sistema.
- Registrar nuevas ventas/transacciones.
- Generar facturas desde registros de venta.
- Buscar y filtrar ventas por estado.

---

## 9. Pagos

Ruta: `/pagos`

### Lo que puede hacer
- Ver **todos** los pagos del sistema.
- Registrar nuevos pagos y actualizar su estado.
- Filtrar por estado: Pagado, Pendiente, Atrasado.

---

## 10. Reportes

Ruta: `/reportes`

### Lo que puede hacer
- Acceder y gestionar todos los reportes del sistema.
- Ver estadísticas consolidadas de ventas, pagos, inventario y proyectos.

---

## 11. Cotizaciones

Ruta: `/cotizaciones`

### Lo que puede hacer
- Ver **todas** las cotizaciones solicitadas por clientes del portal.
- Buscar y filtrar por estado.
- Expandir cada cotización para ver ítems, totales e historial de respuestas.
- **Marcar en Revisión**, **Aprobar** o **Rechazar** cualquier cotización.
- Enviar respuesta escrita al cliente al aprobar o rechazar.

---

## 12. Pedidos del Portal

Ruta: `/pedidos-admin`

### Lo que puede hacer
- Ver **todos** los pedidos del portal de clientes.
- Buscar y filtrar por estado.
- **Procesar** (Recibido → En proceso), **Cancelar**, **Marcar como Enviado**.
- **Generar Factura** para pedidos enviados (el pedido pasa a "Completado").
- **Ver Factura** ya generada.

---

## 13. Configuración

Ruta: `/configuracion`

### Lo que puede hacer
- **Perfil**: editar nombre y correo.
- **Notificaciones**: activar/desactivar alertas, probar notificación, ver historial, marcar leídas, borrar.
- **Seguridad**: cambiar contraseña.
- **Sistema**: ver versión, entorno, base de datos, zona horaria, moneda, ITBIS y estado de servicios.

---

## 14. Módulos accesibles (resumen)

| Módulo | Acceso |
|---|---|
| Dashboard | ✅ Completo |
| Usuarios | ✅ Completo (crear, eliminar, activar/desactivar) |
| Clientes | ✅ Completo (todos los clientes) |
| Inventario | ✅ Completo (ver, crear, editar, eliminar) |
| Catálogo | ✅ Completo |
| Proyectos | ✅ Completo |
| Comercial | ✅ Completo (ver, registrar, facturar) |
| Pagos | ✅ Completo |
| Reportes | ✅ Completo |
| Cotizaciones | ✅ Completo (ver, aprobar, rechazar, responder) |
| Pedidos | ✅ Completo (ver, procesar, enviar, facturar) |
| Configuración | ✅ Completo |
