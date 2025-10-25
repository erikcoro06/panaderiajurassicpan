document.addEventListener('DOMContentLoaded', async function() {
    // Obtenemos los parámetros de la URL, por ejemplo: ticket.html?id=123
    const urlParams = new URLSearchParams(window.location.search);
    const pedidoId = urlParams.get('id');

    // Si no hay un ID en la URL, no podemos mostrar nada. Redirigimos al inicio.
    if (!pedidoId) {
        alert('No se ha especificado un número de pedido válido.');
        window.location.href = 'index.html';
        return;
    }

    try {
        // Hacemos la llamada a nuestro nuevo script PHP para obtener los detalles.
        const response = await fetch(`api/get_order_details.php?id=${pedidoId}`);
        if (!response.ok) {
            throw new Error('No se pudo encontrar la información del pedido en la base de datos.');
        }

        const data = await response.json();
        const { pedido, items } = data;

        // --- Rellenamos el ticket con la información de la base de datos ---

        const fechaFormateada = new Date(pedido.fecha).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' });

        // Usamos padStart para que el número de pedido siempre tenga el mismo formato (ej: JP-000123)
        document.getElementById('pedido-numero').textContent = `JP-${String(pedido.pedido_id).padStart(6, '0')}`;
        document.getElementById('pedido-fecha').textContent = fechaFormateada;
        document.getElementById('pedido-cliente').textContent = pedido.cliente_nombre;
        document.getElementById('pedido-pago').textContent = pedido.metodo_pago;

        // Rellenamos la tabla de productos.
        const itemsContainer = document.getElementById('pedido-items');
        itemsContainer.innerHTML = ''; // Limpiamos el contenido estático.
        
        items.forEach(item => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${item.nombre}</td>
                <td>${item.cantidad}</td>
                <td class="price">$${parseFloat(item.precio_unitario).toFixed(2)}</td>
            `;
            itemsContainer.appendChild(fila);
        });

        // Mostramos el total final.
        document.getElementById('pedido-total').textContent = `$${parseFloat(pedido.total).toFixed(2)}`;
        
        // Limpiamos el localStorage para que el siguiente pedido comience desde cero.
        localStorage.removeItem('pedidoJurassicPan');

    } catch (error) {
        console.error('Error al cargar la información del ticket:', error);
        // Mostramos un mensaje de error si el pedido no se encuentra.
        document.querySelector('.ticket-container').innerHTML = 
            `<div style="text-align: center; padding: 20px; background: white; border-radius: 8px;">
                <h2 style="color: red;">Error</h2>
                <p>${error.message}</p>
                <a href="index.html">Volver al inicio</a>
            </div>`;
    }
});

// La funcionalidad de los botones de imprimir y volver no necesita cambios.