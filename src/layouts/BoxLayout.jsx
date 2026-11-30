import React from 'react';

/**
 * Mapeo de alineación para posicionar el contenido dentro del BoxLayout (Flex y Grid).
 */
export const ALIGNMENT_MAP = {
  'top-start': { justifyContent: 'flex-start', alignItems: 'flex-start', justifySelf: 'start', alignSelf: 'start' },
  'top-center': { justifyContent: 'center', alignItems: 'flex-start', justifySelf: 'center', alignSelf: 'start' },
  'top-end': { justifyContent: 'flex-end', alignItems: 'flex-start', justifySelf: 'end', alignSelf: 'start' },
  'center-start': { justifyContent: 'flex-start', alignItems: 'center', justifySelf: 'start', alignSelf: 'center' },
  'center': { justifyContent: 'center', alignItems: 'center', justifySelf: 'center', alignSelf: 'center' },
  'center-end': { justifyContent: 'flex-end', alignItems: 'center', justifySelf: 'end', alignSelf: 'center' },
  'bottom-start': { justifyContent: 'flex-start', alignItems: 'flex-end', justifySelf: 'start', alignSelf: 'end' },
  'bottom-center': { justifyContent: 'center', alignItems: 'flex-end', justifySelf: 'center', alignSelf: 'end' },
  'bottom-end': { justifyContent: 'flex-end', alignItems: 'flex-end', justifySelf: 'end', alignSelf: 'end' }
};

/**
 * BoxLayout – contenedor flexible que permite apilar elementos uno encima del otro
 * respetando el orden de inserción (z-index) y con alineación 9 puntos estilo Figma/Compose.
 */
export const BoxLayout = ({ props, children, style = {}, className = "", overlap }) => {
  const alignment = props.alignment || 'center';
  const boxAlign = ALIGNMENT_MAP[alignment] || ALIGNMENT_MAP.center;
  const isOverlap = overlap !== undefined ? overlap : props.overlap !== false;

  const tieneMargen = props.margin && props.margin !== '0' && props.margin !== '0px';
  const anchoCalculado = (props.width === '100%' && tieneMargen) ? 'auto' : (props.width || '100%');

  const boxStyle = isOverlap
    ? {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
        position: 'relative',
        boxSizing: 'border-box',
        width: anchoCalculado,
        maxWidth: '100%',
        alignSelf: props.width === '100%' ? 'stretch' : undefined,
        height: props.height || 'auto',
        minHeight: props.minHeight || '80px',
        padding: props.padding ?? '16px',
        margin: props.margin ?? '0',
        background: props.bg || '#1e293b',
        borderRadius: props.borderRadius || '12px',
        border: props.border || undefined,
        overflow: 'hidden',
        flexGrow: props.weight !== undefined ? Number(props.weight) : undefined,
        ...style
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxSizing: 'border-box',
        width: anchoCalculado,
        maxWidth: '100%',
        alignSelf: props.width === '100%' ? 'stretch' : undefined,
        height: props.height || 'auto',
        minHeight: props.minHeight || '80px',
        padding: props.padding ?? '16px',
        margin: props.margin ?? '0',
        background: props.bg || '#1e293b',
        borderRadius: props.borderRadius || '12px',
        gap: props.gap || '8px',
        border: props.border || undefined,
        overflow: 'hidden',
        flexGrow: props.weight !== undefined ? Number(props.weight) : undefined,
        justifyContent: boxAlign.justifyContent,
        alignItems: boxAlign.alignItems,
        ...style
      };

  const renderChildren = isOverlap
    ? React.Children.map(children, (child, idx) => {
        if (!React.isValidElement(child)) return child;
        const childProps = child.props?.cmp?.props || {};
        const childAlignKey = childProps.boxAlignment || childProps.anchorPoint || alignment;
        const childAlign = ALIGNMENT_MAP[childAlignKey] || boxAlign;
        const fillsWidth = childProps.fillMaxWidth || childProps.width === '100%';
        const fillsHeight = childProps.fillMaxHeight || childProps.height === '100%';

        return (
          <div
            style={{
              gridColumn: 1,
              gridRow: 1,
              zIndex: idx + 1,
              justifySelf: fillsWidth ? 'stretch' : childAlign.justifySelf,
              alignSelf: fillsHeight ? 'stretch' : childAlign.alignSelf,
              pointerEvents: 'none',
              maxWidth: '100%',
              minWidth: 0
            }}
          >
            <div style={{ pointerEvents: 'auto' }}>{child}</div>
          </div>
        );
      })
    : children;

  return (
    <div style={boxStyle} className={`transition-all ${className}`}>
      {renderChildren}
    </div>
  );
};
