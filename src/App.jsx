import React, { useState, useEffect, useCallback } from 'react';
import { proyectosIniciales } from './data/initialProjects.js';
import {
  actualizarEnArbol,
  buscarComponente,
  buscarPadre,
  clonarConNuevosIds,
  eliminarEnArbol,
  insertarEnArbol,
  moverEnArbol,
  duplicarEnArbol,
  esDescendiente,
  normalizarComponente
} from './utils/treeUtils.js';
import { exportarProyectosJSON } from './utils/exportUtils.js';
import { getComponentDefinition } from './registry/componentRegistry.js';
import { normalizarTemasProyectos, obtenerPaletaTema } from './utils/projectUtils.js';

import { DndProvider } from './dnd/DndContext.jsx';
import { Toast } from './components/common/Toast.jsx';
import { normalizePastedIconValue } from './components/common/Icon.jsx';
import { Header } from './components/layout/Header.jsx';
import { Sidebar } from './components/sidebar/Sidebar.jsx';
import { CanvasArea } from './components/canvas/CanvasArea.jsx';
import { InspectorPanel } from './components/inspector/InspectorPanel.jsx';
import { useViewportZoomLock } from './hooks/useViewportZoomLock.js';
import { useProjectHistory } from './hooks/useProjectHistory.js';

