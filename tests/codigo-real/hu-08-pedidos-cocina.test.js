// Pruebas unitarias sobre el código real de la aplicación publicada.
import { beforeEach, describe, expect, it } from 'vitest';
import { onPedidosCocina } from '../../public/shared/db.js';
import { marcaTiempo, reiniciarFirebaseFalso, sembrar } from '../soporte/firebase-falso.js';

function pedido(estadoGeneral, hora, extra = {}) {
  return { estadoGeneral, fechaRegistro: marcaTiempo(`2026-11-27T${hora}:00`), ...extra };
}

function colaCocina() {
  let cola = [];
  onPedidosCocina((pedidos) => { cola = pedidos.map((p) => p.id); });
  return cola;
}

beforeEach(() => {
  reiniciarFirebaseFalso();
  sembrar('pedidos', 'prep-1', pedido('En preparación', '09:00'));
  sembrar('pedidos', 'prep-2', pedido('En preparación', '09:30'));
  sembrar('pedidos', 'normal', pedido('Pendiente', '10:00'));
  sembrar('pedidos', 'repo-1', pedido('Pendiente', '10:30', { esReposicion: true }));
  sembrar('pedidos', 'repo-2', pedido('Pendiente', '11:00', { esReposicion: true }));
  sembrar('pedidos', 'listo', pedido('Listo', '08:00'));
  sembrar('pedidos', 'entregado', pedido('Entregado', '07:00'));
});

describe('HU-08 Visualizar pedidos en cocina · código real', () => {
  it('CP-HU08-04 | CA01 y CA09 la cola muestra Pendiente, En preparación y Listo, sin Entregados', () => {
    expect(colaCocina().sort()).toEqual(['listo', 'normal', 'prep-1', 'prep-2', 'repo-1', 'repo-2']);
  });

  it('CP-HU08-05 | CA03 antes de los pendientes van las reposiciones, por hora de registro', () => {
    const cola = colaCocina();
    const pendientes = cola.filter((id) => ['normal', 'repo-1', 'repo-2'].includes(id));
    expect(pendientes).toEqual(['repo-1', 'repo-2', 'normal']);
  });

  it('CP-HU08-06 | CA04 una reposición nueva no desplaza a los pedidos En preparación', () => {
    sembrar('pedidos', 'repo-nueva', pedido('Pendiente', '12:00', { esReposicion: true }));
    expect(colaCocina().slice(0, 2).sort()).toEqual(['prep-1', 'prep-2']);
  });
});
