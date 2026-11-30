import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

const DndContext = createContext(null);

export const DndProvider = ({ children, onInsertComponent, onMoveComponent, canAcceptDrop }) => {
  const [dragState, setDragState] = useState({
    isDragging: false,
    source: null, // 'palette' | 'canvas' | 'layers'
    draggedItem: null,
    hoverTarget: null
  });

  // Ref sincronizada para evitar cierres obsoletos durante eventos nativos HTML5 DnD
  const dragRef = useRef(dragState);

  const startDrag = useCallback((source, draggedItem) => {
    const next = {
      isDragging: true,
      source,
      draggedItem,
      hoverTarget: null
    };
    dragRef.current = next;
    setDragState(next);
  }, []);

  const updateHoverTarget = useCallback((hoverTarget) => {
    setDragState(prev => {
      if (
        prev.hoverTarget?.targetId === hoverTarget?.targetId &&
        prev.hoverTarget?.position === hoverTarget?.position &&
        prev.hoverTarget?.isValid === hoverTarget?.isValid
      ) {
        return prev;
      }
      const next = { ...prev, hoverTarget };
      dragRef.current = next;
      return next;
    });
  }, []);

  const endDrag = useCallback(() => {
    const next = {
      isDragging: false,
      source: null,
      draggedItem: null,
      hoverTarget: null
    };
    dragRef.current = next;
    setDragState(next);
  }, []);

  const handleDrop = useCallback((targetId, position = 'inside', fallbackItem = null) => {
    const current = dragRef.current;
    const activeItem = current.draggedItem || fallbackItem;
    const activeSource = current.source || (fallbackItem ? 'palette' : null);

    if (!activeItem || !activeSource) {
      endDrag();
      return;
    }

    if (activeSource === 'palette') {
      onInsertComponent?.(activeItem, targetId, position);
    } else if (activeSource === 'canvas' || activeSource === 'layers') {
      if (activeItem.id) {
        onMoveComponent?.(activeItem.id, targetId, position);
      }
    }

    endDrag();
  }, [onInsertComponent, onMoveComponent, endDrag]);

  return (
    <DndContext.Provider
      value={{
        ...dragState,
        startDrag,
        updateHoverTarget,
        endDrag,
        handleDrop,
        canAcceptDrop
      }}
    >
      {children}
    </DndContext.Provider>
  );
};

export const useStudioDnd = () => {
  const context = useContext(DndContext);
  if (!context) {
    throw new Error('useStudioDnd debe ser utilizado dentro de un DndProvider');
  }
  return context;
};
