import { useCallback, useState } from 'react';

const MAX_HISTORY = 50;

/**
 * Hook de estado con historial Deshacer / Rehacer (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z)
 * para el árbol completo de proyectos, vistas, componentes y reglas.
 */
export const useProjectHistory = (initializer) => {
  const [history, setHistory] = useState(() => ({
    present: typeof initializer === 'function' ? initializer() : initializer,
    past: [],
    future: []
  }));

  const setPresent = useCallback((updater) => {
    setHistory(prev => {
      const nextPresent = typeof updater === 'function' ? updater(prev.present) : updater;
      if (Object.is(nextPresent, prev.present)) return prev;
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: nextPresent,
        future: []
      };
    });
  }, []);

  const resetHistory = useCallback((nextPresent) => {
    setHistory({
      present: nextPresent,
      past: [],
      future: []
    });
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future.slice(0, MAX_HISTORY - 1)]
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      const [next, ...restFuture] = prev.future;
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: next,
        future: restFuture
      };
    });
  }, []);

  return {
    proyectos: history.present,
    setProyectos: setPresent,
    resetProyectos: resetHistory,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0
  };
};
