import React, { useEffect, useRef } from 'react';
import { Icon } from '../common/Icon.jsx';
import { CanvasTabs } from './CanvasTabs.jsx';
import { CanvasToolbar } from './CanvasToolbar.jsx';
import { DeviceFrame } from './DeviceFrame.jsx';
import { useStudioDnd } from '../../dnd/DndContext.jsx';

export const CanvasArea = ({
  pestanasAbiertas,
  pestanaActiva,
  proyectos,
  vistaActual,
  nivelZoom,
  modoVistaPrevia,
  modoTema = 'claro',
  paletaPersonalizada = null,
  idComponenteSeleccionado,
  bottomSheetActivo,
  dialogoActivo,
  onSeleccionarPestana,
  onCerrarPestana,
  onCambiarZoom,
  onToggleModoTema,
  onSeleccionarComponente,
  onEliminarComponente,
  onEjecutarAccion,
  onActualizarProp,
  runtimeVariables = {},
  onSetVariable,
  onDeviceBack,
  onDeviceHome,
  onDeviceRecent,
  onCloseBottomSheet,
  onCloseDialogo,
  onConfirmDialogo
}) => {
  const pinchStart = useRef(null);
  const canvasViewportRef = useRef(null);
  const nivelZoomRef = useRef(nivelZoom);
  nivelZoomRef.current = nivelZoom;
  const { isDragging, handleDrop, updateHoverTarget } = useStudioDnd();
  const activeProject = proyectos.find(project => project.id === pestanasAbiertas[pestanaActiva]?.proyectoId);
  const matchesScope = (component, viewId) => {
    const scope = component.props?.applyToScreens || 'current';
    if (scope === 'all') return true;
    if (scope !== 'selected') return false;
    const ids = Array.isArray(component.props?.screenIds) ? component.props.screenIds : String(component.props?.screenIds || '').split(',').map(id => id.trim());
    return ids.includes(viewId);
  };
  const barFor = kind => {
    if (vistaActual?.tipoOverlay) return null;
    for (const view of activeProject?.vistas || []) for (const component of view.componentes || []) {
      const type = String(component.tipo).toLowerCase();
      const top = ['topappbar', 'appbar'].includes(type);
      const bottom = ['navigationbar', 'bottomnav'].includes(type);
      if ((kind === 'top' ? top : bottom) && matchesScope(component, pestanasAbiertas[pestanaActiva]?.vistaId)) return { component, sourceViewId: view.id };
    }
    return null;
  };
  const sharedTopBar = barFor('top');
  const sharedBottomBar = barFor('bottom');
  const frameWidth = vistaActual?.fitContent ? null : (vistaActual?.ancho || 375);
  const frameHeight = vistaActual?.fitContent ? null : (vistaActual?.alto || 812);
  const zoomRatio = nivelZoom / 100;

  const touchDistance = (touches) => Math.hypot(
    touches[0].clientX - touches[1].clientX,
    touches[0].clientY - touches[1].clientY
  );

  useEffect(() => {
    const viewport = canvasViewportRef.current;
    if (!viewport) return;

    const handleWheel = (e) => {
      // Trackpad pinch emite Ctrl+wheel en Chromium; Ctrl/Cmd+wheel también sirve con mouse.
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      const nextZoom = Math.min(200, Math.max(25, Math.round(nivelZoomRef.current * Math.exp(-e.deltaY * 0.01))));
      onCambiarZoom(nextZoom);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        pinchStart.current = { distance: touchDistance(e.touches), zoom: nivelZoomRef.current };
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length !== 2 || !pinchStart.current) return;
      e.preventDefault();
      e.stopPropagation();
      const ratio = touchDistance(e.touches) / pinchStart.current.distance;
      onCambiarZoom(Math.min(200, Math.max(25, Math.round(pinchStart.current.zoom * ratio))));
    };

    const handleTouchEnd = () => {
      pinchStart.current = null;
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    viewport.addEventListener('touchstart', handleTouchStart, { passive: true });
    viewport.addEventListener('touchmove', handleTouchMove, { passive: false });
    viewport.addEventListener('touchend', handleTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      viewport.removeEventListener('touchstart', handleTouchStart);
      viewport.removeEventListener('touchmove', handleTouchMove);
      viewport.removeEventListener('touchend', handleTouchEnd);
      viewport.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [onCambiarZoom]);

  return (
    <main className="flex-1 flex flex-col bg-slate-950 overflow-hidden relative">
      {/* Barra de Pestañas de Vistas */}
      <CanvasTabs
        pestanasAbiertas={pestanasAbiertas}
        pestanaActiva={pestanaActiva}
        proyectos={proyectos}
        onSeleccionarPestana={onSeleccionarPestana}
        onCerrarPestana={onCerrarPestana}
      />

      {/* Barra de Control del Canvas */}
      <CanvasToolbar
        vistaActual={vistaActual}
        nivelZoom={nivelZoom}
        modoTema={modoTema}
        onCambiarZoom={onCambiarZoom}
        onToggleModoTema={onToggleModoTema}
      />

      {/* Superficie del Lienzo / Canvas */}
      <div
        ref={canvasViewportRef}
        className="flex-1 overflow-auto p-8 flex justify-center items-start bg-grid-pattern cursor-default"
        onClick={() => !modoVistaPrevia && onSeleccionarComponente('canvas')}
        onDragOver={(e) => {
          if (modoVistaPrevia || !vistaActual) return;
          if (!isDragging && !e.dataTransfer?.types?.includes('application/x-prototipador-item')) return;
          e.preventDefault();
          updateHoverTarget({
            targetId: 'canvas-root',
            position: 'inside',
            orientation: vistaActual.direccion === 'row' ? 'horizontal' : 'vertical',
            isValid: true
          });
        }}
        onDrop={(e) => {
          if (modoVistaPrevia || !vistaActual) return;
          e.preventDefault();
          let fallbackItem = null;
          try {
            const raw = e.dataTransfer?.getData('application/x-prototipador-item');
            if (raw) fallbackItem = JSON.parse(raw);
          } catch {}
          if (!isDragging && !fallbackItem) return;
          handleDrop('canvas-root', 'inside', fallbackItem);
        }}
        style={{ touchAction: 'pan-x pan-y' }}
      >
        {vistaActual ? (
          <div
            style={{
              width: frameWidth ? `${frameWidth * zoomRatio}px` : undefined,
              height: frameHeight ? `${frameHeight * zoomRatio}px` : undefined,
              flex: '0 0 auto'
            }}
          >
          <div
            style={{
              transform: `scale(${nivelZoom / 100})`,
              transformOrigin: 'top left',
              transition: 'transform 0.1s ease-out',
              width: frameWidth ? `${frameWidth}px` : undefined,
              height: frameHeight ? `${frameHeight}px` : undefined
            }}
          >
            <DeviceFrame
              vistaActual={vistaActual}
              vistaIdActual={pestanasAbiertas[pestanaActiva]?.vistaId}
              runtimeVariables={runtimeVariables}
              projectRules={activeProject?.reglas || []}
              onSetVariable={onSetVariable}
              sharedTopBar={sharedTopBar}
              sharedBottomBar={sharedBottomBar}
              modoVistaPrevia={modoVistaPrevia}
              modoTema={modoTema}
              paletaPersonalizada={paletaPersonalizada}
              idComponenteSeleccionado={idComponenteSeleccionado}
              onSeleccionarComponente={onSeleccionarComponente}
              onEliminarComponente={onEliminarComponente}
              onEjecutarAccion={onEjecutarAccion}
              onActualizarProp={onActualizarProp}
              onDeviceBack={onDeviceBack}
              onDeviceHome={onDeviceHome}
              onDeviceRecent={onDeviceRecent}
              bottomSheetActivo={bottomSheetActivo}
              onCloseBottomSheet={onCloseBottomSheet}
              dialogoActivo={dialogoActivo}
              onCloseDialogo={onCloseDialogo}
              onConfirmDialogo={onConfirmDialogo}
            />
          </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <Icon name="layers" className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">Selecciona una vista para comenzar a editar.</p>
          </div>
        )}
      </div>
    </main>
  );
};
