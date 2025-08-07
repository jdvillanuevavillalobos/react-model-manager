import React, { useEffect, useLayoutEffect, useRef } from "react";

// 1. Añadimos onBeforeRendering a la interfaz.
export interface UI5LifecycleProps {
  onInit?: () => void;
  onBeforeRendering?: () => void;
  onAfterRendering?: () => void;
  onExit?: () => void;
}

/**
 * Un Componente de Orden Superior (HOC) que proporciona métodos de ciclo de vida
 * al estilo de OpenUI5 a un componente de React.
 * @param WrappedComponent El componente de React a envolver.
 */
export function withUI5Lifecycle<P extends object>(
  WrappedComponent: React.ComponentType<
    P & { setLifecycleMethods: (methods: UI5LifecycleProps) => void }
  >
) {
  const ComponentWithLifecycle = (props: P) => {
    const isInitialized = useRef(false);
    const lifecycleMethods = useRef<UI5LifecycleProps>({});

    // onAfterRendering(): Se ejecuta después de cada renderizado.
    useLayoutEffect(() => {
      if (lifecycleMethods.current.onAfterRendering) {
        console.log("🔄 onAfterRendering -> llamado");
        lifecycleMethods.current.onAfterRendering();
      }
    });

    // onInit() y onExit(): Se ejecutan una sola vez.
    useEffect(() => {
      if (!isInitialized.current) {
        if (lifecycleMethods.current.onInit) {
          console.log("🚀 onInit -> llamado");
          lifecycleMethods.current.onInit();
        }
        isInitialized.current = true;
      }

      return () => {
        if (lifecycleMethods.current.onExit) {
          console.log("🧹 onExit -> llamado");
          lifecycleMethods.current.onExit();
        }
      };
    }, []);

    const setLifecycleMethods = (methods: UI5LifecycleProps) => {
      lifecycleMethods.current = methods;
    };

    // 2. onBeforeRendering(): Se ejecuta en cada render, antes de devolver el JSX.
    if (lifecycleMethods.current.onBeforeRendering) {
      console.log("🎨 onBeforeRendering -> llamado");
      lifecycleMethods.current.onBeforeRendering();
    }

    // 3. Pasamos la función para registrar los métodos como una prop con nombre.
    return (
      <WrappedComponent
        {...(props as P)}
        setLifecycleMethods={setLifecycleMethods}
      />
    );
  };

  return ComponentWithLifecycle;
}

// --- EJEMPLO DE USO ---

interface MyComponentProps {
  message: string;
}

// 4. Actualizamos la definición de props del componente.
const MyComponent: React.FC<
  MyComponentProps & {
    setLifecycleMethods: (methods: UI5LifecycleProps) => void;
  }
> = (props) => {
  const { message, setLifecycleMethods } = props;

  // 5. Registramos los métodos del ciclo de vida usando la prop.
  setLifecycleMethods({
    onInit: () => {
      console.log(
        "  -> Lógica de inicialización de MiComponente (ej. llamada a API)"
      );
    },
    // 6. Implementamos el nuevo método onBeforeRendering.
    onBeforeRendering: () => {
      console.log(
        "  -> Lógica pre-renderizado de MiComponente (ej. preparar datos)"
      );
    },
    onAfterRendering: () => {
      console.log(
        "  -> Lógica post-renderizado de MiComponente (ej. manipulación del DOM)"
      );
    },
    onExit: () => {
      console.log(
        "  -> Lógica de limpieza de MiComponente (ej. limpiar timers)"
      );
    },
  });

  return (
    <div
      style={{
        border: "1px solid #0070f3",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h2>Mi Componente con Ciclo de Vida UI5</h2>
      <p>{message}</p>
    </div>
  );
};

const MyComponentWithLifecycle = withUI5Lifecycle(MyComponent);

// --- Componente principal de la aplicación ---
export default function App() {
  const [isVisible, setIsVisible] = React.useState(true);

  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
    >
      <h1>Demo de Ciclo de Vida Estilo OpenUI5 en React</h1>
      <button
        onClick={() => setIsVisible(!isVisible)}
        style={{ marginBottom: "20px" }}
      >
        {isVisible ? "Ocultar (Desmontar)" : "Mostrar (Montar)"}
      </button>

      {isVisible && (
        <MyComponentWithLifecycle message="Este componente simula el ciclo de vida de UI5." />
      )}
    </div>
  );
}
