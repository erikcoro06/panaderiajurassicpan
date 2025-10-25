document.addEventListener('DOMContentLoaded', function () {
    // === Variables y elementos del DOM ===
    const tablaProductos = document.getElementById('tabla-productos');
    const totalPedidoElement = document.getElementById('total-pedido');
    let pedido = obtenerPedidoGuardado();
    let totalPedido = 0;
    let datosPago = {};
    let datosEnvio = {};
    let datosCliente = {};

    // === INICIALIZACIÓN: Mostrar productos en el resumen ===
    if (!pedido || !Array.isArray(pedido.items) || pedido.items.length === 0) {
        alert('No hay productos en tu pedido. Serás redirigido al catálogo.');
        window.location.href = 'catalogo.html';
        return;
    }

    tablaProductos.innerHTML = "";
    pedido.items.forEach(item => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${item.nombre || "-"}</td>
            <td>${item.cantidad || 0}</td>
            <td>$${(item.precio || 0).toFixed(2)}</td>
            <td>$${(item.subtotal || 0).toFixed(2)}</td>
        `;
        tablaProductos.appendChild(fila);
    });
    totalPedido = pedido.total || 0;
    totalPedidoElement.textContent = `$${totalPedido.toFixed(2)}`;

    // === LÓGICA DE FORMULARIOS ===
    const formMetodoPago = document.getElementById('form-metodo-pago');
    const formTipoEnvio = document.getElementById('form-tipo-envio');
    const formDatosCliente = document.getElementById('form-datos-cliente');
    const formResumenFinal = document.getElementById('form-resumen-final');

    // Avance entre formularios
    formMetodoPago.addEventListener('submit', handleFormSubmit);
    formTipoEnvio.addEventListener('submit', handleFormSubmit);
    formDatosCliente.addEventListener('submit', handleFormSubmit);
    formResumenFinal.addEventListener('submit', (e) => {
        e.preventDefault();
        guardarPedidoCompleto(); // Función final para enviar al backend
    });
    
    // Lógica para mostrar/ocultar secciones de pago
    formMetodoPago.addEventListener('change', function () {
        const metodo = formMetodoPago.querySelector('input[name="metodo-pago"]:checked');
        mostrarSeccionPago(metodo ? metodo.value : null);
    });
    
    // Lógica para mostrar/ocultar secciones de envío
    formTipoEnvio.addEventListener('change', function () {
        const tipo = formTipoEnvio.querySelector('input[name="tipo-envio"]:checked');
        mostrarSeccionEnvio(tipo ? tipo.value : null);
    });

    /**
     * Maneja el avance entre los pasos del formulario.
     * @param {Event} e - El evento del formulario.
     */
    function handleFormSubmit(e) {
        e.preventDefault();
        const formId = e.target.id;

        if (formId === 'form-metodo-pago') {
            const metodo = formMetodoPago.querySelector('input[name="metodo-pago"]:checked');
            if (!metodo || !validarMetodoPago(metodo.value)) return;
            datosPago = recolectarDatosPago(metodo.value);
            formMetodoPago.classList.add('hidden');
            formTipoEnvio.classList.remove('hidden');
        } else if (formId === 'form-tipo-envio') {
            const tipo = formTipoEnvio.querySelector('input[name="tipo-envio"]:checked');
            if (!tipo || !validarEnvio(tipo.value)) return;
            datosEnvio = recolectarDatosEnvio(tipo.value);
            formTipoEnvio.classList.add('hidden');
            formDatosCliente.classList.remove('hidden');
        } else if (formId === 'form-datos-cliente') {
            if (!validarCliente()) return;
            datosCliente = recolectarDatosCliente();
            formDatosCliente.classList.add('hidden');
            mostrarResumenFinal();
            formResumenFinal.classList.remove('hidden');
        }
    }

    /**
     * ¡FUNCIÓN CLAVE ACTUALIZADA!
     * Envía el objeto del pedido completo al backend (save_order.php).
     */
    async function guardarPedidoCompleto() {
        const pedidoCompleto = {
            cliente: datosCliente,
            envio: datosEnvio,
            pago: datosPago,
            items: pedido.items,
            total: totalPedido
        };

        try {
            const response = await fetch('api/save_order.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedidoCompleto)
            });

            const result = await response.json();

            if (result.success && result.pedido_id) {
                localStorage.removeItem('pedidoJurassicPan'); // Limpiar carrito
                window.location.href = `ticket.html?id=${result.pedido_id}`;
            } else {
                throw new Error(result.error || 'Respuesta inesperada del servidor.');
            }
        } catch (error) {
            console.error('Error al finalizar el pedido:', error);
            alert('No se pudo completar tu pedido. Por favor, inténtalo de nuevo.');
        }
    }

    // --- FUNCIONES AUXILIARES ---
    // (Aquí se incluyen todas las demás funciones que ya tenías)

    function obtenerPedidoGuardado() {
        try {
            const pedidoGuardado = localStorage.getItem('pedidoJurassicPan');
            return pedidoGuardado ? JSON.parse(pedidoGuardado) : { items: [] };
        } catch (e) {
            return { items: [] };
        }
    }

    function mostrarSeccionPago(metodo) {
        document.getElementById('efectivo-section').classList.add('hidden');
        document.getElementById('tarjeta-section').classList.add('hidden');
        document.getElementById('transferencia-section').classList.add('hidden');
        if (metodo === 'efectivo') document.getElementById('efectivo-section').classList.remove('hidden');
        if (metodo === 'tarjeta') document.getElementById('tarjeta-section').classList.remove('hidden');
        if (metodo === 'transferencia') document.getElementById('transferencia-section').classList.remove('hidden');
    }

    function mostrarSeccionEnvio(tipo) {
        document.getElementById('direccion-section').classList.add('hidden');
        document.getElementById('sucursal-section').classList.add('hidden');
        if (tipo === 'entrega') document.getElementById('direccion-section').classList.remove('hidden');
        if (tipo === 'recoger') document.getElementById('sucursal-section').classList.remove('hidden');
    }

    function validarMetodoPago(metodo) { /* ... Tu lógica de validación ... */ return true; }
    function validarEnvio(tipo) { /* ... Tu lógica de validación ... */ return true; }
    function validarCliente() { /* ... Tu lógica de validación ... */ return true; }
    
    function recolectarDatosPago(metodo) {
      if (metodo === 'efectivo') return { metodo: 'Efectivo' };
      if (metodo === 'tarjeta') return { metodo: 'Tarjeta' };
      if (metodo === 'transferencia') return { metodo: 'Transferencia' };
      return {};
    }

    function recolectarDatosEnvio(tipo) {
        if (tipo === 'entrega') {
            return { tipo: 'entrega', direccion: document.getElementById('direccion-entrega').value.trim() };
        } else { // recoger
            return { tipo: 'recoger', sucursal: document.getElementById('sucursal').value };
        }
    }

    function recolectarDatosCliente() {
        return {
            nombre: document.getElementById('nombre').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            correo: document.getElementById('correo').value.trim(),
            rfc: document.getElementById('rfc').value.trim()
        };
    }

    function mostrarResumenFinal() {
        const infoResumen = document.getElementById('info-resumen');
        let html = `<strong>Cliente:</strong> ${datosCliente.nombre}<br>`;
        html += `<strong>Total:</strong> $${totalPedido.toFixed(2)}<br>`;
        html += `<strong>Pago:</strong> ${datosPago.metodo}<br>`;
        infoResumen.innerHTML = html;
    }
});