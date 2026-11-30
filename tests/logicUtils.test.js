import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateCondition,
  evaluateComponentRulesVisibility,
  flattenComponentsWithView
} from '../src/utils/logicUtils.js';

describe('logicUtils - evaluación de condiciones IF / ELSE', () => {
  it('evalúa condiciones booleanas isTrue / isFalse', () => {
    assert.equal(evaluateCondition({ variable: 'mostrarOferta', operator: 'isTrue' }, { mostrarOferta: true }), true);
    assert.equal(evaluateCondition({ variable: 'mostrarOferta', operator: 'isTrue' }, { mostrarOferta: false }), false);
    assert.equal(evaluateCondition({ variable: 'esVip', operator: 'isFalse' }, { esVip: false }), true);
  });

  it('evalúa comparaciones numéricas (gt, lt, gte, lte, eq, neq)', () => {
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'gt', value: '20' }, { descuento: 25 }), true);
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'lt', value: '20' }, { descuento: 25 }), false);
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'gte', value: '25' }, { descuento: 25 }), true);
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'lte', value: '25' }, { descuento: 25 }), true);
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'eq', value: '25' }, { descuento: 25 }), true);
    assert.equal(evaluateCondition({ variable: 'descuento', operator: 'neq', value: '10' }, { descuento: 25 }), true);
  });

  it('evalúa comparaciones de texto (string)', () => {
    assert.equal(evaluateCondition({ variable: 'cupon', operator: 'eq', value: 'PROMO20' }, { cupon: 'PROMO20' }), true);
    assert.equal(evaluateCondition({ variable: 'cupon', operator: 'neq', value: 'PROMO20' }, { cupon: 'OTRO' }), true);
  });

  it('evalúa bloque IF / ELSE entre dos componentes (VIP vs Estándar)', () => {
    const reglas = [
      {
        id: 'rule-vip',
        enabled: true,
        variable: 'esVip',
        operator: 'isTrue',
        thenAction: 'show',
        thenTargetId: 'cmp-vip-badge',
        elseAction: 'show',
        elseTargetId: 'cmp-standard-badge',
        autoReverse: true
      }
    ];

    // Cuando esVip = true -> muestra VIP y oculta Estándar
    assert.equal(evaluateComponentRulesVisibility('cmp-vip-badge', reglas, { esVip: true }), true);
    assert.equal(evaluateComponentRulesVisibility('cmp-standard-badge', reglas, { esVip: true }), false);

    // Cuando esVip = false -> oculta VIP y muestra Estándar
    assert.equal(evaluateComponentRulesVisibility('cmp-vip-badge', reglas, { esVip: false }), false);
    assert.equal(evaluateComponentRulesVisibility('cmp-standard-badge', reglas, { esVip: false }), true);
  });

  it('ignora reglas deshabilitadas', () => {
    const reglas = [
      {
        id: 'rule-off',
        enabled: false,
        variable: 'mostrarOferta',
        operator: 'isTrue',
        thenAction: 'show',
        thenTargetId: 'cmp-3',
        autoReverse: true
      }
    ];
    assert.equal(evaluateComponentRulesVisibility('cmp-3', reglas, { mostrarOferta: false }), null);
  });

  it('lista componentes con su vista excluyendo overlays', () => {
    const vistas = [
      {
        id: 'v1',
        nombre: 'Inicio',
        componentes: [
          { id: 'c1', tipo: 'Box', etiqueta: 'Caja', hijos: [{ id: 'c2', tipo: 'Text', props: { texto: 'Hola' } }] }
        ]
      },
      {
        id: 'ov1',
        nombre: 'Modal',
        tipoOverlay: 'dialog',
        componentes: [{ id: 'c3', tipo: 'Text' }]
      }
    ];
    const list = flattenComponentsWithView(vistas);
    assert.equal(list.length, 2);
    assert.equal(list[0].id, 'c1');
    assert.equal(list[1].id, 'c2');
    assert.equal(list[1].vistaNombre, 'Inicio');
  });
});
