// examples/03-react/UserProfileFormExample.tsx
// 👤 React Component - Real-World User Profile Form

import React, { useEffect } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el formulario de perfil ---
function ProfileFormView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo 'user'.
  const models = useModels(["user"]);
  const { user } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!user) {
    return <div>Cargando perfil de usuario...</div>;
  }

  // --- Handler genérico para los inputs de texto ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // El proxy nos permite actualizar propiedades anidadas fácilmente
    const path = name.split(".");
    let current = user;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    current[path[path.length - 1]] = value;
  };

  // --- Handler para los switches (booleanos) ---
  const handleSwitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    const path = name.split(".");
    let current = user;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    current[path[path.length - 1]] = checked;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <form>
        {/* Datos Personales */}
        <fieldset style={{ marginBottom: "15px" }}>
          <legend>Datos Personales</legend>
          <input
            name="profile.name"
            value={user.profile.name || ""}
            onChange={handleInputChange}
            placeholder="Nombre completo"
          />
          <input
            name="profile.email"
            value={user.profile.email || ""}
            onChange={handleInputChange}
            placeholder="Correo"
            type="email"
          />
        </fieldset>

        {/* Dirección */}
        <fieldset style={{ marginBottom: "15px" }}>
          <legend>Dirección</legend>
          <input
            name="profile.address.street"
            value={user.profile.address.street || ""}
            onChange={handleInputChange}
            placeholder="Dirección"
          />
          <input
            name="profile.address.city"
            value={user.profile.address.city || ""}
            onChange={handleInputChange}
            placeholder="Ciudad"
          />
        </fieldset>

        {/* Configuración */}
        <fieldset>
          <legend>Configuración</legend>
          <label>
            Notificaciones por Email:
            <input
              type="checkbox"
              name="settings.notifications.email"
              checked={user.settings.notifications.email}
              onChange={handleSwitchChange}
            />
          </label>
        </fieldset>
      </form>

      {/* Previsualización de datos para ver la reactividad */}
      <pre
        style={{
          background: "#f5f5f5",
          padding: "10px",
          marginTop: "20px",
          borderRadius: "4px",
        }}
      >
        {JSON.stringify(user, null, 2)}
      </pre>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function UserProfileFormExample() {
  return (
    <ModelProvider scope="profile-form">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>👤 Demo de Formulario de Perfil en React</h2>
        <DataLoader />
        <ProfileFormView />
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
          name: "Ana Gonzales",
          email: "ana@zeus.com",
          phone: "+51 999 888 777",
          address: { street: "Calle Fiori 123", city: "Lima", country: "Perú" },
          job: { title: "Ingeniera de Software", department: "TI" },
        },
        settings: {
          language: "es",
          timezone: "America/Lima",
          notifications: { email: true, sms: false },
        },
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
