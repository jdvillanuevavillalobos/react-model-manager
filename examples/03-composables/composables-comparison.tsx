// examples\03-composables\composables-comparison.tsx
// 🎯 Este es un componente de React completo que demuestra el uso
// y la comparación de los hooks `useModelProperty` y `useModels`.

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
  useModels,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que usa los hooks ---
function ComparisonView() {
  // 1. Obtenemos el manager para crear los modelos iniciales (solo una vez)
  const manager = useModelManager();

  useEffect(() => {
    if (manager) {
      // Verificamos si los modelos ya existen para no crearlos de nuevo
      if (!manager.hasModel("user")) {
        manager.create("user", {
          profile: {
            name: "David",
            email: "david@zeus.com",
          },
          settings: {
            theme: "sap_horizon",
          },
        });
      }
      if (!manager.hasModel("app")) {
        manager.create("app", {
          info: {
            name: "Zeus IDP",
            version: "3.0.0",
          },
        });
      }
    }
  }, [manager]);

  // 2. Usamos `useModelProperty` para acceder a propiedades individuales
  const [userName, setUserName] = useModelProperty<string>(
    "user",
    "/profile/name"
  );
  const [appName, setAppName] = useModelProperty<string>("app", "/info/name");

  // 3. Usamos `useModels` para un acceso más flexible a través de un proxy
  const models = useModels(["user", "app"]);

  // --- Funciones para manejar los clics en los botones ---
  const handleUpdateName = () => {
    setUserName(`David R. Silva (${Date.now().toString().slice(-4)})`);
  };

  const handleUpdateTheme = () => {
    // Actualizamos a través del proxy de `useModels`
    models.user.settings.theme =
      models.user.settings.theme === "dark" ? "light" : "dark";
  };

  return (
    <div
      style={{
        fontFamily: "sans-serif",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
      }}
    >
      <h2>📊 Comparación de Hooks en React</h2>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}
      >
        {/* Columna para useModelProperty */}
        <div>
          <h3>
            <code>useModelProperty</code>
          </h3>
          <p>
            <strong>Nombre de Usuario:</strong> {userName}
          </p>
          <p>
            <strong>Nombre de App:</strong> {appName}
          </p>
          <button onClick={handleUpdateName}>
            Actualizar Nombre (vía useModelProperty)
          </button>
        </div>

        {/* Columna para useModels */}
        <div>
          <h3>
            <code>useModels</code>
          </h3>
          <p>
            <strong>Nombre de Usuario:</strong> {models.user?.profile.name}
          </p>
          <p>
            <strong>Tema del Usuario:</strong> {models.user?.settings.theme}
          </p>
          <button onClick={handleUpdateTheme}>
            Cambiar Tema (vía useModels)
          </button>
        </div>
      </div>

      <div
        style={{
          marginTop: "20px",
          paddingTop: "10px",
          borderTop: "1px solid #eee",
        }}
      >
        <p>
          <strong>Observación:</strong> Actualiza un valor con un botón y verás
          cómo se refleja en ambos lados. Esto demuestra que ambos hooks están
          perfectamente sincronizados con el mismo estado subyacente del
          `JsonModel`.
        </p>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider ---
export function ComparisonExample() {
  return (
    // El ModelProvider crea el ModelManager con el scope 'comparison-scope'
    // y lo pone a disposición de todos los componentes hijos.
    <ModelProvider scope="comparison-scope">
      <ComparisonView />
    </ModelProvider>
  );
}
