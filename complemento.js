document.addEventListener('DOMContentLoaded', function() {

    // Contenedores para cada categoría de complementos
    const containers = {
        'Bebidas Calientes': document.querySelector('.category:nth-of-type(1) .products-grid'),
        'Bebidas Frías': document.querySelector('.category:nth-of-type(2) .products-grid'),
        'Jugos Saludables': document.querySelector('.category:nth-of-type(3) .products-grid')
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
     * @param {object} producto - El objeto del producto.
     * @returns {string} - La cadena HTML para la tarjeta.
     */
    function createProductCard(producto) {
        return `
            <div class="product-card" data-id="${producto.id}" data-nombre="${producto.nombre}" data-precio="${producto.precio}">
                <img src="${producto.imagen_url}" alt="${producto.nombre}" class="product-image">
                <div class="product-info">
                    <h3 class="product-name">${producto.nombre}</h3>
                    <p class="product-price">${parseFloat(producto.precio).toFixed(2)}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn minus">-</button>
                        <input type="number" class="quantity-input" value="0" min="0">
                        <button class="quantity-btn plus">+</button>
                    </div>
                    <button class="add-to-cart">Agregar</button>
                    <button class="add-to-cart remove-btn" style="display:none;">Eliminar</button>
                </div>
            </div>
        `;
    }

    /**
     * Renderiza los productos en sus contenedores de categoría.
     * @param {Array<object>} productos - Un array de objetos de producto.
     */
    function renderProducts(productos) {
        // Filtra y renderiza los productos por categoría
        productos.forEach(producto => {
            const container = containers[producto.categoria];
            if (container) {
                container.innerHTML += createProductCard(producto);
            }
        });
    }

    /**
     * Obtiene los complementos desde la API y los renderiza.
     */
    async function fetchAndRenderProducts() {
        try {
            const response = await fetch('api/get_products.php?negocio=Panaderia');
            if (!response.ok) throw new Error('Error en la respuesta de la red.');
            
            const allProducts = await response.json();
            // Filtra solo las categorías de bebidas y jugos para esta página
            const complementos = allProducts.filter(p => Object.keys(containers).includes(p.categoria));
            
            renderProducts(complementos);
        } catch (error) {
            console.error('Error al obtener los complementos:', error);
            document.querySelector('.contenedor').innerHTML = '<p style="text-align:center; color:red;">No se pudieron cargar los productos.</p>';
        }
    }

    // --- MANEJO DE EVENTOS (DELEGACIÓN) ---
    const mainContainer = document.querySelector('.contenedor');
    mainContainer.addEventListener('click', function(e) {
        const target = e.target;
        const productCard = target.closest('.product-card');
        if (!productCard) return;

        // Botón Aumentar (+)
        if (target.classList.contains('plus')) {
            const input = productCard.querySelector('.quantity-input');
            input.value = parseInt(input.value) + 1;
        }

        // Botón Disminuir (-)
        if (target.classList.contains('minus')) {
            const input = productCard.querySelector('.quantity-input');
            input.value = Math.max(0, parseInt(input.value) - 1);
        }

        // Botón Agregar
        if (target.classList.contains('add-to-cart') && !target.classList.contains('remove-btn')) {
            const input = productCard.querySelector('.quantity-input');
            if (parseInt(input.value) > 0) {
                target.style.display = 'none';
                productCard.querySelector('.remove-btn').style.display = 'inline-block';
                showNotification('Agregado al pedido');
            } else {
                showNotification('Selecciona una cantidad mayor a 0');
            }
        }

        // Botón Eliminar
        if (target.classList.contains('remove-btn')) {
            const input = productCard.querySelector('.quantity-input');
            input.value = 0;
            target.style.display = 'none';
            productCard.querySelector('.add-to-cart:not(.remove-btn)').style.display = 'inline-block';
            showNotification('Eliminado del pedido');
        }
    });

    /**
     * Guarda los productos seleccionados en localStorage y redirige.
     */
    function guardarProductosSeleccionadosYRedirigir() {
        const productosSeleccionados = [];
        document.querySelectorAll('.product-card').forEach(item => {
            const cantidad = parseInt(item.querySelector('.quantity-input').value) || 0;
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
    const linkCliente = document.querySelector('a[href="cliente.html"]');
    if (linkCliente) {
        linkCliente.addEventListener('click', function(e) {
            e.preventDefault();
            guardarProductosSeleccionadosYRedirigir();
        });
    }
    
    fetchAndRenderProducts();
});