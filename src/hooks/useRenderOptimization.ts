import { useCallback, useRef, useEffect, useState } from 'react';
import type React from 'react';

/**
 * Hook para crear callbacks estables que no causan re-renders
 * Útil para funciones que se pasan a componentes hijos y que pueden causar re-renders innecesarios
 */
export function useStableCallback<T extends (..._args: unknown[]) => unknown>(callback: T): T {
  const callbackRef = useRef<T>(callback);

  // Actualizar la referencia pero mantener la función estable
  callbackRef.current = callback;

  const stableCallback = useCallback((..._args: Parameters<T>) => {
    return callbackRef.current(..._args);
  }, []) as T;

  return stableCallback;
}

/**
 * Hook para crear un valor con debounce
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook para crear un objeto memoizado que solo cambia cuando alguna de sus dependencias cambia
 * Útil para props de objetos que se pasan a componentes hijos
 */
export function useStableObject<T extends Record<string, unknown>>(
  factory: () => T,
  deps: React.DependencyList,
): T {
  const objectRef = useRef<T | undefined>(undefined);
  const depsRef = useRef<React.DependencyList | undefined>(undefined);

  // Verificar si las dependencias han cambiado
  const depsChanged =
    !depsRef.current ||
    depsRef.current.length !== deps.length ||
    depsRef.current.some((dep, index) => dep !== deps[index]);

  if (!objectRef.current || depsChanged) {
    objectRef.current = factory();
    depsRef.current = deps;
  }

  return objectRef.current;
}

/**
 * Hook para evitar re-renders innecesarios al comparar arrays
 */
export function useStableArray<T>(array: T[], compareFn?: (_a: T, _b: T) => boolean): T[] {
  const arrayRef = useRef<T[]>(array);

  const hasChanged =
    array.length !== arrayRef.current.length ||
    array.some((item, index) =>
      compareFn ? !compareFn(item, arrayRef.current[index]) : item !== arrayRef.current[index],
    );

  if (hasChanged) {
    arrayRef.current = array;
  }

  return arrayRef.current;
}

/**
 * Hook para detectar si un componente se está re-renderizando
 * Útil para debugging durante desarrollo
 */
export function useRenderCount(name: string, enabled: boolean = import.meta.env.DEV) {
  const renderCount = useRef(0);

  if (enabled) {
    renderCount.current += 1;
    console.log(`🔄 ${name} rendered ${renderCount.current} times`);
  }
}

/**
 * Hook para logging de props que cambian y causan re-renders
 */
export function useWhyDidYouUpdate(
  name: string,
  props: Record<string, unknown>,
  enabled: boolean = import.meta.env.DEV,
) {
  const previousProps = useRef<Record<string, unknown> | undefined>(undefined);

  if (enabled) {
    if (previousProps.current) {
      const allKeys = Object.keys({ ...previousProps.current, ...props });
      const changedProps: Record<string, { from: unknown; to: unknown }> = {};

      allKeys.forEach(key => {
        if (previousProps.current![key] !== props[key]) {
          changedProps[key] = {
            from: previousProps.current![key],
            to: props[key],
          };
        }
      });

      if (Object.keys(changedProps).length > 0) {
        console.log('🧐 Props that changed for', name, changedProps);
      }
    }

    previousProps.current = props;
  }
}

/**
 * Hook principal que combina utilidades de optimización
 * Proporciona acceso a contadores y estado de optimización
 */
export function useRenderOptimization() {
  const optimizationCount = useRef(0);

  const incrementOptimizationCount = useCallback(() => {
    optimizationCount.current += 1;
  }, []);

  return {
    isOptimized: true, // Siempre true ya que el hook se está usando
    getOptimizationCount: () => optimizationCount.current,
    incrementOptimization: incrementOptimizationCount,
  };
}
