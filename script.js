// Espera a que todo el contenido de la página se cargue antes de ejecutar el script
document.addEventListener('DOMContentLoaded', () => {

    // --- REFERENCIAS A ELEMENTOS DEL DOM ---
    // Calculadora de Intervalo
    const fechaAInput = document.getElementById('fechaA');
    const fechaBInput = document.getElementById('fechaB');
    const calcularBtn = document.getElementById('calcularBtn');
    const resultadoTotalDiasEl = document.getElementById('resultadoTotalDias');
    const resultadoDetalladoEl = document.getElementById('resultadoDetallado');
    const bisiestoAEl = document.getElementById('bisiestoA');
    const bisiestoBEl = document.getElementById('bisiestoB');
    const todayBtns = document.querySelectorAll('.today-btn');
    const diaSemanaAEl = document.getElementById('diaSemanaA');
    const diaSemanaBEl = document.getElementById('diaSemanaB');

    // Calculadora de Suma/Resta
    const fechaBaseInput = document.getElementById('fechaBase');
    const diasOperacionInput = document.getElementById('diasOperacion');
    const sumarBtn = document.getElementById('sumarBtn');
    const restarBtn = document.getElementById('restarBtn');
    const resultadoOperacionEl = document.getElementById('resultadoOperacion');
    
    // --- FUNCIONES AUXILIARES ---

    /**
     * Comprueba si un año es bisiesto.
     * @param {number} year El año a comprobar.
     * @returns {boolean} True si es bisiesto, false si no.
     */
    const esBisiesto = (year) => {
        return ((year % 4 === 0) && (year % 100 !== 0)) || (year % 400 === 0);
    };

    /**
     * Formatea un objeto Date a un string YYYY-MM-DD.
     * @param {Date} date El objeto Date a formatear.
     * @returns {string} La fecha en formato YYYY-MM-DD.
     */
    const formatToYMD = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    /**
     * Actualiza el texto informativo sobre si el año es bisiesto.
     * @param {HTMLInputElement} inputEl El input de la fecha.
     * @param {HTMLElement} infoEl El elemento donde se mostrará la información.
     */
    const actualizarInfoBisiesto = (inputEl, infoEl) => {
        if (!inputEl.value) {
            infoEl.textContent = '';
            return;
        }
        // Usamos getUTCFullYear para evitar problemas con la zona horaria al crear la fecha
        const year = new Date(inputEl.value).getUTCFullYear();
        if (esBisiesto(year)) {
            infoEl.textContent = `El año ${year} es bisiesto.`;
            infoEl.style.color = '#17a2b8';
        } else {
            infoEl.textContent = `El año ${year} no es bisiesto.`;
            infoEl.style.color = '#6c757d';
        }
    };

    /**
     * Actualiza el texto informativo sobre el día de la semana.
     * @param {HTMLInputElement} inputEl El input de la fecha.
     * @param {HTMLElement} infoEl El elemento donde se mostrará la información.
     */
    const actualizarInfoDiaSemana = (inputEl, infoEl) => {
        if (!inputEl.value) {
            infoEl.textContent = '';
            return;
        }
        const fecha = new Date(inputEl.value + 'T00:00:00');
        const diaSemana = fecha.toLocaleDateString('es-ES', { weekday: 'long' });
        infoEl.textContent = diaSemana.charAt(0).toUpperCase() + diaSemana.slice(1);
        infoEl.style.color = '#007bff';
    };

    // --- INICIALIZACIÓN ---
    // Establecer fecha de hoy en la calculadora de suma/resta por defecto
    fechaBaseInput.value = formatToYMD(new Date());

    // --- LÓGICA PRINCIPAL Y EVENTOS ---

    // 1. Lógica del botón "Calcular Intervalo"
    calcularBtn.addEventListener('click', () => {
        const valorFechaA = fechaAInput.value;
        const valorFechaB = fechaBInput.value;

        if (!valorFechaA || !valorFechaB) {
            resultadoTotalDiasEl.textContent = 'Por favor, selecciona ambas fechas.';
            resultadoTotalDiasEl.style.color = '#dc3545';
            resultadoDetalladoEl.textContent = '';
            return;
        }

        // Se añade 'T00:00:00' para que se interprete como hora local y no UTC
        let fechaInicio = new Date(valorFechaA + 'T00:00:00');
        let fechaFin = new Date(valorFechaB + 'T00:00:00');

        // Asegurarse de que la fecha de inicio sea la más temprana
        if (fechaInicio > fechaFin) {
            [fechaInicio, fechaFin] = [fechaFin, fechaInicio]; // Intercambiar fechas
        }

        // Cálculo 1: Total de días exactos (usando UTC para precisión)
        const utc1 = Date.UTC(fechaInicio.getFullYear(), fechaInicio.getMonth(), fechaInicio.getDate());
        const utc2 = Date.UTC(fechaFin.getFullYear(), fechaFin.getMonth(), fechaFin.getDate());
        const milisegundosPorDia = 1000 * 60 * 60 * 24;
        const diferenciaEnDias = Math.floor((utc2 - utc1) / milisegundosPorDia);

        // Cálculo 2: Desglose en años, meses y días
        let años = fechaFin.getFullYear() - fechaInicio.getFullYear();
        let meses = fechaFin.getMonth() - fechaInicio.getMonth();
        let dias = fechaFin.getDate() - fechaInicio.getDate();

        if (dias < 0) {
            meses--;
            // Obtener los días del mes anterior a la fecha de fin
            const diasEnMesAnterior = new Date(fechaFin.getFullYear(), fechaFin.getMonth(), 0).getDate();
            dias += diasEnMesAnterior;
        }
        if (meses < 0) {
            años--;
            meses += 12;
        }

        // Mostrar resultados
        resultadoTotalDiasEl.style.color = '#28a745';
        resultadoTotalDiasEl.textContent = `Diferencia total: ${diferenciaEnDias} día${diferenciaEnDias !== 1 ? 's' : ''}.`;

        const partes = [];
        if (años > 0) partes.push(`${años} año${años > 1 ? 's' : ''}`);
        if (meses > 0) partes.push(`${meses} mes${meses > 1 ? 'es' : ''}`);
        if (dias > 0) partes.push(`${dias} día${dias > 1 ? 's' : ''}`);

        if (partes.length === 0 && diferenciaEnDias === 0) {
            resultadoDetalladoEl.textContent = 'Las fechas son las mismas.';
        } else {
            resultadoDetalladoEl.textContent = 'Equivale a: ' + partes.join(', ');
        }
    });

    // 2. Lógica para los botones "Hoy"
    todayBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetInputId = btn.dataset.target;
            const targetInput = document.getElementById(targetInputId);
            if (targetInput) {
                targetInput.value = formatToYMD(new Date());
                targetInput.dispatchEvent(new Event('input')); // Dispara el evento para actualizar info de año bisiesto
            }
        });
    });

    // 3. Lógica para actualizar la información de las fechas en tiempo real
    fechaAInput.addEventListener('input', () => {
        actualizarInfoBisiesto(fechaAInput, bisiestoAEl);
        actualizarInfoDiaSemana(fechaAInput, diaSemanaAEl);
    });
    fechaBInput.addEventListener('input', () => {
        actualizarInfoBisiesto(fechaBInput, bisiestoBEl);
        actualizarInfoDiaSemana(fechaBInput, diaSemanaBEl);
    });

    // 4. Lógica para la calculadora de Suma/Resta
    const calcularOperacion = (signo) => {
        const fechaBaseValor = fechaBaseInput.value;
        const dias = parseInt(diasOperacionInput.value, 10);

        if (!fechaBaseValor || isNaN(dias) || dias < 0) {
            resultadoOperacionEl.textContent = 'Por favor, selecciona una fecha y un número de días válido.';
            resultadoOperacionEl.style.color = '#dc3545';
            return;
        }

        const fechaBase = new Date(fechaBaseValor + 'T00:00:00');
        fechaBase.setDate(fechaBase.getDate() + (dias * signo));

        const fechaResultadoFormateada = formatToYMD(fechaBase);
        const diaSemanaResultado = fechaBase.toLocaleDateString('es-ES', { weekday: 'long' });

        resultadoOperacionEl.style.color = '#28a745';
        resultadoOperacionEl.textContent = `Resultado: ${fechaResultadoFormateada} (${diaSemanaResultado})`;
    };

    sumarBtn.addEventListener('click', () => calcularOperacion(1));
    restarBtn.addEventListener('click', () => calcularOperacion(-1));

    // Disparar eventos al cargar para inicializar la info de los inputs que tengan valor
    fechaAInput.dispatchEvent(new Event('input'));
    fechaBInput.dispatchEvent(new Event('input'));
});
