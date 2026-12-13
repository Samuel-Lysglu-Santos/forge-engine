import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { usePersistedState, clearLysgluPersistence } from "../usePersistedState";
import { renderHook, act } from "@testing-library/react";

// Mock localStorage - use Proxy to make keys enumerable for Object.keys()
let store: Record<string, string> = {};
const getItemSpy = vi.fn((key: string) => store[key] ?? null);
const setItemSpy = vi.fn((key: string, value: string) => { store[key] = value; });
const removeItemSpy = vi.fn((key: string) => { delete store[key]; });
const clearSpy = vi.fn(() => { store = {}; });

const localStorageMock = new Proxy({}, {
  get(target: any, prop: string, receiver: any) {
    if (prop === 'getItem') return getItemSpy;
    if (prop === 'setItem') return setItemSpy;
    if (prop === 'removeItem') return removeItemSpy;
    if (prop === 'clear') return clearSpy;
    if (prop === 'store') return store;
    if (prop in store) return store[prop];
    return Reflect.get(target, prop, receiver);
  },
  ownKeys() {
    return Object.keys(store);
  },
  getOwnPropertyDescriptor(target: any, prop: string) {
    if (prop in store) {
      return { value: store[prop], writable: true, enumerable: true, configurable: true };
    }
    return Object.getOwnPropertyDescriptor(target, prop);
  },
  has(target: any, prop: string) {
    return prop in store || prop in target;
  }
});

Object.defineProperty(window, "localStorage", { 
  value: localStorageMock, 
  writable: true 
});

// Expose spies for tests
(localStorageMock as any).__spies = { getItemSpy, setItemSpy, removeItemSpy, clearSpy };

// Helper to reset mock completely
function resetLocalStorageMock() {
  store = {};
  vi.clearAllMocks();
}

describe("usePersistedState", () => {
  beforeEach(() => {
    resetLocalStorageMock();
    vi.clearAllMocks();
  });

  it("should return initial value when nothing in localStorage", () => {
    const { result } = renderHook(() => usePersistedState("test-key", "initial"));
    expect(result.current[0]).toBe("initial");
  });

  it("should read from localStorage on mount", () => {
    localStorageMock.setItem("lysglu:v1:test-key", '"stored-value"');
    const { result } = renderHook(() => usePersistedState("test-key", "initial"));
    expect(result.current[0]).toBe("stored-value");
  });

  it("should write to localStorage on state change", () => {
    const { result } = renderHook(() => usePersistedState("test-key", "initial"));
    act(() => { result.current[1]("new-value"); });
    expect(localStorageMock.setItem).toHaveBeenCalledWith("lysglu:v1:test-key", '"new-value"');
    expect(result.current[0]).toBe("new-value");
  });

  it("should handle complex objects", () => {
    const initial = { count: 0, items: ["a", "b"] };
    const { result } = renderHook(() => usePersistedState("complex-key", initial));
    act(() => { result.current[1]({ count: 5, items: ["a", "b", "c"] }); });
    expect(result.current[0]).toEqual({ count: 5, items: ["a", "b", "c"] });
  });

  it("should handle version changes", () => {
    localStorageMock.setItem("lysglu:v1:versioned-key", '"v1-value"');
    const { result, rerender } = renderHook(
      ({ version }) => usePersistedState("versioned-key", "default", version),
      { initialProps: { version: 1 } }
    );
    expect(result.current[0]).toBe("v1-value");
    rerender({ version: 2 });
    expect(result.current[0]).toBe("default"); // new version, no data
  });

  it("should handle corrupted JSON gracefully", () => {
    localStorageMock.setItem("lysglu:v1:corrupt-key", "not-valid-json");
    const { result } = renderHook(() => usePersistedState("corrupt-key", "fallback"));
    expect(result.current[0]).toBe("fallback");
  });

  it("should support functional updates", () => {
    const { result } = renderHook(() => usePersistedState("counter", 0));
    act(() => { result.current[1]((prev: number) => prev + 1); });
    expect(result.current[0]).toBe(1);
    act(() => { result.current[1]((prev: number) => prev + 2); });
    expect(result.current[0]).toBe(3);
  });
});

describe("clearLysgluPersistence", () => {
  beforeEach(() => {
    resetLocalStorageMock();
  });

  it("should remove all keys with lysglu prefix", () => {
    localStorageMock.setItem("lysglu:v1:key1", '"a"');
    localStorageMock.setItem("lysglu:v1:key2", '"b"');
    localStorageMock.setItem("other:key", '"c"');
    clearLysgluPersistence(1);
    expect(localStorageMock.getItem("lysglu:v1:key1")).toBeNull();
    expect(localStorageMock.getItem("lysglu:v1:key2")).toBeNull();
    expect(localStorageMock.getItem("other:key")).toBe('"c"');
  });
});