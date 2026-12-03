// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { procesarDevolucion } from '../../public/shared/db.js';
import { leer, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

const destinoOriginal = { telefono: '987654321', titular: 'Ana Pérez' };

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('configuracion', 'negocio', { ruc: '20123456789', correlativoNotaCreditoBoleta: 3, correlativoNotaCreditoFactura: 0 });
  sembrar('pedidos', 'pb', { total: 30, tipoComprobante: 'Boleta', comprobante: 'B001-000010', estadoGeneral: 'Entregado' });
  sembrar('pedidos', 'pf', { total: 30, tipoComprobante: 'Factura', comprobante: 'F001-000002', estadoGeneral: 'Entregado' });
  sembrar('devoluciones', 'd-total', { pedidoId: 'pb', monto: 30, estado: 'Solicitada', modalidad: 'Yape', datosModalidad: destinoOriginal });
  sembrar('devoluciones', 'd-parcial', { pedidoId: 'pf', monto: 15, estado: 'Solicitada', modalidad: 'Yape', datosModalidad: destinoOriginal });
});

const archivo = { comprobanteArchivo: 'data:application/pdf;base64,AAAA', comprobanteNombre: 'voucher.pdf', comprobanteTipo: 'application/pdf' };

describe('HU-06 Procesar devolución · código real', () => {
  it('CP-HU06-07 | CA06 la solicitud pasa de Solicitada a Procesada con fecha de registro', async () => {
    await procesarDevolucion('d-total', archivo);
    const dev = leer('devoluciones', 'd-total');
    expect(dev.estado).toBe('Procesada');
    expect(dev.fechaProcesado).toEqual({ __serverTimestamp: true });
  });

  it('CP-HU06-08 | CA11 devolución total de boleta genera nota de crédito BC01 con código 06', async () => {
    const { numeroNotaCredito } = await procesarDevolucion('d-total', archivo);
    expect(numeroNotaCredito).toBe('BC01-00000004');
    expect(leer('devoluciones', 'd-total')).toMatchObject({ codigoTipoNotaCredito: '06', tipoComprobanteModificado: 'Boleta' });
  });

  it('CP-HU06-09 | CA11 devolución parcial de factura genera nota de crédito FC01 con código 07', async () => {
    const { numeroNotaCredito } = await procesarDevolucion('d-parcial', archivo);
    expect(numeroNotaCredito).toBe('FC01-00000001');
    expect(leer('devoluciones', 'd-parcial')).toMatchObject({ codigoTipoNotaCredito: '07', tipoComprobanteModificado: 'Factura' });
  });

  it('CP-HU06-10 | CA10 una devolución procesada no puede procesarse otra vez', async () => {
    await procesarDevolucion('d-total', archivo);
    await expect(procesarDevolucion('d-total', archivo)).rejects.toThrow('ya fue procesada');
  });

  it('CP-HU06-11 | CA07 registra el canal real corregido y conserva los datos originales de caja', async () => {
    await procesarDevolucion('d-total', { ...archivo, modalidadReal: 'Plin', datosDestinoReal: { telefono: '912345678' } });
    expect(leer('devoluciones', 'd-total')).toMatchObject({
      modalidadEfectiva: 'Plin',
      datosModificadosPorAdmin: true,
      datosModalidadOriginal: destinoOriginal,
      datosModalidad: { telefono: '912345678', titular: 'Ana Pérez' }
    });
  });

  it('CP-HU06-12 | CA08 el pedido asociado queda como Devolución procesada', async () => {
    await procesarDevolucion('d-total', archivo);
    expect(leer('pedidos', 'pb')).toMatchObject({ estadoDevolucion: 'Procesada', notaCreditoNumero: 'BC01-00000004' });
  });
});
