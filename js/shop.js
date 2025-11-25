document.addEventListener('DOMContentLoaded', () => {

    /* ================================
    MENU HAMBURGUESA
    ================================= */
    const btnMenu = document.getElementById("btn-menu");
    const menuMobile = document.getElementById("menu-mobile");

    btnMenu.addEventListener("click", () => {
        menuMobile.classList.toggle("active");
    });

    /* ================================
       CARRITO
    =============================== */
    const listaCarrito = document.querySelector('#lista-carrito');
    if (listaCarrito) {
        mostrarCarrito();
        listaCarrito.addEventListener('click', manejarEventoCarrito);
        const btnVaciar = document.querySelector('#btn-vaciar-carrito');
        if (btnVaciar) btnVaciar.addEventListener('click', vaciarCarrito);
    }

    document.querySelectorAll('.btn-agregar').forEach(boton => {
        boton.addEventListener('click', agregarProductoAlCarrito);
    });

    const btnCheckout = document.querySelector('#btn-checkout');
    if (btnCheckout) {
        btnCheckout.addEventListener('click', (e) => {
            e.preventDefault();
            const carrito = obtenerCarritoDeStorage();
            if (!carrito || carrito.length === 0) {
                alert('El carrito está vacío.');
                return;
            }
            if (confirm(`Total: $${calcularTotal(carrito).toFixed(2)}\n\nConfirmar compra?`)) {
                alert('Compra finalizada. Gracias por su compra.');
                vaciarCarrito();
            }
        });
    }

    actualizarContadorCarrito();

    /* ================================
       INICIALIZAR HEADER USUARIO
    =============================== */
    inicializarUsuarioHeader();

    /* ================================
       REGISTRO
    =============================== */
    const formRegistro = document.querySelector('#form-registro');
    if (formRegistro) {
        formRegistro.addEventListener('submit', e => {
            e.preventDefault();

            const nombre = formRegistro.nombre?.value.trim() || '';
            const email = formRegistro.email?.value.trim() || '';
            const password = formRegistro.password?.value || '';
            const confirm = formRegistro.confirm_password?.value || '';
            const mensaje = document.querySelector('#registro-mensaje');

            // Validaciones básicas
            if (!nombre) {
                mensaje.textContent = 'Ingrese su nombre completo';
                mensaje.style.color = 'red';
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                mensaje.textContent = 'Ingrese un correo válido';
                mensaje.style.color = 'red';
                return;
            }
            if (password.length < 6) {
                mensaje.textContent = 'La contraseña debe tener al menos 6 caracteres';
                mensaje.style.color = 'red';
                return;
            }
            if (password !== confirm) {
                mensaje.textContent = 'Las contraseñas no coinciden';
                mensaje.style.color = 'red';
                return;
            }

            let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
            if (usuarios.some(u => u.email === email)) {
                mensaje.textContent = 'Este correo ya está registrado';
                mensaje.style.color = 'red';
                return;
            }

            usuarios.push({ nombre, email, password });
            localStorage.setItem('usuarios', JSON.stringify(usuarios));
            localStorage.setItem('usuarioLogueado', email);
            localStorage.setItem('usuarioLogueadoNombre', nombre);

            mensaje.textContent = 'Registro exitoso';
            mensaje.style.color = 'green';
            formRegistro.reset();

            inicializarUsuarioHeader();

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 800);
        });
    }

    /* ================================
       LOGIN
    =============================== */
    const formLogin = document.querySelector('#form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', e => {
            e.preventDefault();
            const email = formLogin.email?.value.trim() || '';
            const password = formLogin.password?.value || '';
            const mensaje = document.querySelector('#login-mensaje');

            const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
            const usuario = usuarios.find(u => u.email === email && u.password === password);

            if (!usuario) {
                mensaje.textContent = 'Correo o contraseña incorrectos';
                mensaje.style.color = 'red';
                return;
            }

            localStorage.setItem('usuarioLogueado', email);
            localStorage.setItem('usuarioLogueadoNombre', usuario.nombre || email);
            mensaje.textContent = 'Login exitoso';
            mensaje.style.color = 'green';

            inicializarUsuarioHeader();

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 800);
        });
    }
});

/* ================================
   FUNCIONES CARRITO
================================ */
function agregarProductoAlCarrito(e) {
    e.preventDefault();
    const boton = e.target.closest('.btn-agregar') || e.target;
    const producto = {
        id: String(boton.dataset.id),
        nombre: boton.dataset.nombre,
        precio: parseFloat(boton.dataset.precio),
        imagen: boton.dataset.image || 'imagenes/no-image.png',
        cantidad: 1
    };

    const carrito = obtenerCarritoDeStorage();
    const prodExistente = carrito.find(p => p.id === producto.id);
    if (prodExistente) prodExistente.cantidad++;
    else carrito.push(producto);

    guardarCarritoEnStorage(carrito);
    mostrarAviso('Producto agregado al carrito');
    mostrarCarrito();
    actualizarContadorCarrito();
}

function manejarEventoCarrito(e) {
    const boton = e.target.closest('button');
    if (!boton) return;
    const id = String(boton.dataset.id);
    if (boton.classList.contains('btn-aumentar')) aumentarCantidad(id);
    else if (boton.classList.contains('btn-disminuir')) disminuirCantidad(id);
    else if (boton.classList.contains('btn-eliminar-producto')) eliminarProducto(id);
}

function aumentarCantidad(id) {
    const carrito = obtenerCarritoDeStorage();
    const prod = carrito.find(p => p.id === id);
    if (!prod) return;
    prod.cantidad++;
    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
    actualizarContadorCarrito();
}

