// examples\06-microfrontend\cross-scope-access.tsx
// 🌐 React Component - Cross-Scope Access for Microfrontends

import React, { useEffect, useMemo } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que simula el Microfrontend del Header ---
function HeaderView() {
  // 1. Accedemos al manager del OTRO scope ('mf-users') explícitamente.
  const usersManager = useModelManager("mf-users");
  const remoteProfileModel = useMemo(
    () => usersManager?.getModel("profile"),
    [usersManager]
  );

  // 2. Nos suscribimos a los cambios de una propiedad remota.
  // Usamos el hook `useModelProperty` pero pasándole el scope remoto.
  const [remoteUserName] = useModelProperty<string>("profile", "/name", {
    scope: "mf-users",
  });

  const handleRoleChange = () => {
    // 3. Modificamos el modelo del otro microfrontend.
    const currentRole = remoteProfileModel?.getProperty("/role");
    const newRole = currentRole === "Admin" ? "Super Admin" : "Admin";
    remoteProfileModel?.setProperty("/role", newRole);
    alert(`Rol del usuario en el scope 'mf-users' cambiado a: ${newRole}`);
  };

  return (
    <div
      style={{
        border: "1px solid #0070f3",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px",
      }}
    >
      <h3>Header Microfrontend (Scope: 'mf-header')</h3>
      <p>Este componente puede leer datos del scope 'mf-users'.</p>
      <p>
        <strong>Nombre de usuario remoto:</strong> {remoteUserName}
      </p>
      <button onClick={handleRoleChange}>Cambiar Rol Remotamente</button>
    </div>
  );
}

// --- Componente que simula el Microfrontend de Perfil de Usuario ---
function UserProfileView() {
  // Usamos el hook normalmente, obtendrá el manager de su Provider más cercano ('mf-users').
  const [userName] = useModelProperty<string>("profile", "/name");
  const [userRole] = useModelProperty<string>("profile", "/role");

  return (
    <div
      style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px" }}
    >
      <h3>User Profile Microfrontend (Scope: 'mf-users')</h3>
      <p>Este componente muestra sus propios datos.</p>
      <p>
        <strong>Nombre:</strong> {userName}
      </p>
      <p>
        <strong>Rol:</strong> {userRole}
      </p>
      <p style={{ color: "#0070f3", marginTop: "10px" }}>
        <em>
          Observa cómo el rol cambia cuando haces clic en el botón del header.
        </em>
      </p>
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function CrossScopeExample() {
  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
    >
      <h2>🌐 Demo de Acceso Cross-Scope en React</h2>
      <p>
        Simulando dos microfrontends que se comunican a través de la librería.
      </p>

      {/* Cada microfrontend tiene su propio Provider con su scope único */}
      <ModelProvider scope="mf-header">
        <DataLoader scope="mf-header" />
        <HeaderView />
      </ModelProvider>

      <ModelProvider scope="mf-users">
        <DataLoader scope="mf-users" />
        <UserProfileView />
      </ModelProvider>
    </div>
  );
}

// Componente auxiliar para cargar los datos en el modelo correspondiente.
function DataLoader({ scope }: { scope: "mf-header" | "mf-users" }) {
  const manager = useModelManager();

  useEffect(() => {
    if (manager) {
      if (scope === "mf-header" && !manager.hasModel("theme")) {
        manager.create("theme", { current: "sap_horizon" });
      }
      if (scope === "mf-users" && !manager.hasModel("profile")) {
        manager.create("profile", {
          name: "Ana García",
          email: "ana@empresa.com",
          role: "Admin",
        });
      }
    }
  }, [manager, scope]);

  return null; // No renderiza nada.
}
