import React, { useState } from 'react';
import { LOGIC_OPERATORS, flattenComponentsWithView } from '../../utils/logicUtils.js';

const inferType = value => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;

const defaultValueForType = (type) => {
  if (type === 'boolean') return 'false';
  if (type === 'number') return '0';
  if (type === 'array') return '[]';
  if (type === 'object') return '{}';
  if (type === 'null') return 'null';
  return '';
};

export const ProgrammingTab = ({
  proyectoActual,
  onActualizarVariables,
  onActualizarReglas,
  onSeleccionarComponente,
  onAbrirVista
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('boolean');
  const [value, setValue] = useState('false');

  const variables = proyectoActual?.variables || {};
  const variableNames = Object.keys(variables);
  const reglas = proyectoActual?.reglas || [];
  const allComponents = flattenComponentsWithView(proyectoActual?.vistas || []);

  // Estado para crear nueva regla IF / ELSE
  const [ruleVar, setRuleVar] = useState(variableNames[0] || '');
  const [ruleOp, setRuleOp] = useState('isTrue');
  const [ruleVal, setRuleVal] = useState('');
  const [ruleAction, setRuleAction] = useState('show');
  const [ruleTargetId, setRuleTargetId] = useState(allComponents[0]?.id || '');
  const [elseMode, setElseMode] = useState('autoReverse'); // 'none' | 'autoReverse' | 'show' | 'hide'
  const [elseTargetId, setElseTargetId] = useState(allComponents[1]?.id || allComponents[0]?.id || '');

  const activeRuleVar = variableNames.includes(ruleVar) ? ruleVar : (variableNames[0] || '');
  const activeRuleTarget = allComponents.some(c => c.id === ruleTargetId) ? ruleTargetId : (allComponents[0]?.id || '');
  const activeElseTarget = allComponents.some(c => c.id === elseTargetId) ? elseTargetId : (allComponents[0]?.id || '');
  const activeOpDef = LOGIC_OPERATORS.find(op => op.id === ruleOp) || LOGIC_OPERATORS[0];

  const createValue = () => {
    if (type === 'null') return null;
    if (type === 'boolean') return value === 'true';
    if (type === 'number') return Number(value || 0);
    if (type === 'string') return value;
    return JSON.parse(value || (type === 'array' ? '[]' : '{}'));
  };

  const addVariable = () => {
    const variableName = name.trim();
    if (!variableName) return;
    try {
      onActualizarVariables?.({ ...variables, [variableName]: createValue() });
      setName('');
      setValue(defaultValueForType(type));
    } catch {
      window.alert('El valor debe tener formato JSON válido.');
    }
  };

  const updateVariableValue = (variableName, nextVal) => {
    onActualizarVariables?.({ ...variables, [variableName]: nextVal });
  };

  const deleteVariable = (variableName) => {
    const next = { ...variables };
    delete next[variableName];
    onActualizarVariables?.(next);
  };

  const addRule = () => {
    if (!activeRuleVar || !activeRuleTarget) return;
    const hasExplicitElse = elseMode === 'show' || elseMode === 'hide';
    const newRule = {
      id: `rule-${Date.now()}`,
      enabled: true,
      variable: activeRuleVar,
      operator: ruleOp,
      value: activeOpDef.needsValue ? ruleVal : '',
      thenAction: ruleAction,
      thenTargetId: activeRuleTarget,
      autoReverse: elseMode === 'autoReverse' || hasExplicitElse,
      elseAction: hasExplicitElse ? elseMode : undefined,
      elseTargetId: hasExplicitElse ? activeElseTarget : undefined
    };
    onActualizarReglas?.([...reglas, newRule]);
    setRuleVal('');
  };

  const toggleRule = (ruleId) => {
    onActualizarReglas?.(reglas.map(r => r.id === ruleId ? { ...r, enabled: r.enabled === false } : r));
  };

  const deleteRule = (ruleId) => {
    onActualizarReglas?.(reglas.filter(r => r.id !== ruleId));
  };

  const connectedComponents = allComponents.filter((c) => {
    const p = c.props || {};
    if (p.variableName || p.visibleWhen) return true;
    return Object.values(p).some(v => typeof v === 'string' && /\{\{.*?\}\}/.test(v));
  });

  return (
    <div className="space-y-4 text-xs">
      <div className="border-b border-slate-800 pb-3">
        <h3 className="text-sm font-semibold text-violet-300">Programación Visual</h3>
        <p className="mt-1 text-[10px] text-slate-400">
          Crea variables manipulables (booleanos, números, texto) y define reglas <strong>SI / ENTONCES</strong> para mostrar u ocultar elementos en la vista previa.
        </p>
      </div>

      {/* CREAR VARIABLE */}
      <section className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
        <span className="font-semibold text-slate-200 block">Nueva variable</span>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-slate-400">
            Nombre
            <input
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="sesionActiva"
              className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100"
            />
          </label>
          <label className="block text-slate-400">
            Tipo
            <select
              value={type}
              onChange={event => {
                const nextType = event.target.value;
                setType(nextType);
                setValue(defaultValueForType(nextType));
              }}
              className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100"
            >
              <option value="boolean">Booleano (Sí/No)</option>
              <option value="number">Número</option>
              <option value="string">Texto</option>
              <option value="array">Lista (JSON)</option>
              <option value="object">Objeto (JSON)</option>
            </select>
          </label>
        </div>
        <label className="block text-slate-400">
          Valor inicial
          {type === 'boolean' ? (
            <select
              value={value}
              onChange={e => setValue(e.target.value)}
              className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100"
            >
              <option value="true">Verdadero (true)</option>
              <option value="false">Falso (false)</option>
            </select>
          ) : (
            <input
              type={type === 'number' ? 'number' : 'text'}
              value={value}
              onChange={event => setValue(event.target.value)}
              className="mt-1 w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 font-mono text-slate-100"
            />
          )}
        </label>
        <button
          type="button"
          onClick={addVariable}
          disabled={!name.trim()}
          className="w-full rounded bg-violet-700 px-3 py-1.5 font-medium text-white hover:bg-violet-600 disabled:opacity-40 transition"
        >
          Crear variable
        </button>
      </section>

      {/* VARIABLES MANIPULABLES */}
      <section className="space-y-2">
        <span className="font-semibold text-slate-200 block">
          Variables de {proyectoActual?.nombre || 'proyecto'} ({variableNames.length})
        </span>
        {!variableNames.length && <p className="text-slate-500">Aún no hay variables.</p>}
        {Object.entries(variables).map(([variableName, variableValue]) => {
          const varType = inferType(variableValue);
          return (
            <div key={variableName} className="rounded border border-slate-800 bg-slate-950 p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-slate-200 truncate">{variableName}</strong>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-violet-300 font-mono">
                    {varType}
                  </span>
                  <button
                    type="button"
                    title="Eliminar variable"
                    onClick={() => deleteVariable(variableName)}
                    className="text-slate-500 hover:text-red-400 text-xs px-1"
                  >
                    ×
                  </button>
                </div>
              </div>

              {varType === 'boolean' ? (
                <div className="flex items-center justify-between bg-slate-900 rounded px-2.5 py-1.5 border border-slate-800">
                  <span className="text-slate-300 font-mono text-[11px]">
                    {variableValue ? 'Verdadero (true)' : 'Falso (false)'}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(variableValue)}
                    onClick={() => updateVariableValue(variableName, !variableValue)}
                    className={`w-10 h-5 flex items-center rounded-full p-0.5 transition ${
                      variableValue ? 'bg-violet-600 justify-end' : 'bg-slate-700 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </button>
                </div>
              ) : varType === 'number' ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateVariableValue(variableName, Number(variableValue) - 1)}
                    className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={Number(variableValue)}
                    onChange={e => updateVariableValue(variableName, Number(e.target.value || 0))}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 font-mono text-slate-100 text-center"
                  />
                  <button
                    type="button"
                    onClick={() => updateVariableValue(variableName, Number(variableValue) + 1)}
                    className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800"
                  >
                    +
                  </button>
                </div>
              ) : varType === 'string' ? (
                <input
                  type="text"
                  value={String(variableValue)}
                  onChange={e => updateVariableValue(variableName, e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 text-slate-100"
                />
              ) : (
                <input
                  key={`${variableName}-${varType}`}
                  defaultValue={JSON.stringify(variableValue)}
                  onBlur={event => {
                    try {
                      updateVariableValue(variableName, JSON.parse(event.target.value));
                      event.target.setCustomValidity('');
                    } catch {
                      event.target.setCustomValidity('Escribe un valor JSON válido');
                      event.target.reportValidity();
                    }
                  }}
                  className="w-full rounded border border-slate-800 bg-slate-900 px-2 py-1.5 font-mono text-slate-100"
                />
              )}
            </div>
          );
        })}
      </section>

      {/* CONSTRUCTOR VISUAL DE BLOQUES IF / ELSE */}
      <section className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950 p-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-violet-300">Bloques SI / ENTONCES / SINO</span>
          <span className="text-[10px] text-slate-500">Sin código</span>
        </div>

        {!variableNames.length || !allComponents.length ? (
          <p className="text-[10px] text-slate-500">
            Necesitas al menos una variable y un componente en alguna vista para crear bloques IF / ELSE.
          </p>
        ) : (
          <div className="space-y-2">
            {/* BLOQUE SI (IF) */}
            <div className="rounded border-l-4 border-l-violet-500 border border-slate-800 bg-slate-900/60 p-2 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 block">1. SI (Condición)</span>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={activeRuleVar}
                  onChange={e => setRuleVar(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
                >
                  {variableNames.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
                <select
                  value={ruleOp}
                  onChange={e => setRuleOp(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
                >
                  {LOGIC_OPERATORS.map(op => <option key={op.id} value={op.id}>{op.label}</option>)}
                </select>
              </div>
              {activeOpDef.needsValue && (
                <input
                  value={ruleVal}
                  onChange={e => setRuleVal(e.target.value)}
                  placeholder="Valor a comparar (ej. 50 o texto)"
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 font-mono text-slate-100"
                />
              )}
            </div>

            {/* BLOQUE ENTONCES (THEN) */}
            <div className="rounded border-l-4 border-l-blue-500 border border-slate-800 bg-slate-900/60 p-2 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300 block">2. ENTONCES (Si se cumple)</span>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={ruleAction}
                  onChange={e => setRuleAction(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
                >
                  <option value="show">Mostrar componente</option>
                  <option value="hide">Ocultar componente</option>
                </select>
                <select
                  value={activeRuleTarget}
                  onChange={e => setRuleTargetId(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
                >
                  {allComponents.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.etiqueta} ({c.vistaNombre})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* BLOQUE SINO (ELSE) */}
            <div className="rounded border-l-4 border-l-amber-500 border border-slate-800 bg-slate-900/60 p-2 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">3. SINO (Si NO se cumple)</span>
              <select
                value={elseMode}
                onChange={e => setElseMode(e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
              >
                <option value="autoReverse">Hacer lo contrario automáticamente</option>
                <option value="show">Mostrar otro componente</option>
                <option value="hide">Ocultar otro componente</option>
                <option value="none">No hacer nada</option>
              </select>
              {(elseMode === 'show' || elseMode === 'hide') && (
                <select
                  value={activeElseTarget}
                  onChange={e => setElseTargetId(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-slate-100"
                >
                  {allComponents.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.etiqueta} ({c.vistaNombre})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={addRule}
              className="w-full rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500 transition"
            >
              + Agregar bloque IF / ELSE
            </button>
          </div>
        )}

        {reglas.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            {reglas.map((rule) => {
              const opLabel = LOGIC_OPERATORS.find(o => o.id === rule.operator)?.label || rule.operator;
              const targetCmp = allComponents.find(c => c.id === rule.thenTargetId);
              const elseCmp = rule.elseTargetId ? allComponents.find(c => c.id === rule.elseTargetId) : null;
              return (
                <div
                  key={rule.id}
                  className={`rounded border p-2 space-y-1 ${
                    rule.enabled === false
                      ? 'border-slate-800/60 bg-slate-900/40 opacity-60'
                      : 'border-violet-800/50 bg-violet-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] text-slate-200 leading-relaxed space-y-0.5">
                      <div>
                        <span className="inline-block px-1.5 py-0.2 rounded bg-violet-900/70 text-violet-200 font-bold text-[10px] mr-1">SI</span>
                        <code className="text-amber-300">{rule.variable}</code>{' '}
                        {opLabel}
                        {rule.value ? <> <code className="text-emerald-300">{rule.value}</code></> : null}
                      </div>
                      <div>
                        <span className="inline-block px-1.5 py-0.2 rounded bg-blue-900/70 text-blue-200 font-bold text-[10px] mr-1">ENTONCES</span>
                        {rule.thenAction === 'show' ? 'Mostrar' : 'Ocultar'}{' '}
                        "{targetCmp ? `${targetCmp.etiqueta} (${targetCmp.vistaNombre})` : rule.thenTargetId}"
                      </div>
                      {(rule.elseTargetId || rule.autoReverse) && (
                        <div>
                          <span className="inline-block px-1.5 py-0.2 rounded bg-amber-900/70 text-amber-200 font-bold text-[10px] mr-1">SINO</span>
                          {rule.elseTargetId
                            ? `${rule.elseAction === 'show' ? 'Mostrar' : 'Ocultar'} "${elseCmp ? `${elseCmp.etiqueta} (${elseCmp.vistaNombre})` : rule.elseTargetId}"`
                            : (rule.thenAction === 'show' ? 'Ocultar automáticamente' : 'Mostrar automáticamente')}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="checkbox"
                        checked={rule.enabled !== false}
                        onChange={() => toggleRule(rule.id)}
                        title="Activar / desactivar regla"
                      />
                      <button
                        type="button"
                        onClick={() => deleteRule(rule.id)}
                        className="text-slate-500 hover:text-red-400 px-1"
                        title="Eliminar regla"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* COMPONENTES CONECTADOS */}
      <section className="space-y-2">
        <span className="font-semibold text-slate-200 block">
          Componentes con variables ({connectedComponents.length})
        </span>
        {!connectedComponents.length ? (
          <p className="text-[10px] text-slate-500">
            Ningún componente usa variables todavía. Puedes enlazar Switch, Checkbox, Slider o cualquier texto en Propiedades.
          </p>
        ) : (
          <div className="space-y-1">
            {connectedComponents.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onAbrirVista?.(c.vistaId);
                  onSeleccionarComponente?.(c.id);
                }}
                className="w-full text-left rounded border border-slate-800 bg-slate-950 hover:border-violet-600/60 px-2.5 py-1.5 flex items-center justify-between transition"
              >
                <div className="min-w-0">
                  <div className="text-slate-200 font-medium truncate">{c.etiqueta}</div>
                  <div className="text-[10px] text-slate-500 truncate">
                    Vista: {c.vistaNombre} · {c.props.variableName ? `Var: ${c.props.variableName}` : c.props.visibleWhen ? `SI: ${c.props.visibleWhen}` : 'Enlace {{...}}'}
                  </div>
                </div>
                <span className="text-[10px] text-violet-400 shrink-0 ml-2">Ir</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
