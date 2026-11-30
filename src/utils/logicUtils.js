export const LOGIC_OPERATORS = [
  { id: 'isTrue', label: 'es verdadero (true)', needsValue: false },
  { id: 'isFalse', label: 'es falso (false)', needsValue: false },
  { id: 'eq', label: 'es igual a (=)', needsValue: true },
  { id: 'neq', label: 'es diferente de (≠)', needsValue: true },
  { id: 'gt', label: 'es mayor que (>)', needsValue: true },
  { id: 'lt', label: 'es menor que (<)', needsValue: true },
  { id: 'gte', label: 'mayor o igual (≥)', needsValue: true },
  { id: 'lte', label: 'menor o igual (≤)', needsValue: true }
];

const parseExpected = (raw) => {
  if (raw === undefined || raw === null) return '';
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (trimmed !== '' && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  return trimmed.replace(/^['"]|['"]$/g, '');
};

export const evaluateCondition = (condition, runtimeVariables = {}) => {
  if (!condition?.variable) return true;
  const actual = runtimeVariables[condition.variable];
  const op = condition.operator || 'isTrue';
  const expected = parseExpected(condition.value);

  switch (op) {
    case 'isTrue':
      return actual === true || actual === 'true' || Number(actual) > 0;
    case 'isFalse':
      return actual === false || actual === 'false' || actual === 0 || actual === '' || actual == null;
    case 'eq':
      return actual === expected || String(actual) === String(expected);
    case 'neq':
      return !(actual === expected || String(actual) === String(expected));
    case 'gt':
      return Number(actual) > Number(expected);
    case 'lt':
      return Number(actual) < Number(expected);
    case 'gte':
      return Number(actual) >= Number(expected);
    case 'lte':
      return Number(actual) <= Number(expected);
    default:
      return true;
  }
};

/**
 * Evalúa las reglas IF del proyecto que afectan la visibilidad de un componente.
 * Retorna `true` o `false` si alguna regla aplica, o `null` si ninguna aplica.
 */
export const evaluateComponentRulesVisibility = (componentId, rules = [], runtimeVariables = {}) => {
  if (!componentId || !Array.isArray(rules) || rules.length === 0) return null;
  let decision = null;

  for (const rule of rules) {
    if (rule?.enabled === false) continue;
    const passed = evaluateCondition(rule, runtimeVariables);
    if (passed) {
      if (rule.thenTargetId === componentId) {
        if (rule.thenAction === 'show') decision = true;
        if (rule.thenAction === 'hide') decision = false;
      }
      if (rule.elseTargetId === componentId && rule.elseTargetId !== rule.thenTargetId && rule.autoReverse !== false) {
        if (rule.elseAction === 'show') decision = false;
        if (rule.elseAction === 'hide') decision = true;
      }
    } else {
      if (rule.elseTargetId === componentId) {
        if (rule.elseAction === 'show') decision = true;
        if (rule.elseAction === 'hide') decision = false;
      }
      if (rule.thenTargetId === componentId && (rule.autoReverse || rule.elseTargetId)) {
        if (rule.thenAction === 'show') decision = false;
        if (rule.thenAction === 'hide') decision = true;
      }
    }
  }

  return decision;
};

export const flattenComponentsWithView = (vistas = []) => {
  const list = [];
  const walk = (nodes = [], vista) => {
    for (const node of nodes) {
      list.push({
        id: node.id,
        tipo: node.tipo,
        etiqueta: node.etiqueta || node.props?.texto || node.props?.titulo || node.tipo,
        vistaId: vista.id,
        vistaNombre: vista.nombre,
        props: node.props || {}
      });
      if (Array.isArray(node.hijos) && node.hijos.length > 0) {
        walk(node.hijos, vista);
      }
    }
  };
  for (const vista of vistas) {
    if (!vista.tipoOverlay) walk(vista.componentes || [], vista);
  }
  return list;
};
