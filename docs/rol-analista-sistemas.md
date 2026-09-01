# Rol: Analista de Sistemas
**Usuario de ejemplo:** OliverF (`oliverf@prisma.com`)  
**Clientes asignados:** Ninguno

---

## 1. Acceso y autenticación

- Inicia sesión desde `/login` con su correo y contraseña.
- Al autenticarse es redirigido al Dashboard.
- Perfil orientado al monitoreo y análisis — no opera sobre transacciones ni clientes.

---

## 2. Dashboard — Panel de control

### KPIs visibles
| Tarjeta | Qué muestra |
|---|---|
| Inventario | Total de productos, alertas de stock bajo/agotado |

> ⚠️ No ve Clientes, Proyectos ni Ventas del Mes.

### Gráficos visibles
- **Alertas de Stock** — solo lectura, el botón +5 **no aparece** (no tiene `inventario.manage`).
- **Inventario por Categoría** — gráfico de dona.

---

## 3. Usuarios — Solo lectura

Ruta: `/usuarios`

- **Ver** las tarjetas de todos los administradores (nombre, rol, correo, estado).
- No puede crear, eliminar ni activar/desactivar admins.
- Ve el aviso de "Solo lectura".

---

## 4. Inventario — Solo lectura

Ruta: `/inventario`

- **Ver** todos los productos con todos sus detalles.
- **Buscar y filtrar** productos.
- Ver niveles de stock, precios y proveedores.
- **No puede** agregar, editar, eliminar ni actualizar stock.

---

## 5. Catálogo — Solo lectura

Ruta: `/catalogo`

- **Ver** todos los productos del catálogo con precios, especificaciones e imágenes.
- No puede crear, editar ni eliminar productos.

---

## 6. Reportes — Gestión completa ⭐

Ruta: `/reportes`

Este es su módulo principal.

- **Ver y administrar** todos los reportes del sistema (`reportes.manage`).
- Configurar, generar y exportar reportes.
- Analizar estadísticas de ventas, inventario, clientes y pagos.

---

## 7. Configuración — Ver parámetros del sistema

Ruta: `/configuracion`

- **Perfil**: editar nombre y correo.
- **Notificaciones**: gestionar preferencias e historial.
- **Seguridad**: cambiar contraseña.
- **Sistema**: ver versión, entorno, base de datos, zona horaria, moneda, ITBIS y estado de todos los servicios.
- No puede modificar parámetros del sistema.

---

## 8. Módulos NO accesibles

| Módulo | Razón |
|---|---|
| Clientes | No tiene `clientes.view` |
| Proyectos | No tiene `proyectos.view` |
| Comercial | No tiene `comercial.view` |
| Pagos | No tiene `pagos.view` |
| Cotizaciones | No tiene `cotizaciones.view` |
| Pedidos | No tiene `pedidos.view` |

---

## 9. Módulos accesibles (resumen)

| Módulo | Acceso |
|---|---|
| Dashboard | ✅ Limitado — solo métricas de inventario |
| Usuarios | 👁️ Solo lectura |
| Clientes | ❌ Sin acceso |
| Inventario | 👁️ Solo lectura (no puede editar ni reponer) |
| Catálogo | 👁️ Solo lectura |
| Proyectos | ❌ Sin acceso |
| Comercial | ❌ Sin acceso |
| Pagos | ❌ Sin acceso |
| Reportes | ✅ Completo (ver y gestionar) |
| Cotizaciones | ❌ Sin acceso |
| Pedidos | ❌ Sin acceso |
| Configuración | 👁️ Ver parámetros del sistema + gestionar perfil |

---

## 10. Propósito en el sistema

Actúa como **auditor técnico de solo lectura** con capacidad de gestión de reportes:
- Monitorear el estado del inventario.
- Revisar la estructura del equipo administrativo.
- Generar y administrar reportes para análisis interno.
- Verificar el catálogo y los parámetros del sistema.
- No interviene en el flujo comercial, ventas, clientes ni pagos.
