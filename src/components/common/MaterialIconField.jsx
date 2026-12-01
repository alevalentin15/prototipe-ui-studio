import React from 'react';
import { Icon, normalizePastedIconValue } from './Icon.jsx';

const MATERIAL_PRESETS = [
  { value: 'menu', label: 'menu (Menú)' },
  { value: 'arrow_back', label: 'arrow_back (Atrás)' },
  { value: 'close', label: 'close (Cerrar)' },
  { value: 'more_vert', label: 'more_vert (Más opciones)' },
  { value: 'search', label: 'search (Buscar)' },
  { value: 'notifications', label: 'notifications (Campana)' },
  { value: 'settings', label: 'settings (Ajustes)' },
  { value: 'shopping_cart', label: 'shopping_cart (Carrito)' },
  { value: 'favorite', label: 'favorite (Favorito)' },
  { value: 'person', label: 'person (Usuario)' },
  { value: 'share', label: 'share (Compartir)' },
  { value: 'filter_list', label: 'filter_list (Filtro)' },
  { value: 'add', label: 'add (Agregar)' },
  { value: 'home', label: 'home (Inicio)' }
];

/**
 * Selector de íconos Material / SVG pegado desde Google Fonts o Figma.
 */
export const MaterialIconField = ({ label, value = '', onChange, placeholder = 'arrow_back o pega <svg>' }) => {
  const isSvg = typeof value === 'string' && value.trim().toLowerCase().startsWith('<svg');

  const handleInputChange = (e) => {
    onChange(normalizePastedIconValue(e.target.value));
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData?.getData('text/plain');
    if (!pasted) return;
    const normalized = normalizePastedIconValue(pasted);
    if (normalized) {
      e.preventDefault();
      onChange(normalized);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-slate-400 text-[11px]">{label}</label>
        <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-slate-900 border border-slate-800 text-slate-200" title="Vista previa del ícono">
          <Icon name={value || 'menu'} className="w-4 h-4" />
        </span>
      </div>
      <input
        type="text"
        value={isSvg ? '<svg ...> (SVG pegado)' : (value || '')}
        onChange={handleInputChange}
        onPaste={handlePaste}
        placeholder={placeholder}
        title="Escribe nombre de Material Symbol (ej. shopping_cart) o pega el SVG / snippet de Google Fonts"
        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-mono text-[11px] focus:outline-none focus:border-blue-500"
      />
      <select
        value={MATERIAL_PRESETS.some(p => p.value === value) ? value : ''}
        onChange={(e) => {
          if (e.target.value) onChange(e.target.value);
        }}
        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-300 text-[10px]"
      >
        <option value="">Elegir Material Icon rápido…</option>
        {MATERIAL_PRESETS.map(p => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>
    </div>
  );
};
