// examples/03-react/BasicTemplateExample.tsx
// 📄 React Component Binding - Basic Usage with useModels

import React, { useEffect } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el formulario y los datos ---
function AppView() {
  // 1. Usamos `useModels` para obtener un proxy a los modelos que necesitamos.
  // Es el equivalente al `setup` de Vue.
  const models = useModels(["user", "app"]);

  // Si los modelos aún no se han cargado, mostramos un mensaje.
  if (!models.user || !models.app) {
    return <div>Cargando modelos...</div>;
  }

  // --- Handlers para los inputs (el "v-model" de React) ---
  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // La actualización es una simple asignación gracias al Proxy.
    models.user.name = event.target.value;
  };

  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    models.user.email = event.target.value;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      {/* Lectura directa desde el proxy */}
      <h1>{models.app.title}</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input
          value={models.user.name || ""}
          onChange={handleNameChange}
          placeholder="Your name..."
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
        <input
          value={models.user.email || ""}
          onChange={handleEmailChange}
          placeholder="Your email..."
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      <p style={{ marginTop: "20px" }}>
        Welcome, <strong>{models.user.name}</strong>! Your email is{" "}
        <strong>{models.user.email}</strong>.
      </p>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function BasicTemplateExample() {
  return (
    // 1. El ModelProvider crea el ModelManager con el scope 'react-template-demo'
    <ModelProvider scope="react-template-demo">
      <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
        <h2>📄 Demo de Binding Básico en React</h2>
        <p>Modifica los campos para ver la actualización en tiempo real.</p>

        <DataLoader />
        <AppView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();

  useEffect(() => {
    if (manager && !manager.hasModel("user")) {
      manager.create("user", {
        name: "David",
        email: "david@zeus.com",
      });
      manager.create("app", {
        title: "Zeus React Model Manager - Template Demo",
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
