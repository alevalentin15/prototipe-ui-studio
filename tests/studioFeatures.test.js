import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { clonarConNuevosIds, insertarEnArbol } from '../src/utils/treeUtils.js';
import { COMPONENT_DEFINITIONS, getComponentsByCategory } from '../src/registry/componentRegistry.js';

describe('Registro de componentes y Formas estilo Figma', () => {
  it('elimina BottomAppBar del catálogo de componentes', () => {
    assert.equal(COMPONENT_DEFINITIONS.BottomAppBar, undefined);
    const categories = getComponentsByCategory();
    const allTypes = Object.values(categories).flat().map(c => c.type);
    assert.equal(allTypes.includes('BottomAppBar'), false);
  });

  it('incluye NavigationBar con propiedades de fondo, borde y sombra', () => {
    const nav = COMPONENT_DEFINITIONS.NavigationBar;
    assert.ok(nav);
    assert.equal(nav.defaultProps.bg, 'surface');
    assert.ok('borderWidth' in nav.defaultProps);
    assert.ok('borderColor' in nav.defaultProps);
    assert.ok('borderStyle' in nav.defaultProps);
    assert.ok('borderRadius' in nav.defaultProps);
    assert.ok('elevation' in nav.defaultProps);
    assert.ok('boxShadow' in nav.defaultProps);
  });

  it('incluye la categoría Formas con rectángulo, círculo, línea, triángulo y estrella', () => {
    const categories = getComponentsByCategory();
    assert.ok(Array.isArray(categories.Formas));
    const shapeTypes = categories.Formas.map(s => s.type);
    for (const expected of ['Rectangle', 'Circle', 'Line', 'Triangle', 'Star']) {
      assert.equal(shapeTypes.includes(expected), true);
    }
  });
});

describe('treeUtils - copiar y pegar componentes con IDs únicos', () => {
  it('clona un contenedor y todos sus hijos generando nuevos IDs', () => {
    const original = {
      id: 'cmp-orig',
      tipo: 'Card',
      etiqueta: 'Tarjeta',
      props: { bg: 'surface' },
      hijos: [
        { id: 'cmp-child-1', tipo: 'Text', etiqueta: 'Título', props: { texto: 'Hola' } }
      ]
    };

    const clon = clonarConNuevosIds(original);
    assert.notEqual(clon.id, original.id);
    assert.match(clon.etiqueta, /\(Copia\)$/);
    assert.equal(clon.hijos.length, 1);
    assert.notEqual(clon.hijos[0].id, original.hijos[0].id);

    const arbol = insertarEnArbol([original], clon, null, 1);
    assert.equal(arbol.length, 2);
    assert.equal(arbol[0].id, 'cmp-orig');
    assert.equal(arbol[1].id, clon.id);
  });
});
