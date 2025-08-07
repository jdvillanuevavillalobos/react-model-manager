// examples\04-react-integration\template-computed.tsx
// 📊 React Component with Derived Values (like Vue's `computed`)

import React, { useEffect, useMemo } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra los datos y los valores derivados ---
function AppView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo 'user'.
  const models = useModels(["user"]);
  const { user } = models; // Desestructuramos para un acceso más fácil

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!user) {
    return <div>Cargando modelo...</div>;
  }

  // 2. Creamos los valores derivados. Para cálculos simples como este,
  // podemos hacerlo directamente en el render. Para cálculos más costosos,
  // envolveríamos esto en `useMemo`.
  const userFullName = `${user.profile.firstName} ${user.profile.lastName}`;
  const userDepartment = `Department: ${user.profile.department}`;
  const summary = `${userFullName} works in ${user.profile.department}`;

  // --- Handlers para los inputs ---
  const handleFirstNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    user.profile.firstName = e.target.value;
  };
  const handleLastNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    user.profile.lastName = e.target.value;
  };
  const handleDepartmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    user.profile.department = e.target.value;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      {/* 3. Mostramos los valores derivados */}
      <h1>{userFullName}</h1>
      <p>{userDepartment}</p>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          marginTop: "15px",
        }}
      >
        {/* 4. Inputs para modificar el estado base */}
        <input
          value={user.profile.firstName || ""}
          onChange={handleFirstNameChange}
          placeholder="First name"
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
        <input
          value={user.profile.lastName || ""}
          onChange={handleLastNameChange}
          placeholder="Last name"
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
        <select
          value={user.profile.department || ""}
          onChange={handleDepartmentChange}
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        >
          <option value="Engineering">Engineering</option>
          <option value="Design">Design</option>
          <option value="Marketing">Marketing</option>
        </select>
      </div>

      <div
        style={{
          marginTop: "20px",
          background: "#f5f5f5",
          padding: "10px",
          borderRadius: "4px",
        }}
      >
        <strong>Summary:</strong> {summary}
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function ComputedExample() {
  return (
    <ModelProvider scope="template-computed">
      <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
        <h2>📊 Demo de Valores Derivados en React</h2>
        <p>
          Modifica los campos para ver cómo los valores derivados se actualizan
          automáticamente.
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
          firstName: "David",
          lastName: "Rodriguez",
          department: "Engineering",
        },
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
