// jsdom lacks a few browser APIs that Quasar touches at install time
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as any
}

// Quasar >= 2.28 QResizeObserver uses the native ResizeObserver
if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = class {
    observe () {}
    unobserve () {}
    disconnect () {}
  } as any
}
