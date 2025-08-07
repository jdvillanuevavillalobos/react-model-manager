// src/context/ModelContext.tsx
import React, { createContext, useContext, useEffect, useMemo } from "react";
import { ModelManager } from "../core/ModelManager";
import { GlobalRegistry } from "../core/GlobalRegistry";
import type { ModelManagerConfig } from "../types";

// 1. Definimos el tipo de dato que nuestro contexto va a proveer.
type ModelContextType = ModelManager | null;

// 2. Creamos el Contexto de React.
const ModelContext = createContext<ModelContextType>(null);

// 3. Creamos el componente Provider.
interface ModelProviderProps {
  children: React.ReactNode;
  scope: string;
  config?: Partial<ModelManagerConfig>;
}

export function ModelProvider({ children, scope, config }: ModelProviderProps) {
  const manager = useMemo(() => {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[ModelProvider] Creating manager for scope: "${scope}"`);
    }
    const newManager = new ModelManager(scope, config);
    GlobalRegistry.register(scope, newManager);
    return newManager;
  }, [scope, config]);

  useEffect(() => {
    return () => {
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `[ModelProvider] Cleaning up manager for scope: "${scope}"`
        );
      }
      GlobalRegistry.unregister(scope);
    };
  }, [scope]);

  return (
    <ModelContext.Provider value={manager}>{children}</ModelContext.Provider>
  );
}

// ========================================================================
// 4. AQUÍ ESTÁ EL CÓDIGO QUE BUSCAS: el hook `useModelManager`.
// ========================================================================
export function useModelManager(scope?: string): ModelManager | null {
  // Si se pasa un scope explícito, lo buscamos en el registro global.
  if (scope) {
    const manager = GlobalRegistry.get(scope);
    if (!manager) {
      console.warn(
        `[useModelManager] No manager found for explicit scope: "${scope}"`
      );
      return null;
    }
    return manager;
  }

  // Si no, usamos el hook `useContext` para obtener el manager del Provider más cercano.
  const managerFromContext = useContext(ModelContext);

  if (!managerFromContext) {
    // Esto puede pasar si el hook se usa fuera de un ModelProvider.
    console.warn(
      `[useModelManager] Hook used outside of a ModelProvider and no explicit scope was given. This is not recommended.`
    );
    return null;
  }

  return managerFromContext;
}
