import React, { useState } from 'react';
import { getComponentDefinition } from '../../registry/componentRegistry.js';
import { isSemanticToken, resolveM3Color } from '../../theme/materialTheme.js';
import { AlignmentGrid } from '../common/AlignmentGrid.jsx';
import { MaterialIconField } from '../common/MaterialIconField.jsx';

/** Pequeño modal inline para seleccionar una variable del proyecto */
const VariableSelectorPopover = ({ variables, onSelect, onClose }) => (
  <div className="absolute z-50 top-full left-0 mt-1 w-56 bg-slate-900 border border-violet-700 rounded-lg shadow-xl py-1 text-xs">
    <div className="px-3 py-1.5 text-[10px] text-violet-300 font-semibold border-b border-slate-800 flex justify-between">
      <span>Selecciona variable</span>
      <button onClick={onClose} className="text-slate-500 hover:text-slate-200">✕</button>
    </div>
    {variables.length === 0 && (
      <p className="px-3 py-2 text-slate-500">No hay variables. Créalas en la pestaña Acciones & Prog.</p>
    )}
    {variables.map(v => (
      <button
        key={v}
        onClick={() => { onSelect(v); onClose(); }}
        className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-violet-900/40 font-mono"
      >
        {v}
      </button>
    ))}
  </div>
);

