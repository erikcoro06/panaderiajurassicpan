document.addEventListener('DOMContentLoaded', function() {
    // --- Objeto para guardar toda la información del pedido ---
    let pedido = {
        cliente: {},
        items: [],
        total: 0,
        envio: {},
        pago: {}
    };
    let productosDisponibles = [];

    // --- Referencias a elementos del DOM ---
    const selectsPizza = [document.getElementById('Pizza1'), document.getElementById('Pizza2'), document.getElementById('Pizza3')];
    const complementosContainer = document.querySelector('.checkbox-container');

    /**
     * Carga los productos desde la base de datos y los muestra en el formulario.
     */
    async function cargarProductos() {
        try {
            const response = await fetch('api/get_products.php?negocio=Pizzeria');
            if (!response.ok) throw new Error('No se pudo obtener la lista de productos.');
            
            productosDisponibles = await response.json();
            const pizzas = productosDisponibles.filter(p => p.categoria === 'Pizzas');
            const complementos = productosDisponibles.filter(p => p.categoria === 'Complementos Pizza');

            // Llenar selects de pizzas
            selectsPizza.forEach(select => {
                pizzas.forEach(pizza => {
                    const option = new Option(`${pizza.nombre} ($${parseFloat(pizza.precio).toFixed(2)})`, pizza.id);
                    select.add(option);
                });
            });

            // Llenar checkboxes de complementos
            complementosContainer.innerHTML = '';
            complementos.forEach(comp => {
                complementosContainer.innerHTML += `
                    <div>
                        <input type="checkbox" id="comp-${comp.id}" data-id="${comp.id}">
                        <label for="comp-${comp.id}">${comp.nombre} (+$${parseFloat(comp.precio).toFixed(2)})</label>
                    </div>`;
            });
        } catch (error) {
            console.error('Error al cargar productos:', error);
            document.getElementById('formulario').innerHTML = '<p style="color:red; text-align:center;">Error al cargar el menú.</p>';
        }
    }

    /**
     * Navega entre las diferentes secciones del formulario.
     */
    function navegarSeccion(seccionVisible) {
        document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('activa'));
        document.getElementById(seccionVisible).classList.add('activa');
    }

    /**
     * Envía el pedido final al backend para ser guardado.
     */
    async function finalizarPedido() {
        try {
            const response = await fetch('api/save_order.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedido) // Enviamos el objeto 'pedido' completo
            });

            if (!response.ok) {
                 const errorText = await response.text();
                 throw new Error(`Error del servidor: ${response.status}. Detalles: ${errorText}`);
            }
            
            const result = await response.json();

            if (result.success && result.pedido_id) {
                window.location.href = `ticket.html?id=${result.pedido_id}`;
            } else {
                throw new Error(result.error || 'Respuesta inesperada del servidor.');
            }
        } catch (error) {
            console.error('Error al finalizar el pedido:', error);
            alert(`No se pudo completar tu pedido.\nError: ${error.message}`);
        }
    }

    // --- MANEJADORES DE EVENTOS ---

    document.getElementById('comenzar').addEventListener('click', () => navegarSeccion('formulario-seccion'));

    document.getElementById('calcular').addEventListener('click', () => {
        pedido.cliente.nombre = document.getElementById('nombre').value;
        if (!pedido.cliente.nombre) return alert('Por favor, ingresa tu nombre.');

        pedido.items = [];
        let totalCalculado = 0;

        selectsPizza.forEach(select => {
            if (select.value) {
                const producto = productosDisponibles.find(p => p.id == select.value);
                pedido.items.push({ id: producto.id, nombre: producto.nombre, cantidad: 1, precio: parseFloat(producto.precio), subtotal: parseFloat(producto.precio) });
                totalCalculado += parseFloat(producto.precio);
            }
        });

        if (pedido.items.length === 0) return alert('Por favor, selecciona al menos una pizza.');

        document.querySelectorAll('.checkbox-container input:checked').forEach(checkbox => {
            const producto = productosDisponibles.find(p => p.id == checkbox.dataset.id);
            pedido.items.push({ id: producto.id, nombre: producto.nombre, cantidad: 1, precio: parseFloat(producto.precio), subtotal: parseFloat(producto.precio) });
            totalCalculado += parseFloat(producto.precio);
        });

        pedido.total = totalCalculado;
        
        document.getElementById('detallePedido').innerHTML = `<strong>Total a pagar: $${pedido.total.toFixed(2)}</strong>`;
        navegarSeccion('detalle-seccion');
    });

    document.getElementById('continuarServicio').addEventListener('click', () => {
        const servicio = document.querySelector('input[name="tipoServicio"]:checked');
        if (!servicio) return alert('Selecciona un tipo de servicio.');
        
        pedido.envio.tipo = servicio.value.includes('domicilio') ? 'entrega' : 'recoger';
        
        if (pedido.envio.tipo === 'entrega') {
            navegarSeccion('domicilio-seccion');
        } else {
            // Asignamos un teléfono genérico si no es a domicilio para evitar errores en la BD
            pedido.cliente.telefono = pedido.cliente.telefono || '0000000000';
            document.getElementById('totalPagar').textContent = pedido.total.toFixed(2);
            navegarSeccion('pago-seccion');
        }
    });

    document.getElementById('continuarDomicilio').addEventListener('click', () => {
        const direccion = document.getElementById('direccion').value;
        const telefono = document.getElementById('telefono').value;
        if (!direccion || !telefono) return alert('Completa los datos de envío.');
        
        pedido.envio.direccion = direccion;
        pedido.cliente.telefono = telefono;
        
        document.getElementById('totalPagar').textContent = pedido.total.toFixed(2);
        navegarSeccion('pago-seccion');
    });
    
    document.getElementById('continuarPago').addEventListener('click', () => {
        const metodo = document.querySelector('input[name="metodoPago"]:checked');
        if (!metodo) return alert('Selecciona un método de pago.');
        
        pedido.pago.metodo = metodo.value.charAt(0).toUpperCase() + metodo.value.slice(1);
        
        if (pedido.pago.metodo === 'Efectivo') {
            document.getElementById('totalEfectivo').textContent = pedido.total.toFixed(2);
            navegarSeccion('efectivo-seccion');
        } else { 
            navegarSeccion('tarjeta-seccion');
        }
    });

    document.getElementById('finalizarEfectivo').addEventListener('click', finalizarPedido);
    document.getElementById('finalizarTarjeta').addEventListener('click', finalizarPedido);
    
    // --- INICIALIZACIÓN ---
    cargarProductos();
});