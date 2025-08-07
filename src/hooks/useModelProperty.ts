// src/hooks/useModelProperty.ts
import { useSyncExternalStore, useCallback } from "react";
import { useModelManager } from "../context/ModelContext"; // Importamos el hook del contexto
import type { ModelPath, ModelData } from "../types";

/**
 * Opciones para el hook useModelProperty.
 */
export interface UseModelPropertyOptions {
  /**
   * El scope del ModelManager a utilizar. Si no se provee, usará el del contexto más cercano.
   */
  scope?: string;
  /**
   * Valor por defecto a devolver si la propiedad no existe en el modelo.
   */
  defaultValue?: any;
}

/**
 * Hook de React para obtener y actualizar una propiedad específica de un JsonModel de forma reactiva.
 * Se suscribe a los cambios de la propiedad y re-renderiza el componente solo cuando esta cambia.
 *
 * @example
 * const [userName, setUserName] = useModelProperty('user', '/profile/name');
 *
 * @param modelName El nombre del modelo a utilizar.
 * @param path La ruta (path) de la propiedad dentro del modelo.
 * @param options Opciones de configuración para el hook.
 * @returns Un array con el valor actual de la propiedad y una función para actualizarlo, similar a `useState`.
 */
export function useModelProperty<T = any>(
  modelName: string,
  path: ModelPath,
  options: UseModelPropertyOptions = {}
): [T, (newValue: T) => void] {
  const { scope, defaultValue } = options;

  // 1. Obtenemos el ModelManager usando nuestro hook de contexto.
  const manager = useModelManager(scope);
  const model = manager?.getModel<ModelData>(modelName);

  // 2. Definimos la función de suscripción, que React usará para saber cuándo re-renderizar.
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (!model) {
        // Si no hay modelo, no podemos suscribirnos.
        return () => {}; // Devolvemos una función de limpieza vacía.
      }
      // Usamos el método `subscribe` que creamos en JsonModel.ts.
      // Le pasamos la ruta y el callback que React nos da (onStoreChange).
      const unsubscribe = model.subscribe(path, onStoreChange);

      // Devolvemos la función de desuscripción para que React la llame al desmontar el componente.
      return unsubscribe;
    },
    [model, path] // Dependencias: la suscripción se rehace si el modelo o la ruta cambian.
  );

  // 3. Definimos cómo obtener el valor actual de la propiedad (el "snapshot").
  const getSnapshot = useCallback((): T => {
    const value = model?.getProperty(path);
    // Si el valor es `undefined`, devolvemos el valor por defecto.
    return value !== undefined ? (value as T) : defaultValue;
  }, [model, path, defaultValue]);

  // 4. Usamos el hook `useSyncExternalStore` de React.
  // Es la forma moderna y correcta de suscribirse a stores externos.
  // React se encarga de todo: llama a `subscribe`, obtiene el `getSnapshot` y re-renderiza eficientemente.
  const value = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  // 5. Creamos la función para actualizar la propiedad en el modelo.
  const setValue = useCallback(
    (newValue: T) => {
      if (model) {
        model.setProperty(path, newValue);
      } else {
        console.warn(
          `[useModelProperty] No se pudo encontrar el modelo '${modelName}' para actualizar la propiedad '${path}'.`
        );
      }
    },
    [model, path, modelName] // Dependencias para la función de actualización.
  );

  // Devolvemos la tupla, igual que `useState`.
  return [value, setValue];
}
