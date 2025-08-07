// examples/03-react/ComputedReactivityExample.tsx
// 🧠 React Component with Derived/Computed Values

import React, { useEffect, useMemo } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra los datos y los valores derivados ---
function AppView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo 'user'.
  const models = useModels(["user"]);
  const { user } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!user) {
    return <div>Cargando modelo...</div>;
  }

  // 2. Creamos los valores derivados. `useMemo` es el equivalente de React a `computed`.
  // Se usa para optimizar cálculos costosos, recalculando solo cuando sus dependencias cambian.
  const isPrivileged = useMemo(
    () => user.permissions.isAdmin || user.permissions.canDelete,
    [user.permissions.isAdmin, user.permissions.canDelete] // Dependencias
  );

  const userInitials = useMemo(
    () =>
      (user.profile.name || "")
        .split(" ")
        .map((p: string) => p[0])
        .join("")
        .toUpperCase(),
    [user.profile.name] // Dependencia
  );

  const loginMessage = useMemo(
    () =>
      `Bienvenido ${user.profile.name}, iniciaste sesión ${user.activity.loginCount} veces`,
    [user.profile.name, user.activity.loginCount] // Dependencias
  );

  // --- Handlers para las interacciones ---
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    user.profile.name = e.target.value;
  };

  const toggleAdmin = () => {
    user.permissions.isAdmin = !user.permissions.isAdmin;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      {/* 3. Mostramos los valores derivados */}
      <h2>Iniciales: {userInitials}</h2>
      <p>
        <strong>Mensaje:</strong> {loginMessage}
      </p>
      <p>
        <strong>Estado:</strong>{" "}
        {isPrivileged ? (
          <span style={{ color: "green", fontWeight: "bold" }}>
            Privilegiado
          </span>
        ) : (
          <span style={{ color: "gray" }}>Estándar</span>
        )}
      </p>

      <div style={{ marginTop: "20px" }}>
        <input
          value={user.profile.name || ""}
          onChange={handleNameChange}
          placeholder="Cambiar nombre"
          style={{ padding: "8px", marginRight: "10px" }}
        />
        <button onClick={toggleAdmin}>
          {user.permissions.isAdmin ? "Quitar Admin" : "Hacer Admin"}
        </button>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function ComputedReactivityExample() {
  return (
    <ModelProvider scope="reactivity-computed-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>🧠 Demo de Propiedades Computadas en React</h2>
        <p>
          Modifica el nombre o el estado de admin para ver cómo los valores
          derivados se actualizan.
        </p>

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
        profile: {
          name: "Ana García",
          email: "ana.garcia@zeus.com",
          department: "Ingeniería",
          role: "Developer",
        },
        permissions: { isAdmin: false, canEdit: true, canDelete: false },
        activity: { loginCount: 27, lastLogin: "2025-07-18T16:42:00Z" },
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
