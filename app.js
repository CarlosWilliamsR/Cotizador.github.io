// Referencias al DOM
const formulario = document.querySelector('#formulario');
const resultadoDiv = document.querySelector('#resultado');

const criptomonedas = {
    BTC: 'bitcoin',
    ETH: 'ethereum',
    SOL: 'solana',
    USDT: 'tether'
};

// Listeners
document.addEventListener('DOMContentLoaded', () => {
    formulario.addEventListener('submit', validarFormulario);
});

// Funciones
function validarFormulario(e) {
    e.preventDefault();

    const moneda = document.querySelector('#moneda').value;
    const criptomoneda = document.querySelector('#criptomoneda').value;
    const monto = parseFloat(document.querySelector('#monto').value);

    if (!moneda || !criptomoneda || !Number.isFinite(monto) || monto <= 0) {
        mostrarAlerta('Ambos campos y el monto son obligatorios');
        return;
    }

    consultarAPI(moneda, criptomoneda, monto);
}

function mostrarAlerta(mensaje) {
    const existeAlerta = document.querySelector('.alerta');

    if (existeAlerta) {
        existeAlerta.textContent = mensaje;
        return;
    }

    const divMensaje = document.createElement('div');
    divMensaje.classList.add('alerta');
    divMensaje.textContent = mensaje;

    formulario.insertBefore(divMensaje, formulario.children[0]);

    setTimeout(() => {
        divMensaje.remove();
    }, 3000);
}

function mostrarEstado(mensaje) {
    limpiarHTML();
    resultadoDiv.innerHTML = `<p class="estado-carga">${mensaje}</p>`;
}

function formatearMoneda(valor, moneda) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: moneda,
        maximumFractionDigits: 8
    }).format(valor);
}

async function consultarAPI(moneda, criptomoneda, monto) {
    mostrarEstado('Consultando cotización...');

    const idCripto = criptomonedas[criptomoneda];
    if (!idCripto) {
        limpiarHTML();
        mostrarAlerta('La criptomoneda seleccionada no es válida');
        return;
    }

    const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${moneda.toLowerCase()}&ids=${idCripto}&price_change_percentage=24h`;

    try {
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error(`Respuesta HTTP ${respuesta.status}`);
        }

        const resultado = await respuesta.json();
        const datosCripto = Array.isArray(resultado) ? resultado[0] : null;

        if (!datosCripto) {
            throw new Error('La API no devolvió datos para la selección actual');
        }

        mostrarCotizacionHTML(datosCripto, monto, criptomoneda, moneda);
    } catch (error) {
        console.error('Error al consultar la API:', error);
        limpiarHTML();
        mostrarAlerta('Hubo un error al consultar los precios');
    }
}

function mostrarCotizacionHTML(datos, montoOriginal, criptoNombre, moneda) {
    limpiarHTML();

    const precioActual = Number(datos.current_price);

    if (!Number.isFinite(precioActual) || precioActual <= 0) {
        mostrarAlerta('No se pudo calcular la cotización');
        return;
    }

    const puedeComprar = (montoOriginal / precioActual).toFixed(4);

    const template = `
        <div class="resultado-grid">
            <p>El precio es: <span>${formatearMoneda(datos.current_price, moneda)}</span></p>
            <p class="comprar-txt">Puede comprar: ${puedeComprar} ${criptoNombre}</p>
        </div>
    `;

    resultadoDiv.innerHTML = template;
}

function limpiarHTML() {
    while (resultadoDiv.firstChild) {
        resultadoDiv.removeChild(resultadoDiv.firstChild);
    }
}
