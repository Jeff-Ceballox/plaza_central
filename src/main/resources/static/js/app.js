const API_URL_PROD = 'http://localhost:8080/api/productos';
const API_URL_FERIADO = 'http://localhost:8080/api/feriados';

let carrito = [];
let productosLocal = []; 
let rolActual = '';
let idProductoAEliminar = null; // Guarda el ID temporal para el modal

// ==========================================
// 0. NOTIFICACIONES Y MODAL
// ==========================================
function mostrarAlerta(mensaje, tipo = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    let icono = tipo === 'error' ? '❌ ' : tipo === 'info' ? 'ℹ️ ' : '✅ ';
    toast.innerHTML = `<span>${icono} ${mensaje}</span><button class="toast-close" onclick="this.parentElement.remove()">&times;</button>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.4s forwards';
        setTimeout(() => toast.remove(), 400); 
    }, 3500);
}

function abrirModalEliminar(id) {
    idProductoAEliminar = id;
    document.getElementById('modalConfirmacion').style.display = 'flex';
}

function cerrarModal() {
    idProductoAEliminar = null;
    document.getElementById('modalConfirmacion').style.display = 'none';
}

document.getElementById('btnConfirmarEliminar').addEventListener('click', async () => {
    if(idProductoAEliminar) {
        await fetch(`${API_URL_PROD}/${idProductoAEliminar}`, { method: 'DELETE' });
        mostrarAlerta("Producto eliminado del sistema.", "info");
        cerrarModal();
        cargarProductos();
    }
});

// ==========================================
// 1. SEGURIDAD Y SESIÓN
// ==========================================
function verificarSesion() {
    const userStr = localStorage.getItem('usuarioActivo');
    if (!userStr) { window.location.href = 'login.html'; return; }
    const user = JSON.parse(userStr);
    rolActual = user.rol;
    document.getElementById('infoUsuario').innerText = `👤 ${user.username} [${rolActual}]`;
    if (rolActual === 'COMERCIANTE') {
        document.getElementById('panelAdmin').style.display = 'none';
        document.getElementById('mainDashboard').style.gridTemplateColumns = '1fr 400px';
    }
}
function cerrarSesion() {
    localStorage.removeItem('usuarioActivo');
    window.location.href = 'login.html';
}

// ==========================================
// 2. CATÁLOGO, INVENTARIO Y REORDENAMIENTO
// ==========================================
async function cargarProductos() {
    try {
        const res = await fetch(API_URL_PROD);
        productosLocal = await res.json(); 
        
        // Ordenar el arreglo por el campo 'orden'
        productosLocal.sort((a, b) => (a.orden || 0) - (b.orden || 0));
        renderizarCatalogo();
    } catch (e) { console.error(e); }
}

function renderizarCatalogo() {
    const tabla = document.getElementById('tablaCatalogo');
    tabla.innerHTML = '';
    
    productosLocal.forEach((p, index) => {
        let adminBtns = '';
        if (rolActual === 'ADMIN') {
            let btnSubir = index > 0 ? `<button class="btn-small" title="Subir" onclick="moverProducto(${index}, -1)">⬆️</button>` : '';
            let btnBajar = index < productosLocal.length - 1 ? `<button class="btn-small" title="Bajar" onclick="moverProducto(${index}, 1)">⬇️</button>` : '';

            adminBtns = `<div style="margin-top:5px; display:flex; gap:3px;">
                            <button class="btn-small btn-edit" title="Editar" onclick="cargarEnFormulario(${p.id})">✏️</button>
                            <button class="btn-small btn-danger" title="Eliminar" onclick="abrirModalEliminar(${p.id})">🗑️</button>
                            ${btnSubir} ${btnBajar}
                         </div>`;
        }

        let badge = p.aplicaFeria ? `<br><span class="badge-feria">Aplica Feriados</span>` : '';
        let disableInput = p.stock === 0 ? 'disabled' : '';

        tabla.innerHTML += `
            <tr>
                <td><strong>${p.nombre}</strong><br><small>${p.categoria}</small>${badge}</td>
                <td><span style="color:${p.stock < 5 ? 'red':'black'}; font-weight:bold;">${p.stock}</span></td>
                <td>$${p.precioBase}</td>
                <td><input type="number" id="qty_${p.id}" value="1" min="1" max="${p.stock}" class="input-qty" ${disableInput}></td>
                <td>
                    <button class="btn-small" onclick="agregarAlCarrito(${p.id})" ${disableInput}>+ Add</button>
                    ${adminBtns}
                </td>
            </tr>`;
    });
}

// Intercambia la posición de dos productos y guarda en la BD
async function moverProducto(index, direccion) {
    if (direccion === -1 && index === 0) return;
    if (direccion === 1 && index === productosLocal.length - 1) return;

    // Asegurar que todos tengan un orden base para evitar nulos
    let necesitaInicializar = productosLocal.some(p => p.orden === undefined || p.orden === null);
    if(necesitaInicializar) {
        for(let i=0; i<productosLocal.length; i++) {
            productosLocal[i].orden = i * 10; // Espaciado de 10
            await fetch(API_URL_PROD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(productosLocal[i]) });
        }
    }

    const p1 = productosLocal[index];
    const p2 = productosLocal[index + direccion];

    // Intercambio de orden
    const temp = p1.orden;
    p1.orden = p2.orden;
    p2.orden = temp;

    // Guardar los dos productos alterados
    await fetch(API_URL_PROD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p1) });
    await fetch(API_URL_PROD, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p2) });

    cargarProductos();
}

function cargarEnFormulario(id) {
    const p = productosLocal.find(x => x.id === id);
    document.getElementById('productoId').value = p.id;
    document.getElementById('productoOrden').value = p.orden; // Mantiene su orden al editar
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('categoria').value = p.categoria;
    document.getElementById('precioBase').value = p.precioBase;
    document.getElementById('stock').value = p.stock; 
    document.getElementById('aplicaFeria').checked = p.aplicaFeria;
    document.getElementById('btnGuardar').innerText = "Actualizar Producto";
}

function limpiarFormularioAdmin() {
    document.getElementById('productoId').value = '';
    document.getElementById('productoOrden').value = '';
    document.getElementById('nombre').value = '';
    document.getElementById('categoria').value = '';
    document.getElementById('precioBase').value = '';
    document.getElementById('stock').value = '';
    document.getElementById('aplicaFeria').checked = false;
    document.getElementById('btnGuardar').innerText = "Guardar Producto";
}

async function guardarProducto() {
    const id = document.getElementById('productoId').value;
    const ordenPrevio = document.getElementById('productoOrden').value;
    
    // Si es nuevo, le damos el mayor orden + 10 para que quede al final
    let nuevoOrden = parseInt(ordenPrevio);
    if(isNaN(nuevoOrden)) {
        const maxOrden = productosLocal.length > 0 ? Math.max(...productosLocal.map(p => p.orden || 0)) : 0;
        nuevoOrden = maxOrden + 10;
    }

    const producto = {
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        precioBase: parseFloat(document.getElementById('precioBase').value),
        stock: parseInt(document.getElementById('stock').value),
        aplicaFeria: document.getElementById('aplicaFeria').checked,
        orden: nuevoOrden
    };
    
    if(!producto.nombre || isNaN(producto.precioBase) || isNaN(producto.stock)) {
        mostrarAlerta("Por favor completa los datos básicos del producto.", "error"); return;
    }

    if (id) producto.id = id;

    await fetch(API_URL_PROD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(producto)
    });
    
    mostrarAlerta(id ? "Producto actualizado correctamente." : "Producto añadido al inventario.");
    limpiarFormularioAdmin();
    cargarProductos(); 
}

// ==========================================
// 3. FERIADOS
// ==========================================
async function cargarFeriados() {
    try {
        const res = await fetch(API_URL_FERIADO);
        const feriados = await res.json();
        const select = document.getElementById('estrategiaVenta');
        select.innerHTML = '<option value="0">Jornada Normal</option>';
        feriados.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id; 
            opt.innerText = `FERIADO: ${f.nombre} (-${f.porcentajeDescuento}%)`;
            select.appendChild(opt);
        });
    } catch (e) { console.error(e); }
}

async function crearFeriado() {
    const nombre = document.getElementById('nombreFeriadoNuevo').value;
    const porcentajeDescuento = parseFloat(document.getElementById('porcentajeDescuentoFeriado').value) || 0;
    if (!nombre) { mostrarAlerta("Escribe un nombre para el feriado.", "error"); return; }
    
    await fetch(API_URL_FERIADO, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ nombre, activo: true, porcentajeDescuento })
    });
    
    document.getElementById('nombreFeriadoNuevo').value = '';
    document.getElementById('porcentajeDescuentoFeriado').value = '';
    mostrarAlerta(`Feriado "${nombre}" guardado con éxito.`);
    cargarFeriados();
}

// ==========================================
// 4. CARRITO DE COMPRAS Y ESTADO VISUAL
// ==========================================
async function agregarAlCarrito(id) {
    const cantidadPedida = parseInt(document.getElementById(`qty_${id}`).value);
    if (!cantidadPedida || cantidadPedida < 1) { mostrarAlerta("Cantidad inválida.", "error"); return; }

    const productoLocal = productosLocal.find(p => p.id === id);
    if (cantidadPedida > productoLocal.stock) { mostrarAlerta(`Stock insuficiente. Quedan ${productoLocal.stock}.`, "error"); return; }

    productoLocal.stock -= cantidadPedida;

    const feriadoId = document.getElementById('estrategiaVenta').value;
    const res = await fetch(`${API_URL_PROD}/${id}/precio?feriadoId=${feriadoId}`);
    const precioFinal = await res.json();

    const itemExistente = carrito.find(i => i.id === id);
    if (itemExistente) {
        itemExistente.cantidad += cantidadPedida;
        itemExistente.subtotal = itemExistente.cantidad * precioFinal;
    } else {
        carrito.push({ id: productoLocal.id, nombre: productoLocal.nombre, precio: precioFinal, cantidad: cantidadPedida, subtotal: cantidadPedida * precioFinal });
    }
    
    document.getElementById(`qty_${id}`).value = 1;
    mostrarAlerta(`${cantidadPedida} x ${productoLocal.nombre} añadido.`, "info");
    
    renderizarCatalogo(); 
    renderizarCarrito();  
}

async function actualizarPreciosCarrito() {
    const feriadoId = document.getElementById('estrategiaVenta').value;
    for (let item of carrito) {
        const res = await fetch(`${API_URL_PROD}/${item.id}/precio?feriadoId=${feriadoId}`);
        const precioActualizado = await res.json();
        item.precio = precioActualizado;
        item.subtotal = item.cantidad * precioActualizado;
    }
    renderizarCarrito();
    if(feriadoId !== "0") mostrarAlerta("Jornada Feriada activada.", "info");
    else mostrarAlerta("Jornada Normal activada.", "info");
}

function renderizarCarrito() {
    const cuerpo = document.getElementById('cuerpoCarrito');
    cuerpo.innerHTML = '';
    let total = 0;
    carrito.forEach(i => {
        total += i.subtotal;
        cuerpo.innerHTML += `<tr><td>${i.cantidad}</td><td>${i.nombre} <br><small>($${i.precio.toFixed(2)} c/u)</small></td><td>$${i.subtotal.toFixed(2)}</td><td><button class="btn-small btn-danger" onclick="removerDelCarrito(${i.id})">🗑️</button></td></tr>`;
    });
    document.getElementById('totalVenta').innerText = total.toFixed(2);
}

function removerDelCarrito(id) {
    const itemEnCarrito = carrito.find(i => i.id === id);
    if(itemEnCarrito) {
        const productoLocal = productosLocal.find(p => p.id === id);
        if(productoLocal) productoLocal.stock += itemEnCarrito.cantidad;
        mostrarAlerta(`${itemEnCarrito.nombre} removido del carrito.`, "info");
    }
    carrito = carrito.filter(i => i.id !== id);
    renderizarCatalogo();
    renderizarCarrito();
}

function limpiarCarrito() {
    if(carrito.length === 0) return;
    carrito.forEach(item => {
        const productoLocal = productosLocal.find(p => p.id === item.id);
        if(productoLocal) productoLocal.stock += item.cantidad;
    });
    carrito = [];
    renderizarCatalogo();
    renderizarCarrito();
    mostrarAlerta("Venta anulada. Inventario restaurado.", "info");
}

// ==========================================
// 5. PDF Y TRANSACCIÓN FINAL
// ==========================================
function generarFacturaPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const vendedor = JSON.parse(localStorage.getItem('usuarioActivo')).username;

    doc.setFontSize(18); doc.setTextColor(46, 125, 50);
    doc.text("MERCADO REGIONAL LA PLAZA CENTRAL", 105, 20, null, null, "center");
    doc.setFontSize(10); doc.setTextColor(50);
    doc.text(`Cajero: ${vendedor} | Fecha: ${new Date().toLocaleString()}`, 14, 35);
    
    const comboFeria = document.getElementById('estrategiaVenta');
    const textoJornada = comboFeria.options[comboFeria.selectedIndex].text;
    doc.text(`Tipo de Jornada: ${textoJornada}`, 14, 42);

    const filas = carrito.map(i => [i.cantidad, i.nombre, `$${i.precio.toFixed(2)}`, `$${i.subtotal.toFixed(2)}`]);
    doc.autoTable({ startY: 50, head: [["Cant.", "Producto", "P. Unit", "Subtotal"]], body: filas, theme: 'striped', headStyles: { fillColor: [46, 125, 50] } });
    doc.setFontSize(14); doc.setTextColor(0);
    doc.text(`TOTAL FACTURADO: $ ${document.getElementById('totalVenta').innerText}`, 14, doc.lastAutoTable.finalY + 15);
    doc.save(`Factura_MRPC_${Date.now()}.pdf`);
}

async function procesarTransaccion() {
    if (carrito.length === 0) { mostrarAlerta("El carrito está vacío.", "error"); return; }
    generarFacturaPDF();
    
    for (let item of carrito) {
        const res = await fetch(API_URL_PROD);
        const productosDB = await res.json();
        const p = productosDB.find(x => x.id === item.id);
        if (p) {
            p.stock -= item.cantidad; 
            await fetch(API_URL_PROD, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(p) });
        }
    }
    mostrarAlerta("¡Transacción Exitosa! Factura generada y stock actualizado.");
    carrito = []; 
    cargarProductos(); 
    renderizarCarrito();
}

window.onload = () => { verificarSesion(); cargarProductos(); cargarFeriados(); };