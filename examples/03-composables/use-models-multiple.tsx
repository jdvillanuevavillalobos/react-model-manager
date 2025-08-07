// examples\03-composables\use-models-multiple.tsx
// 🎯 Este es un componente de React que demuestra el uso del hook `useModels`
// para acceder a múltiples modelos a través de un "magic proxy".

import React, { useEffect } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra los datos y permite interactuar ---
function DashboardView() {
  // 1. Usamos `useModels` para obtener un proxy a todos los modelos que necesitamos
  const models = useModels(["user", "app", "notifications"]);

  // Si los modelos aún no se han cargado, podemos mostrar un estado de carga.
  if (!models.user || !models.app || !models.notifications) {
    return <div>Cargando modelos...</div>;
  }

  // --- Funciones para manejar las interacciones ---
  const handleThemeChange = () => {
    // La actualización es tan simple como una asignación de objeto normal
    models.user.settings.theme =
      models.user.settings.theme === "dark" ? "light" : "dark";
  };

  const handleToggleFeature = () => {
    models.app.features.mfa = !models.app.features.mfa;
  };

  const markNotificationAsRead = () => {
    // Incluso podemos modificar elementos dentro de un array
    if (models.notifications.items[1]) {
      models.notifications.items[1].read = true;
    }
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px" }}
    >
      <h3>
        <code>useModels</code> Magic Proxy en Acción
      </h3>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}
      >
        <div>
          <h4>👤 Modelo de Usuario</h4>
          <p>
            <strong>Nombre:</strong> {models.user.profile.name}
          </p>
          <p>
            <strong>Ciudad:</strong> {models.user.profile.contact.address.city}
          </p>
          <p>
            <strong>Tema:</strong> {models.user.settings.theme}
          </p>
          <button onClick={handleThemeChange}>Cambiar Tema</button>
        </div>
        <div>
          <h4>📱 Modelo de App</h4>
          <p>
            <strong>Nombre de App:</strong> {models.app.info.name}
          </p>
          <p>
            <strong>Versión:</strong> {models.app.info.version}
          </p>
          <p>
            <strong>MFA Habilitado:</strong>{" "}
            {models.app.features.mfa ? "Sí" : "No"}
          </p>
          <button onClick={handleToggleFeature}>Activar/Desactivar MFA</button>
        </div>
      </div>

      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #eee",
          paddingTop: "15px",
        }}
      >
        <h4>🔔 Modelo de Notificaciones</h4>
        <p>
          <strong>No leídas:</strong> {models.notifications.inbox.unreadCount}
        </p>
        <p>
          <strong>Segunda Notificación:</strong> "
          {models.notifications.items[1]?.title}" (Leída:{" "}
          {models.notifications.items[1]?.read ? "Sí" : "No"})
        </p>
        <button onClick={markNotificationAsRead}>Marcar 2da como leída</button>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function MultipleModelsExample() {
  return (
    <ModelProvider scope="multi-models-demo">
      <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
        <h2>
          ✨ Demo de <code>useModels</code>
        </h2>
        <p>
          Un solo hook nos da acceso reactivo a todos los modelos necesarios.
        </p>

        <DataLoader />
        <DashboardView />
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
          name: "David Rodriguez",
          contact: { address: { city: "San Francisco" } },
        },
        settings: { theme: "light" },
      });
      manager.create("app", {
        info: { name: "Zeus IDP", version: "3.0.0" },
        features: { mfa: true },
      });
      manager.create("notifications", {
        inbox: { unreadCount: 7 },
        items: [
          { id: 1, title: "Welcome!", read: true },
          { id: 2, title: "Password expires soon", read: false },
        ],
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
