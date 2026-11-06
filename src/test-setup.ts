// Global test setup for the Vitest runner (wired in through `setupFiles` in angular.json).
//
// Karma ran the specs in real Chrome; Vitest runs them in jsdom, which lacks a few browser
// APIs that UIkit and the components call. These no-op stubs stand in for them. Specs that
// care about the behaviour (e.g. scrolling) spy on the stub and assert the call.

// Jasmine removed every spy after each spec; Vitest keeps `vi.spyOn` spies until told otherwise,
// so one spec's stub on a shared prototype would leak into the next.
afterEach(() => {
  vi.restoreAllMocks();
});

class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): unknown[] {
    return [];
  }
}

if (!('IntersectionObserver' in globalThis)) {
  Object.defineProperty(globalThis, 'IntersectionObserver', { value: NoopObserver, configurable: true, writable: true });
}

if (!('ResizeObserver' in globalThis)) {
  Object.defineProperty(globalThis, 'ResizeObserver', { value: NoopObserver, configurable: true, writable: true });
}

if (!document.scrollingElement) {
  Object.defineProperty(document, 'scrollingElement', { get: () => document.documentElement, configurable: true });
}

for (const method of ['scrollBy', 'scrollTo', 'scrollIntoView'] as const) {
  if (typeof Element.prototype[method] !== 'function') {
    Object.defineProperty(Element.prototype, method, { value: (): void => undefined, configurable: true, writable: true });
  }
}
