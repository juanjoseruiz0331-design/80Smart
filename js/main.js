'use strict';
/* ============================================================
   main.js · Portal público de 80 SMART (inicio y contacto)
   1. Menú en celulares
   2. Línea bajo la cabecera al desplazarse
   3. Tiquete de 80 mm que se imprime al cargar la portada
   4. Validación del formulario de contacto
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  activarMenu();
  activarCabecera();
  activarTiquete();
  validarContacto();
});

/* ---------- 1. Menú en celulares ---------- */
function activarMenu() {
  const boton = document.getElementById('menuToggle');
  const menu = document.getElementById('menuPrincipal');
  if (!boton || !menu) return;

  function cerrar() {
    menu.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
  }
  boton.addEventListener('click', function () {
    const abierto = menu.classList.toggle('abierto');
    boton.setAttribute('aria-expanded', String(abierto));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) cerrar();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cerrar();
  });
}

/* ---------- 2. Cabecera ---------- */
function activarCabecera() {
  const cabecera = document.getElementById('cabecera');
  if (!cabecera) return;
  const revisar = function () {
    cabecera.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', revisar, { passive: true });
  revisar();
}

/* ---------- 3. Tiquete de 80 mm ---------- */
function activarTiquete() {
  const impresora = document.getElementById('impresora');
  if (!impresora) return;

  // Fecha y hora reales en el encabezado del tiquete
  const fecha = document.getElementById('tiqueteFecha');
  if (fecha) {
    const ahora = new Date();
    const dd = String(ahora.getDate()).padStart(2, '0');
    const mm = String(ahora.getMonth() + 1).padStart(2, '0');
    const hh = String(ahora.getHours()).padStart(2, '0');
    const mi = String(ahora.getMinutes()).padStart(2, '0');
    fecha.textContent = 'Caja 2 · ' + dd + '/' + mm + '/' + ahora.getFullYear() + ' ' + hh + ':' + mi;
  }

  const sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function imprimir() {
    if (sinMovimiento) return;
    impresora.classList.remove('printing');
    void impresora.offsetWidth; // reinicia la animación
    impresora.classList.add('printing');
  }

  imprimir();
  const boton = document.getElementById('reimprimir');
  if (boton) {
    if (sinMovimiento) boton.hidden = true;
    boton.addEventListener('click', imprimir);
  }
}

/* ---------- 4. Formulario de contacto ---------- */
const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function marcarCampo(idCampo, idError, texto) {
  const campo = document.getElementById(idCampo);
  const error = document.getElementById(idError);
  if (error) error.textContent = texto;
  if (campo) {
    if (texto) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
  }
  return !texto;
}

function mostrarEstadoFormulario(idElemento, texto, tipo) {
  const caja = document.getElementById(idElemento);
  if (!caja) return;
  caja.textContent = texto;
  caja.className = 'mensaje-form ' + tipo;
}

function validarContacto() {
  const formulario = document.getElementById('formContacto');
  if (!formulario) return;

  formulario.addEventListener('submit', function (e) {
    e.preventDefault();
    const valor = function (id) {
      const el = document.getElementById(id);
      return el ? el.value.trim() : '';
    };
    const nombre = valor('nombreContacto');
    const correo = valor('correoContacto');
    const asunto = valor('asuntoContacto');
    const mensaje = valor('mensajeContactoTxt');

    const resultados = [
      marcarCampo('nombreContacto', 'errorNombreContacto', nombre.length < 3 ? 'Escriba su nombre completo.' : ''),
      marcarCampo('correoContacto', 'errorCorreoContacto', !patronCorreo.test(correo) ? 'Escriba un correo con @ y dominio, por ejemplo nombre@correo.com.' : ''),
      marcarCampo('asuntoContacto', 'errorAsuntoContacto', !asunto ? 'Seleccione el motivo.' : ''),
      marcarCampo('mensajeContactoTxt', 'errorMensajeContacto', mensaje.length < 10 ? 'El mensaje necesita al menos 10 caracteres.' : ''),
    ];

    if (resultados.every(Boolean)) {
      mostrarEstadoFormulario('mensajeContacto', 'Mensaje enviado. Le responderemos a ' + correo + '.', 'exito');
      formulario.reset();
    } else {
      mostrarEstadoFormulario('mensajeContacto', 'Revise los campos marcados.', 'error');
      const primero = formulario.querySelector('[aria-invalid="true"]');
      if (primero) primero.focus();
    }
  });
}
