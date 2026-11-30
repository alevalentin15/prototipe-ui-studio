import React, { useState } from 'react';
import { PropertiesTab } from './PropertiesTab.jsx';
import { ActionsTab } from './ActionsTab.jsx';
import { CanvasPropertiesTab } from './CanvasPropertiesTab.jsx';
import { ProgrammingTab } from './ProgrammingTab.jsx';
import { LayersTree } from './LayersTree.jsx';
import { ResizeHandle } from '../common/ResizeHandle.jsx';

/**
 * Inspector Panel — panel derecho con 3 pestañas:
 *   1. Propiedades   → ajustes visuales y enlace de variables
 *   2. Acciones + Programación → eventos onClick + bloques IF/ELSE
 *   3. Lienzo        → configuración de la vista/pantalla
 *
 * También muestra el árbol de capas al pie (en las pestañas de componente).
 */
export const InspectorPanel = ({
  pestanaInspector,
  onCambiarPestanaInspector,
  componenteSeleccionado,
  vistaActual,
  proyectoActual,
  modoTema = 'claro',
  paletaPersonalizada = null,
  paletasTema = null,
  onActualizarProp,
  onGuardarComoReutilizable,
  onActualizarAccion,
  onActualizarOverlays,
  onCrearVistaOverlay,
  onActualizarVistaOverlay,
  onActualizarLienzo,
  onCambiarModoTema,
  onActualizarColorTema,
  onActualizarVariables,
  onActualizarReglas,
  onAbrirVista,
  idComponenteSeleccionado,
  onSeleccionarComponente,
  onEliminarComponente,
  onRenombrarComponente,
}) => {
  const [width, setWidth] = useState(320);
  const esLienzoSeleccionado = idComponenteSeleccionado === 'canvas';

  // Sub-pestaña dentro de "Acciones + Programación"
  const [subTabAP, setSubTabAP] = useState('acciones'); // 'acciones' | 'programacion'

  const tabs = [
    { key: 'propiedades', label: 'Propiedades', color: 'text-blue-400' },
    { key: 'acciones', label: 'Acciones & Prog.', color: 'text-amber-400' },
    { key: 'lienzo', label: 'Lienzo', color: 'text-teal-400' },
  ];

  const handleTabClick = (key) => {
    if (key === 'lienzo') onSeleccionarComponente('canvas');
    else if (esLienzoSeleccionado) onSeleccionarComponente(null);
    onCambiarPestanaInspector(key);
  };

  return (
    <aside style={{ width }} className="relative bg-slate-900 border-l border-slate-800 flex flex-col shrink-0">
      <ResizeHandle className="absolute left-[-3px] top-0" direction="vertical" onResize={delta => {
        setWidth(Math.max(260, Math.min(560, width - delta)));
      }} />

      {/* ── Pestañas principales ── */}
      <div className="h-10 border-b border-slate-800 flex items-center px-1 gap-0.5 bg-slate-900 shrink-0">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={`flex-1 py-1.5 text-[11px] font-medium rounded transition truncate ${
              pestanaInspector === tab.key
                ? `bg-slate-800 ${tab.color} font-semibold`
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">

        {/* ── LIENZO ── */}
        {pestanaInspector === 'lienzo' && (
          <CanvasPropertiesTab
            vistaActual={vistaActual}
            proyectoActual={proyectoActual}
            modoTema={modoTema}
            paletaPersonalizada={paletaPersonalizada}
            paletasTema={paletasTema}
            onActualizarLienzo={onActualizarLienzo}
            onCambiarModoTema={onCambiarModoTema}
            onActualizarColorTema={onActualizarColorTema}
          />
        )}

        {/* ── PROPIEDADES ── */}
        {pestanaInspector === 'propiedades' && (
          <>
            {/* Renombrar alias del componente */}
            {componenteSeleccionado && onRenombrarComponente && (
              <div className="pb-3 border-b border-slate-800">
                <label className="block text-[11px] text-slate-400 mb-1">
                  Nombre / Alias del componente
                </label>
                <input
                  key={componenteSeleccionado.id}
                  defaultValue={componenteSeleccionado.etiqueta || ''}
                  onBlur={e => {
                    const val = e.target.value.trim();
                    if (val && val !== componenteSeleccionado.etiqueta) {
                      onRenombrarComponente(componenteSeleccionado.id, val);
                    }
                  }}
                  placeholder="Alias para identificar el componente"
                  className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            )}
            <PropertiesTab
              componenteSeleccionado={componenteSeleccionado}
              proyectoActual={proyectoActual}
              modoTema={modoTema}
              paletaPersonalizada={paletaPersonalizada}
              onActualizarProp={onActualizarProp}
              onGuardarComoReutilizable={onGuardarComoReutilizable}
            />
          </>
        )}

        {/* ── ACCIONES + PROGRAMACIÓN (pestaña fusionada) ── */}
        {pestanaInspector === 'acciones' && (
          <div className="space-y-3">
            {/* Sub-pestañas */}
            <div className="flex border border-slate-800 rounded-lg overflow-hidden text-[11px] font-medium">
              <button
                onClick={() => setSubTabAP('acciones')}
                className={`flex-1 py-1.5 transition ${
                  subTabAP === 'acciones'
                    ? 'bg-amber-900/50 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950'
                }`}
              >
                ⚡ Acciones (onClick)
              </button>
              <button
                onClick={() => setSubTabAP('programacion')}
                className={`flex-1 py-1.5 transition ${
                  subTabAP === 'programacion'
                    ? 'bg-violet-900/50 text-violet-300'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-950'
                }`}
              >
                🧠 Programación (IF/ELSE)
              </button>
            </div>

            {subTabAP === 'acciones' && (
              <ActionsTab
                componenteSeleccionado={componenteSeleccionado}
                proyectoActual={proyectoActual}
                onActualizarAccion={onActualizarAccion}
                onActualizarOverlays={onActualizarOverlays}
                onCrearVistaOverlay={onCrearVistaOverlay}
                onActualizarVistaOverlay={onActualizarVistaOverlay}
              />
            )}

            {subTabAP === 'programacion' && (
              <ProgrammingTab
                proyectoActual={proyectoActual}
                onActualizarVariables={onActualizarVariables}
                onActualizarReglas={onActualizarReglas}
                onSeleccionarComponente={onSeleccionarComponente}
                onAbrirVista={onAbrirVista}
              />
            )}
          </div>
        )}

        {/* ── ÁRBOL DE CAPAS (siempre visible excepto en Lienzo) ── */}
        {vistaActual && pestanaInspector !== 'lienzo' && (
          <div className="pt-4 border-t border-slate-800">
            <span className="text-xs font-semibold text-slate-400 block mb-2">Árbol de Capas</span>
            <LayersTree
              componentes={vistaActual.componentes}
              idComponenteSeleccionado={idComponenteSeleccionado}
              onSeleccionarComponente={onSeleccionarComponente}
              onEliminarComponente={onEliminarComponente}
              onRenombrarComponente={onRenombrarComponente}
            />
          </div>
        )}
      </div>
    </aside>
  );
};