function disminuirCantidad(id) {
    let carrito = obtenerCarritoDeStorage();
    const prod = carrito.find(p => p.id === id);
    if (!prod) return;

    prod.cantidad--;

    if (prod.cantidad <= 0) {
        carrito = carrito.filter(p => p.id !== id);
    }

    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
    actualizarContadorCarrito();
}

function eliminarProducto(id, preguntar = true) {
    if (preguntar && !confirm('¿Eliminar este producto?')) return;

    let carrito = obtenerCarritoDeStorage();
    carrito = carrito.filter(p => p.id !== id);

    guardarCarritoEnStorage(carrito);
    mostrarCarrito();
    actualizarContadorCarrito();
}

function vaciarCarrito() {
    if (!confirm('¿Vaciar todo el carrito?')) return;
    localStorage.removeItem('carrito');
    mostrarCarrito();
    actualizarContadorCarrito();
}

function mostrarCarrito() {
    const carrito = obtenerCarritoDeStorage();
    const tbody = document.querySelector('#lista-carrito tbody');
    const totalElement = document.querySelector('#total-carrito');
    const carritoVacio = document.querySelector('#carrito-vacio');
    const carritoTotalContenedor = document.querySelector('#carrito-total-contenedor');
    const btnCheckout = document.querySelector('#btn-checkout');

    if (!tbody || !totalElement) return;
    tbody.innerHTML = '';

    if (!carrito || carrito.length === 0) {
        if (carritoVacio) carritoVacio.style.display = 'block';
        if (carritoTotalContenedor) carritoTotalContenedor.style.display = 'none';
        if (btnCheckout) btnCheckout.disabled = true;
        actualizarContadorCarrito();
        return;
    } else {
        if (carritoVacio) carritoVacio.style.display = 'none';
        if (carritoTotalContenedor) carritoTotalContenedor.style.display = 'flex';
        if (btnCheckout) btnCheckout.disabled = false;
    }

    let total = 0;
    carrito.forEach(p => {
        const subtotal = p.precio * p.cantidad;
        total += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td><img src="${p.imagen}" width="80" alt="${p.nombre}"></td>
            <td>${p.nombre}</td>
            <td>$${p.precio.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-outline-secondary btn-disminuir" data-id="${p.id}" aria-label="Disminuir cantidad de ${p.nombre}">-</button>
                <span class="mx-2 fw-bold" aria-live="polite">${p.cantidad}</span>
                <button class="btn btn-sm btn-outline-secondary btn-aumentar" data-id="${p.id}" aria-label="Aumentar cantidad de ${p.nombre}">+</button>
            </td>
            <td>$${subtotal.toFixed(2)}</td>
            <td><button class="btn btn-danger btn-sm btn-eliminar-producto" data-id="${p.id}" aria-label="Eliminar ${p.nombre}">Eliminar</button></td>
        `;
        tbody.appendChild(fila);
    });
    totalElement.textContent = `Total: $${total.toFixed(2)}`;
    actualizarContadorCarrito();
}

/* ================================
   FUNCIONES AUXILIARES
================================ */
function obtenerCarritoDeStorage() {
    try {
        return JSON.parse(localStorage.getItem('carrito')) || [];
    } catch {
        return [];
    }
}

function guardarCarritoEnStorage(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function actualizarContadorCarrito() {
    const carrito = obtenerCarritoDeStorage();
    const total = carrito.reduce((acc, p) => acc + p.cantidad, 0);

    const desktop = document.querySelector('#carrito-contador');
    const mobile = document.querySelector('#carrito-contador-mobile');

    [desktop, mobile].forEach(el => {
        if (!el) return;
        el.textContent = total;
        if (total > 0) el.classList.remove('visually-hidden', 'd-none');
        else el.classList.add('visually-hidden', 'd-none');
    });
}

function mostrarAviso(texto) {
    const existing = document.querySelector('.alert--temp-js');
    if (existing) existing.remove();

    const aviso = document.createElement('div');
    aviso.className = 'alert alert-success position-fixed top-0 end-0 m-3 alert--temp-js';
    aviso.style.zIndex = 2000;
    aviso.textContent = texto;
    document.body.appendChild(aviso);
    setTimeout(() => aviso.remove(), 2000);
}

function calcularTotal(carrito) {
    return carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
}

/* ================================
   FUNCIONES USUARIO / HEADER
================================ */
function inicializarUsuarioHeader() {
    const usuarioEmail = localStorage.getItem('usuarioLogueado');
    const usuarioNombre = localStorage.getItem('usuarioLogueadoNombre');
    const headerUsuario = document.querySelector('#usuario-logueado');
    const btnLogout = document.querySelector('#btn-logout');

    if (headerUsuario) {
        if (usuarioNombre) {
            headerUsuario.textContent = `Bienvenido, ${usuarioNombre}`;
            headerUsuario.classList.remove('d-none');
        } else if (usuarioEmail) {
            headerUsuario.textContent = `Bienvenido, ${usuarioEmail}`;
            headerUsuario.classList.remove('d-none');
        } else {
            headerUsuario.classList.add('d-none');
        }
    }

    if (btnLogout) {
        if (usuarioEmail) btnLogout.classList.remove('d-none');
        else btnLogout.classList.add('d-none');

        btnLogout.onclick = () => {
            localStorage.removeItem('usuarioLogueado');
            localStorage.removeItem('usuarioLogueadoNombre');
            inicializarUsuarioHeader();
            window.location.href = 'index.html';
        };
    }
}
