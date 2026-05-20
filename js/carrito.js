/**
 * BORCELLE S.A. - Funcionalidad del Carrito de Compras
 * Incluye: agregar, eliminar, checkout y confirmación de compra
 */
(function() {
    'use strict';

    // Estado del carrito
    let cart = [];

    // Elementos del DOM
    const cartCounter = document.getElementById('cart-counter');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalSpan = document.getElementById('cart-total');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartToggle = document.getElementById('cart-toggle');

    /**
     * Carga el carrito desde localStorage
     */
    function cargarCarrito() {
        const carritoGuardado = localStorage.getItem('borcelle_carrito');
        if (carritoGuardado) {
            try {
                cart = JSON.parse(carritoGuardado);
            } catch (e) {
                cart = [];
            }
        }
    }

    /**
     * Guarda el carrito en localStorage
     */
    function guardarCarrito() {
        localStorage.setItem('borcelle_carrito', JSON.stringify(cart));
    }

    /**
     * Genera un número de pedido único
     */
    function generarNumeroPedido() {
        const fecha = new Date();
        const año = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        const aleatorio = Math.floor(Math.random() * 9000) + 1000;
        return `BOR-${año}${mes}${dia}-${aleatorio}`;
    }

    /**
     * Actualiza la interfaz del carrito
     */
    function actualizarCarritoUI() {
        // Actualizar contador
        const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);
        if (cartCounter) {
            cartCounter.textContent = totalItems;
        }

        // Calcular total
        const total = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        if (cartTotalSpan) {
            cartTotalSpan.textContent = total.toLocaleString('es-MX');
        }

        // Actualizar lista de items
        if (cartItemsContainer) {
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div style="text-align:center; padding:20px; color:#696863;">
                        <i class="fas fa-shopping-bag" style="font-size:2rem; display:block; margin-bottom:10px;"></i>
                        Tu carrito está vacío
                    </div>`;
            } else {
                let html = '';
                cart.forEach((item, index) => {
                    html += `
                        <div class="cart-item-row">
                            <div style="flex:1;">
                                <strong>${item.nombre}</strong>
                                <br><small style="color:#696863;">${item.cantidad} × $${item.precio.toLocaleString()}</small>
                            </div>
                            <div style="display:flex; align-items:center; gap:12px;">
                                <span style="font-weight:600; color:var(--azul-marino);">$${(item.precio * item.cantidad).toLocaleString()}</span>
                                <i class="fas fa-trash-alt remove-item" data-index="${index}" 
                                   style="cursor:pointer; color:#c0392b; font-size:0.9rem;" 
                                   title="Eliminar producto"></i>
                            </div>
                        </div>`;
                });
                
                // Agregar botón de checkout
                html += `
                    <div style="margin-top:15px; text-align:center;">
                        <button id="btn-checkout" style="
                            background: var(--azul-marino);
                            color: white;
                            border: none;
                            padding: 12px 30px;
                            border-radius: 30px;
                            font-weight: 600;
                            cursor: pointer;
                            width: 100%;
                            font-family: 'Inter', sans-serif;
                            font-size: 1rem;
                            transition: all 0.3s;
                        ">
                            <i class="fas fa-check-circle"></i> Confirmar Compra
                        </button>
                    </div>`;
                
                cartItemsContainer.innerHTML = html;

                // Asignar eventos a los botones de eliminar
                document.querySelectorAll('.remove-item').forEach(btn => {
                    btn.addEventListener('click', function(e) {
                        e.stopPropagation();
                        const index = parseInt(this.getAttribute('data-index'));
                        eliminarItem(index);
                    });
                });

                // Asignar evento al botón de checkout
                const btnCheckout = document.getElementById('btn-checkout');
                if (btnCheckout) {
                    btnCheckout.addEventListener('click', function(e) {
                        e.stopPropagation();
                        abrirCheckout();
                    });
                }
            }
        }
    }

    /**
     * Agrega un producto al carrito
     */
    function agregarProducto(nombre, precio) {
        const existente = cart.find(item => item.nombre === nombre);
        if (existente) {
            existente.cantidad += 1;
        } else {
            cart.push({ 
                nombre: nombre, 
                precio: precio, 
                cantidad: 1 
            });
        }
        guardarCarrito();
        actualizarCarritoUI();
        
        // Mostrar el dropdown del carrito brevemente
        if (cartItemsList) {
            cartItemsList.style.display = 'block';
            setTimeout(() => {
                if (cartItemsList) cartItemsList.style.display = 'none';
            }, 2000);
        }
    }

    /**
     * Elimina un item del carrito
     */
    function eliminarItem(index) {
        if (index >= 0 && index < cart.length) {
            if (cart[index].cantidad > 1) {
                cart[index].cantidad -= 1;
            } else {
                cart.splice(index, 1);
            }
            guardarCarrito();
            actualizarCarritoUI();
        }
    }

    /**
     * Abre el modal de checkout
     */
    function abrirCheckout() {
        // Cerrar dropdown del carrito
        if (cartItemsList) {
            cartItemsList.style.display = 'none';
        }

        // Calcular total
        const subtotal = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const envio = subtotal > 2000 ? 0 : 150;
        const total = subtotal + envio;

        // Crear modal
        const modalHTML = `
            <div id="checkout-overlay" style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.6);
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            ">
                <div id="checkout-modal" style="
                    background: white;
                    border-radius: 24px;
                    padding: 35px;
                    max-width: 600px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 25px 50px rgba(0,0,0,0.3);
                ">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:25px;">
                        <h3 style="font-family:'Playfair Display',serif; color:var(--azul-marino); margin:0;">
                            <i class="fas fa-clipboard-check"></i> Confirmar Pedido
                        </h3>
                        <i class="fas fa-times" id="cerrar-checkout" style="cursor:pointer; font-size:1.5rem; color:#999;"></i>
                    </div>
                    
                    <!-- Resumen del pedido -->
                    <div style="background:#f9f7f3; border-radius:16px; padding:20px; margin-bottom:25px;">
                        <h4 style="margin-bottom:15px; color:var(--azul-marino);">Resumen de tu pedido</h4>
                        ${cart.map(item => `
                            <div style="display:flex; justify-content:space-between; margin-bottom:8px; font-size:0.95rem;">
                                <span>${item.nombre} × ${item.cantidad}</span>
                                <span>$${(item.precio * item.cantidad).toLocaleString()}</span>
                            </div>
                        `).join('')}
                        <hr style="margin:12px 0; border-color:#ddd;">
                        <div style="display:flex; justify-content:space-between;">
                            <span>Subtotal</span>
                            <span>$${subtotal.toLocaleString()}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; color:#696863;">
                            <span>Envío</span>
                            <span>${envio === 0 ? '<span style="color:green;">GRATIS</span>' : '$' + envio.toLocaleString()}</span>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-weight:700; font-size:1.2rem; margin-top:10px; color:var(--azul-marino);">
                            <span>Total</span>
                            <span>$${total.toLocaleString()}</span>
                        </div>
                        ${envio > 0 ? '<p style="font-size:0.8rem; color:#696863; margin-top:8px;">* Envío gratis en pedidos mayores a $2,000</p>' : ''}
                    </div>

                    <!-- Formulario de datos -->
                    <form id="form-checkout">
                        <h4 style="margin-bottom:15px; color:var(--azul-marino);">Datos de envío</h4>
                        <div style="display:grid; gap:15px;">
                            <input type="text" name="nombre" placeholder="Nombre completo *" required style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                            ">
                            <input type="email" name="email" placeholder="Correo electrónico *" required style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                            ">
                            <input type="tel" name="telefono" placeholder="Teléfono *" required style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                            ">
                            <textarea name="direccion" placeholder="Dirección de envío *" required rows="2" style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                                resize: vertical;
                            "></textarea>
                            <input type="text" name="ciudad" placeholder="Ciudad *" required style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                            ">
                            <textarea name="notas" placeholder="Notas adicionales (opcional)" rows="2" style="
                                padding: 12px 16px;
                                border: 1px solid #ddd;
                                border-radius: 12px;
                                font-family: 'Inter', sans-serif;
                                font-size: 0.95rem;
                                resize: vertical;
                            "></textarea>
                        </div>
                        
                        <button type="submit" style="
                            background: var(--azul-marino);
                            color: white;
                            border: none;
                            padding: 14px;
                            border-radius: 30px;
                            font-weight: 600;
                            cursor: pointer;
                            width: 100%;
                            margin-top: 20px;
                            font-family: 'Inter', sans-serif;
                            font-size: 1.05rem;
                            transition: all 0.3s;
                        ">
                            <i class="fas fa-lock"></i> Confirmar y Pagar $${total.toLocaleString()}
                        </button>
                    </form>
                </div>
            </div>
        `;

        // Agregar modal al body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Evento para cerrar modal
        document.getElementById('cerrar-checkout').addEventListener('click', cerrarCheckout);
        document.getElementById('checkout-overlay').addEventListener('click', function(e) {
            if (e.target === this) cerrarCheckout();
        });

        // Evento para enviar formulario
        document.getElementById('form-checkout').addEventListener('submit', function(e) {
            e.preventDefault();
            procesarCompra();
        });
    }

    /**
     * Cierra el modal de checkout
     */
    function cerrarCheckout() {
        const overlay = document.getElementById('checkout-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    /**
     * Procesa la compra y muestra confirmación
     */
    function procesarCompra() {
        const numeroPedido = generarNumeroPedido();
        const total = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
        const envio = total > 2000 ? 0 : 150;
        const totalFinal = total + envio;
        const fecha = new Date().toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Reemplazar modal con confirmación
        const modal = document.getElementById('checkout-modal');
        if (modal) {
            modal.innerHTML = `
                <div style="text-align:center; padding:20px;">
                    <i class="fas fa-check-circle" style="font-size:4rem; color:#27ae60; margin-bottom:20px;"></i>
                    <h3 style="font-family:'Playfair Display',serif; color:var(--azul-marino); margin-bottom:10px;">
                        ¡Pedido Confirmado!
                    </h3>
                    <p style="color:#696863; margin-bottom:20px;">
                        Gracias por tu compra. Tu pedido ha sido registrado exitosamente.
                    </p>
                    
                    <div style="background:#f0f7f0; border-radius:16px; padding:20px; margin-bottom:20px;">
                        <p style="font-size:0.9rem; color:#696863;">Número de pedido</p>
                        <p style="font-size:1.5rem; font-weight:700; color:var(--azul-marino); letter-spacing:1px;">
                            ${numeroPedido}
                        </p>
                        <p style="font-size:0.85rem; color:#696863; margin-top:5px;">Fecha: ${fecha}</p>
                    </div>

                    <div style="background:#f9f7f3; border-radius:16px; padding:20px; margin-bottom:20px; text-align:left;">
                        <h4 style="margin-bottom:10px;">Detalles del pedido</h4>
                        ${cart.map(item => `
                            <div style="display:flex; justify-content:space-between; font-size:0.9rem; margin-bottom:5px;">
                                <span>${item.nombre} × ${item.cantidad}</span>
                                <span>$${(item.precio * item.cantidad).toLocaleString()}</span>
                            </div>
                        `).join('')}
                        <hr style="margin:10px 0;">
                        <div style="display:flex; justify-content:space-between; font-weight:700;">
                            <span>Total pagado</span>
                            <span>$${totalFinal.toLocaleString()}</span>
                        </div>
                    </div>

                    <p style="font-size:0.85rem; color:#696863; margin-bottom:20px;">
                        <i class="fas fa-envelope"></i> Recibirás un correo con los detalles de tu pedido.
                    </p>

                    <button id="cerrar-confirmacion" style="
                        background: var(--azul-marino);
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 30px;
                        font-weight: 600;
                        cursor: pointer;
                        font-family: 'Inter', sans-serif;
                    ">
                        <i class="fas fa-check"></i> Entendido
                    </button>
                </div>
            `;

            document.getElementById('cerrar-confirmacion').addEventListener('click', function() {
                cerrarCheckout();
            });
        }

        // Vaciar carrito
        cart = [];
        guardarCarrito();
        actualizarCarritoUI();
    }

    /**
     * Inicializa los eventos
     */
    function init() {
        // Cargar carrito guardado
        cargarCarrito();
        actualizarCarritoUI();

        // Toggle del dropdown del carrito
        if (cartToggle) {
            cartToggle.addEventListener('click', function(e) {
                e.stopPropagation();
                if (cartItemsList) {
                    const estaVisible = cartItemsList.style.display === 'block';
                    cartItemsList.style.display = estaVisible ? 'none' : 'block';
                }
            });
        }

        // Cerrar carrito al hacer clic fuera
        window.addEventListener('click', function(e) {
            if (cartToggle && !cartToggle.contains(e.target) && cartItemsList) {
                cartItemsList.style.display = 'none';
            }
        });

        // Asignar eventos a todos los botones "Agregar al carrito"
        document.querySelectorAll('.btn-agregar').forEach(button => {
            button.addEventListener('click', function(e) {
                e.stopPropagation();
                const nombre = this.getAttribute('data-nombre');
                const precio = parseFloat(this.getAttribute('data-precio'));
                
                if (nombre && !isNaN(precio)) {
                    agregarProducto(nombre, precio);
                    
                    // Pequeña animación de feedback
                    const originalHTML = this.innerHTML;
                    this.innerHTML = '<i class="fas fa-check"></i> ¡Agregado!';
                    this.style.backgroundColor = '#27ae60';
                    this.style.color = 'white';
                    setTimeout(() => {
                        this.innerHTML = originalHTML;
                        this.style.backgroundColor = '';
                        this.style.color = '';
                    }, 1500);
                }
            });
        });
    }

    // Iniciar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();