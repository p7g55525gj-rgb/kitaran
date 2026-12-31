/* Kitaran operation icons. Geometry is authored on a common 24 × 24 grid. */
window.KitaranIcons = (() => {
  const definitions = {
    search: [
      ['circle', { cx: 10.25, cy: 10.25, r: 6.25 }],
      ['path', { d: 'M15 15l4.5 4.5' }, true]
    ],
    add: [
      ['path', { d: 'M4 12h16' }],
      ['path', { d: 'M12 4v16' }, true]
    ],
    delete: [
      ['path', { d: 'M5 7h14M9 4h6M7 7l1 13h8l1-13' }],
      ['path', { d: 'M10 10.5v6M14 10.5v6' }, true]
    ],
    edit: [
      ['path', { d: 'M4 20l4.5-1 10-10-3.5-3.5-10 10L4 20z' }],
      ['path', { d: 'M13.8 6.7l3.5 3.5' }, true]
    ],
    history: [
      ['path', { d: 'M4.2 9A8 8 0 1 1 5 16M4 4.5V9h4.5' }],
      ['path', { d: 'M12 7.5V12l3 2' }, true]
    ],
    settings: [
      ['path', { d: 'M10 3.5h4l.6 2 1.8.8 1.9-1 2.3 2.3-1 1.9.8 1.8 2 .6v3.2l-2 .6-.8 1.8 1 1.9-2.3 2.3-1.9-1-1.8.8-.6 2h-4l-.6-2-1.8-.8-1.9 1-2.3-2.3 1-1.9-.8-1.8-2-.6v-3.2l2-.6.8-1.8-1-1.9 2.3-2.3 1.9 1 1.8-.8z', transform: 'translate(0 -1)' }],
      ['circle', { cx: 12, cy: 12, r: 2.7 }, true]
    ],
    audio: [
      ['path', { d: 'M4 9v6h3l4 3.5v-13L7 9H4z' }],
      ['path', { d: 'M14.5 9a4 4 0 0 1 0 6M17 6.5a7.5 7.5 0 0 1 0 11' }, true]
    ],
    audioOff: [
      ['path', { d: 'M4 9v6h3l4 3.5v-13L7 9H4z' }],
      ['path', { d: 'M15.5 9.5l4 5M19.5 9.5l-4 5' }, true]
    ],
    calendar: [
      ['rect', { x: 4, y: 5.5, width: 16, height: 14.5, rx: .25 }],
      ['path', { d: 'M8 3.5v4M16 3.5v4M4 10h16M8 13h2M14 13h2M8 16h2M14 16h2' }, true]
    ],
    note: [
      ['path', { d: 'M5 3.5h11l3 3V20.5H5zM16 3.5v3h3' }],
      ['path', { d: 'M8 10h8M8 13.5h8M8 17h5' }, true]
    ],
    todo: [
      ['path', { d: 'M9 6h11M9 12h11M9 18h11' }],
      ['path', { d: 'M3.5 6l1.2 1.2L7 4.8M3.5 12l1.2 1.2L7 10.8M3.5 18l1.2 1.2L7 16.8' }, true]
    ],
    check: [ ['path', { d: 'M4.5 12.5l4.5 4.5L19.5 6.5' }, true] ],
    close: [ ['path', { d: 'M5 5l14 14' }], ['path', { d: 'M19 5L5 19' }, true] ],
    left: [ ['path', { d: 'M20 12H5' }], ['path', { d: 'M10 7l-5 5 5 5' }, true] ],
    right: [ ['path', { d: 'M4 12h15' }], ['path', { d: 'M14 7l5 5-5 5' }, true] ],
    external: [ ['path', { d: 'M11 5H5v14h14v-6' }], ['path', { d: 'M12 12l7-7M14 5h5v5' }, true] ]
  };
  function create(name) {
    const shapes = definitions[name];
    if (!shapes) throw new Error(`Unknown Kitaran icon: ${name}`);
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('k-icon', `k-icon--${name}`);
    shapes.forEach(([tag, attributes, moving]) => {
      const node = document.createElementNS(namespace, tag);
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
      if (moving) node.classList.add('k-icon-motion');
      svg.append(node);
    });
    return svg;
  }
  function hydrate(root = document) {
    root.querySelectorAll('[data-k-icon]').forEach((element) => {
      if (!element.querySelector('svg.k-icon')) element.prepend(create(element.dataset.kIcon));
    });
  }
  return Object.freeze({ create, hydrate, names: Object.freeze(Object.keys(definitions)) });
})();
