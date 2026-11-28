# Prompt para generar el prototipo en Lovable

La rúbrica pide un **prototipo hecho con IA (Lovable)** y que la app tenga un aspecto fiel a él.
Este proyecto ya está construido, así que el prototipo debe **parecerse a la app real**:
pégale a Lovable este prompt, genera el prototipo, y pega el enlace en el `README.md`.

> Si Lovable genera algo distinto, ajusten los colores y el orden de las pantallas del prototipo para que coincidan con la app.
> Para comparar, corran la app con `npm run dev` y tomen capturas en modo móvil (F12 → icono de celular).

---

## Prompt (copiar y pegar)

```
Crea el prototipo visual de una app móvil llamada "CampusCafé" (mobile-first, ancho 390px)
para pedir comida y bebidas en la cafetería de un campus universitario.

ESTILO
- Color principal café/sienna #A0522D, fondo blanco, tarjetas con esquinas redondeadas y sombra suave.
- Tipografía limpia y legible. Íconos simples (estilo Ionicons). Emojis como imagen de producto (☕ 🥪 🍰 🍪).
- Barra superior color principal con botón de menú (hamburguesa) y el título de la pantalla.
- Menú lateral deslizable. El prototipo debe ser navegable entre pantallas.

PANTALLAS DEL CLIENTE
1. Login: logo ☕, título "CampusCafé", campos Correo y Contraseña, botón "Entrar" y enlace "¿No tienes cuenta? Regístrate".
2. Registro: Nombre, Correo, Contraseña, Confirmar contraseña, botón "Registrarme".
3. Menú (inicio): buscador, pestañas de categorías (Todos, Bebidas, Comida, Postres, Snacks) y cuadrícula de 2 columnas
   con tarjetas de producto: emoji grande, nombre, descripción corta, precio en pesos colombianos, "Quedan N"
   y botón "Agregar". Un producto sin stock muestra la etiqueta roja "Agotado" y el botón deshabilitado.
   En la barra superior, un ícono de carrito con contador.
4. Carrito: lista de productos con botones − / + y papelera, total, campo "Nota para la cafetería",
   botón "Usar mi ubicación de entrega" (muestra dirección y un mapa pequeño) y botón "Confirmar pedido".
5. Mis pedidos: tarjetas con "Pedido #XXXXX", fecha, etiqueta de estado de color
   (Pendiente amarillo, Preparando café, Listo para recoger verde, Entregado gris), lista de ítems y total.
6. Chat con la cafetería: burbujas (mías a la derecha en color principal, de la cafetería a la izquierda en gris)
   y caja de texto con botón enviar abajo.
7. Perfil: avatar, nombre, correo, rol, estado de conexión y botón "Cerrar sesión".
Menú lateral del cliente: Menú, Carrito, Mis pedidos, Chat con la cafetería, Perfil, Cerrar sesión.

PANTALLAS DEL ADMINISTRADOR (misma identidad visual)
8. Pedidos: pestañas "Activos" / "Entregados"; tarjetas de pedido con cliente, ítems, total, y un botón grande
   "Marcar como Preparando / Listo / Entregado" según el estado. Si hay ubicación, botón "Ver en el mapa".
9. Productos: lista con miniatura, nombre, precio, stock y botones editar y eliminar; botón flotante "+".
10. Formulario de producto: nombre, descripción, precio, stock, categoría, interruptor "Visible para los clientes",
    botón "Agregar foto" (cámara) y "Guardar".
11. Chats: lista de conversaciones con correo del cliente, último mensaje y etiqueta "Nuevo"; al tocar abre el chat.
Menú lateral del administrador: Pedidos, Productos, Chats, Perfil, Cerrar sesión.

Usa datos de ejemplo realistas (Café americano $3.500, Capuchino $5.500, Sándwich de pollo $9.000, Brownie $4.500).
No necesita backend: solo el diseño y la navegación entre pantallas.
```