/** Wrapper de campo con botón de enlace de variable */
const PropRow = ({ label, children, variables, onBindVariable }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-0.5">
        <label className="text-slate-400 text-[11px]">{label}</label>
        {variables && variables.length > 0 && (
          <button
            type="button"
            title="Enlazar variable"
            onClick={() => setOpen(o => !o)}
            className="text-[10px] px-1.5 py-0.5 rounded bg-violet-950/60 border border-violet-800/60 text-violet-300 hover:bg-violet-900/60 transition leading-none"
          >
            𝑥 var
          </button>
        )}
      </div>
      {children}
      {open && (
        <VariableSelectorPopover
          variables={variables}
          onSelect={v => onBindVariable(v)}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};

export const PropertiesTab = ({
  componenteSeleccionado,
  proyectoActual,
  modoTema = 'claro',
  paletaPersonalizada = null,
  onActualizarProp,
  onGuardarComoReutilizable
}) => {
  const [bindingTarget, setBindingTarget] = useState('texto');
  const [bindingVariable, setBindingVariable] = useState('');
  if (!componenteSeleccionado) {
    return (
      <div className="text-slate-500 text-xs text-center py-8 select-none">
        Selecciona un elemento en el lienzo o en el árbol de capas para ajustar sus propiedades.
      </div>
    );
  }

  const def = getComponentDefinition(componenteSeleccionado.tipo);
  const sections = def?.propertySections || ['dimensiones', 'espaciado', 'estilos'];
  const props = componenteSeleccionado.props || {};
  const boolControl = ['switch', 'checkbox'].includes(String(componenteSeleccionado.tipo).toLowerCase());
  const bindingTargets = boolControl
    ? [{ key: 'variableName', label: 'Estado booleano del control' }]
    : [
        { key: 'visibleWhen', label: 'Visibilidad booleana' }, { key: 'texto', label: 'Texto' }, { key: 'titulo', label: 'Título' }, { key: 'bg', label: 'Color de fondo' }, { key: 'textColor', label: 'Color del texto' },
        { key: 'width', label: 'Ancho' }, { key: 'height', label: 'Alto' }, { key: 'value', label: 'Valor numérico' },
        { key: 'opacity', label: 'Opacidad' }, { key: 'activo', label: 'Índice activo' }, { key: 'showLabels', label: 'Mostrar etiquetas' }, { key: 'checked', label: 'Estado checked' }, { key: 'selected', label: 'Estado seleccionado' }
      ];
  const activeBindingTarget = bindingTargets.some(target => target.key === bindingTarget) ? bindingTarget : bindingTargets[0].key;
  const variables = Object.keys(proyectoActual?.variables || {});

  return (
    <div className="space-y-4 text-xs">
      {/* Encabezado del Componente */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div>
          <span className="font-semibold text-slate-200 uppercase tracking-wider text-[11px] block">
            {componenteSeleccionado.etiqueta || def?.name}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            Tipo: {def?.type || componenteSeleccionado.tipo}
          </span>
        </div>
        <button
          onClick={onGuardarComoReutilizable}
          className="text-[10px] bg-amber-950/40 border border-amber-800/60 text-amber-300 px-2 py-0.5 rounded hover:bg-amber-900/50 transition"
          title="Guardar en biblioteca como reutilizable"
        >
          + Guardar Reutilizable
        </button>
      </div>

      {/* SECCIÓN: TEXTO */}
      <div className="space-y-2 border-b border-slate-800 pb-3">
        <span className="font-semibold text-slate-300 block text-[11px]">Lógica y variables</span>
        <p className="text-[10px] text-slate-500">En cualquier propiedad de texto, color o tamaño puedes escribir {'{{nombreVariable}}'} para enlazar su valor.</p>
        <PropRow
          label="Mostrar cuando (vacío = siempre)"
          variables={variables}
          onBindVariable={v => onActualizarProp('visibleWhen', `${v} == true`)}
        >
          <input value={props.visibleWhen || ''} placeholder="sesionActiva == true" onChange={e => onActualizarProp('visibleWhen', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200 font-mono text-xs" />
        </PropRow>
        <div className="grid grid-cols-2 gap-1.5">
          <label className="block text-slate-400">Propiedad<select value={activeBindingTarget} onChange={e => setBindingTarget(e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200">{bindingTargets.map(target => <option key={target.key} value={target.key}>{target.label}</option>)}</select></label>
          <label className="block text-slate-400">Variable<select value={variables.includes(bindingVariable) ? bindingVariable : (variables[0] || '')} onChange={e => setBindingVariable(e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"><option value="">Seleccionar…</option>{variables.map(name => <option key={name} value={name}>{name}</option>)}</select></label>
        </div>
        <button type="button" disabled={!variables.length} onClick={() => { const selectedVariable = variables.includes(bindingVariable) ? bindingVariable : variables[0]; if (selectedVariable) onActualizarProp(activeBindingTarget, boolControl ? selectedVariable : `{{${selectedVariable}}}`); }} className="w-full rounded border border-violet-700 bg-violet-950/50 px-2 py-1.5 text-violet-200 disabled:opacity-40">Enlazar variable a propiedad</button>
        {boolControl && props.variableName && <button type="button" onClick={() => onActualizarProp('variableName', '')} className="text-left text-[10px] text-slate-500 hover:text-slate-300">Desvincular estado y usar el valor del componente</button>}
      </div>

      {sections.includes('contenido_texto') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Contenido de Texto</span>
          <PropRow
            label="Texto Visible"
            variables={variables}
            onBindVariable={v => onActualizarProp('texto', `{{${v}}}`)}
          >
            <input
              type="text"
              value={props.texto || ''}
              onChange={(e) => onActualizarProp('texto', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </PropRow>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Tamaño Fuente</label>
              <input
                type="text"
                value={props.fontSize || ''}
                placeholder="16px"
                onChange={(e) => onActualizarProp('fontSize', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Grosor (Weight)</label>
              <select
                value={props.fontWeight || 'normal'}
                onChange={(e) => onActualizarProp('fontWeight', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="normal">Normal</option>
                <option value="500">Medium (500)</option>
                <option value="600">Semibold (600)</option>
                <option value="bold">Bold (700)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: BOTÓN */}
      {sections.includes('contenido_boton') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Contenido del Botón</span>
          <PropRow
            label="Texto del Botón"
            variables={variables}
            onBindVariable={v => onActualizarProp('texto', `{{${v}}}`)}
          >
            <input
              type="text"
              value={props.texto || ''}
              onChange={(e) => onActualizarProp('texto', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </PropRow>
        </div>
      )}

      {/* SECCIÓN: ICON BUTTON */}
      {sections.includes('contenido_iconbutton') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración IconButton</span>
          <div className="space-y-1">
            <label className="text-slate-400">Nombre de Ícono</label>
            <select
              value={props.icon || 'settings'}
              onChange={(e) => onActualizarProp('icon', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            >
              <option value="settings">Settings (Configuración)</option>
              <option value="plus">Plus (Agregar)</option>
              <option value="search">Search (Buscar)</option>
              <option value="trash">Trash (Papelera)</option>
              <option value="check">Check (Verificado)</option>
              <option value="menu">Menu (Hamburguesa)</option>
              <option value="zap">Zap (Rayo)</option>
            </select>
          </div>
        </div>
      )}

      {/* SECCIÓN: FAB */}
      {sections.includes('contenido_fab') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración FAB (Floating Button)</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Ícono</label>
              <select
                value={props.icon || 'plus'}
                onChange={(e) => onActualizarProp('icon', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="plus">Plus (+)</option>
                <option value="zap">Zap (Acción)</option>
                <option value="search">Search</option>
                <option value="settings">Settings</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Texto (Extended FAB)</label>
              <input
                type="text"
                value={props.texto || ''}
                placeholder="Opcional"
                onChange={(e) => onActualizarProp('texto', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: ENTRADA TEXTFIELD */}
      {sections.includes('contenido_input') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración de Entrada</span>
          <div className="space-y-1">
            <label className="text-slate-400">Texto Placeholder</label>
            <input
              type="text"
              value={props.placeholder || ''}
              onChange={(e) => onActualizarProp('placeholder', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: SEARCHBAR */}
      {sections.includes('contenido_searchbar') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Buscador</span>
          <div className="space-y-1">
            <label className="text-slate-400">Texto Placeholder</label>
            <input
              type="text"
              value={props.placeholder || ''}
              onChange={(e) => onActualizarProp('placeholder', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Consulta Simulada (Query)</label>
            <input
              type="text"
              value={props.query || ''}
              placeholder="Vacío por defecto"
              onChange={(e) => onActualizarProp('query', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: CHECKBOX */}
      {sections.includes('contenido_checkbox') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Checkbox</span>
          <div className="space-y-1">
            <label className="text-slate-400">Etiqueta</label>
            <input
              type="text"
              value={props.etiqueta || ''}
              onChange={(e) => onActualizarProp('etiqueta', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="checkbox-checked"
              checked={Boolean(props.checked)}
              onChange={(e) => onActualizarProp('checked', e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
            />
            <label htmlFor="checkbox-checked" className="text-slate-300 cursor-pointer">Marcado por defecto</label>
          </div>
        </div>
      )}

      {/* SECCIÓN: RADIO BUTTON */}
      {sections.includes('contenido_radio') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración RadioButton</span>
          <div className="space-y-1">
            <label className="text-slate-400">Etiqueta</label>
            <input
              type="text"
              value={props.etiqueta || ''}
              onChange={(e) => onActualizarProp('etiqueta', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="radio-selected"
              checked={Boolean(props.selected)}
              onChange={(e) => onActualizarProp('selected', e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
            />
            <label htmlFor="radio-selected" className="text-slate-300 cursor-pointer">Seleccionado por defecto</label>
          </div>
        </div>
      )}

      {/* SECCIÓN: SLIDER */}
      {sections.includes('contenido_slider') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Deslizador</span>
          <div className="space-y-1">
            <label className="text-slate-400">Etiqueta</label>
            <input
              type="text"
              value={props.etiqueta || ''}
              onChange={(e) => onActualizarProp('etiqueta', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Valor</label>
              <input
                type="number"
                value={props.value || 50}
                onChange={(e) => onActualizarProp('value', Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Mínimo</label>
              <input
                type="number"
                value={props.min || 0}
                onChange={(e) => onActualizarProp('min', Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Máximo</label>
              <input
                type="number"
                value={props.max || 100}
                onChange={(e) => onActualizarProp('max', Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Paso (Step)</label>
              <input
                type="number"
                min="0.1"
                step="any"
                value={props.step ?? 1}
                onChange={(e) => onActualizarProp('step', Number(e.target.value) || 1)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Variable vinculada</label>
              <select
                value={props.variableName || ''}
                onChange={(e) => onActualizarProp('variableName', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="">Sin variable (local)</option>
                {variables.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: DROPDOWN MENU */}
      {sections.includes('contenido_dropdown') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Desplegable</span>
          <div className="space-y-1">
            <label className="text-slate-400">Etiqueta Superior</label>
            <input
              type="text"
              value={props.etiqueta || ''}
              onChange={(e) => onActualizarProp('etiqueta', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Opciones (separadas por coma)</label>
            <input
              type="text"
              value={props.opciones || ''}
              placeholder="Opción 1, Opción 2, Opción 3"
              onChange={(e) => onActualizarProp('opciones', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Opción Seleccionada</label>
            <input
              type="text"
              value={props.seleccionado || ''}
              onChange={(e) => onActualizarProp('seleccionado', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: CHIP */}
      {sections.includes('contenido_chip') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Chip M3</span>
          <div className="space-y-1">
            <label className="text-slate-400">Texto del Chip</label>
            <input
              type="text"
              value={props.texto || ''}
              onChange={(e) => onActualizarProp('texto', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="chip-selected"
              checked={Boolean(props.selected)}
              onChange={(e) => onActualizarProp('selected', e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
            />
            <label htmlFor="chip-selected" className="text-slate-300 cursor-pointer">Estado Activo / Seleccionado</label>
          </div>
        </div>
      )}

      {/* SECCIÓN: SWITCH */}
      {sections.includes('contenido_switch') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración de Interruptor</span>
          <div className="space-y-1">
            <label className="text-slate-400">Etiqueta</label>
            <input
              type="text"
              value={props.etiqueta || ''}
              onChange={(e) => onActualizarProp('etiqueta', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="switch-checked"
              checked={Boolean(props.checked)}
              onChange={(e) => onActualizarProp('checked', e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
            />
            <label htmlFor="switch-checked" className="text-slate-300 cursor-pointer">Activo por defecto</label>
          </div>
        </div>
      )}

      {/* SECCIÓN: IMAGEN */}
      {sections.includes('contenido_imagen') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración de Imagen</span>
          <div className="space-y-1">
            <label className="text-slate-400">URL de la imagen (src)</label>
            <input
              type="text"
              value={props.src || ''}
              onChange={(e) => onActualizarProp('src', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Ajuste (Object Fit)</label>
              <select
                value={props.objectFit || 'cover'}
                onChange={(e) => onActualizarProp('objectFit', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="cover">Cubrir (cover)</option>
                <option value="contain">Contener (contain)</option>
                <option value="fill">Rellenar (fill)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Texto Alternativo</label>
              <input
                type="text"
                value={props.alt || ''}
                onChange={(e) => onActualizarProp('alt', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: TOP APP BAR */}
      {sections.includes('contenido_topappbar') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración TopAppBar</span>
          <div className="space-y-1">
            <label className="text-slate-400">Título de Barra</label>
            <input
              type="text"
              value={props.titulo || ''}
              onChange={(e) => onActualizarProp('titulo', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400 block">Posición Horizontal del Título</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded border border-slate-800">
              {[
                { id: 'left', label: 'Izquierda' },
                { id: 'center', label: 'Centro' },
                { id: 'right', label: 'Derecha' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onActualizarProp('titleAlign', opt.id)}
                  className={`py-1 rounded text-[11px] font-medium transition ${
                    (props.titleAlign || 'left') === opt.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[10px] text-slate-500">
            Pega un nombre de Google Fonts Material Icons (ej. <code className="text-slate-300">shopping_cart</code>) o pega directamente el código <code className="text-slate-300">&lt;svg&gt;</code>.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <MaterialIconField
              label="Ícono Navegación"
              value={props.navigationIcon || 'menu'}
              onChange={(val) => onActualizarProp('navigationIcon', val)}
            />
            <MaterialIconField
              label="Ícono Acción"
              value={props.actionIcon || 'more_vert'}
              onChange={(val) => onActualizarProp('actionIcon', val)}
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: FORMAS (ESTILO FIGMA) */}
      {sections.includes('contenido_forma') && (
        <div className="space-y-2.5 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Propiedades de Forma (Figma)</span>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-slate-400 block">
              Rotación (°)
              <input
                type="number"
                value={props.rotation ?? 0}
                onChange={(e) => onActualizarProp('rotation', Number(e.target.value) || 0)}
                className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
              />
            </label>
            {String(componenteSeleccionado.tipo).toLowerCase() === 'star' ? (
              <label className="text-slate-400 block">
                Puntas
                <input
                  type="number"
                  min="3"
                  max="12"
                  value={props.starPoints ?? 5}
                  onChange={(e) => onActualizarProp('starPoints', Number(e.target.value) || 5)}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                />
              </label>
            ) : String(componenteSeleccionado.tipo).toLowerCase() === 'line' ? (
              <label className="text-slate-400 block">
                Grosor de línea
                <input
                  type="text"
                  value={props.strokeWidth || '2px'}
                  placeholder="2px"
                  onChange={(e) => onActualizarProp('strokeWidth', e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                />
              </label>
            ) : (
              <label className="text-slate-400 block">
                Radio Esquina
                <input
                  type="text"
                  value={props.borderRadius ?? ''}
                  placeholder="12px / 50%"
                  onChange={(e) => onActualizarProp('borderRadius', e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono"
                />
              </label>
            )}
          </div>
          {String(componenteSeleccionado.tipo).toLowerCase() === 'line' && (
            <div className="grid grid-cols-2 gap-2">
              <label className="text-slate-400 block">
                Color línea (token/HEX)
                <input
                  type="text"
                  value={props.borderColor || 'outline'}
                  onChange={(e) => onActualizarProp('borderColor', e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[10px]"
                />
              </label>
              <label className="text-slate-400 block">
                Estilo línea
                <select
                  value={props.borderStyle || 'solid'}
                  onChange={(e) => onActualizarProp('borderStyle', e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
                >
                  <option value="solid">Sólida</option>
                  <option value="dashed">Discontinua</option>
                  <option value="dotted">Punteada</option>
                </select>
              </label>
            </div>
          )}
        </div>
      )}

      {/* SECCIÓN: NAVIGATION BAR */}
      {sections.includes('contenido_navigationbar') && (() => {
        const vistasProyecto = (proyectoActual?.vistas || []).filter((v) => !v.tipoOverlay);
        const navIcons = ['home', 'search', 'heart', 'user', 'settings', 'bell', 'menu', 'plus', 'layers', 'zap', 'check', 'circle', 'square'];
        const parsedItems = String(props.items || 'Inicio:home, Buscar:search, Perfil:user')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((entry) => {
            const [label, icon, viewId] = entry.split(':');
            return { label: (label || '').trim(), icon: (icon || 'home').trim(), viewId: (viewId || '').trim() };
          });
        const updateItemsList = (nextList) => {
          const serialized = nextList
            .map((it) => [it.label || 'Item', it.icon || 'home', it.viewId || ''].filter((part, i) => i < 2 || part).join(':'))
            .join(', ');
          onActualizarProp('items', serialized);
        };
        return (
        <div className="space-y-2.5 border-b border-slate-800 pb-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-300 block text-[11px]">Destinos de Barra Inferior</span>
            <button
              type="button"
              onClick={() => updateItemsList([...parsedItems, { label: 'Vista', icon: 'circle', viewId: vistasProyecto[0]?.id || '' }])}
              className="text-[10px] px-2 py-0.5 rounded bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/30"
            >
              + Destino
            </button>
          </div>
          <div className="space-y-1.5">
            <datalist id="nav-material-icons">
              {navIcons.map((ic) => <option key={ic} value={ic} />)}
              <option value="shopping_cart" />
              <option value="receipt_long" />
              <option value="notifications" />
              <option value="explore" />
            </datalist>
            {parsedItems.map((item, idx) => (
              <div key={idx} className="p-2 rounded border border-slate-800 bg-slate-950 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={item.label}
                    placeholder="Etiqueta"
                    onChange={(e) => {
                      const next = [...parsedItems];
                      next[idx] = { ...next[idx], label: e.target.value };
                      updateItemsList(next);
                    }}
                    className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 text-[11px]"
                  />
                  <input
                    type="text"
                    list="nav-material-icons"
                    value={item.icon}
                    placeholder="home / shopping_cart"
                    onChange={(e) => {
                      const next = [...parsedItems];
                      next[idx] = { ...next[idx], icon: e.target.value };
                      updateItemsList(next);
                    }}
                    className="w-28 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-slate-200 font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    title="Eliminar destino"
                    onClick={() => updateItemsList(parsedItems.filter((_, i) => i !== idx))}
                    className="px-1.5 py-1 text-slate-500 hover:text-red-400"
                  >
                    ×
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500 shrink-0">Navegar a:</span>
                  <select
                    value={item.viewId}
                    onChange={(e) => {
                      const next = [...parsedItems];
                      next[idx] = { ...next[idx], viewId: e.target.value };
                      updateItemsList(next);
                    }}
                    className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-slate-200 text-[11px]"
                  >
                    <option value="">(Solo seleccionar índice)</option>
                    {vistasProyecto.map((v) => (
                      <option key={v.id} value={v.id}>{v.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <label className="block text-slate-400">Formato directo (Etiqueta:Ícono:VistaID)
            <input
              type="text"
              value={props.items || ''}
              placeholder="Inicio:home:vista-1, Perfil:user:vista-4"
              onChange={(e) => onActualizarProp('items', e.target.value)}
              className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 font-mono text-[10px]"
            />
          </label>
          <label className="block text-slate-400">Estilo del elemento activo
            <select value={props.navigationStyle || 'pill'} onChange={e => onActualizarProp('navigationStyle', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200">
              <option value="color">Color en icono y texto</option><option value="pill">Indicador tipo píldora</option><option value="icon">Fondo detrás del icono</option>
            </select>
          </label>
          {[['activeColor', 'Color activo sin fondo', 'primary'], ['activeIconColor', 'Color del icono sobre el fondo activo', 'onSecondaryContainer'], ['activeLabelColor', 'Color del texto activo', 'primary'], ['inactiveIconColor', 'Color del icono inactivo', 'onSurfaceVariant'], ['inactiveLabelColor', 'Color del texto inactivo', 'onSurfaceVariant'], ['activeContainer', 'Fondo del elemento activo', 'secondaryContainer'], ['bg', 'Fondo de barra', 'surface']].map(([key, label, fallback]) => <label key={key} className="block text-slate-400">{label}<input value={props[key] || fallback} onChange={e => onActualizarProp(key, e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[10px]" /></label>)}
          <div className="space-y-1">
            <label className="text-slate-400 block mb-1">Índice Activo (0, 1, 2...)</label>
            <input
              type="number"
              min="0"
              value={props.activo ?? 0}
              onChange={(e) => onActualizarProp('activo', parseInt(e.target.value) || 0)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
        );
      })()}

      {/* SECCIÓN: TABS */}
      {sections.includes('contenido_tabs') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Tabs (Pestañas)</span>
          <div className="space-y-1">
            <label className="text-slate-400">Pestañas (Separadas por comas)</label>
            <input
              type="text"
              value={props.tabs || ''}
              placeholder="General, Detalles, Configuración"
              onChange={(e) => onActualizarProp('tabs', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400 block mb-1">Pestaña Activa (Índice 0, 1, 2...)</label>
            <input
              type="number"
              min="0"
              value={props.activo ?? 0}
              onChange={(e) => onActualizarProp('activo', parseInt(e.target.value) || 0)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: LIST ITEM */}
      {sections.includes('contenido_listitem') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración ListItem</span>
          <div className="space-y-1">
            <label className="text-slate-400">Título Principal (Headline)</label>
            <input
              type="text"
              value={props.headline || ''}
              onChange={(e) => onActualizarProp('headline', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Texto Secundario (Supporting text)</label>
            <input
              type="text"
              value={props.supportingText || ''}
              onChange={(e) => onActualizarProp('supportingText', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Ícono Líder</label>
              <select
                value={props.leadingIcon || 'box'}
                onChange={(e) => onActualizarProp('leadingIcon', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="box">Caja</option>
                <option value="user">Usuario</option>
                <option value="bell">Campana</option>
                <option value="home">Inicio</option>
                <option value="heart">Corazón</option>
                <option value="">(Ninguno)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Ícono Final</label>
              <select
                value={props.trailingIcon || 'chevronRight'}
                onChange={(e) => onActualizarProp('trailingIcon', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              >
                <option value="chevronRight">Flecha (Chevron)</option>
                <option value="moreVertical">Más Opciones</option>
                <option value="check">Check</option>
                <option value="">(Ninguno)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: AVATAR */}
      {sections.includes('contenido_avatar') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Avatar</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Iniciales (Texto)</label>
              <input
                type="text"
                value={props.texto || ''}
                placeholder="JD"
                maxLength={3}
                onChange={(e) => onActualizarProp('texto', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Tamaño (Size)</label>
              <input
                type="text"
                value={props.size || '44px'}
                onChange={(e) => onActualizarProp('size', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">URL Foto (Opcional)</label>
            <input
              type="text"
              value={props.src || ''}
              placeholder="https://..."
              onChange={(e) => onActualizarProp('src', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 text-[11px]"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: BADGE */}
      {sections.includes('contenido_badge') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Badge</span>
          <div className="space-y-1">
            <label className="text-slate-400">Texto / Conteo Numérico</label>
            <input
              type="text"
              value={props.texto || ''}
              placeholder="3 o 99+"
              onChange={(e) => onActualizarProp('texto', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 font-mono"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: CIRCULAR PROGRESS */}
      {sections.includes('contenido_circularprogress') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración CircularProgress</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Diámetro (px)</label>
              <input
                type="text"
                value={props.size || '36px'}
                onChange={(e) => onActualizarProp('size', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Grosor (Stroke)</label>
              <input
                type="text"
                value={props.strokeWidth || '4px'}
                onChange={(e) => onActualizarProp('strokeWidth', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: LINEAR PROGRESS */}
      {sections.includes('contenido_linearprogress') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración LinearProgress</span>
          <div className="space-y-1">
            <div className="flex justify-between items-center text-slate-400">
              <label>Porcentaje de Avance</label>
              <span className="font-mono text-[11px] font-semibold text-teal-400">{props.progress ?? 65}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={props.progress ?? 65}
              onChange={(e) => onActualizarProp('progress', parseInt(e.target.value) || 0)}
              className="w-full accent-teal-500 cursor-pointer"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400 block mb-1">Altura de la Barra</label>
            <input
              type="text"
              value={props.height || '6px'}
              onChange={(e) => onActualizarProp('height', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: SNACKBAR */}
      {sections.includes('contenido_snackbar') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Configuración Snackbar</span>
          <div className="space-y-1">
            <label className="text-slate-400">Mensaje de Notificación</label>
            <input
              type="text"
              value={props.mensaje || props.texto || ''}
              onChange={(e) => onActualizarProp('mensaje', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="text-slate-400">Texto de Acción (Opcional)</label>
            <input
              type="text"
              value={props.actionText || ''}
              placeholder="Deshacer"
              onChange={(e) => onActualizarProp('actionText', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: MOTOR DE LAYOUTS (BOX, ROW, COLUMN) */}
      {sections.includes('contenido_rangeslider') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Range Slider</span>
          <label className="text-slate-400 block">Etiqueta<input value={props.etiqueta || ''} onChange={(e) => onActualizarProp('etiqueta', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200" /></label>
          <div className="grid grid-cols-2 gap-2">
            {['valueStart', 'valueEnd', 'min', 'max'].map(key => <label key={key} className="text-slate-400">{key}<input type="number" value={props[key] ?? 0} onChange={(e) => onActualizarProp(key, Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></label>)}
          </div>
        </div>
      )}

      {sections.includes('contenido_segmentedbutton') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Segmented Button</span>
          <label className="text-slate-400 block">Opciones separadas por coma<input value={props.items || ''} onChange={(e) => onActualizarProp('items', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200" /></label>
          <label className="text-slate-400 block">Opcion seleccionada<input type="number" min="0" value={props.activo ?? 0} onChange={(e) => onActualizarProp('activo', Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200" /></label>
        </div>
      )}

      {sections.includes('contenido_navigationrail') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Navigation Rail</span>
          <label className="text-slate-400 block">Items: etiqueta:icono<input value={props.items || ''} onChange={(e) => onActualizarProp('items', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200" /></label>
          <label className="text-slate-400 block">Indice activo<input type="number" min="0" value={props.activo ?? 0} onChange={(e) => onActualizarProp('activo', Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200" /></label>
        </div>
      )}

      {sections.includes('layout_box') && (
        <div className="space-y-2.5 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Box (Apilamiento y Ubicación)</span>
          <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={props.overlap !== false}
              onChange={(e) => onActualizarProp('overlap', e.target.checked)}
            />
            <span>Superponer elementos (uno encima de otro según orden)</span>
          </label>
          <div className="flex items-start justify-between gap-3 pt-1">
            <div className="flex-1 space-y-1">
              <label className="text-slate-400 block">Alineación por defecto</label>
              <select
                value={props.alignment || 'center'}
                onChange={(e) => onActualizarProp('alignment', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="top-start">Arriba Izquierda</option>
                <option value="top-center">Arriba Centro</option>
                <option value="top-end">Arriba Derecha</option>
                <option value="center-start">Centro Izquierda</option>
                <option value="center">Centro Total</option>
                <option value="center-end">Centro Derecha</option>
                <option value="bottom-start">Abajo Izquierda</option>
                <option value="bottom-center">Abajo Centro</option>
                <option value="bottom-end">Abajo Derecha</option>
              </select>
            </div>
            <AlignmentGrid
              value={props.alignment || 'center'}
              onChange={(val) => onActualizarProp('alignment', val)}
            />
          </div>
        </div>
      )}

      {sections.includes('layout_row') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Disposición Row (Horizontal)</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Distribución Horizontal</label>
              <select
                value={props.horizontalArrangement || 'start'}
                onChange={(e) => onActualizarProp('horizontalArrangement', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="start">Inicio (Start)</option>
                <option value="center">Centro (Center)</option>
                <option value="end">Final (End)</option>
                <option value="space-between">Separados (Between)</option>
                <option value="space-around">Alrededor (Around)</option>
                <option value="space-evenly">Equitativo (Evenly)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Alineación Vertical</label>
              <select
                value={props.verticalAlignment || 'center'}
                onChange={(e) => onActualizarProp('verticalAlignment', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="top">Arriba (Top)</option>
                <option value="center">Centro (Center)</option>
                <option value="bottom">Abajo (Bottom)</option>
                <option value="stretch">Estirar (Stretch)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-slate-400 block mb-1">Separación (Gap)</label>
              <input
                type="text"
                value={props.gap || ''}
                placeholder="12px"
                onChange={(e) => onActualizarProp('gap', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="row-wrap"
                checked={Boolean(props.wrap)}
                onChange={(e) => onActualizarProp('wrap', e.target.checked)}
                className="rounded bg-slate-950 border-slate-800 text-blue-600 focus:ring-0"
              />
              <label htmlFor="row-wrap" className="text-slate-300 cursor-pointer">Multilínea (Wrap)</label>
            </div>
          </div>
        </div>
      )}

      {sections.includes('layout_column') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Disposición Column (Vertical)</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Distribución Vertical</label>
              <select
                value={props.verticalArrangement || 'start'}
                onChange={(e) => onActualizarProp('verticalArrangement', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="start">Inicio (Top)</option>
                <option value="center">Centro (Center)</option>
                <option value="end">Final (Bottom)</option>
                <option value="space-between">Separados (Between)</option>
                <option value="space-around">Alrededor (Around)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Alineación Horizontal</label>
              <select
                value={props.horizontalAlignment || 'stretch'}
                onChange={(e) => onActualizarProp('horizontalAlignment', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1.5 text-slate-200"
              >
                <option value="stretch">Estirar (Stretch)</option>
                <option value="start">Izquierda (Start)</option>
                <option value="center">Centro (Center)</option>
                <option value="end">Derecha (End)</option>
              </select>
            </div>
          </div>
          <div className="space-y-1 pt-1">
            <label className="text-slate-400 block mb-1">Separación (Gap)</label>
            <input
              type="text"
              value={props.gap || ''}
              placeholder="12px"
              onChange={(e) => onActualizarProp('gap', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
            />
          </div>
        </div>
      )}

      {/* SECCIÓN: DIMENSIONES */}
      {['topappbar', 'appbar', 'navigationbar', 'bottomnav'].includes(String(componenteSeleccionado.tipo).toLowerCase()) && <div className="space-y-2 border-b border-slate-800 pb-3">
        <span className="font-semibold text-slate-300 block text-[11px]">Alcance de la barra</span>
        <label className="text-slate-400 block">Aplicar en<select value={props.applyToScreens || 'current'} onChange={e => onActualizarProp('applyToScreens', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"><option value="current">Esta pantalla</option><option value="all">Todas las pantallas</option><option value="selected">Pantallas seleccionadas</option></select></label>
        {props.applyToScreens === 'selected' && <label className="text-slate-400 block">IDs de pantalla separados por coma<input value={Array.isArray(props.screenIds) ? props.screenIds.join(', ') : (props.screenIds || '')} onChange={e => onActualizarProp('screenIds', e.target.value.split(',').map(id => id.trim()).filter(Boolean))} placeholder={proyectoActual?.vistas.map(v => v.id).join(', ')} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></label>}
        {['navigationbar', 'bottomnav'].includes(String(componenteSeleccionado.tipo).toLowerCase()) && <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={props.showLabels !== false} onChange={e => onActualizarProp('showLabels', e.target.checked)} />Mostrar etiquetas de destinos</label>}
        {['topappbar', 'appbar'].includes(String(componenteSeleccionado.tipo).toLowerCase()) && <>
          <div className="grid grid-cols-2 gap-2 text-slate-300"><label className="flex items-center gap-2"><input type="checkbox" checked={props.showNavigationIcon !== false} onChange={e => onActualizarProp('showNavigationIcon', e.target.checked)} />Icono inicial</label><label className="flex items-center gap-2"><input type="checkbox" checked={props.showActionIcon !== false} onChange={e => onActualizarProp('showActionIcon', e.target.checked)} />Icono final</label></div>
          <label className="flex items-center gap-2 text-slate-300"><input type="checkbox" checked={props.showTitle !== false} onChange={e => onActualizarProp('showTitle', e.target.checked)} />Mostrar título</label>
          <label className="text-slate-400 block">Tipo de título<select value={props.titleType || 'text'} onChange={e => onActualizarProp('titleType', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"><option value="text">Texto</option><option value="image">Imagen</option><option value="icon">Icono</option><option value="none">Ninguno</option></select></label>
          {props.titleType === 'image' && <label className="text-slate-400 block">URL de imagen<input value={props.titleImage || ''} onChange={e => onActualizarProp('titleImage', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></label>}
          {props.titleType === 'icon' && <MaterialIconField label="Icono de título" value={props.titleIcon || 'home'} onChange={val => onActualizarProp('titleIcon', val)} />}
        </>}
      </div>}

      {sections.includes('dimensiones') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Dimensiones</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Ancho (Width)</label>
              <input
                type="text"
                value={props.width || props.ancho || ''}
                placeholder="100% / auto"
                onChange={(e) => onActualizarProp('width', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Alto (Height)</label>
              <input
                type="text"
                value={props.height || ''}
                placeholder="auto / 120px"
                onChange={(e) => onActualizarProp('height', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Ancho Máximo</label>
              <input
                type="text"
                value={props.maxWidth || ''}
                placeholder="Ej. 100%"
                onChange={(e) => onActualizarProp('maxWidth', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Alto Mínimo</label>
              <input
                type="text"
                value={props.minHeight || ''}
                placeholder="Ej. 60px"
                onChange={(e) => onActualizarProp('minHeight', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div><label className="text-slate-400 block mb-1">Weight / Flex Grow</label><input type="number" min="0" step="0.1" value={props.weight ?? 0} onChange={(e) => onActualizarProp('weight', Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></div>
            <div><label className="text-slate-400 block mb-1">Flex Shrink</label><input type="number" min="0" step="0.1" value={props.shrink ?? 1} onChange={(e) => onActualizarProp('shrink', Number(e.target.value))} className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-slate-400">Fijar posición<select value={props.fixedPosition || 'none'} onChange={(e) => onActualizarProp('fixedPosition', e.target.value === 'none' ? '' : e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"><option value="none">Normal</option><option value="top">Top</option><option value="bottom">Bottom</option></select></label>
            <label className="text-slate-400">Separación (px)<input type="number" min="0" value={props.fixedOffset ?? 0} onChange={(e) => onActualizarProp('fixedOffset', Number(e.target.value))} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200" /></label>
          </div>
        </div>
      )}

      {/* SECCIÓN: POSICIONAMIENTO ESTILO FIGMA */}
      <div className="space-y-2.5 border-b border-slate-800 pb-3">
        <span className="font-semibold text-slate-300 block text-[11px]">Posicionamiento (Estilo Figma)</span>
        <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded border border-slate-800">
          {[
            { id: 'flow', label: 'Auto Layout' },
            { id: 'absolute', label: 'Posición Libre (X/Y)' }
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onActualizarProp('positionMode', mode.id === 'flow' ? '' : 'absolute')}
              className={`py-1 rounded text-[10px] font-medium transition ${
                (props.positionMode || 'flow') === mode.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-1.5">
            <label className="text-slate-400 block text-[11px]">Punto de Anclaje</label>
            <p className="text-[10px] text-slate-500">
              Ubica el elemento en el lienzo o dentro de un Box en 9 puntos.
            </p>
            <label className="flex items-center gap-2 text-slate-300 pt-1">
              <input type="checkbox" checked={Boolean(props.fillMaxWidth)} onChange={e => onActualizarProp('fillMaxWidth', e.target.checked)} />
              Fill max width
            </label>
            <label className="flex items-center gap-2 text-slate-300">
              <input type="checkbox" checked={Boolean(props.fillMaxHeight)} onChange={e => onActualizarProp('fillMaxHeight', e.target.checked)} />
              Fill max height
            </label>
          </div>
          <AlignmentGrid
            value={props.boxAlignment || props.anchorPoint || ''}
            allowClear
            onChange={(val) => {
              onActualizarProp('boxAlignment', val);
              onActualizarProp('anchorPoint', val);
            }}
          />
        </div>

        {props.positionMode === 'absolute' && (
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <label className="text-slate-400">Top
              <input type="text" value={props.top ?? '16px'} placeholder="16px" onChange={e => onActualizarProp('top', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]" />
            </label>
            <label className="text-slate-400">Left
              <input type="text" value={props.left ?? '16px'} placeholder="16px" onChange={e => onActualizarProp('left', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]" />
            </label>
            <label className="text-slate-400">Z-Index
              <input type="number" value={props.zIndex ?? 20} onChange={e => onActualizarProp('zIndex', Number(e.target.value))} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]" />
            </label>
            <label className="text-slate-400">Right
              <input type="text" value={props.right ?? ''} placeholder="auto" onChange={e => onActualizarProp('right', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]" />
            </label>
            <label className="text-slate-400">Bottom
              <input type="text" value={props.bottom ?? ''} placeholder="auto" onChange={e => onActualizarProp('bottom', e.target.value)} className="w-full mt-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]" />
            </label>
          </div>
        )}
      </div>

      {/* SECCIÓN: ESPACIADO */}
      {sections.includes('espaciado') && (
        <div className="space-y-2 border-b border-slate-800 pb-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Espaciado y Márgenes</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1">Relleno (Padding)</label>
              <input
                type="text"
                value={props.padding ?? ''}
                placeholder="16px"
                onChange={(e) => onActualizarProp('padding', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Margen (Margin)</label>
              <input
                type="text"
                value={props.margin ?? ''}
                placeholder="0 auto"
                onChange={(e) => onActualizarProp('margin', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECCIÓN: ESTILOS VISUALES Y COLORES */}
      {sections.includes('estilos') && (
        <div className="space-y-3">
          <span className="font-semibold text-slate-300 block text-[11px]">Estilos y Colores</span>

          {/* Color de Fondo */}
          <div className="space-y-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 text-[11px] font-medium">Color de Fondo</label>
              {isSemanticToken(props.bg) ? (
                <span className="text-[9px] text-teal-400 bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-800/60 font-mono font-semibold">
                  Heredado: {props.bg}
                </span>
              ) : (
                <span className="text-[9px] text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60 font-mono font-semibold">
                  Personalizado manual
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="color"
                value={
                  props.bg?.startsWith('#')
                    ? props.bg
                    : resolveM3Color(props.bg || 'surface', modoTema, paletaPersonalizada)
                }
                onChange={(e) => { onActualizarProp('bg', e.target.value); onActualizarProp('gradient', ''); onActualizarProp('gradientColors', ''); }}
                className="w-7 h-7 rounded cursor-pointer border border-slate-700 bg-transparent p-0"
                title="Personalizar color manualmente"
              />
              <input
                type="text"
                value={props.bg || ''}
                placeholder="primary / #hex"
                onChange={(e) => { onActualizarProp('bg', e.target.value); onActualizarProp('gradient', ''); onActualizarProp('gradientColors', ''); }}
                className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
              />
              {!isSemanticToken(props.bg) && (
                <button
                  onClick={() => onActualizarProp('bg', def?.defaultProps?.bg || 'surface')}
                  className="px-2 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
                  title="Restablecer al token de tema por defecto"
                >
                  Restablecer
                </button>
              )}
            </div>

            {/* Tokens M3 rápidos para Fondo */}
            <div className="pt-1">
              <span className="text-[10px] text-slate-500 block mb-1">Tokens del Tema:</span>
              <div className="flex flex-wrap gap-1">
                {['primary', 'primaryContainer', 'secondary', 'secondaryContainer', 'surface', 'surfaceVariant', 'background', 'transparent'].map(tok => (
                  <button
                    key={tok}
                    onClick={() => { onActualizarProp('bg', tok); onActualizarProp('gradient', ''); onActualizarProp('gradientColors', ''); }}
                    className={`px-1.5 py-0.5 rounded text-[10px] border font-mono transition ${
                      props.bg === tok
                        ? 'bg-teal-900/60 border-teal-500 text-teal-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-slate-800 pt-2">
              <label className="text-slate-300 text-[11px] font-medium block">Relleno degradado</label>
              <p className="text-[10px] text-slate-500">Usa dos o más colores HEX separados por coma.</p>
              <input type="text" value={props.gradientColors || ''} placeholder="#7c3aed, #ec4899, #f59e0b" onChange={(e) => {
                const colors = e.target.value.split(',').map(color => color.trim()).filter(Boolean);
                onActualizarProp('gradientColors', e.target.value);
                onActualizarProp('gradient', colors.length >= 2 ? `linear-gradient(${props.gradientAngle || 135}deg, ${colors.join(', ')})` : '');
              }} className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[10px]" aria-label="Colores del degradado" />
              <div className="flex items-center gap-2">
                <label className="flex-1 text-[10px] text-slate-400">Ángulo <input type="number" min="0" max="360" value={props.gradientAngle ?? 135} onChange={(e) => {
                  const angle = Number(e.target.value); onActualizarProp('gradientAngle', angle);
                  const colors = String(props.gradientColors || '').split(',').map(color => color.trim()).filter(Boolean);
                  if (colors.length >= 2) onActualizarProp('gradient', `linear-gradient(${angle}deg, ${colors.join(', ')})`);
                }} className="w-full mt-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200" /></label>
                <button type="button" onClick={() => { onActualizarProp('gradientColors', ''); onActualizarProp('gradient', ''); onActualizarProp('bg', def?.defaultProps?.bg || 'surface'); }} className="mt-4 px-2 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700">Restablecer</button>
              </div>
              <div className="flex gap-1.5 pt-1"><button type="button" onClick={() => { onActualizarProp('gradientColors', '#6366f1, #a855f7'); onActualizarProp('gradient', 'linear-gradient(135deg, #6366f1, #a855f7)'); }} className="h-5 flex-1 rounded" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }} title="Índigo a violeta" /><button type="button" onClick={() => { onActualizarProp('gradientColors', '#f97316, #ec4899'); onActualizarProp('gradient', 'linear-gradient(135deg, #f97316, #ec4899)'); }} className="h-5 flex-1 rounded" style={{ background: 'linear-gradient(135deg, #f97316, #ec4899)' }} title="Atardecer" /><button type="button" onClick={() => { onActualizarProp('gradientColors', '#14b8a6, #3b82f6, #8b5cf6'); onActualizarProp('gradient', 'linear-gradient(135deg, #14b8a6, #3b82f6, #8b5cf6)'); }} className="h-5 flex-1 rounded" style={{ background: 'linear-gradient(135deg, #14b8a6, #3b82f6, #8b5cf6)' }} title="Tricolor" /></div>
            </div>
          </div>

          {/* Color de Texto */}
          <div className="space-y-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 text-[11px] font-medium">Color de Texto</label>
              {isSemanticToken(props.textColor || props.color) ? (
                <span className="text-[9px] text-teal-400 bg-teal-950/60 px-1.5 py-0.5 rounded border border-teal-800/60 font-mono font-semibold">
                  Heredado: {props.textColor || props.color}
                </span>
              ) : (
                <span className="text-[9px] text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/60 font-mono font-semibold">
                  Personalizado manual
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="color"
                value={
                  (props.textColor || props.color)?.startsWith('#')
                    ? (props.textColor || props.color)
                    : resolveM3Color(props.textColor || props.color || 'onSurface', modoTema, paletaPersonalizada)
                }
                onChange={(e) => onActualizarProp(componenteSeleccionado.tipo === 'Text' || componenteSeleccionado.tipo === 'texto' ? 'color' : 'textColor', e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border border-slate-700 bg-transparent p-0"
                title="Personalizar color de texto manualmente"
              />
              <input
                type="text"
                value={props.textColor || props.color || ''}
                placeholder="onSurface / #hex"
                onChange={(e) => onActualizarProp(componenteSeleccionado.tipo === 'Text' || componenteSeleccionado.tipo === 'texto' ? 'color' : 'textColor', e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px]"
              />
              {!isSemanticToken(props.textColor || props.color) && (
                <button
                  onClick={() => onActualizarProp(
                    componenteSeleccionado.tipo === 'Text' || componenteSeleccionado.tipo === 'texto' ? 'color' : 'textColor',
                    def?.defaultProps?.color || def?.defaultProps?.textColor || 'onSurface'
                  )}
                  className="px-2 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
                  title="Restablecer al token de tema por defecto"
                >
                  Restablecer
                </button>
              )}
            </div>

            {/* Tokens M3 rápidos para Texto */}
            <div className="pt-1">
              <span className="text-[10px] text-slate-500 block mb-1">Tokens del Tema:</span>
              <div className="flex flex-wrap gap-1">
                {['onPrimary', 'onPrimaryContainer', 'onSecondary', 'onSecondaryContainer', 'onSurface', 'onSurfaceVariant', 'onBackground', 'primary'].map(tok => (
                  <button
                    key={tok}
                    onClick={() => onActualizarProp(componenteSeleccionado.tipo === 'Text' || componenteSeleccionado.tipo === 'texto' ? 'color' : 'textColor', tok)}
                    className={`px-1.5 py-0.5 rounded text-[10px] border font-mono transition ${
                      (props.textColor === tok || props.color === tok)
                        ? 'bg-teal-900/60 border-teal-500 text-teal-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-slate-400 block mb-1">Borde Redondeado</label>
              <input
                type="text"
                value={props.borderRadius || ''}
                placeholder="8px / 50%"
                onChange={(e) => onActualizarProp('borderRadius', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Opacidad (0 - 1)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={props.opacity !== undefined ? props.opacity : 1}
                onChange={(e) => onActualizarProp('opacity', parseFloat(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200"
              />
            </div>
          </div>

          {/* Bordes (Ancho, Estilo, Color) */}
          <div className="space-y-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-300 text-[11px] font-medium block">Borde</span>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="text-slate-400 text-[10px]">
                Grosor
                <input
                  type="text"
                  value={props.borderWidth ?? ''}
                  placeholder="0px / 1px"
                  onChange={(e) => onActualizarProp('borderWidth', e.target.value)}
                  className="w-full mt-1 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-slate-200 font-mono"
                />
              </label>
              <label className="text-slate-400 text-[10px]">
                Estilo
                <select
                  value={props.borderStyle || 'solid'}
                  onChange={(e) => onActualizarProp('borderStyle', e.target.value)}
                  className="w-full mt-1 bg-slate-900 border border-slate-800 rounded px-1 py-1 text-slate-200"
                >
                  <option value="solid">Sólido</option>
                  <option value="dashed">Discontinuo</option>
                  <option value="dotted">Punteado</option>
                  <option value="none">Ninguno</option>
                </select>
              </label>
              <label className="text-slate-400 text-[10px]">
                Color
                <div className="flex items-center gap-1 mt-1">
                  <input
                    type="color"
                    value={props.borderColor?.startsWith('#') ? props.borderColor : resolveM3Color(props.borderColor || 'outline', modoTema, paletaPersonalizada)}
                    onChange={(e) => onActualizarProp('borderColor', e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border border-slate-700 bg-transparent p-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={props.borderColor || ''}
                    placeholder="outline"
                    onChange={(e) => onActualizarProp('borderColor', e.target.value)}
                    className="w-full min-w-0 bg-slate-900 border border-slate-800 rounded px-1 py-1 text-slate-200 font-mono"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Sombra / Elevación */}
          <div className="space-y-1.5 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
            <span className="text-slate-300 text-[11px] font-medium block">Sombra / Elevación</span>
            <div className="grid grid-cols-4 gap-1">
              {[
                { label: 'Ninguna', shadow: 'none', elev: 0 },
                { label: 'Suave', shadow: '0 2px 8px rgba(0,0,0,0.12)', elev: 1 },
                { label: 'Media', shadow: '0 8px 18px rgba(0,0,0,0.20)', elev: 3 },
                { label: 'Alta', shadow: '0 16px 32px rgba(0,0,0,0.28)', elev: 6 }
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onActualizarProp('boxShadow', preset.shadow);
                    onActualizarProp('elevation', preset.elev);
                  }}
                  className={`py-1 rounded text-[10px] border transition ${
                    (props.boxShadow || '') === preset.shadow
                      ? 'bg-blue-600/30 border-blue-500 text-blue-200 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={props.boxShadow || ''}
              placeholder="CSS box-shadow (ej. 0 4px 12px rgba(0,0,0,0.2))"
              onChange={(e) => onActualizarProp('boxShadow', e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[10px]"
            />
          </div>
        </div>
      )}
    </div>
  );
};

