import React from 'react';

const GRID_POINTS = [
  { id: 'top-start', label: 'Arriba Izquierda' },
  { id: 'top-center', label: 'Arriba Centro' },
  { id: 'top-end', label: 'Arriba Derecha' },
  { id: 'center-start', label: 'Centro Izquierda' },
  { id: 'center', label: 'Centro' },
  { id: 'center-end', label: 'Centro Derecha' },
  { id: 'bottom-start', label: 'Abajo Izquierda' },
  { id: 'bottom-center', label: 'Abajo Centro' },
  { id: 'bottom-end', label: 'Abajo Derecha' }
];

/**
 * Selector visual 3x3 estilo Figma para elegir el punto de anclaje / alineación.
 */
export const AlignmentGrid = ({ value = 'center', onChange, allowClear = false }) => {
  return (
    <div className="inline-grid grid-cols-3 gap-1 p-1.5 rounded-lg bg-slate-950 border border-slate-800">
      {GRID_POINTS.map((pt) => {
        const active = value === pt.id;
        return (
          <button
            key={pt.id}
            type="button"
            title={pt.label}
            onClick={() => onChange?.(allowClear && active ? '' : pt.id)}
            className={`w-6 h-6 rounded flex items-center justify-center transition ${
              active
                ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-slate-300'
            }`}
          >
            <span
              className={`rounded-full transition-all ${
                active ? 'w-2 h-2 bg-white' : 'w-1.5 h-1.5 bg-current'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
