import { requireAuth } from '../shared/auth.js';
import { formatCurrency, generateOrderCode, showAlert } from '../shared/utils.js';
import { getConfiguracion, incrementCorrelativo, registrarPedido } from '../shared/db.js';

requireAuth('cajera');

// Prevenir que el navegador restaure el estado bloqueado usando el botón "Atrás" (bfcache)
window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        window.location.reload();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    // Recuperar borrador de sessionStorage
    const pedidoBorradorStr = sessionStorage.getItem('pedidoBorrador');
    if (!pedidoBorradorStr) {
        window.location.href = 'registrar-pedido.html';
        return;
    }
    const pedido = JSON.parse(pedidoBorradorStr);

    const totalSpan = document.getElementById('resumen-total');
    const productosDiv = document.getElementById('resumen-productos');
    const modalidadSpan = document.getElementById('resumen-modalidad');
    
    // UI Comprobante
    const radiosTipo = document.getElementsByName('tipo-comprobante');
    const panelBoleta = document.getElementById('panel-boleta');
    const panelFactura = document.getElementById('panel-factura');
    
    // Boleta
    const tipoBoletaSelect = document.getElementById('tipo-boleta');
    const boletaMontoAviso = document.getElementById('boleta-monto-aviso');
    const panelIdentificacionBoleta = document.getElementById('panel-identificacion-boleta');
    const tipoDocumentoBoleta = document.getElementById('tipo-documento-boleta');
    const panelDni = document.getElementById('panel-dni');
    const panelNombreDni = document.getElementById('panel-nombre-dni');
    const labelDocCliente = document.getElementById('label-doc-cliente');
    const dniInput = document.getElementById('dni-cliente');
    const btnBuscarDni = document.getElementById('btn-buscar-dni');
    const docHint = document.getElementById('doc-hint');
    const nombreInput = document.getElementById('nombre-cliente');
    const nombreHint = document.getElementById('nombre-hint');
    const nombreCounter = document.getElementById('nombre-counter');

    // Factura
    const rucInput = document.getElementById('ruc-cliente');
    const btnBuscarRuc = document.getElementById('btn-buscar-ruc');
    const razonSocialInput = document.getElementById('razon-social');
    const domicilioFiscalInput = document.getElementById('domicilio-fiscal');

    const btnEmitir = document.getElementById('btn-emitir');

    // Inicializar UI Resumen
    totalSpan.textContent = formatCurrency(pedido.total);
    modalidadSpan.textContent = pedido.modalidadPago;
    productosDiv.innerHTML = pedido.productos.map(p => `${p.cantidad}x ${p.nombre}`).join('<br>');

    const resumenDescPago = document.getElementById('resumen-descripcion-pago');
    if (resumenDescPago && pedido.descripcionPago) {
        resumenDescPago.textContent = `Desc. pago: ${pedido.descripcionPago}`;
        resumenDescPago.style.display = 'block';
    }

    // Regla de negocio: Boleta sin identificación solo hasta S/ 700
    if (pedido.total > 700) {
        tipoBoletaSelect.querySelector('option[value="simple"]').disabled = true;
        tipoBoletaSelect.value = 'con-dni';
        if (boletaMontoAviso) boletaMontoAviso.style.display = 'block';
    }

    const API_URL = "https://script.google.com/macros/s/AKfycbz1qSEiKXX0mCb0gobd0luul4NoOE5IrpodghW02DVQMUfelDj4rOEWpZRD6kALugi8/exec";
    let ultimoDniConsultado = '';
    let consultaDniEnCurso = false;

    const DOC_CONFIG = {
        DNI: {
            codigoSunat: '1',
            labelLargo: 'DNI',
            inputLabel: 'DNI del Cliente',
            placeholder: 'Ingrese 8 dígitos',
            maxlength: 8,
            hint: 'Al ingresar los 8 dígitos se consultará automáticamente en RENIEC/SUNAT.',
            manualName: false,
            namePlaceholder: 'Se autocompletará'
        },
        CE: {
            codigoSunat: '4',
            labelLargo: 'Carné de extranjería',
            inputLabel: 'Número de Carné de Extranjería',
            placeholder: 'Ej. 001234567 o CE-123456',
            maxlength: 12,
            hint: 'Letras, números y guion (-), sin espacios. De 1 a 12 caracteres.',
            manualName: true,
            namePlaceholder: 'Ingrese apellidos y nombres tal como aparecen en el documento'
        },
        PASAPORTE: {
            codigoSunat: '7',
            labelLargo: 'Pasaporte',
            inputLabel: 'Número de Pasaporte',
            placeholder: 'Ej. AB1234567',
            maxlength: 12,
            hint: 'Solo letras y números, sin espacios ni guiones. De 1 a 12 caracteres.',
            manualName: true,
            namePlaceholder: 'Ingrese apellidos y nombres tal como aparecen en el documento'
        }
    };

    function aplicarConfigDocumentoBoleta(limpiarValores = true) {
        const tipoDoc = tipoDocumentoBoleta.value;
        const cfg = DOC_CONFIG[tipoDoc] || DOC_CONFIG.DNI;

        if (limpiarValores) {
            dniInput.value = '';
            nombreInput.value = '';
            ultimoDniConsultado = '';
        }

        labelDocCliente.textContent = cfg.inputLabel;
        dniInput.maxLength = cfg.maxlength;
        dniInput.placeholder = cfg.placeholder;
        docHint.textContent = cfg.hint;

        btnBuscarDni.style.display = cfg.manualName ? 'none' : 'inline-block';
        nombreInput.disabled = !cfg.manualName;
        nombreInput.placeholder = cfg.namePlaceholder;
        nombreHint.style.display = cfg.manualName ? 'block' : 'none';
        if (nombreCounter) nombreCounter.textContent = nombreInput.value.length;

        validarFormulario();
    }

    // Manejar Tipo de Comprobante
    Array.from(radiosTipo).forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Boleta') {
                panelBoleta.style.display = 'block';
                panelFactura.style.display = 'none';
            } else {
                panelBoleta.style.display = 'none';
                panelFactura.style.display = 'block';
            }
            validarFormulario();
        });
    });

    // Manejar Modalidad de Boleta (con o sin identificación)
    tipoBoletaSelect.addEventListener('change', (e) => {
        if (e.target.value === 'con-dni') {
            panelIdentificacionBoleta.style.display = 'block';
            panelDni.style.display = 'block';
            panelNombreDni.style.display = 'block';
        } else {
            panelIdentificacionBoleta.style.display = 'none';
            panelDni.style.display = 'none';
            panelNombreDni.style.display = 'none';
        }
        validarFormulario();
    });

    tipoDocumentoBoleta.addEventListener('change', () => {
        aplicarConfigDocumentoBoleta(true);
    });

    async function consultarDni(dni, mostrarAlertaLongitud = false) {
        if (tipoDocumentoBoleta.value !== 'DNI') return;
        if (dni.length !== 8) {
            if (mostrarAlertaLongitud) showAlert("Ingrese un DNI válido de 8 dígitos.");
            return;
        }
        if (consultaDniEnCurso) return;

        consultaDniEnCurso = true;
        ultimoDniConsultado = dni;
        btnBuscarDni.disabled = true;
        btnBuscarDni.textContent = 'Buscando...';
        nombreInput.value = '';
        validarFormulario();

        try {
            const response = await fetch(`${API_URL}?tipo=dni&numero=${dni}`);
            const data = await response.json();

            // Verificar que el usuario no haya cambiado el documento o el número mientras llegaba la respuesta
            if (tipoDocumentoBoleta.value !== 'DNI' || dniInput.value.trim() !== dni) {
                return;
            }

            if (data.error || data.message) {
                showAlert(data.error || data.message || "DNI no encontrado.");
            } else if (data.nombres) {
                nombreInput.value = `${data.nombres} ${data.apellidoPaterno} ${data.apellidoMaterno}`.trim();
                validarFormulario();
            } else {
                showAlert("DNI no encontrado.");
            }
        } catch (error) {
            console.error("Network Error:", error);
            showAlert("Error de conexión al consultar DNI.");
        } finally {
            consultaDniEnCurso = false;
            btnBuscarDni.disabled = false;
            btnBuscarDni.textContent = 'Buscar';
        }
    }

    // Búsqueda de DNI (botón manual y disparo automático al completar 8 dígitos)
    btnBuscarDni.addEventListener('click', () => {
        consultarDni(dniInput.value.trim(), true);
    });

    // Búsqueda de RUC
    btnBuscarRuc.addEventListener('click', async () => {
        const ruc = rucInput.value.trim();
        if (ruc.length !== 11) {
            showAlert("Ingrese un RUC válido de 11 dígitos.");
            return;
        }

        btnBuscarRuc.disabled = true;
        btnBuscarRuc.textContent = 'Buscando...';
        razonSocialInput.value = '';
        domicilioFiscalInput.value = '';

        try {
            const response = await fetch(`${API_URL}?tipo=ruc&numero=${ruc}`);
            const data = await response.json();

            if (data.error || data.message) {
                showAlert(data.error || data.message || "RUC no encontrado.");
            } else if (data.razonSocial) {
                // Validar estado y condición de la empresa
                if (data.estado !== 'ACTIVO') {
                    showAlert(`La empresa se encuentra en estado: ${data.estado}. No se puede emitir factura.`);
                } else if (data.condicion !== 'HABIDO') {
                    showAlert(`La empresa tiene condición: ${data.condicion}. No se puede emitir factura.`);
                } else {
                    razonSocialInput.value = data.razonSocial;
                    domicilioFiscalInput.value = data.direccion || 'Sin dirección registrada';
                    validarFormulario();
                }
            } else {
                showAlert("RUC no encontrado.");
            }
        } catch (error) {
            console.error("Network Error:", error);
            showAlert("Error de conexión al consultar RUC.");
        } finally {
            btnBuscarRuc.disabled = false;
            btnBuscarRuc.textContent = 'Buscar';
        }
    });

    function validarFormulario() {
        const tipoComprobante = document.querySelector('input[name="tipo-comprobante"]:checked').value;
        let valido = false;

        if (tipoComprobante === 'Boleta') {
            if (tipoBoletaSelect.value === 'simple') {
                valido = pedido.total <= 700;
            } else {
                const tipoDoc = tipoDocumentoBoleta.value;
                const docVal = dniInput.value.trim();
                const nomVal = nombreInput.value.trim();

                if (tipoDoc === 'DNI') {
                    valido = (/^\d{8}$/.test(docVal) && nomVal.length > 0);
                } else if (tipoDoc === 'CE') {
                    valido = (/^[A-Z0-9-]{1,12}$/.test(docVal) && /[A-Z0-9]/.test(docVal) && nomVal.length > 0 && nomVal.length <= 200);
                } else if (tipoDoc === 'PASAPORTE') {
                    valido = (/^[A-Z0-9]{1,12}$/.test(docVal) && nomVal.length > 0 && nomVal.length <= 200);
                }
            }
        } else {
            valido = (rucInput.value.length === 11 && razonSocialInput.value.length > 0);
        }

        btnEmitir.disabled = !valido;
    }

    // Listeners para validación en tiempo real y limpieza de caracteres inválidos según documento
    dniInput.addEventListener('input', (e) => {
        const tipoDoc = tipoDocumentoBoleta.value;
        if (tipoDoc === 'DNI') {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8);
            if (e.target.value !== ultimoDniConsultado) {
                nombreInput.value = '';
                if (e.target.value.length < 8) {
                    ultimoDniConsultado = '';
                }
            }
            validarFormulario();
            if (e.target.value.length === 8 && e.target.value !== ultimoDniConsultado) {
                consultarDni(e.target.value, false);
            }
        } else if (tipoDoc === 'CE') {
            // Carné de extranjería: mayúsculas, alfanumérico y guion '-', sin espacios, máx 12 caracteres
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
            validarFormulario();
        } else if (tipoDoc === 'PASAPORTE') {
            // Pasaporte: mayúsculas, solo letras y números, sin espacios ni guiones, máx 12 caracteres
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
            validarFormulario();
        }
    });

    nombreInput.addEventListener('input', (e) => {
        if (e.target.value.length > 200) {
            e.target.value = e.target.value.slice(0, 200);
        }
        if (nombreCounter) nombreCounter.textContent = e.target.value.length;
        validarFormulario();
    });

    rucInput.addEventListener('input', (e) => {
        // Solo permitir números y máximo 11 dígitos
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11);
        razonSocialInput.value = ''; 
        domicilioFiscalInput.value = ''; 
        validarFormulario(); 
    });

    // Evento Emitir
    btnEmitir.addEventListener('click', async () => {
        btnEmitir.disabled = true;
        btnEmitir.textContent = 'Emitiendo...';

        try {
            const config = await getConfiguracion();
            const tipoComprobante = document.querySelector('input[name="tipo-comprobante"]:checked').value;
            
            // Generar nuevo correlativo
            const nuevoCorrelativo = await incrementCorrelativo(tipoComprobante);
            const serie = tipoComprobante === 'Factura' ? config.serieFactura : config.serieBoleta;
            const comprobanteFormat = `${serie}-${String(nuevoCorrelativo).padStart(6, '0')}`;

            // Preparar datos del cliente
            let datosCliente = null;
            if (tipoComprobante === 'Boleta') {
                if (tipoBoletaSelect.value === 'con-dni') {
                    const tipoDoc = tipoDocumentoBoleta.value;
                    const cfg = DOC_CONFIG[tipoDoc] || DOC_CONFIG.DNI;
                    datosCliente = {
                        tipoDocumento: tipoDoc,
                        tipoDocumentoLabel: cfg.labelLargo,
                        codigoTipoDocumentoSunat: cfg.codigoSunat,
                        documento: String(dniInput.value.trim()),
                        nombre: nombreInput.value.trim()
                    };
                }
            } else {
                datosCliente = { ruc: rucInput.value, razonSocial: razonSocialInput.value, direccion: domicilioFiscalInput.value };
            }

            // Generar identificador corto del pedido (para pantalla de cocina y cliente)
            const codigoPedido = generateOrderCode();

            // Combinar con el borrador
            const pedidoFinal = {
                ...pedido,
                codigo: codigoPedido,
                comprobante: comprobanteFormat,
                tipoComprobante,
                datosCliente,
                datosEmisor: {
                    ruc: config.ruc,
                    razonSocial: config.razonSocial,
                    domicilioFiscal: config.domicilioFiscal
                },
                estadoGeneral: 'Pendiente', // Ahora es visible para cocina (se suscriben a Pendiente/En preparación/Listo)
            };

            const docId = await registrarPedido(pedidoFinal);
            
            // Limpiar sesión
            sessionStorage.removeItem('pedidoBorrador');
            // Redirigir al ticket abriéndolo directamente (que a su vez tiene botón para volver a Nuevo Pedido)
            window.location.href = `comprobante.html?id=${docId}`;

        } catch (error) {
            console.error("Error al emitir:", error);
            showAlert("Ocurrió un error al emitir el comprobante.");
            btnEmitir.disabled = false;
            btnEmitir.textContent = 'Emitir y Finalizar';
        }
    });

    // Evento Cancelar Pedido
    const btnCancelar = document.getElementById('btn-cancelar');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', () => {
            if (confirm("¿Estás seguro de cancelar este pedido? Se perderá todo lo registrado y tendrás que empezar de nuevo.")) {
                sessionStorage.removeItem('pedidoBorrador');
                window.location.href = 'registrar-pedido.html';
            }
        });
    }

    aplicarConfigDocumentoBoleta(false);
    validarFormulario(); // Inicial
});
