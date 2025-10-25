document.addEventListener('DOMContentLoaded', function() {

    // Contenedores para cada categoría de pan
    const containers = {
        'Biscocho': document.getElementById('biscocho-container'),
        'Feite': document.getElementById('feite-container'),
        'Panqué': document.getElementById('panque-container'),
        'Fritos': document.getElementById('fritos-container'),
        'Salados': document.getElementById('salados-container')
    };

    /**
     * Muestra una notificación emergente en la pantalla.
     * @param {string} message - El mensaje a mostrar.
     */
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notificacion';
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
    }

    /**
     * Crea el HTML para una sola tarjeta de producto.
     * @param {object} producto - El objeto del producto con nombre, precio, etc.
     * @returns {string} - La cadena de texto HTML para la tarjeta del producto.
     */
    function createProductCard(producto) {
        return `
            <div class="pan-item" data-id="${producto.id}" data-nombre="${producto.nombre}" data-precio="${producto.precio}">
                <div class="pan-imagen">
                    <img src="${producto.imagen_url}" alt="${producto.nombre}">
                </div>
                <div class="pan-info">
                    <div class="pan-nombre">${producto.nombre}</div>
                    <div class="pan-precio">$${parseFloat(producto.precio).toFixed(2)} c/u</div>
                    <div class="cantidad-control">
                        <button type="button" class="cantidad-btn disminuir">-</button>
                        <input type="number" class="cantidad-input" value="0" min="0">
                        <button type="button" class="cantidad-btn aumentar">+</button>
                    </div>
                    <button type="button" class="accion-btn agregar">Agregar</button>
                    <button type="button" class="accion-btn eliminar hidden">Eliminar</button>
                </div>
            </div>
        `;
    }

    /**
     * Renderiza los productos en sus contenedores de categoría correspondientes.
     * @param {Array<object>} productos - Un array de objetos de producto.
     */
    function renderProducts(productos) {
        // Limpiar contenedores existentes por si acaso
        Object.values(containers).forEach(container => container.innerHTML = '');

        productos.forEach(producto => {
            const container = containers[producto.categoria];
            if (container) {
                container.innerHTML += createProductCard(producto);
            }
        });
    }

    /**
     * Obtiene los productos de la panadería desde la API y los renderiza.
     */
    async function fetchAndRenderProducts() {
        try {
            // Hacemos la petición al backend para obtener los productos de la panadería
            const response = await fetch('api/get_products.php?negocio=Panaderia');
            if (!response.ok) {
                throw new Error('La respuesta de la red no fue correcta.');
            }
            const productos = await response.json();
            renderProducts(productos);
        } catch (error) {
            console.error('Error al obtener los productos:', error);
            // Opcional: mostrar un mensaje de error al usuario en la página
            const form = document.getElementById('formulario');
            form.innerHTML = '<p style="text-align:center; color:red;">No se pudieron cargar los productos. Por favor, intente de nuevo más tarde.</p>';
        }
    }

    // --- MANEJO DE EVENTOS (DELEGACIÓN) ---
    const form = document.getElementById('formulario');
    form.addEventListener('click', function(e) {
        const target = e.target;
        const panItem = target.closest('.pan-item');

        // Botón Aumentar (+)
        if (target.classList.contains('aumentar')) {
            const input = panItem.querySelector('.cantidad-input');
            input.value = parseInt(input.value) + 1;
        }

        // Botón Disminuir (-)
        if (target.classList.contains('disminuir')) {
            const input = panItem.querySelector('.cantidad-input');
            input.value = Math.max(0, parseInt(input.value) - 1);
        }

        // Botón Agregar
        if (target.classList.contains('agregar')) {
            const input = panItem.querySelector('.cantidad-input');
            if (parseInt(input.value) > 0) {
                target.classList.add('hidden');
                panItem.querySelector('.eliminar').classList.remove('hidden');
                showNotification('Agregado al pedido');
            } else {
                showNotification('Selecciona una cantidad mayor a 0');
            }
        }

        // Botón Eliminar
        if (target.classList.contains('eliminar')) {
            const input = panItem.querySelector('.cantidad-input');
            input.value = 0;
            target.classList.add('hidden');
            panItem.querySelector('.agregar').classList.remove('hidden');
            showNotification('Eliminado del pedido');
        }
    });
    
    // Validar que la entrada de cantidad sea siempre un número positivo
    form.addEventListener('input', function(e) {
        if (e.target.classList.contains('cantidad-input')) {
            let val = parseInt(e.target.value.replace(/\D/g, ''));
            if (isNaN(val) || val < 0) val = 0;
            e.target.value = val;
        }
    });

    /**
     * Guarda los productos seleccionados en localStorage y redirige a la página del cliente.
     */
    function guardarProductosSeleccionadosYRediririgir() {
        const productosSeleccionados = [];
        document.querySelectorAll('.pan-item').forEach(item => {
            const cantidad = parseInt(item.querySelector('.cantidad-input').value) || 0;
            if (cantidad > 0) {
                productosSeleccionados.push({
                    id: item.dataset.id,
                    nombre: item.dataset.nombre,
                    precio: parseFloat(item.dataset.precio),
                    cantidad: cantidad,
                    subtotal: cantidad * parseFloat(item.dataset.precio)
                });
            }
        });

        if (productosSeleccionados.length === 0) {
            alert('Por favor selecciona al menos un producto');
            return;
        }

        const pedidoGuardado = localStorage.getItem('pedidoJurassicPan');
        let pedidoActual = pedidoGuardado ? JSON.parse(pedidoGuardado) : { items: [] };

        productosSeleccionados.forEach(nuevoProducto => {
            const existente = pedidoActual.items.find(item => item.id === nuevoProducto.id);
            if (existente) {
                existente.cantidad += nuevoProducto.cantidad;
                existente.subtotal += nuevoProducto.subtotal;
            } else {
                pedidoActual.items.push(nuevoProducto);
            }
        });

        pedidoActual.total = pedidoActual.items.reduce((sum, item) => sum + item.subtotal, 0);
        localStorage.setItem('pedidoJurassicPan', JSON.stringify(pedidoActual));
        window.location.href = 'cliente.html';
    }

    // --- INICIALIZACIÓN ---
    // Enlazar la función de guardar al botón/link del cliente
    const linkCliente = document.querySelector('a[href="cliente.html"]');
    if (linkCliente) {
        linkCliente.addEventListener('click', function(e) {
            e.preventDefault();
            guardarProductosSeleccionadosYRediririgir();
        });
    }
    
    // Cargar los productos al iniciar la página
    fetchAndRenderProducts();
});