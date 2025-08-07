// src/hooks/useModels.ts
import { useState, useEffect, useMemo, useRef } from "react";
import { useModelManager } from "../context/ModelContext";
import type { IJsonModel, ModelData } from "../types";

/**
 * Opciones para el hook useModels.
 */
export interface UseModelsOptions {
  /**
   * El scope del ModelManager a utilizar. Si no se provee, usará el del contexto más cercano.
   */
  scope?: string;
}

// Usamos un WeakMap para el caché de proxies para evitar fugas de memoria.
const proxyCache = new WeakMap<IJsonModel, any>();

/**
 * Hook de React para acceder a múltiples modelos de forma reactiva a través de un objeto Proxy.
 * Permite una sintaxis natural para leer y escribir en los modelos.
 *
 * @example
 * const models = useModels(['user', 'settings']);
 * // Leer un valor
 * console.log(models.user.profile.name);
 * // Escribir un valor
 * models.settings.theme = 'dark';
 *
 * @param modelNames Un array con los nombres de los modelos a los que se quiere acceder.
 * @param options Opciones de configuración para el hook.
 * @returns Un objeto que actúa como un proxy a los modelos solicitados.
 */
export function useModels(
  modelNames: string[],
  options: UseModelsOptions = {}
): Record<string, any> {
  const { scope } = options;
  const manager = useModelManager(scope);

  // Usamos un contador de revisión para forzar el re-renderizado.
  const [, forceUpdate] = useState(0);

  // Usamos useRef para mantener un registro de las suscripciones y poder limpiarlas.
  const subscriptions = useRef<(() => void)[]>([]);

  // Limpiamos todas las suscripciones cuando el componente se desmonta.
  useEffect(() => {
    const subs = subscriptions.current;
    return () => {
      subs.forEach((unsubscribe) => unsubscribe());
      subscriptions.current = [];
    };
  }, []);

  // `useMemo` es crucial aquí. Crea el objeto proxy una sola vez y lo reutiliza
  // en los siguientes renders, a menos que el manager o los nombres de los modelos cambien.
  const modelsProxy = useMemo(() => {
    // Limpiamos suscripciones anteriores antes de crear nuevos proxies.
    subscriptions.current.forEach((unsubscribe) => unsubscribe());
    subscriptions.current = [];

    const rootProxy = {};

    modelNames.forEach((modelName) => {
      Object.defineProperty(rootProxy, modelName, {
        get() {
          const model = manager?.getModel(modelName);
          if (!model) {
            console.warn(
              `[useModels] Model "${modelName}" not found in scope "${scope || "default"}".`
            );
            return undefined;
          }
          // Devolvemos un proxy anidado para el modelo específico.
          return createModelProxy(model, forceUpdate, subscriptions);
        },
        enumerable: true,
      });
    });

    return rootProxy;
  }, [manager, modelNames.join(",")]); // Dependencia simple para el memo

  return modelsProxy;
}

/**
 * Función auxiliar que crea un proxy para un JsonModel específico.
 * @param model La instancia del JsonModel.
 * @param forceUpdate Función para forzar un re-renderizado del componente.
 * @param subscriptions Ref a la lista de funciones de desuscripción.
 * @returns Un proxy que representa al modelo.
 */
function createModelProxy(
  model: IJsonModel<ModelData>,
  forceUpdate: React.Dispatch<React.SetStateAction<number>>,
  subscriptions: React.MutableRefObject<(() => void)[]>
) {
  // Verificamos si ya existe un proxy para este modelo en el caché.
  if (proxyCache.has(model)) {
    return proxyCache.get(model);
  }

  // El handler del proxy anidado que maneja las propiedades.
  const propertyProxyHandler: ProxyHandler<object> = {
    get(target: any, prop: string | symbol) {
      if (typeof prop === "symbol") return undefined;

      const currentPath = target.__path
        ? `${target.__path}/${prop}`
        : `/${prop}`;
      const value = model.getProperty(currentPath);

      // Suscribirse al cambio de esta propiedad para que la UI reaccione.
      const unsubscribe = model.subscribe(currentPath, () => {
        forceUpdate((rev) => rev + 1);
      });
      subscriptions.current.push(unsubscribe);

      // Si el valor es un objeto, devolvemos otro proxy para permitir el acceso anidado.
      if (value && typeof value === "object") {
        const nestedTarget = { __path: currentPath };
        return new Proxy(nestedTarget, propertyProxyHandler);
      }

      return value;
    },
    set(target: any, prop: string | symbol, newValue: any) {
      if (typeof prop === "symbol") return false;
      const currentPath = target.__path
        ? `${target.__path}/${prop}`
        : `/${prop}`;
      model.setProperty(currentPath, newValue);
      // El setProperty ya emite un evento que causará el re-renderizado
      // a través de la suscripción que se hizo en el `get`.
      return true;
    },
  };

  const modelProxy = new Proxy({ __path: "" }, propertyProxyHandler);
  proxyCache.set(model, modelProxy);
  return modelProxy;
}
