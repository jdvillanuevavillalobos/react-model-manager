// src/index.ts

// --- EXPORTACIÓN DE TIPOS ---
// Exportamos todos los tipos e interfaces para que los usuarios
// puedan tener un tipado fuerte en sus proyectos de TypeScript.
export * from "./types";

// --- EXPORTACIÓN DEL NÚCLEO (CORE) ---
// Clases principales para usuarios avanzados o para usar fuera de React.
export { JsonModel } from "./core/JsonModel";
export { ModelManager } from "./core/ModelManager";
export { GlobalRegistry } from "./core/GlobalRegistry";

// --- EXPORTACIÓN DEL CONTEXTO DE REACT ---
// El Provider es esencial para envolver la aplicación.
export { ModelProvider } from "./context/ModelContext";

// --- EXPORTACIÓN DE HOOKS DE REACT ---
// Esta es la API principal que los desarrolladores de React consumirán.
export { useModelManager } from "./context/ModelContext"; // El hook vive en el mismo archivo que el Provider.
export { useModelProperty } from "./hooks/useModelProperty";
export { useModels } from "./hooks/useModels";

// --- EXPORTACIÓN DE OPCIONES PARA HOOKS (Opcional pero recomendado) ---
// Exportamos los tipos de las opciones para que los usuarios puedan tiparlas si es necesario.
export type { UseModelPropertyOptions } from "./hooks/useModelProperty";
export type { UseModelsOptions } from "./hooks/useModels";

// --- EXPORTACIÓN DE HOCs (Componentes de Orden Superior) ---
// Herramientas de utilidad para patrones avanzados o capas de compatibilidad.
export { withUI5Lifecycle } from "./hoc/withUI5Lifecycle";
export type { UI5LifecycleProps } from "./hoc/withUI5Lifecycle";
