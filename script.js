// --- CONFIGURACIÓN DE MERCADO PAGO ---
const mp = new MercadoPago('APP_USR-afaa7f8c-460c-416c-979e-6ef901a93382', {
    locale: 'es-MX'
});

// --- VARIABLES DEL CARRITO ---
let carrito = [];
let total = 0;

// --- NAVEGACIÓN ---
function mostrarSeccion(id) {
    document.querySelectorAll('.seccion-contenido, .seccion-detalle').forEach(s => {
        s.style.display = 'none';
    });

    const seccion = document.getElementById(id);
    if (seccion) {
        seccion.style.display = 'block';
        if (id === 'carrito-seccion') actualizarVistaCarrito();
    }
    window.scrollTo(0, 0);
}

function mostrarDetalle(id) {
    mostrarSeccion(id);
}

// --- LÓGICA DE PRODUCTOS ---
function cambiarCantidadTabla(nombre, precio, delta) {
    let item = carrito.find(p => p.nombre === nombre);

    if (!item && delta > 0) {
        item = { nombre: nombre, precio: precio, cantidad: 0 };
        carrito.push(item);
    }

    if (item) {
        item.cantidad += delta;
        if (item.cantidad <= 0) {
            carrito = carrito.filter(p => p.nombre !== nombre);
            actualizarContadorVisual(nombre, 0);
        } else {
            actualizarContadorVisual(nombre, item.cantidad);
        }
    }
    actualizarTotalCalculado();
}

function actualizarContadorVisual(nombre, valor) {
    const span = document.getElementById(`cant-${nombre}`);
    if (span) span.innerText = valor;
}

function actualizarTotalCalculado() {
    total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    const displayTotal = document.getElementById('monto-total');
    if (displayTotal) {
        displayTotal.innerText = total.toLocaleString('en-US', { minimumFractionDigits: 2 });
    }
}

// --- VISTA DEL CARRITO ---
function actualizarVistaCarrito() {
    const lista = document.getElementById('lista-carrito');
    if (carrito.length === 0) {
        lista.innerHTML = "<p style='text-align:center; padding:20px;'>Tu pedido está vacío.</p>";
    } else {
        lista.innerHTML = `<button onclick="vaciarCarrito()" style="background:#d9534f; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-bottom:15px;">🗑️ Vaciar Carrito</button>`;

        carrito.forEach((item) => {
            const subtotal = (item.precio * item.cantidad).toLocaleString('en-US', { minimumFractionDigits: 2 });
            lista.innerHTML += `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border-bottom:1px solid #eee;">
                    <div style="flex:1;">
                        <strong>${item.nombre}</strong><br>
                        <small>$${item.precio.toLocaleString()} c/u</small>
                    </div>
                    <div style="margin:0 15px;">
                        <button onclick="cambiarCantidadTabla('${item.nombre}', ${item.precio}, -1)">-</button>
                        <span style="margin:0 5px;">${item.cantidad}</span>
                        <button onclick="cambiarCantidadTabla('${item.nombre}', ${item.precio}, 1)">+</button>
                    </div>
                    <div style="min-width:80px; text-align:right;">$${subtotal}</div>
                    <button onclick="eliminarDelCarrito('${item.nombre}')" style="background:none; border:none; color:red; cursor:pointer; margin-left:10px; font-size:1.2em;">×</button>
                </div>`;
        });
    }
    actualizarTotalCalculado();
}

// --- GESTIÓN DE PAGOS Y ENVÍO ---
function gestionarCamposEnvio() {
    const pago = document.getElementById('forma-pago').value;
    const contenedorTarjeta = document.getElementById('contenedor-tarjeta');
    const contenedorDireccion = document.getElementById('contenedor-direccion');

    if (pago === "Pagar con tarjeta") {
        contenedorTarjeta.style.display = 'block';
        // Aquí Mercado Pago puede renderizar el botón si tienes un Preference ID
    } else {
        contenedorTarjeta.style.display = 'none';
    }

    // Ocultar dirección solo si es retiro en local/efectivo, de lo contrario mostrar
    contenedorDireccion.style.display = (pago === "Efectivo contra entrega") ? 'none' : 'block';
}

async function enviarPedidoWhatsApp() {
    const nombre = document.getElementById('nombre-cliente').value;
    const pago = document.getElementById('forma-pago').value;

    if (!nombre || carrito.length === 0) {
        alert("Por favor completa tu nombre y añade productos.");
        return;
    }

    // Si es tarjeta con Mercado Pago, avisamos al usuario
    if (pago === "Pagar con tarjeta") {
        alert("Redirigiendo a la plataforma segura de Mercado Pago...");
        // Nota: Para cobrar realmente, aquí deberías llamar a tu backend para obtener un Preference ID
    }

    const productosTxt = carrito.map(i => `• ${i.cantidad}x ${i.nombre}`).join('\n');
    const totalMsg = total.toLocaleString('en-US', { minimumFractionDigits: 2 });

    const mensaje = `*SOLUCIONES INTEGRALES - PEDIDO*\n\n` +
        `*Cliente:* ${nombre}\n` +
        `*Método de Pago:* ${pago}\n\n` +
        `*PRODUCTOS:*\n${productosTxt}\n\n` +
        `*TOTAL: $${totalMsg}*`;

    // Número de WhatsApp de tu negocio
    window.open(`https://wa.me/522212351110?text=${encodeURIComponent(mensaje)}`, '_blank');
}

// --- FUNCIONES DE LIMPIEZA ---
function eliminarDelCarrito(nombre) {
    carrito = carrito.filter(p => p.nombre !== nombre);
    actualizarContadorVisual(nombre, 0);
    actualizarVistaCarrito();
}

function vaciarCarrito() {
    if (confirm("¿Estás seguro de que deseas vaciar todo tu pedido?")) {
        carrito.forEach(item => {
            actualizarContadorVisual(item.nombre, 0);
        });
        carrito = [];
        actualizarVistaCarrito();
    }
}

// Activar inicio al cargar
window.onload = function () {
    mostrarSeccion('inicio');
};