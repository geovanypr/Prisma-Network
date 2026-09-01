# Rol: Soporte Comercial
**Usuario de ejemplo:** Yatsee (`yatsee@prisma.com`)  
**Clientes asignados:** CL-005

---

## 1. Acceso y autenticación

- Inicia sesión desde `/login` con su correo y contraseña.
- Al autenticarse es redirigido al Dashboard.
- Opera sobre su cliente asignado y las cotizaciones/pedidos relacionados.

---

## 2. Dashboard — Panel de control

### KPIs visibles
| Tarjeta | Qué muestra |
|---|---|
| Mis Clientes | Su cliente asignado (CL-005 Yolanda Méndez — Méndez Logística) |

### Gráficos visibles
- **Estado de Pagos** — pagos de su cliente.
- **Cotizaciones** — mini gráfico con sus cotizaciones asignadas.

> ⚠️ No ve Inventario, Proyectos, Ventas del Mes ni Últimas Transacciones.

---

## 3. Clientes — Su cliente asignado

Ruta: `/clientes`

- **Ver** su cliente (CL-005 Yolanda Méndez).
- **Registrar** nuevos clientes (se asignan automáticamente a sí mismo, sin opción de reasignar).
- **Cambiar estado** y **eliminar** su cliente.
- **No puede reasignar** clientes a otro admin (no tiene `clientes.assign`).

---

## 4. Catálogo — Solo lectura

Ruta: `/catalogo`

- **Ver** todos los productos del catálogo para apoyar consultas de clientes.
- No puede crear, editar ni eliminar productos.

---

## 5. Cotizaciones — Ver y responder

Ruta: `/cotizaciones`

Tiene `cotizaciones.view` y `cotizaciones.respond`.

- **Ver** sus cotizaciones asignadas.
- **Buscar y filtrar** por estado.
- Ver el detalle completo de cada cotización (ítems, totales, historial).
- **Marcar en Revisión** una cotización pendiente.
- **Responder** con mensaje escrito al cliente.
- Según la implementación actual de la UI, puede acceder a las acciones de Aprobar/Rechazar.

---

## 6. Pagos — Solo lectura

Ruta: `/pagos`

- **Ver** los pagos de su cliente (PAY-105 Méndez Logística — estado Atrasado).
- **No puede** registrar ni actualizar pagos.

---

## 7. Pedidos del Portal — Solo lectura

Ruta: `/pedidos-admin`

- **Ver** sus pedidos asignados con detalle de ítems y totales.
- **No puede** procesar, cancelar, marcar como enviado ni generar facturas.

---

## 8. Reportes — Solo lectura

- **Ver** los reportes disponibles. No puede administrarlos.

---

## 9. Módulos NO accesibles

| Módulo | Razón |
|---|---|
| Usuarios | No tiene `usuarios.view` |
| Inventario | No tiene `inventario.view` |
| Proyectos | No tiene `proyectos.view` |
| Comercial | No tiene `comercial.view` |
| Configuración | No tiene `configuracion.view` |

---

## 10. Módulos accesibles (resumen)

| Módulo | Acceso |
|---|---|
| Dashboard | ✅ Limitado — su cliente y pagos |
| Usuarios | ❌ Sin acceso |
| Clientes | ✅ Su cliente asignado |
| Inventario | ❌ Sin acceso |
| Catálogo | 👁️ Solo lectura |
| Proyectos | ❌ Sin acceso |
| Comercial | ❌ Sin acceso |
| Pagos | 👁️ Solo lectura de sus pagos |
| Reportes | 👁️ Solo lectura |
| Cotizaciones | ✅ Ver y responder sus cotizaciones |
| Pedidos | 👁️ Solo lectura de sus pedidos |
| Configuración | ❌ Sin acceso |

---

## 11. Propósito en el sistema

Actúa como **punto de contacto comercial con clientes**:
- Gestionar la cartera de clientes asignados.
- Responder y hacer seguimiento a cotizaciones.
- Monitorear el estado de pagos de sus clientes.
- Consultar el catálogo para asesorar a clientes.
- No tiene control sobre inventario, ventas, proyectos ni el equipo administrativo.
