// examples\05-reactivity\automatic-updates.tsx
// ⚡ React Component - Automatic UI Updates

import React, { useEffect } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el estado y permite interactuar ---
function StatusView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo.
  const models = useModels(["status"]);
  const { status } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!status) {
    return <div>Cargando estado...</div>;
  }

  // --- Handlers para los botones ---
  const toggleOnlineStatus = () => {
    // La actualización es una simple asignación. React se encargará del resto.
    status.user.online = !status.user.online;
  };

  const incrementSessionCount = () => {
    status.session.count++;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <p>
        👤 Usuario: <strong>{status.user.name}</strong>
      </p>
      <p>
        Estado:
        <span
          style={{
            color: status.user.online ? "green" : "gray",
            fontWeight: "bold",
            marginLeft: "5px",
          }}
        >
          {status.user.online ? "En línea" : "Desconectado"}
        </span>
      </p>
      <p>
        📊 Sesiones activas: <strong>{status.session.count}</strong>
      </p>

      <div style={{ marginTop: "15px" }}>
        <button onClick={toggleOnlineStatus}>Cambiar Estado Online</button>
        <button onClick={incrementSessionCount} style={{ marginLeft: "10px" }}>
          ➕ Nueva sesión
        </button>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function AutomaticUpdatesExample() {
  return (
    <ModelProvider scope="reactivity-auto-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "500px" }}
      >
        <h2>⚡ Demo de Actualizaciones Automáticas en React</h2>
        <p>
          Haz clic en los botones para ver cómo la UI reacciona
          instantáneamente.
        </p>

        <DataLoader />
        <StatusView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();

  useEffect(() => {
    if (manager && !manager.hasModel("status")) {
      manager.create("status", {
        user: {
          name: "David Rodriguez",
          online: false,
          lastLogin: "2025-07-15T09:30:00Z",
        },
        session: {
          active: true,
          count: 3,
        },
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
