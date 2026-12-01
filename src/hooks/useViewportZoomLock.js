import { useEffect } from 'react';

const MIN_CANVAS_ZOOM = 25;
const MAX_CANVAS_ZOOM = 200;

/**
 * Bloquea el zoom global del navegador (Ctrl/Cmd + rueda, gestos pinch y Ctrl + +/-/0)
 * para que la interfaz del estudio mantenga su escala fija y el zoom aplique
 * exclusivamente al área del lienzo.
 */
export const useViewportZoomLock = (onChangeCanvasZoom) => {
  useEffect(() => {
    const handleGlobalWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    const handleGlobalKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key;
      if (!['+', '=', '-', '_', '0'].includes(key)) return;

      e.preventDefault();
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (!onChangeCanvasZoom) return;
      if (key === '0') {
        onChangeCanvasZoom(100);
      } else if (key === '+' || key === '=') {
        onChangeCanvasZoom(prev => Math.min(MAX_CANVAS_ZOOM, prev + 10));
      } else if (key === '-' || key === '_') {
        onChangeCanvasZoom(prev => Math.max(MIN_CANVAS_ZOOM, prev - 10));
      }
    };

    const preventGesture = (e) => {
      e.preventDefault();
    };

    window.addEventListener('wheel', handleGlobalWheel, { passive: false, capture: true });
    window.addEventListener('keydown', handleGlobalKeyDown, { capture: true });
    window.addEventListener('gesturestart', preventGesture, { passive: false });
    window.addEventListener('gesturechange', preventGesture, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleGlobalWheel, { capture: true });
      window.removeEventListener('keydown', handleGlobalKeyDown, { capture: true });
      window.removeEventListener('gesturestart', preventGesture);
      window.removeEventListener('gesturechange', preventGesture);
    };
  }, [onChangeCanvasZoom]);
};
