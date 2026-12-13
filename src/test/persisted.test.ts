import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { usePersistedState } from "@/hooks/usePersistedState";

// Mock localStorage for this test file
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { store = {}; }),
    get store() { return store; },
  };
})();

Object.defineProperty(window, "localStorage", { value: localStorageMock, writable: true });

test("trocar de chave não sobrescreve o save do outro herói", () => {
  localStorageMock.setItem("lysglu:v1:b", "7");
  const { result, rerender } = renderHook(({ k }) => usePersistedState(k, 0), { initialProps: { k: "a" } });
  act(() => result.current[1](3));
  rerender({ k: "b" });
  expect(result.current[0]).toBe(7);
  expect(localStorageMock.getItem("lysglu:v1:a")).toBe("3");
});