const completarEjemploNavegacion = projects => projects.map(project => {
  if (project.id !== 'proj-1') return project;
  const home = project.vistas?.find(view => view.id === 'vista-1');
  const detail = project.vistas?.find(view => view.id === 'vista-2');
  if (!home || !detail) return project;
  const favorites = project.vistas.find(view => view.id === 'vista-3') || { id: 'vista-3', nombre: 'Favoritos', dispositivo: 'movil', ancho: 375, alto: 812, padding: 20, gap: 14, direccion: 'column', bg: 'background', componentes: [
    { id: 'cmp-fav-title', tipo: 'Text', etiqueta: 'Título Favoritos', props: { texto: 'Favoritos de {{nombreUsuario}}', fontSize: '22px', fontWeight: 'bold', color: 'onBackground' } },
    { id: 'cmp-fav-card', tipo: 'Card', etiqueta: 'Producto guardado', props: { bg: 'surfaceVariant', textColor: 'onSurface', padding: '18px', borderRadius: '16px' }, hijos: [
      { id: 'cmp-fav-name', tipo: 'Text', etiqueta: 'Nombre guardado', props: { texto: 'Audífonos Bluetooth Pro', fontSize: '16px', fontWeight: 'bold' } },
      { id: 'cmp-fav-price', tipo: 'Text', etiqueta: 'Precio guardado', props: { texto: '$199.99 USD ({{descuento}}% OFF)', color: 'primary' } }
    ] },
    { id: 'cmp-fav-open', tipo: 'Button', etiqueta: 'Abrir producto guardado', props: { texto: 'Ver producto', bg: 'primary', textColor: 'onPrimary', padding: '12px 18px' }, accion: { tipo: 'navegar', vistaId: 'vista-2' } }
  ] };
  const profile = project.vistas.find(view => view.id === 'vista-4') || { id: 'vista-4', nombre: 'Perfil', dispositivo: 'movil', ancho: 375, alto: 812, padding: 20, gap: 14, direccion: 'column', bg: 'background', componentes: [
    { id: 'cmp-profile-title', tipo: 'Text', etiqueta: 'Título Perfil', props: { texto: 'Mi perfil', fontSize: '24px', fontWeight: 'bold', color: 'onBackground' } },
    { id: 'cmp-profile-name', tipo: 'Text', etiqueta: 'Nombre perfil', props: { texto: '{{nombreUsuario}}', fontSize: '18px', fontWeight: 'bold' } },
    { id: 'cmp-profile-email', tipo: 'Text', etiqueta: 'Correo perfil', props: { texto: 'alex@example.com', color: 'onSurfaceVariant' } },
    { id: 'cmp-profile-vip', tipo: 'Switch', etiqueta: 'Activar modo VIP', props: { etiqueta: 'Modo Cliente VIP (IF/ELSE)', variableName: 'esVip' } },
    { id: 'cmp-profile-toggle', tipo: 'Switch', etiqueta: 'Preferencia de ofertas', props: { etiqueta: 'Recibir ofertas', variableName: 'mostrarOferta' } },
    { id: 'cmp-profile-rename', tipo: 'Button', etiqueta: 'Cambiar nombre usuario', props: { texto: 'Cambiar nombre a "Alex VIP"', bg: 'secondaryContainer', textColor: 'onSecondaryContainer', padding: '10px 16px' }, accion: { tipo: 'setVariable', variable: 'nombreUsuario', value: '"Alex VIP"' } },
    { id: 'cmp-profile-home', tipo: 'Button', etiqueta: 'Volver al inicio', props: { texto: 'Volver al inicio', bg: 'primary', textColor: 'onPrimary', padding: '12px 18px' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } }
  ] };
  const cart = project.vistas.find(view => view.id === 'vista-5') || { id: 'vista-5', nombre: 'Carrito', dispositivo: 'movil', ancho: 375, alto: 812, padding: 20, gap: 14, direccion: 'column', bg: 'background', componentes: [
    { id: 'cmp-cart-topbar', tipo: 'TopAppBar', etiqueta: 'Barra superior carrito', props: { titulo: 'Tu Carrito', titleAlign: 'center', navigationIcon: 'arrowLeft', showNavigationIcon: true, showActionIcon: false, fixedPosition: 'top', applyToScreens: 'current', bg: 'surface' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } },
    { id: 'cmp-cart-title', tipo: 'Text', etiqueta: 'Resumen Carrito', props: { texto: 'Resumen para {{nombreUsuario}}', fontSize: '20px', fontWeight: 'bold', color: 'onBackground' } },
    { id: 'cmp-cart-card', tipo: 'Card', etiqueta: 'Detalle pedido', props: { bg: 'surfaceVariant', textColor: 'onSurface', padding: '16px', borderRadius: '16px', gap: '8px' }, hijos: [
      { id: 'cmp-cart-qty', tipo: 'Text', etiqueta: 'Cantidad en carrito', props: { texto: 'Cantidad: {{cantidad}} unidades', fontSize: '14px' } },
      { id: 'cmp-cart-desc', tipo: 'Text', etiqueta: 'Descuento en carrito', props: { texto: 'Descuento aplicado: {{descuento}}%', fontSize: '14px', color: 'primary', fontWeight: 'bold' } },
      { id: 'cmp-cart-coupon', tipo: 'Text', etiqueta: 'Cupón aplicado', props: { texto: 'Cupón activo: {{cupon}}', fontSize: '13px', color: 'onSurfaceVariant' } }
    ] },
    { id: 'cmp-cart-confirm', tipo: 'Button', etiqueta: 'Confirmar compra', props: { texto: 'Confirmar Pedido', bg: 'primary', textColor: 'onPrimary', padding: '12px 18px', borderRadius: '20px' }, accion: { tipo: 'dialog', payload: '¿Deseas confirmar tu pedido?' } },
    { id: 'cmp-cart-back', tipo: 'Button', etiqueta: 'Seguir comprando', props: { texto: 'Seguir comprando', bg: 'surfaceVariant', textColor: 'onSurfaceVariant', padding: '10px 16px' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } }
  ] };
// ---------- SEARCH SCREEN (vista-6) ----------
  const search = project.vistas.find(view => view.id === 'vista-6') || {
    id: 'vista-6',
    nombre: 'Buscar',
    dispositivo: 'movil',
    ancho: 375,
    alto: 812,
    padding: 20,
    gap: 14,
    direccion: 'column',
    bg: 'background',
    componentes: [
      { id: 'cmp-search-topbar', tipo: 'TopAppBar', etiqueta: 'Barra de búsqueda', props: { titulo: 'Buscar productos', titleAlign: 'center', navigationIcon: 'arrowLeft', showNavigationIcon: true, showActionIcon: false, fixedPosition: 'top', applyToScreens: 'current', bg: 'surface' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } },
      { id: 'cmp-search-input', tipo: 'TextInput', etiqueta: 'Campo de búsqueda', props: { placeholder: 'Escribe aquí…', variableName: 'textoBusqueda' } },
      { id: 'cmp-search-toggle', tipo: 'Switch', etiqueta: 'Mostrar resultados', props: { etiqueta: 'Mostrar resultados de búsqueda', variableName: 'mostrarResultados' } },
      { id: 'cmp-search-results', tipo: 'Text', etiqueta: 'Resultados', props: { texto: 'Resultados para "{{textoBusqueda}}"', visibleWhen: 'mostrarResultados == true', color: 'onBackground' } }
    ]
  };
  // ---------- ORDERS SCREEN (vista-7) ----------
  const orders = project.vistas.find(view => view.id === 'vista-7') || {
    id: 'vista-7',
    nombre: 'Ordenes',
    dispositivo: 'movil',
    ancho: 375,
    alto: 812,
    padding: 20,
    gap: 14,
    direccion: 'column',
    bg: 'background',
    componentes: [
      { id: 'cmp-orders-topbar', tipo: 'TopAppBar', etiqueta: 'Barra de órdenes', props: { titulo: 'Mis Órdenes', titleAlign: 'center', navigationIcon: 'arrowLeft', showNavigationIcon: true, showActionIcon: false, fixedPosition: 'top', applyToScreens: 'current', bg: 'surface' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } },
      { id: 'cmp-orders-badge', tipo: 'Text', etiqueta: 'Badge de órdenes', props: { texto: 'Tienes {{numeroOrdenes}} órdenes', visibleWhen: 'hasOrders == true', color: 'primary', fontWeight: 'bold' } },
      { id: 'cmp-no-orders', tipo: 'Text', etiqueta: 'Sin órdenes', props: { texto: 'No tienes órdenes pendientes', visibleWhen: 'hasOrders == false', color: 'onSurfaceVariant' } }
    ]
  };
  const homeComponents = [...(home.componentes || [])];
  const detailComponents = [...(detail.componentes || [])];
  if (!homeComponents.some(component => component.id === 'cmp-home-topbar')) homeComponents.unshift({ id: 'cmp-home-topbar', tipo: 'TopAppBar', etiqueta: 'Barra superior inicio', props: { titulo: 'Hola, {{nombreUsuario}}', titleAlign: 'left', navigationIcon: 'menu', actionIcon: 'bell', showNavigationIcon: true, showActionIcon: true, fixedPosition: 'top', applyToScreens: 'current', bg: 'surface' } });
  const offer = homeComponents.find(component => component.id === 'cmp-3');
  if (offer) offer.props = { ...offer.props, visibleWhen: offer.props?.visibleWhen || 'mostrarOferta == true' };
  const promoText = offer?.hijos?.find(child => child.id === 'cmp-3-1');
  if (promoText && promoText.props?.texto === '¡50% de Descuento Hoy!') promoText.props = { ...promoText.props, texto: '¡{{descuento}}% de Descuento Hoy!' };
  if (!homeComponents.some(component => component.id === 'cmp-vip-badge')) homeComponents.push({ id: 'cmp-vip-badge', tipo: 'Text', etiqueta: 'Insignia VIP (IF)', props: { texto: '✨ Cliente VIP: Envío Gratis Activo', fontSize: '13px', fontWeight: 'bold', color: 'primary', padding: '8px 12px', bg: 'primaryContainer', borderRadius: '10px' } });
  if (!homeComponents.some(component => component.id === 'cmp-standard-badge')) homeComponents.push({ id: 'cmp-standard-badge', tipo: 'Text', etiqueta: 'Mensaje Estándar (ELSE)', props: { texto: 'Activa Modo VIP en Perfil para envío gratis', fontSize: '12px', color: 'onSurfaceVariant', padding: '8px 12px', bg: 'surfaceVariant', borderRadius: '10px' } });
  if (!homeComponents.some(component => component.id === 'cmp-nav-switch')) homeComponents.push({ id: 'cmp-nav-switch', tipo: 'Switch', etiqueta: 'Controlar oferta con variable', props: { etiqueta: 'Mostrar banner promocional', variableName: 'mostrarOferta' } });
  if (!homeComponents.some(component => component.id === 'cmp-nav-slider')) homeComponents.push({ id: 'cmp-nav-slider', tipo: 'Slider', etiqueta: 'Control de descuento (%)', props: { etiqueta: 'Descuento aplicado (%)', min: 0, max: 100, step: 5, value: 25, variableName: 'descuento', color: 'primary' } });
  if (!homeComponents.some(component => component.id === 'cmp-nav-hide')) homeComponents.push({ id: 'cmp-nav-hide', tipo: 'Button', etiqueta: 'Ocultar oferta con acción', props: { texto: 'Ocultar promoción', bg: 'surfaceVariant', textColor: 'onSurfaceVariant', padding: '10px 16px' }, accion: { tipo: 'setVariable', variable: 'mostrarOferta', value: 'false' } });
  if (!homeComponents.some(component => component.id === 'cmp-bottom-navigation')) homeComponents.push({ id: 'cmp-bottom-navigation', tipo: 'NavigationBar', etiqueta: 'Navegación del proyecto', props: { items: 'Inicio:home:vista-1, Producto:search:vista-2, Favoritos:heart:vista-3, Carrito:tag:vista-5, Perfil:user:vista-4', activo: 0, navigationStyle: 'pill', showLabels: true, fixedPosition: 'bottom', applyToScreens: 'all', bg: 'surface', activeContainer: 'secondaryContainer' } });
  const navigation = homeComponents.find(component => component.id === 'cmp-bottom-navigation');
  if (navigation?.props?.items === 'Inicio:home:vista-1, Producto:search:vista-2' || navigation?.props?.items === 'Inicio:home:vista-1, Producto:search:vista-2, Favoritos:heart:vista-3, Perfil:user:vista-4') {
    navigation.props = { ...navigation.props, items: 'Inicio:home:vista-1, Producto:search:vista-2, Favoritos:heart:vista-3, Carrito:tag:vista-5, Perfil:user:vista-4' };
  }
  if (!detailComponents.some(component => component.id === 'cmp-detail-topbar')) detailComponents.push({ id: 'cmp-detail-topbar', tipo: 'TopAppBar', etiqueta: 'Barra superior de detalle', props: { titulo: 'Detalle de producto', titleAlign: 'center', navigationIcon: 'arrowLeft', showNavigationIcon: true, showActionIcon: false, fixedPosition: 'top', applyToScreens: 'current', bg: 'surface' }, accion: { tipo: 'navegar', vistaId: 'vista-1' } });
  if (!detailComponents.some(component => component.id === 'cmp-2-box')) detailComponents.push({ id: 'cmp-2-box', tipo: 'Box', etiqueta: 'Box Producto Superpuesto', props: { bg: 'surfaceVariant', padding: '12px', borderRadius: '16px', minHeight: '140px', overlap: true, alignment: 'center' }, hijos: [
    { id: 'cmp-2-box-img', tipo: 'Image', etiqueta: 'Foto Producto', props: { src: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60', height: '120px', borderRadius: '12px', fillMaxWidth: true } },
    { id: 'cmp-2-box-badge', tipo: 'Chip', etiqueta: 'Badge Descuento', props: { texto: '{{descuento}}% OFF', selected: true, boxAlignment: 'top-end', margin: '8px' } }
  ] });
  if (!detailComponents.some(component => component.id === 'cmp-2-qty-slider')) detailComponents.push({ id: 'cmp-2-qty-slider', tipo: 'Slider', etiqueta: 'Slider Cantidad', props: { etiqueta: 'Cantidad a pedir', min: 1, max: 10, step: 1, value: 1, variableName: 'cantidad', color: 'primary' } });
  if (!detailComponents.some(component => component.id === 'cmp-2-go-cart')) detailComponents.push({ id: 'cmp-2-go-cart', tipo: 'Button', etiqueta: 'Ir al Carrito', props: { texto: 'Ir al Carrito ({{cantidad}})', bg: 'secondaryContainer', textColor: 'onSecondaryContainer', padding: '12px 18px', borderRadius: '20px' }, accion: { tipo: 'navegar', vistaId: 'vista-5' } });
  const existingViewIds = new Set(project.vistas.map(view => view.id));
  const nextViews = project.vistas.map(view => view.id === home.id ? { ...view, componentes: homeComponents } : view.id === detail.id ? { ...view, componentes: detailComponents } : view);
  const reglasDefault = project.reglas || [
    { id: 'rule-ejemplo-oferta', enabled: true, variable: 'mostrarOferta', operator: 'isTrue', value: '', thenAction: 'show', thenTargetId: 'cmp-3', autoReverse: true },
    { id: 'rule-ejemplo-vip', enabled: true, variable: 'esVip', operator: 'isTrue', value: '', thenAction: 'show', thenTargetId: 'cmp-vip-badge', elseAction: 'show', elseTargetId: 'cmp-standard-badge', autoReverse: true },
    // Mostrar resultados de búsqueda cuando toggle está activo
    { id: 'rule-search-results', enabled: true, variable: 'mostrarResultados', operator: 'isTrue', value: '', thenAction: 'show', thenTargetId: 'cmp-search-results', autoReverse: true },
    // Mostrar badge de órdenes cuando existen órdenes
    { id: 'rule-orders-badge', enabled: true, variable: 'hasOrders', operator: 'isTrue', value: '', thenAction: 'show', thenTargetId: 'cmp-orders-badge', elseAction: 'show', elseTargetId: 'cmp-no-orders', autoReverse: true }
  ];

  return {
    ...project,
    variables: { mostrarOferta: true, esVip: false, descuento: 25, cantidad: 1, nombreUsuario: 'Alex Morgan', cupon: 'PROMO20', contador: 0, ...(project.variables || {}) },
    reglas: reglasDefault,
    // Include all screens: Favoritos, Perfil, Carrito, Buscar, Órdenes
    vistas: [...nextViews, ...[favorites, profile, cart, search, orders].filter(view => !existingViewIds.has(view.id))]
  };
});

function App() {
  // Estado principal de proyectos con historial Undo / Redo
  const {
    proyectos,
    setProyectos,
    resetProyectos,
    undo,
    redo,
    canUndo,
    canRedo
  } = useProjectHistory(() => {
    try {
      const guardado = localStorage.getItem('proyectos_ui_lowcode');
      const modoHeredado = localStorage.getItem('studio_m3_theme');
      const paletaHeredada = JSON.parse(localStorage.getItem('studio_m3_custom_palette') || '{}');
      const proyectosNormalizados = normalizarTemasProyectos(guardado ? JSON.parse(guardado) : proyectosIniciales, {
        modoHeredado,
        paletaHeredada
      });
      // Migrar una sola vez los ajustes globales anteriores a la configuración por proyecto.
      localStorage.removeItem('studio_m3_theme');
      localStorage.removeItem('studio_m3_custom_palette');
      return completarEjemploNavegacion(proyectosNormalizados);
    } catch (e) {
      return completarEjemploNavegacion(normalizarTemasProyectos(proyectosIniciales));
    }
  });

  // Estado de componentes reutilizables
  const [componentesReutilizables, setComponentesReutilizables] = useState(() => {
    try {
      const guardado = localStorage.getItem('componentes_reutilizables');
      return guardado ? JSON.parse(guardado) : [];
    } catch (e) {
      return [];
    }
  });

  // Pestañas abiertas en el editor
  const [pestanasAbiertas, setPestanasAbiertas] = useState([
    { proyectoId: proyectos[0]?.id, vistaId: proyectos[0]?.vistas[0]?.id }
  ]);
  const [pestanaActiva, setPestanaActiva] = useState(0);
  const [historialNavegacion, setHistorialNavegacion] = useState([]);
  const [runtimeVariablesPorProyecto, setRuntimeVariablesPorProyecto] = useState({});

  // Selección y modos de interfaz
  const [idComponenteSeleccionado, setIdComponenteSeleccionado] = useState(null);
  const [componenteCopiado, setComponenteCopiado] = useState(null);
  const [modoVistaPrevia, setModoVistaPrevia] = useState(false);
  const [pestanaInspector, setPestanaInspector] = useState('propiedades');
  const [nivelZoom, setNivelZoom] = useState(100);

  // Evita zoom global del navegador y restringe el zoom al área del lienzo
  useViewportZoomLock(setNivelZoom);

  // Estado para overlays interactivos en Vista Previa
  const [bottomSheetActivo, setBottomSheetActivo] = useState({ abierto: false, titulo: '', contenido: '' });
  const [dialogoActivo, setDialogoActivo] = useState({ abierto: false, titulo: '', contenido: '' });
  const [mensajeToast, setMensajeToast] = useState(null);

  // Persistencia en LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('proyectos_ui_lowcode', JSON.stringify(proyectos));
    } catch (e) {}
  }, [proyectos]);

  useEffect(() => {
    try {
      localStorage.setItem('componentes_reutilizables', JSON.stringify(componentesReutilizables));
    } catch (e) {}
  }, [componentesReutilizables]);

  // Selección activa actual
  const pestanaActual = pestanasAbiertas[pestanaActiva];
  const proyectoActual = proyectos.find(p => p.id === pestanaActual?.proyectoId);
  const vistaActual = proyectoActual?.vistas.find(v => v.id === pestanaActual?.vistaId)
    || proyectoActual?.overlays?.find(v => v.id === pestanaActual?.vistaId);
  const modoTema = proyectoActual?.tema?.modo || 'claro';
  const paletaPersonalizada = obtenerPaletaTema(proyectoActual, modoTema);
  const runtimeVariablesActuales = { ...(proyectoActual?.variables || {}), ...(runtimeVariablesPorProyecto[proyectoActual?.id] || {}) };
  const componenteSeleccionado = vistaActual ? (buscarComponente(vistaActual.componentes, idComponenteSeleccionado)
    || proyectoActual?.vistas.map(v => buscarComponente(v.componentes, idComponenteSeleccionado)).find(Boolean)) : null;

  // Notificaciones Toast
  const mostrarToast = (msg) => {
    setMensajeToast(msg);
    setTimeout(() => setMensajeToast(null), 3000);
  };

  // Validación de seguridad para Drag & Drop (prevención de ciclos)
  const canAcceptDrop = useCallback((idOrigen, idDestino) => {
    if (!vistaActual || !idOrigen || !idDestino) return true;
    if (idOrigen === idDestino) return false;
    return !esDescendiente(vistaActual.componentes, idOrigen, idDestino);
  }, [vistaActual]);

  // Inserción de nuevo componente (desde la biblioteca o por clic)
  const handleInsertarComponente = useCallback((itemBase, idDestino = null, position = 'inside') => {
    if (!vistaActual) return;

    const def = getComponentDefinition(itemBase.tipo);
    const esContenedor = def?.isContainer;

    // Determine default insertion target: if a layout/component is selected and it is a container, insert inside it
    if (!idDestino && idComponenteSeleccionado) {
      const compSeleccionado = buscarComponente(vistaActual.componentes, idComponenteSeleccionado);
      const defSel = compSeleccionado ? getComponentDefinition(compSeleccionado.tipo) : null;
      const esContenedorSel = defSel?.isContainer || Boolean(compSeleccionado?.hijos);
      if (esContenedorSel) {
        idDestino = compSeleccionado.id;
        position = 'inside';
      }
    }

    const nuevoCmp = normalizarComponente({
      id: `cmp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      tipo: def?.type || itemBase.tipo,
      // Use a friendly alias as default label
      etiqueta: itemBase.etiqueta || def?.name || itemBase.tipo,
      props: { ...(def?.defaultProps || {}), ...(itemBase.defaultProps || {}) },
      accion: itemBase.esTriggerOverlay ? {
        tipo: itemBase.tipo === 'bottomsheet' ? 'bottomsheet' : 'dialog',
        payload: 'Contenido del elemento'
      } : null,
      hijos: esContenedor ? [] : undefined
    });


    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => {
          if (v.id !== vistaActual.id) return v;

          let nuevosComponentes;

          // Inserción en la raíz del canvas
          if (!idDestino || idDestino === 'canvas-root' || idDestino === 'root') {
            nuevosComponentes = position === 'before'
              ? [nuevoCmp, ...v.componentes]
              : [...v.componentes, nuevoCmp];
          } else {
            const nodoDestino = buscarComponente(v.componentes, idDestino);
            const defDestino = getComponentDefinition(nodoDestino?.tipo);
            const destinoEsContenedor = defDestino?.isContainer || Boolean(nodoDestino?.hijos);

            if (position === 'inside' && destinoEsContenedor) {
              nuevosComponentes = insertarEnArbol(v.componentes, nuevoCmp, idDestino, -1);
            } else {
              const infoPadre = buscarPadre(v.componentes, idDestino);
              if (infoPadre) {
                const targetIndex = position === 'before' ? infoPadre.index : infoPadre.index + 1;
                const idPadre = infoPadre.padre ? infoPadre.padre.id : null;
                nuevosComponentes = insertarEnArbol(v.componentes, nuevoCmp, idPadre, targetIndex);
              } else {
                nuevosComponentes = [...v.componentes, nuevoCmp];
              }
            }
          }

          return { ...v, componentes: nuevosComponentes };
        })
      };
    }));

    setIdComponenteSeleccionado(nuevoCmp.id);
    mostrarToast(`Componente "${nuevoCmp.etiqueta}" agregado`);
  }, [vistaActual, proyectoActual]);

  // Movimiento de componente existente (Drag & Drop en canvas o capas)
  const handleMoverComponente = useCallback((idOrigen, idDestino, position = 'inside') => {
    if (!vistaActual || !idOrigen || idOrigen === idDestino) return;

    if (idDestino !== 'canvas-root' && esDescendiente(vistaActual.componentes, idOrigen, idDestino)) {
      mostrarToast('Destino no válido: No puedes mover un elemento dentro de sí mismo.');
      return;
    }

    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => {
          if (v.id !== vistaActual.id) return v;

          let nuevosComponentes;

          if (!idDestino || idDestino === 'canvas-root' || idDestino === 'root') {
            const targetIndex = position === 'before' ? 0 : -1;
            nuevosComponentes = moverEnArbol(v.componentes, idOrigen, null, targetIndex);
          } else {
            const nodoDestino = buscarComponente(v.componentes, idDestino);
            const defDestino = getComponentDefinition(nodoDestino?.tipo);
            const destinoEsContenedor = defDestino?.isContainer || Boolean(nodoDestino?.hijos);

            if (position === 'inside' && destinoEsContenedor) {
              nuevosComponentes = moverEnArbol(v.componentes, idOrigen, idDestino, -1);
            } else {
              const infoPadre = buscarPadre(v.componentes, idDestino);
              if (infoPadre) {
                const targetIndex = position === 'before' ? infoPadre.index : infoPadre.index + 1;
                const idPadre = infoPadre.padre ? infoPadre.padre.id : null;
                nuevosComponentes = moverEnArbol(v.componentes, idOrigen, idPadre, targetIndex);
              } else {
                nuevosComponentes = v.componentes;
              }
            }
          }

          return { ...v, componentes: nuevosComponentes };
        })
      };
    }));

    setIdComponenteSeleccionado(idOrigen);
    mostrarToast('Componente reubicado correctamente');
  }, [vistaActual, proyectoActual]);

  // Duplicar componente (Figma Ctrl+D)
  const handleDuplicarComponente = useCallback((id) => {
    if (!vistaActual || !id) return;
    const { nuevaLista, nuevoId } = duplicarEnArbol(vistaActual.componentes, id);
    if (nuevoId) {
      setProyectos(prev => prev.map(p => {
        if (p.id !== proyectoActual.id) return p;
        return {
          ...p,
          vistas: p.vistas.map(v => {
            if (v.id !== vistaActual.id) return v;
            return { ...v, componentes: nuevaLista };
          })
        };
      }));
      setIdComponenteSeleccionado(nuevoId);
      mostrarToast('Componente duplicado (Ctrl+D)');
    }
  }, [vistaActual, proyectoActual]);

  // Eliminar componente
  const handleEliminarComponente = useCallback((id) => {
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => ({ ...v, componentes: eliminarEnArbol(v.componentes, id) }))
      };
    }));

    if (idComponenteSeleccionado === id) setIdComponenteSeleccionado(null);
  }, [proyectoActual, idComponenteSeleccionado, setProyectos]);

  // Copiar componente al portapapeles interno (Ctrl+C)
  const handleCopiarComponente = useCallback(() => {
    if (!vistaActual || !idComponenteSeleccionado || idComponenteSeleccionado === 'canvas') return;
    const objetivo = buscarComponente(vistaActual.componentes, idComponenteSeleccionado);
    if (!objetivo) return;
    setComponenteCopiado(JSON.parse(JSON.stringify(objetivo)));
    mostrarToast(`Copiado: "${objetivo.etiqueta || objetivo.tipo}"`);
  }, [vistaActual, idComponenteSeleccionado]);

  // Pegar componente copiado (Ctrl+V) como una nueva copia independiente
  const handlePegarComponente = useCallback(() => {
    if (!vistaActual || !proyectoActual || !componenteCopiado) return;
    const copiaNueva = normalizarComponente(clonarConNuevosIds(JSON.parse(JSON.stringify(componenteCopiado))));

    let idPadreDestino = null;
    let indexDestino = -1;

    if (idComponenteSeleccionado && idComponenteSeleccionado !== 'canvas') {
      const seleccionado = buscarComponente(vistaActual.componentes, idComponenteSeleccionado);
      const defSel = seleccionado ? getComponentDefinition(seleccionado.tipo) : null;
      const esContenedorSel = defSel?.isContainer || Boolean(seleccionado?.hijos);
      if (seleccionado && esContenedorSel && seleccionado.id !== componenteCopiado.id) {
        idPadreDestino = seleccionado.id;
      } else {
        const infoPadre = buscarPadre(vistaActual.componentes, idComponenteSeleccionado);
        if (infoPadre) {
          idPadreDestino = infoPadre.padre ? infoPadre.padre.id : null;
          indexDestino = infoPadre.index + 1;
        }
      }
    }

    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => {
          if (v.id !== vistaActual.id) return v;
          return {
            ...v,
            componentes: insertarEnArbol(v.componentes, copiaNueva, idPadreDestino, indexDestino)
          };
        })
      };
    }));

    setIdComponenteSeleccionado(copiaNueva.id);
    mostrarToast(`Pegado: "${copiaNueva.etiqueta}"`);
  }, [vistaActual, proyectoActual, componenteCopiado, idComponenteSeleccionado, setProyectos]);

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    undo();
    mostrarToast('Cambio deshecho (Ctrl+Z)');
  }, [canUndo, undo]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    redo();
    mostrarToast('Cambio rehecho');
  }, [canRedo, redo]);

  // Acciones de Teclado Globales estilo Figma (Undo, Redo, Copy, Paste, Duplicate, Delete, Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const targetTag = document.activeElement?.tagName?.toLowerCase();
      const isInputActive = targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select';
      if (isInputActive) return;

      const mod = e.ctrlKey || e.metaKey;
      const keyLower = e.key.toLowerCase();

      // Deshacer (Ctrl+Z / Cmd+Z) y Rehacer (Ctrl+Shift+Z / Cmd+Shift+Z / Ctrl+Y)
      if (mod && keyLower === 'z' && !e.shiftKey) {
        if (!modoVistaPrevia) {
          e.preventDefault();
          handleUndo();
        }
        return;
      }
      if ((mod && keyLower === 'z' && e.shiftKey) || (mod && keyLower === 'y')) {
        if (!modoVistaPrevia) {
          e.preventDefault();
          handleRedo();
        }
        return;
      }

      // Copiar componente seleccionado (Ctrl+C / Cmd+C) si no hay texto seleccionado
      if (mod && keyLower === 'c') {
        const selectedText = window.getSelection?.()?.toString();
        if (!selectedText && idComponenteSeleccionado && idComponenteSeleccionado !== 'canvas' && !modoVistaPrevia) {
          e.preventDefault();
          handleCopiarComponente();
        }
        return;
      }

      // Pegar componente (Ctrl+V / Cmd+V) si no es una inserción de SVG en paste handler
      if (mod && keyLower === 'v') {
        if (!modoVistaPrevia && componenteCopiado && !(componenteSeleccionado?.tipo?.toLowerCase() === 'topappbar')) {
          e.preventDefault();
          handlePegarComponente();
        }
        return;
      }

      // Eliminar componente seleccionado (Delete o Backspace)
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (idComponenteSeleccionado && idComponenteSeleccionado !== 'canvas' && !modoVistaPrevia) {
          e.preventDefault();
          handleEliminarComponente(idComponenteSeleccionado);
          mostrarToast('Componente eliminado');
        }
      }

      // Deseleccionar (Escape)
      if (e.key === 'Escape') {
        if (idComponenteSeleccionado) {
          setIdComponenteSeleccionado(null);
        }
      }

      // Duplicar componente (Ctrl+D o Cmd+D)
      if (mod && keyLower === 'd') {
        if (idComponenteSeleccionado && idComponenteSeleccionado !== 'canvas' && vistaActual && !modoVistaPrevia) {
          e.preventDefault();
          handleDuplicarComponente(idComponenteSeleccionado);
        }
      }
    };

    const handlePaste = (e) => {
      const targetTag = document.activeElement?.tagName?.toLowerCase();
      const isInputActive = targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select';
      if (isInputActive || modoVistaPrevia) return;

      const text = e.clipboardData?.getData('text/plain')?.trim() || '';
      const esIconoPegado = text.toLowerCase().startsWith('<svg') || /material-symbols/i.test(text);

      // Si hay una TopAppBar seleccionada y se pega un SVG o snippet de Google Fonts, aplicarlo como ícono
      if (esIconoPegado && componenteSeleccionado?.tipo?.toLowerCase() === 'topappbar') {
        e.preventDefault();
        const normalized = normalizePastedIconValue(text);
        if (normalized) {
          const propKey = componenteSeleccionado.props?.showActionIcon !== false ? 'actionIcon' : 'navigationIcon';
          setProyectos(prev => prev.map(p => {
            if (p.id !== proyectoActual.id) return p;
            return {
              ...p,
              vistas: p.vistas.map(v => ({
                ...v,
                componentes: actualizarEnArbol(v.componentes, componenteSeleccionado.id, item => ({
                  ...item,
                  props: { ...item.props, [propKey]: normalized }
                }))
              }))
            };
          }));
          mostrarToast(`Ícono pegado en ${propKey === 'actionIcon' ? 'Acción' : 'Navegación'} de TopAppBar`);
        }
        return;
      }

      if (componenteCopiado) {
        e.preventDefault();
        handlePegarComponente();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('paste', handlePaste);
    };
  }, [
    idComponenteSeleccionado,
    componenteSeleccionado,
    componenteCopiado,
    vistaActual,
    proyectoActual,
    modoVistaPrevia,
    handleEliminarComponente,
    handleDuplicarComponente,
    handleCopiarComponente,
    handlePegarComponente,
    handleUndo,
    handleRedo,
    setProyectos
  ]);

  // Guardar como componente reutilizable
  const handleGuardarComoReutilizable = () => {
    if (!componenteSeleccionado) return;
    const copia = JSON.parse(JSON.stringify(componenteSeleccionado));
    copia.id = `reutilizable-${Date.now()}`;
    setComponentesReutilizables([...componentesReutilizables, copia]);
    mostrarToast(`Componente "${copia.etiqueta}" guardado en la librería.`);
  };

  // Actualizar propiedad del componente seleccionado
  const handleActualizarProp = (llave, valor) => {
    if (!idComponenteSeleccionado || !vistaActual) return;
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => ({
          ...v,
          componentes: actualizarEnArbol(v.componentes, idComponenteSeleccionado, item => ({
            ...item, props: { ...item.props, [llave]: valor }
          }))
        }))
      };
    }));
  };

  // Renombrar alias (etiqueta) de un componente en cualquier vista del proyecto
  const handleRenombrarComponente = (componenteId, nuevaEtiqueta) => {
    if (!proyectoActual || !nuevaEtiqueta?.trim()) return;
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => ({
          ...v,
          componentes: actualizarEnArbol(v.componentes, componenteId, item => ({
            ...item,
            etiqueta: nuevaEtiqueta.trim()
          }))
        }))
      };
    }));
  };

  // Actualizar acción del componente seleccionado
  const handleActualizarAccion = (datosAccion) => {
    if (!idComponenteSeleccionado || !vistaActual) return;
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => {
          if (v.id !== vistaActual.id) return v;
          return {
            ...v,
            componentes: actualizarEnArbol(v.componentes, idComponenteSeleccionado, item => ({
              ...item,
              accion: datosAccion
            }))
          };
        })
      };
    }));
  };

  const handleActualizarOverlays = (overlays) => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(p => p.id === proyectoActual.id ? { ...p, overlays } : p));
  };

  const handleActualizarVistaOverlay = (overlayId, cambios) => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(p => p.id === proyectoActual.id ? { ...p, vistas: p.vistas.map(v => v.id === overlayId ? { ...v, ...cambios } : v) } : p));
  };

  // Actualizar configuración del lienzo/vista
  const handleActualizarLienzo = (llave, valor) => {
    if (!vistaActual) return;
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoActual.id) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => {
          if (v.id !== vistaActual.id) return v;
          return { ...v, [llave]: valor };
        })
      };
    }));
  };

  // Manejo de Tema Material 3
  const handleCambiarModoTema = (modo) => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(proyecto => proyecto.id === proyectoActual.id
      ? { ...proyecto, tema: { ...proyecto.tema, modo } }
      : proyecto));
  };

  const handleToggleModoTema = () => {
    handleCambiarModoTema(modoTema === 'claro' ? 'oscuro' : 'claro');
  };

  const handleActualizarColorTema = (key, valor, modoEdicion = modoTema) => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(proyecto => proyecto.id === proyectoActual.id
      ? {
          ...proyecto,
          tema: {
            ...proyecto.tema,
            paletaPersonalizada: modoEdicion === (proyecto.tema?.modo === 'oscuro' ? 'oscuro' : 'claro')
              ? { ...(proyecto.tema?.paletaPersonalizada || {}), [key]: valor }
              : (proyecto.tema?.paletaPersonalizada || {}),
            paletas: {
              ...proyecto.tema?.paletas,
              [modoEdicion === 'oscuro' ? 'oscuro' : 'claro']: {
                ...(proyecto.tema?.paletas?.[modoEdicion === 'oscuro' ? 'oscuro' : 'claro'] || {}), [key]: valor
              }
            }
          }
        }
      : proyecto));
  };

  const handleSeleccionarComponente = (id) => {
    setIdComponenteSeleccionado(id);
    if (id === 'canvas') setPestanaInspector('lienzo');
    else if (id) setPestanaInspector('propiedades');
  };

  // Gestión de pestañas y proyectos
  const handleAbrirPestana = (proyectoId, vistaId) => {
    const vistaDestino = proyectos.find(p => p.id === proyectoId)?.vistas.find(v => v.id === vistaId);
    setIdComponenteSeleccionado(vistaDestino?.tipoOverlay ? 'canvas' : null);
    if (vistaDestino?.tipoOverlay) setPestanaInspector('lienzo');
    const indiceExistente = pestanasAbiertas.findIndex(t => t.proyectoId === proyectoId && t.vistaId === vistaId);
    if (indiceExistente >= 0) {
      setPestanaActiva(indiceExistente);
    } else {
      setPestanasAbiertas([...pestanasAbiertas, { proyectoId, vistaId }]);
      setPestanaActiva(pestanasAbiertas.length);
    }
  };

  const handleCerrarPestana = (idx, e) => {
    e.stopPropagation();
    const nuevas = pestanasAbiertas.filter((_, i) => i !== idx);
    setPestanasAbiertas(nuevas);
    if (pestanaActiva >= nuevas.length) {
      setPestanaActiva(Math.max(0, nuevas.length - 1));
    }
  };

  const handleCrearProyecto = (dispositivo = 'movil') => {
    const esMovil = dispositivo === 'movil';
    const nuevo = {
      id: `proj-${Date.now()}`,
      nombre: `Proyecto Nuevo ${proyectos.length + 1}`,
      tema: { modo: 'claro', paletas: { claro: {}, oscuro: {} }, paletaPersonalizada: {} },
      vistas: [
        {
          id: `vista-${Date.now()}`,
          nombre: 'Vista Principal',
          dispositivo: esMovil ? 'movil' : 'web',
          ancho: esMovil ? 375 : 1024,
          alto: esMovil ? 812 : 640,
          padding: 0,
          gap: 16,
          direccion: 'column',
          bg: 'background',
          componentes: []
        }
      ]
    };
    setProyectos([...proyectos, nuevo]);
    handleAbrirPestana(nuevo.id, nuevo.vistas[0].id);
  };

  const handleAgregarVista = (proyectoId) => {
    const proyecto = proyectos.find(p => p.id === proyectoId);
    const totalPantallas = (proyecto?.vistas || []).filter(v => !v.tipoOverlay).length;
    const nuevaVista = {
      id: `vista-${Date.now()}`,
      nombre: `Pantalla ${totalPantallas + 1}`,
      dispositivo: 'movil',
      ancho: 375,
      alto: 812,
      padding: 0,
      gap: 16,
      direccion: 'column',
      bg: 'background',
      componentes: []
    };
    setProyectos(prev => prev.map(p => {
      if (p.id === proyectoId) {
        return { ...p, vistas: [...p.vistas, nuevaVista] };
      }
      return p;
    }));
    handleAbrirPestana(proyectoId, nuevaVista.id);
  };

  const handleRenombrarVista = (proyectoId, vistaId, nuevoNombre) => {
    const nombreLimpio = nuevoNombre?.trim();
    if (!nombreLimpio) return;
    setProyectos(prev => prev.map(p => {
      if (p.id !== proyectoId) return p;
      return {
        ...p,
        vistas: p.vistas.map(v => v.id === vistaId ? { ...v, nombre: nombreLimpio } : v)
      };
    }));
  };

  const handleCrearVistaOverlay = (tipo) => {
    if (!proyectoActual) return null;
    const nueva = {
      id: `overlay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nombre: tipo === 'bottomsheet' ? 'Sheet nuevo' : 'Dialog nuevo',
      tipoOverlay: tipo,
      titulo: tipo === 'bottomsheet' ? 'Nuevo menú' : 'Nueva confirmación',
      mostrarTitulo: true,
      showCloseButton: true, closeOnOutside: true, bg: 'surface', textColor: 'onSurface', outlineColor: 'outlineVariant',
      backdropColor: tipo === 'dialog' ? 'rgba(0,0,0,.68)' : 'rgba(0,0,0,.60)',
      borderRadius: tipo === 'dialog' ? '16px' : '20px', overlayPadding: '20px',
      showConfirmButton: true, showCancelButton: true, confirmText: 'Aceptar', cancelText: 'Cancelar',
      showCloseActionButton: true, closeText: 'Cerrar', showHandle: true,
      primaryButtonColor: 'primary', confirmTextColor: 'onPrimary', cancelButtonColor: 'surfaceVariant', handleColor: 'onSurfaceVariant',
      dispositivo: 'web', ancho: tipo === 'bottomsheet' ? 375 : 420, alto: tipo === 'bottomsheet' ? 360 : 320,
      padding: 16, gap: 12, direccion: 'column', bg: 'surface', componentes: []
    };
    setProyectos(prev => prev.map(p => p.id === proyectoActual.id ? { ...p, vistas: [...p.vistas, nueva] } : p));
    handleAbrirPestana(proyectoActual.id, nueva.id);
    setIdComponenteSeleccionado('canvas');
    setPestanaInspector('lienzo');
    return nueva;
  };

  const handleEliminarProyecto = (proyectoId) => {
    if (proyectos.length <= 1) { mostrarToast('Debe permanecer al menos un proyecto.'); return; }
    const objetivo = proyectos.find(p => p.id === proyectoId);
    if (!window.confirm(`¿Eliminar el proyecto "${objetivo?.nombre}" y todas sus vistas?`)) return;
    const restantes = proyectos.filter(p => p.id !== proyectoId);
    setProyectos(restantes);
    const tabs = pestanasAbiertas.filter(tab => tab.proyectoId !== proyectoId);
    const fallback = restantes[0];
    const tabsFinales = tabs.length ? tabs : [{ proyectoId: fallback.id, vistaId: fallback.vistas[0].id }];
    setPestanasAbiertas(tabsFinales);
    setPestanaActiva(0);
    setIdComponenteSeleccionado(null);
  };

  const handleEliminarVista = (proyectoId, vistaId) => {
    const proyecto = proyectos.find(p => p.id === proyectoId);
    if (!proyecto || proyecto.vistas.length <= 1) { mostrarToast('Debe permanecer al menos una vista por proyecto.'); return; }
    const vista = proyecto.vistas.find(v => v.id === vistaId);
    if (!window.confirm(`¿Eliminar la vista "${vista?.nombre}"?`)) return;
    const nuevaVista = proyecto.vistas.find(v => v.id !== vistaId);
    setProyectos(prev => prev.map(p => p.id === proyectoId ? { ...p, vistas: p.vistas.filter(v => v.id !== vistaId) } : p));
    const tabs = pestanasAbiertas.filter(tab => !(tab.proyectoId === proyectoId && tab.vistaId === vistaId));
    const tabsFinales = tabs.length ? tabs : [{ proyectoId, vistaId: nuevaVista.id }];
    setPestanasAbiertas(tabsFinales);
    setPestanaActiva(0);
    setIdComponenteSeleccionado(null);
  };

  // Ejecución de acciones en Modo Vista Previa
  const handleEjecutarAccion = (accion) => {
    if (!accion) return;
    if (accion.tipo === 'setVariable') {
      if (accion.variable) {
        let value = accion.value;
        try { value = JSON.parse(value); } catch {}
        handleSetVariable(accion.variable, value);
      }
    } else if (accion.tipo === 'alerta') {
      mostrarToast(accion.payload || '¡Acción ejecutada correctamente!');
    } else if (accion.tipo === 'bottomsheet') {
      const contenidoPersonalizado = proyectoActual?.vistas?.find(item => item.id === (accion.vistaId || accion.overlayId)) || proyectoActual?.overlays?.find(item => item.id === accion.overlayId);
      setBottomSheetActivo({
        abierto: true,
        titulo: contenidoPersonalizado?.titulo || 'Menú Desplegable (Bottom Sheet)',
        mostrarTitulo: contenidoPersonalizado?.mostrarTitulo !== false,
        vista: contenidoPersonalizado,
        contenido: contenidoPersonalizado?.contenido ?? accion.payload ?? 'Opciones del componente activadas.'
      });
    } else if (accion.tipo === 'dialog') {
      const contenidoPersonalizado = proyectoActual?.vistas?.find(item => item.id === (accion.vistaId || accion.overlayId)) || proyectoActual?.overlays?.find(item => item.id === accion.overlayId);
      setDialogoActivo({
        abierto: true,
        titulo: contenidoPersonalizado?.titulo || 'Diálogo Modal',
        mostrarTitulo: contenidoPersonalizado?.mostrarTitulo !== false,
        vista: contenidoPersonalizado,
        contenido: contenidoPersonalizado?.contenido ?? accion.payload ?? '¿Desea confirmar esta acción?'
      });
    } else if (accion.tipo === 'navegar') {
      const vistaDestino = proyectoActual?.vistas.find(v => v.id === accion.vistaId);
      if (vistaDestino) {
        if (pestanaActual?.vistaId !== vistaDestino.id) setHistorialNavegacion(prev => [...prev, pestanaActual].filter(Boolean));
        handleAbrirPestana(proyectoActual.id, vistaDestino.id);
        mostrarToast(`Navegando a: ${vistaDestino.nombre}`);
      }
    }
  };

  const handleSetVariable = (name, value) => {
    if (!name || !proyectoActual) return;
    setRuntimeVariablesPorProyecto(prev => ({ ...prev, [proyectoActual.id]: { ...(prev[proyectoActual.id] || {}), [name]: value } }));
  };
  const handleActualizarVariables = variables => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(project => project.id === proyectoActual.id ? { ...project, variables } : project));
    setRuntimeVariablesPorProyecto(prev => { const next = { ...prev }; delete next[proyectoActual.id]; return next; });
  };
  const handleActualizarReglas = reglas => {
    if (!proyectoActual) return;
    setProyectos(prev => prev.map(project => project.id === proyectoActual.id ? { ...project, reglas } : project));
  };

  const handleDeviceBack = () => {
    const destino = historialNavegacion.at(-1);
    if (!destino) { mostrarToast('No hay una pantalla anterior.'); return; }
    setHistorialNavegacion(prev => prev.slice(0, -1));
    handleAbrirPestana(destino.proyectoId, destino.vistaId);
  };
  const handleDeviceHome = () => {
    const home = proyectoActual?.vistas.find(view => !view.tipoOverlay);
    if (home) { setHistorialNavegacion([]); handleAbrirPestana(proyectoActual.id, home.id); }
  };
  const handleDeviceRecent = handleDeviceBack;

  // Importar archivo JSON
  const handleImportarJSON = (e) => {
    const lector = new FileReader();
    if (e.target.files && e.target.files[0]) {
      lector.readAsText(e.target.files[0], "UTF-8");
      lector.onload = (evt) => {
        try {
          const parseado = JSON.parse(evt.target.result);
          if (Array.isArray(parseado)) {
            resetProyectos(normalizarTemasProyectos(parseado));
            if (parseado[0]?.vistas[0]) {
              setPestanasAbiertas([{ proyectoId: parseado[0].id, vistaId: parseado[0].vistas[0].id }]);
              setPestanaActiva(0);
            }
            mostrarToast("Proyectos importados con éxito");
          }
        } catch (err) {
          alert('El archivo JSON proporcionado no es válido');
        }
      };
    }
  };

  return (
    <DndProvider
      onInsertComponent={handleInsertarComponente}
      onMoveComponent={handleMoverComponente}
      canAcceptDrop={canAcceptDrop}
    >
      <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
        {/* Toast Notificación */}
        <Toast mensaje={mensajeToast} />

        {/* BARRA SUPERIOR DE NAVEGACIÓN */}
        <Header
          modoVistaPrevia={modoVistaPrevia}
          onToggleModoVistaPrevia={() => setModoVistaPrevia(!modoVistaPrevia)}
          onExportarJSON={() => exportarProyectosJSON(proyectos)}
          onImportarJSON={handleImportarJSON}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />

        {/* CUERPO PRINCIPAL DEL EDITOR */}
        <div className="flex-1 flex overflow-hidden">
          {/* PANEL IZQUIERDO: ÁRBOL Y COMPONENTES */}
          <Sidebar
            proyectos={proyectos}
            pestanaActual={pestanaActual}
            onCrearProyecto={handleCrearProyecto}
            onAgregarVista={handleAgregarVista}
            onRenombrarVista={handleRenombrarVista}
            onEliminarProyecto={handleEliminarProyecto}
            onEliminarVista={handleEliminarVista}
            onAbrirPestana={handleAbrirPestana}
            componentesReutilizables={componentesReutilizables}
            componenteSeleccionado={componenteSeleccionado}
            onAgregarComponente={handleInsertarComponente}
          />

          {/* ÁREA CENTRAL - CANVAS LIENZO */}
          <CanvasArea
            pestanasAbiertas={pestanasAbiertas}
            pestanaActiva={pestanaActiva}
            proyectos={proyectos}
            vistaActual={vistaActual}
            nivelZoom={nivelZoom}
            modoVistaPrevia={modoVistaPrevia}
            modoTema={modoTema}
            paletaPersonalizada={paletaPersonalizada}
            paletasTema={proyectoActual?.tema?.paletas || { claro: {}, oscuro: {} }}
            idComponenteSeleccionado={idComponenteSeleccionado}
            bottomSheetActivo={bottomSheetActivo}
            dialogoActivo={dialogoActivo}
            onSeleccionarPestana={setPestanaActiva}
            onCerrarPestana={handleCerrarPestana}
            onCambiarZoom={setNivelZoom}
            onToggleModoTema={handleToggleModoTema}
            onSeleccionarComponente={handleSeleccionarComponente}
            onEliminarComponente={handleEliminarComponente}
            onActualizarProp={handleActualizarProp}
            runtimeVariables={runtimeVariablesActuales}
            onSetVariable={handleSetVariable}
            onEjecutarAccion={handleEjecutarAccion}
            onDeviceBack={handleDeviceBack}
            onDeviceHome={handleDeviceHome}
            onDeviceRecent={handleDeviceRecent}
            onCloseBottomSheet={() => setBottomSheetActivo({ abierto: false, titulo: '', contenido: '' })}
            onCloseDialogo={() => setDialogoActivo({ abierto: false, titulo: '', contenido: '' })}
            onConfirmDialogo={() => {
              setDialogoActivo({ abierto: false, titulo: '', contenido: '' });
              mostrarToast("Acción confirmada");
            }}
          />

          {/* PANEL DERECHO - INSPECTOR Y CONFIGURACIÓN */}
          <InspectorPanel
            pestanaInspector={pestanaInspector}
            onCambiarPestanaInspector={setPestanaInspector}
            componenteSeleccionado={componenteSeleccionado}
            vistaActual={vistaActual}
            proyectoActual={proyectoActual}
            modoTema={modoTema}
            paletaPersonalizada={paletaPersonalizada}
            onActualizarProp={handleActualizarProp}
            onGuardarComoReutilizable={handleGuardarComoReutilizable}
            onActualizarAccion={handleActualizarAccion}
            onActualizarOverlays={handleActualizarOverlays}
            onCrearVistaOverlay={handleCrearVistaOverlay}
            onActualizarVistaOverlay={handleActualizarVistaOverlay}
            onActualizarLienzo={handleActualizarLienzo}
            onCambiarModoTema={handleCambiarModoTema}
            onActualizarColorTema={handleActualizarColorTema}
            onActualizarVariables={handleActualizarVariables}
            onActualizarReglas={handleActualizarReglas}
            onAbrirVista={(vistaId) => proyectoActual && handleAbrirPestana(proyectoActual.id, vistaId)}
            idComponenteSeleccionado={idComponenteSeleccionado}
            onSeleccionarComponente={handleSeleccionarComponente}
            onEliminarComponente={handleEliminarComponente}
            paletasTema={proyectoActual?.tema?.paletas || { claro: {}, oscuro: {} }}
            onRenombrarComponente={handleRenombrarComponente}
          />
        </div>
      </div>
    </DndProvider>
  );
}

export default App;
