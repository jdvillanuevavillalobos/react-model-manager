// examples/03-react/PiniaMigrationExample.tsx
// 🔄 React Component - Migrating from Pinia/Zustand

import React, { useEffect } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la comparación ---
function MigrationView() {
  // 1. Usamos `useModels` para un acceso directo y reactivo.
  const models = useModels(["user"]);
  const { user } = models;

  if (!user) {
    return <div>Cargando modelo...</div>;
  }

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <h3>📗 Zeus React Model Manager - El Enfoque Directo</h3>
      <p>Formulario con "two-way binding" a través del proxy:</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input
          value={user.profile.name || ""}
          onChange={(e) => (user.profile.name = e.target.value)}
          style={{ padding: "8px" }}
        />
        <select
          value={user.preferences.theme || ""}
          onChange={(e) => (user.preferences.theme = e.target.value)}
          style={{ padding: "8px" }}
        >
          <option value="sap_horizon">Horizon</option>
          <option value="sap_fiori_3">Fiori 3</option>
        </select>
      </div>
      <pre
        style={{
          background: "#f5f5f5",
          padding: "10px",
          marginTop: "15px",
          borderRadius: "4px",
        }}
      >
        {JSON.stringify(user, null, 2)}
      </pre>

      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #eee",
          paddingTop: "10px",
        }}
      >
        <h3>📘 Comparación con Zustand (Análogo de Pinia en React)</h3>
        <pre
          style={{
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
            whiteSpace: "pre-wrap",
          }}
        >
          {`
// --- Zustand (Enfoque con Store) ---
// Se necesita definir un 'store' separado con estado y acciones.
import { create } from 'zustand';

const useUserStore = create((set) => ({
  profile: { name: 'Ana Gutiérrez' },
  preferences: { theme: 'sap_horizon' },
  updateName: (newName) => set((state) => ({ 
    profile: { ...state.profile, name: newName } 
  })),
}));

// En el componente, se necesita importar y usar los selectores y acciones.
function MyComponent() {
    const name = useUserStore(state => state.profile.name);
    const updateName = useUserStore(state => state.updateName);
    return <input value={name} onChange={(e) => updateName(e.target.value)} />;
}
          `}
        </pre>
        <div style={{ marginTop: "10px" }}>
          <h4>🎯 Ventajas de Zeus Model Manager:</h4>
          <ul>
            <li>
              <strong>Menos Boilerplate:</strong> No es necesario definir
              `stores`, `actions` o `getters`. El modelo es el estado.
            </li>
            <li>
              <strong>API Unificada:</strong> Se accede y se modifica el estado
              con la misma sintaxis de un objeto JavaScript.
            </li>
            <li>
              <strong>Lógica Centralizada:</strong> La validación y los eventos
              viven en el `JsonModel`, manteniendo los componentes limpios.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function PiniaMigrationExample() {
  return (
    <ModelProvider scope="pinia-migration">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
      >
        <h2>🔄 Demo de Migración desde Pinia/Zustand</h2>
        <DataLoader />
        <MigrationView />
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
        profile: {
          name: "Ana Gutiérrez",
          email: "ana@empresa.com",
          role: "Diseñadora",
        },
        preferences: { theme: "sap_horizon", notifications: true },
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
