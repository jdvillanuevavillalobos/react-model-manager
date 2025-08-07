// src/core/JsonModel.ts
import type {
  ModelPath,
  JsonModelOptions,
  IJsonModel,
  JsonModelEvents,
  ValidationRule,
  ModelMetadata,
  ModelChangeEvent,
} from "../types";

type Indexable = Record<string, unknown>;

export class JsonModel<T extends Indexable = Indexable>
  implements IJsonModel<T>
{
  private data: T;
  private options: JsonModelOptions;
  private validators: Record<ModelPath, ValidationRule[]> = {};
  // Hacemos el tipo más explícito para los listeners
  private eventListeners: {
    [K in keyof JsonModelEvents]?: ((data: JsonModelEvents[K]) => void)[];
  } = {};
  private metadata: ModelMetadata;
  private changeCount = 0;

  constructor(initialData: T, options: JsonModelOptions = {}) {
    this.options = {
      enableLogging: false,
      enableValidation: false,
      immutable: false,
      pathSeparator: "/",
      ...options,
    };

    // Si la opción immutable está activa, clonamos los datos iniciales
    this.data = this.options.immutable
      ? JSON.parse(JSON.stringify(initialData))
      : initialData;

    this.metadata = {
      version: "1.0.1", // Versión actualizada
      created: new Date(),
      lastModified: new Date(),
      changeCount: 0,
      paths: this.getAllPaths(this.data),
      size: JSON.stringify(this.data).length,
    };

    if (this.options.enableLogging) {
      console.log("[JsonModel] Created with options:", this.options);
    }
  }

  // --- MÉTODOS PÚBLICOS DE LA INTERFAZ ---

  public getData(): T {
    // Si es inmutable, devolvemos una copia para evitar mutaciones externas
    return this.options.immutable
      ? JSON.parse(JSON.stringify(this.data))
      : this.data;
  }

  public getProperty(path: ModelPath): unknown {
    const segments = path
      .replace(/^\//, "")
      .split(this.options.pathSeparator || "/");
    let current: any = this.data;

    for (const segment of segments) {
      if (current && typeof current === "object" && segment in current) {
        current = current[segment];
      } else {
        return undefined;
      }
    }
    return current;
  }

  public setProperty(path: ModelPath, value: unknown): void {
    const oldValue = this.getProperty(path);

    // Evitar cambios si el valor es el mismo
    if (oldValue === value) return;

    if (this.options.enableValidation) {
      const errors = this.validatePath(path, value);
      if (errors.length > 0) {
        this.emit("validation-error", { path, errors });
        if (this.options.enableLogging) {
          console.error(
            `[JsonModel] Validation failed for path "${path}":`,
            errors
          );
        }
        return;
      }
    }

    const segments = path
      .replace(/^\//, "")
      .split(this.options.pathSeparator || "/");
    const last = segments.pop();

    if (!last) {
      console.error(`[JsonModel] Invalid path for setProperty: ${path}`);
      return;
    }

    // Si es inmutable, creamos una nueva copia del estado
    if (this.options.immutable) {
      this.data = JSON.parse(JSON.stringify(this.data));
    }

    let target: any = this.data;
    for (const segment of segments) {
      if (target && typeof target === "object" && segment in target) {
        target = target[segment];
      } else {
        // Si el path no existe, no podemos establecer la propiedad.
        // Podríamos optar por crearlo, pero por ahora lo dejamos como un error silencioso.
        return;
      }
    }

    if (target && typeof target === "object") {
      (target as Indexable)[last] = value;
      this.updateMetadata();
      this.emit("property-changed", {
        path,
        oldValue,
        newValue: value,
        timestamp: Date.now(),
        source: "user",
      });

      if (this.options.enableLogging) {
        console.log(`[JsonModel] Property changed: ${path}`, {
          oldValue,
          newValue: value,
        });
      }
    }
  }

  public createBinding<R = unknown>(path: ModelPath): () => R {
    // Este método es principalmente para compatibilidad con UI5.
    // Para React, usaremos hooks que se basan en `subscribe`.
    return () => this.getProperty(path) as R;
  }

  // --- SISTEMA DE EVENTOS ---

  public on<K extends keyof JsonModelEvents>(
    event: K,
    listener: (data: JsonModelEvents[K]) => void
  ): void {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event]!.push(listener);
  }

  public off<K extends keyof JsonModelEvents>(
    event: K,
    listener: (data: JsonModelEvents[K]) => void
  ): void {
    const listeners = this.eventListeners[event];
    if (!listeners) return;

    const index = listeners.indexOf(listener);
    if (index > -1) {
      listeners.splice(index, 1);
    }
  }

  /**
   * ✅ CORREGIDO: Este es el método `subscribe` que cumple con la interfaz IJsonModel.
   * Está diseñado para ser usado por hooks de React como `useSyncExternalStore`.
   * Se suscribe a los cambios de una propiedad específica.
   */
  public subscribe(
    path: ModelPath,
    callback: (event: ModelChangeEvent) => void
  ): () => void {
    // Creamos un listener específico que filtra por la ruta (path).
    const propertyChangeListener = (event: ModelChangeEvent) => {
      // Notificamos al callback solo si la ruta del evento coincide con la ruta suscrita.
      // O si la ruta del evento es un padre o hijo de la ruta suscrita (manejo de 'deep' a futuro).
      if (event.path.startsWith(path)) {
        callback(event);
      }
    };

    // Nos suscribimos al evento genérico 'property-changed'.
    this.on("property-changed", propertyChangeListener);

    // Devolvemos una función de "limpieza" que elimina la suscripción.
    // Esto es crucial para que React pueda desuscribirse cuando el componente se desmonte.
    return () => {
      this.off("property-changed", propertyChangeListener);
    };
  }

  private emit<K extends keyof JsonModelEvents>(
    event: K,
    data: JsonModelEvents[K]
  ): void {
    const listeners = this.eventListeners[event] || [];
    // Hacemos una copia para evitar problemas si un listener modifica la lista de listeners
    [...listeners].forEach((listener) => listener(data));
  }

  // --- MÉTODOS RESTANTES (implementación completa) ---

  private updateMetadata(): void {
    this.changeCount++;
    this.metadata.lastModified = new Date();
    this.metadata.changeCount = this.changeCount;
    // Optimización: no recalcular todos los paths en cada cambio, podría ser costoso.
    // this.metadata.paths = this.getAllPaths(this.data);
    this.metadata.size = JSON.stringify(this.data).length;
  }

  private getAllPaths(obj: any, prefix = ""): string[] {
    const paths: string[] = [];
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const path = prefix ? `${prefix}/${key}` : key;
        paths.push(`/${path}`);
        if (
          obj[key] &&
          typeof obj[key] === "object" &&
          !Array.isArray(obj[key])
        ) {
          paths.push(...this.getAllPaths(obj[key], path));
        }
      }
    }
    return paths;
  }

  private validatePath(path: ModelPath, value: unknown): string[] {
    const rules = this.validators[path] || [];
    const errors: string[] = [];
    for (const rule of rules) {
      const result = rule.validate(value);
      if (result !== true) {
        errors.push(
          typeof result === "string"
            ? result
            : rule.message || "Validation failed"
        );
      }
    }
    return errors;
  }

  public updateProperties(updates: Record<ModelPath, unknown>): void {
    // Podríamos envolver esto en una transacción para emitir un solo evento
    Object.entries(updates).forEach(([path, value]) => {
      this.setProperty(path, value);
    });
  }

  public addToArray(path: ModelPath, item: unknown): void {
    const array = this.getProperty(path);
    if (Array.isArray(array)) {
      if (this.options.immutable) {
        const newArray = [...array, item];
        this.setProperty(path, newArray);
      } else {
        array.push(item);
      }
      this.updateMetadata();
      this.emit("array-changed", { path, action: "add", item });
    }
  }

  public removeFromArray(path: ModelPath, index: number): void {
    const array = this.getProperty(path);
    if (Array.isArray(array) && index >= 0 && index < array.length) {
      const item = array[index];
      if (this.options.immutable) {
        const newArray = array.filter((_, i) => i !== index);
        this.setProperty(path, newArray);
      } else {
        array.splice(index, 1);
      }
      this.updateMetadata();
      this.emit("array-changed", { path, action: "remove", index, item });
    }
  }

  public updateArrayItem(
    path: ModelPath,
    predicate: (item: any, index: number) => boolean,
    updates: Record<string, unknown>
  ): boolean {
    const array = this.getProperty(path);
    if (Array.isArray(array)) {
      const index = array.findIndex(predicate);
      if (index !== -1) {
        const updatedItem = { ...array[index], ...updates };
        if (this.options.immutable) {
          const newArray = [...array];
          newArray[index] = updatedItem;
          this.setProperty(path, newArray);
        } else {
          Object.assign(array[index], updates);
        }
        this.updateMetadata();
        this.emit("array-changed", {
          path,
          action: "update",
          index,
          item: updatedItem,
        });
        return true;
      }
    }
    return false;
  }

  public hasProperty(path: ModelPath): boolean {
    return this.getProperty(path) !== undefined;
  }

  public getArrayLength(path: ModelPath): number {
    const array = this.getProperty(path);
    return Array.isArray(array) ? array.length : 0;
  }

  public getObjectKeys(path: ModelPath): string[] {
    const obj = this.getProperty(path);
    if (obj && typeof obj === "object" && !Array.isArray(obj)) {
      return Object.keys(obj as Indexable);
    }
    return [];
  }

  public toJSON(): string {
    return JSON.stringify(this.data, null, 2);
  }

  public fromJSON(jsonString: string): void {
    try {
      const parsed = JSON.parse(jsonString);
      this.data = this.options.immutable
        ? parsed
        : Object.assign(this.data, parsed);
      this.updateMetadata();
      this.emit("model-reset", { timestamp: Date.now() });
    } catch (error) {
      console.error("[JsonModel] Error parsing JSON:", error);
    }
  }

  public clone(): IJsonModel<T> {
    return new JsonModel(JSON.parse(JSON.stringify(this.data)), this.options);
  }

  public addValidator(path: ModelPath, rule: ValidationRule): void {
    if (!this.validators[path]) {
      this.validators[path] = [];
    }
    this.validators[path].push(rule);
  }

  public removeValidator(path: ModelPath): void {
    delete this.validators[path];
  }

  public validate(path?: ModelPath): boolean {
    if (path) {
      return this.validatePath(path, this.getProperty(path)).length === 0;
    }
    return Object.keys(this.validators).every((p) => this.validate(p));
  }

  public getErrors(path?: ModelPath): string[] {
    if (path) {
      return this.validatePath(path, this.getProperty(path));
    }
    return Object.keys(this.validators).flatMap((p) => this.getErrors(p));
  }

  public getMetadata(): ModelMetadata {
    return this.options.immutable ? { ...this.metadata } : this.metadata;
  }

  public reset(paths?: ModelPath[]): void {
    // Lógica de reset (simplificada)
    this.emit("model-reset", { timestamp: Date.now() });
  }

  public destroy(): void {
    this.validators = {};
    this.eventListeners = {};
    if (this.options.enableLogging) {
      console.log("[JsonModel] Destroyed");
    }
  }
}
