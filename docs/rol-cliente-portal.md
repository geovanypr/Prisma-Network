# Rol: Cliente del Portal
**Usuarios de ejemplo:**
- Juan Pérez (`juan.perez@gmail.com`) — Pérez & Asociados
- Pedro Martínez (`pedro@empresa.com`) — Martínez Enterprises
- Laura Sánchez (`laura@techcorp.com`) — TechCorp Solutions

---

## 1. Acceso al portal

El cliente accede desde una ruta completamente separada del panel administrativo.

### Flujo de acceso
1. Entra a la **Landing Page** (`/`) de Prisma Network.
2. Hace clic en el botón del Portal de Clientes → `/portal`.
3. En `/portal` se muestra una pantalla de autenticación con Login o Registro.

### Login
- Ingresa correo electrónico y contraseña.
- Contraseña por defecto de ejemplo: `123`.
- Si las credenciales son incorrectas: "Credenciales inválidas."

### Registro de nueva cuenta
Campos del formulario:
- Nombre completo (requerido)
- Correo electrónico (requerido, debe ser único)
- Contraseña (mínimo 3 caracteres, requerida)
- Teléfono (requerido)
- Empresa (opcional)
- Dirección de envío (opcional)

Si el correo ya existe: "Este correo ya está registrado."

### Cierre de sesión
- Botón de cerrar sesión disponible en todo momento desde la barra de navegación.

---

## 2. Navegación dentro del portal

| Pestaña | Descripción |
|---|---|
| Inicio | Resumen de cuenta y accesos rápidos |
| Catálogo | Explorar y comprar productos |
| Cotizaciones | Solicitar y ver cotizaciones |
| Mis Pedidos | Ver el estado de sus pedidos |
| Mis Pagos | Ver facturas e historial |
| Mi Perfil | Gestionar datos personales |

---

## 3. Catálogo — Exploración y compra

### Exploración
- Ve todos los productos **activos** del catálogo.
- **Busca** por nombre, marca o categoría.
- **Filtra** por categoría: Todos, Laptops, Componentes, Pantallas, Periféricos, Accesorios, Redes & Servidores.
- **Ordena** por: defecto, precio ascendente, precio descendente, nombre A-Z.

### Tarjeta y detalle de producto
- Imagen, nombre, marca, categoría, precio en RD$, stock disponible.
- Vista detalle: descripción completa, especificaciones técnicas, selector de cantidad, botón "Agregar al carrito".

### Carrito de compras
- Ícono con conteo de ítems en la barra de navegación.
- Puede aumentar/disminuir cantidad o eliminar cada ítem.
- Ve Subtotal, ITBIS (18%) y Total en tiempo real.
- Ingresa dirección de envío (pre-rellena con la de su perfil) y método de pago.
- **Confirmar Pedido**:
  - Crea el pedido en el sistema (estado "Recibido").
  - Genera **factura automática** en estado "Pagada".
  - Muestra modal de confirmación con la factura.
  - Limpia el carrito.
- Notificación toast al agregar un producto.

---

## 4. Cotizaciones — Solicitar precios personalizados

### Ver cotizaciones
- Lista de todas sus cotizaciones con: ID, descripción, fecha, estado, monto total, respuesta del admin.
- Puede expandir cada cotización para ver el detalle de ítems.

### Solicitar nueva cotización
- **Descripción general** del proyecto o necesidad.
- **Ítems**: puede agregar múltiples productos (nombre libre, cantidad, precio estimado).
- Vista previa de Subtotal, ITBIS y Total en tiempo real.
- **Enviar Cotización** → se crea con estado "Pendiente" y se asigna a un admin automáticamente.

---

## 5. Mis Pedidos — Seguimiento de órdenes

- Ve todos sus pedidos con: ID, fecha, productos, totales, estado del pedido, número de factura asociada.
- Estados posibles: **Recibido**, **En proceso**, **Enviado**, **Completado**, **Cancelado**.
- **No puede** cancelar ni modificar pedidos ya realizados.

---

## 6. Mis Pagos — Facturas e historial

- Ve todas sus facturas emitidas con: ID, fecha de emisión y vencimiento, ítems, totales, método de pago, estado (Emitida / Pagada / Anulada), notas.
- Puede **ver e imprimir** cada factura.

---

## 7. Mi Perfil — Gestión de cuenta

### Ver información
- Avatar con iniciales, nombre, empresa, fecha de registro, correo, estado de cuenta.

### Editar perfil
Campos editables:
- Nombre completo (requerido)
- Teléfono (requerido)
- Empresa (opcional)
- RNC (opcional)
- Dirección de envío (opcional — se pre-rellena en pedidos)
- El **correo** no es editable.

Al guardar: "Perfil actualizado correctamente." El avatar se regenera si cambia el nombre.

### Cambiar contraseña
- Requiere contraseña actual (se valida), nueva contraseña (mínimo 3 caracteres) y confirmación.
- Errores claros si: contraseña actual incorrecta, nueva muy corta, no coinciden.
- Al guardar: "Contraseña actualizada correctamente."

### Información de cuenta (solo lectura)
- ID de cliente, fecha de registro, estado de cuenta.

---

## 8. Lo que el cliente NO puede hacer

- No puede acceder al panel administrativo (`/dashboard`, `/clientes`, etc.).
- No puede ver datos de otros clientes.
- No puede modificar precios ni productos.
- No puede cancelar sus propios pedidos.
- Si intenta acceder a rutas administrativas, es redirigido a `/portal`.

---

## 9. Flujo completo de un cliente (ejemplo)

1. **Accede** al portal desde la Landing Page.
2. **Se registra** o **inicia sesión**.
3. **Explora** el catálogo, filtra y busca productos.
4. **Agrega** productos al carrito.
5. **Confirma** el pedido con dirección y método de pago → se genera el pedido y la factura.
6. **Ve** su pedido en "Mis Pedidos" con estado "Recibido".
7. **Solicita** una cotización para equipos adicionales.
8. El admin revisa y **responde** la cotización.
9. El cliente **ve** la respuesta en su sección de Cotizaciones.
10. Una vez completado el pedido, **descarga** la factura desde "Mis Pagos".
11. **Actualiza** sus datos de contacto, RNC o dirección desde "Mi Perfil".
