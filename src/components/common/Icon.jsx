import React from 'react';

const BUILTIN_ICONS = {
  folder: <path d="M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8l2 2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2z" />,
  file: <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M18 6L6 18M6 6l12 12" />,
  play: <polygon points="5 3 19 12 5 21 5 3" />,
  mobile: <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />,
  monitor: <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />,
  trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
  download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
  upload: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />,
  box: <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />,
  layers: <polygon points="12 2 2 7 12 12 22 7 12 2" />,
  settings: <circle cx="12" cy="12" r="3" />,
  zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
  type: <path d="M4 7V4h16v3M9 20h6M12 4v16" />,
  mouse: <path d="M3 3l7 18 3-7 7-3L3 3z" />,
  square: <rect x="3" y="3" width="18" height="18" rx="2" />,
  toggle: <rect x="1" y="5" width="22" height="14" rx="7" />,
  sheet: <path d="M3 3h18v18H3zM3 15h18" />,
  save: <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />,
  code: <polyline points="16 18 22 12 16 6" />,
  card: <rect x="2" y="5" width="20" height="14" rx="2" />,
  minus: <line x1="5" y1="12" x2="19" y2="12" />,
  chevronRight: <polyline points="9 18 15 12 9 6" />,
  chevronDown: <polyline points="6 9 12 15 18 9" />,
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  circle: <circle cx="12" cy="12" r="10" />,
  triangle: <polygon points="12 3 22 20 2 20" />,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  undo: <><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></>,
  redo: <><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" /></>,
  edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
  disc: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4" fill="currentColor" /></>,
  sliders: <><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></>,
  sun: <><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></>,
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  menu: <><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></>,
  tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>,
  user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  arrowLeft: <><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>,
  moreVertical: <><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></>,
  loader: <><line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" /><line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" /><line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" /><line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" /></>,
  heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />,
  grip: (
    <>
      <circle cx="9" cy="5" r="1" />
      <circle cx="9" cy="12" r="1" />
      <circle cx="9" cy="19" r="1" />
      <circle cx="15" cy="5" r="1" />
      <circle cx="15" cy="12" r="1" />
      <circle cx="15" cy="19" r="1" />
    </>
  )
};

// Mapeo de nombres internos de la app a nombres estándar de Material Symbols
const MATERIAL_ALIAS = {
  arrowLeft: 'arrow_back',
  moreVertical: 'more_vert',
  x: 'close',
  bell: 'notifications',
  user: 'person',
  heart: 'favorite',
  plus: 'add',
  trash: 'delete'
};

/**
 * Extrae código SVG limpio o nombre de ligadura Material Symbols desde texto pegado
 * (soporta SVG directo de Google Fonts, snippet <span class="material-symbols-...">name</span> o texto).
 */
export const normalizePastedIconValue = (raw) => {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Snippet HTML de Google Fonts: <span class="material-symbols-outlined">arrow_back</span>
  const spanMatch = trimmed.match(/<span[^>]*material-symbols[^>]*>([\s\S]*?)<\/span>/i);
  if (spanMatch?.[1]) {
    return spanMatch[1].trim().toLowerCase().replace(/\s+/g, '_');
  }

  // SVG pegado desde Google Fonts / Figma
  if (trimmed.toLowerCase().startsWith('<svg')) {
    return trimmed;
  }

  return trimmed;
};

const sanitizeAndScaleSvg = (svgMarkup) => {
  const cleaned = svgMarkup
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, '');

  // Adaptar tamaño y color para heredar del contenedor manteniendo viewBox original
  return cleaned.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
    const nextAttrs = attrs
      .replace(/\s(width|height)\s*=\s*(".*?"|'.*?')/gi, '')
      .replace(/\sfill\s*=\s*(".*?"|'.*?')/gi, ' fill="currentColor"');
    const hasFill = /\sfill\s*=/.test(nextAttrs);
    return `<svg${nextAttrs}${hasFill ? '' : ' fill="currentColor"'} width="100%" height="100%">`;
  });
};

// Íconos SVG inline vectoriales + soporte para Google Fonts Material Symbols y SVG pegados
export const Icon = ({ name, className = "w-4 h-4" }) => {
  const raw = typeof name === 'string' ? name.trim() : '';

  if (raw.toLowerCase().startsWith('<svg')) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitizeAndScaleSvg(raw) }}
      />
    );
  }

  if (raw && BUILTIN_ICONS[raw]) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {BUILTIN_ICONS[raw]}
      </svg>
    );
  }

  // Si empieza por "material:" o no es un icono interno conocido, renderizar con Material Symbols
  const materialName = (raw.startsWith('material:') ? raw.slice(9) : (MATERIAL_ALIAS[raw] || raw))
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (materialName && /^[a-z0-9_]+$/.test(materialName)) {
    const sizePx = className.includes('w-3.5') ? '14px'
      : className.includes('w-3') ? '12px'
      : className.includes('w-4') ? '16px'
      : className.includes('w-6') ? '24px'
      : className.includes('w-8') ? '32px'
      : '20px';
    return (
      <span
        className={`material-symbols-outlined inline-flex items-center justify-center shrink-0 select-none leading-none ${className}`}
        style={{ fontSize: sizePx }}
        aria-hidden="true"
      >
        {materialName}
      </span>
    );
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {BUILTIN_ICONS.box}
    </svg>
  );
};
