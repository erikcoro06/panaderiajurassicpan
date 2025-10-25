document.addEventListener('DOMContentLoaded', function() {

    // Contenedores para las categorías de pasteles
    const containers = {
        'Pasteles Clásicos': document.querySelector('.categoria:nth-of-type(1) .pastel-container'),
        'Pasteles Especiales': document.querySelector('.categoria:nth-of-type(2) .pastel-container')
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
     * Crea el HTML para una sola tarjeta de producto (pastel).
     * @param {object} pastel - El objeto del pastel.
     * @returns {string} - La cadena HTML para la tarjeta.
     */
    function createPastelCard(pastel) {
        return `
            <div class="pastel-item" data-id="${pastel.id}" data-nombre="${pastel.nombre}" data-precio="${pastel.precio}">
                <div class="pastel-imagen">
                    <img src="${pastel.imagen_url}" alt="${pastel.nombre}">
                </div>
                <div class="pastel-info">
                    <div class="pastel-nombre">${pastel.nombre}</div>
                    <div class="pastel-descripcion">${pastel.descripcion || ''}</div>
                    <div class="pastel-precio">$${parseFloat(pastel.precio).toFixed(2)}</div>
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
     * Renderiza los pasteles en sus contenedores de categoría.
     * @param {Array<object>} pasteles - Un array de objetos de pastel.
     */
    function renderPasteles(pasteles) {
        pasteles.forEach(pastel => {
            const container = containers[pastel.categoria];
            if (container) {
                container.innerHTML += createPastelCard(pastel);
            }
        });
    }

    /**
     * Obtiene los pasteles desde la API y los renderiza.
     */
    async function fetchAndRenderPasteles() {
        try {
            const response = await fetch('api/get_products.php?negocio=Panaderia');
            if (!response.ok) throw new Error('Error en la respuesta de la red.');
            
            const allProducts = await response.json();
            // Filtra solo los productos que son pasteles para esta página
            const pasteles = allProducts.filter(p => p.categoria.includes('Pasteles'));
            
            renderPasteles(pasteles);
        } catch (error) {
            console.error('Error al obtener los pasteles:', error);
            document.getElementById('formulario').innerHTML = '<p style="text-align:center; color:red;">No se pudieron cargar los pasteles.</p>';
        }
    }

    // --- MANEJO DE EVENTOS (DELEGACIÓN) ---
    const form = document.getElementById('formulario');
    form.addEventListener('click', function(e) {
        const target = e.target;
        const pastelItem = target.closest('.pastel-item');
        if (!pastelItem) return;

        // Botones de cantidad y acciones
        if (target.matches('.aumentar')) {
            const input = pastelItem.querySelector('.cantidad-input');
            input.value = parseInt(input.value) + 1;
        } else if (target.matches('.disminuir')) {
            const input = pastelItem.querySelector('.cantidad-input');
            input.value = Math.max(0, parseInt(input.value) - 1);
        } else if (target.matches('.agregar')) {
            const input = pastelItem.querySelector('.cantidad-input');
            if (parseInt(input.value) > 0) {
                target.classList.add('hidden');
                pastelItem.querySelector('.eliminar').classList.remove('hidden');
                showNotification('Agregado al pedido');
            } else {
                showNotification('Selecciona una cantidad mayor a 0');
            }
        } else if (target.matches('.eliminar')) {
            const input = pastelItem.querySelector('.cantidad-input');
            input.value = 0;
            target.classList.add('hidden');
            pastelItem.querySelector('.agregar').classList.remove('hidden');
            showNotification('Eliminado del pedido');
        }
    });

    /**
     * Guarda los pasteles seleccionados en localStorage y redirige.
     */
    function guardarPastelesSeleccionadosYRedirigir() {
        const pastelesSeleccionados = [];
        document.querySelectorAll('.pastel-item').forEach(item => {
            const cantidad = parseInt(item.querySelector('.cantidad-input').value) || 0;
            if (cantidad > 0) {
                pastelesSeleccionados.push({
                    id: item.dataset.id,
                    nombre: item.dataset.nombre,
                    precio: parseFloat(item.dataset.precio),
                    cantidad: cantidad,
                    subtotal: cantidad * parseFloat(item.dataset.precio)
                });
            }
        });

        if (pastelesSeleccionados.length === 0) {
            alert('Por favor selecciona al menos un pastel');
            return;
        }

        const pedidoGuardado = localStorage.getItem('pedidoJurassicPan');
        let pedidoActual = pedidoGuardado ? JSON.parse(pedidoGuardado) : { items: [] };

        pastelesSeleccionados.forEach(nuevoPastel => {
            const existente = pedidoActual.items.find(item => item.id === nuevoPastel.id);
            if (existente) {
                existente.cantidad += nuevoPastel.cantidad;
                existente.subtotal += nuevoPastel.subtotal;
            } else {
                pedidoActual.items.push(nuevoPastel);
            }
        });

        pedidoActual.total = pedidoActual.items.reduce((sum, item) => sum + item.subtotal, 0);
        localStorage.setItem('pedidoJurassicPan', JSON.stringify(pedidoActual));
        window.location.href = 'cliente.html';
    }

    // --- INICIALIZACIÓN ---
    const linkCliente = document.getElementById('link-cliente');
    if (linkCliente) {
        linkCliente.addEventListener('click', function(e) {
            e.preventDefault();
            guardarPastelesSeleccionadosYRedirigir();
        });
    }

    // Carga los pasteles al iniciar
    fetchAndRenderPasteles();
});