// examples\06-microfrontend\scope-isolation.tsx
// 🛡️ React Component - Scope Isolation and Security

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que simula el Microfrontend "Module A" ---
function ModuleAView() {
  // Accede al modelo 'user' de su propio scope ('module-a')
  const [userName] = useModelProperty<string>("user", "/profile/name");

  return (
    <div
      style={{
        border: "1px solid #1e8e3e",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px",
      }}
    >
      <h3>Microfrontend "Module A" (Scope: 'module-a')</h3>
      <p>Este componente solo ve sus propios modelos.</p>
      <p>
        <strong>Nombre de usuario (leído desde su scope):</strong> {userName}
      </p>
    </div>
  );
}

// --- Componente que simula el Microfrontend "Module B" ---
function ModuleBView() {
  // 1. Intento de acceso implícito: Trata de acceder al modelo 'user' sin especificar scope.
  // Como está dentro del Provider de 'module-b', no encontrará el modelo 'user'.
  const [implicitUserName] = useModelProperty<string>("user", "/profile/name");

  // 2. Acceso explícito: Accede al modelo 'user' especificando el scope 'module-a'.
  const [explicitUserName, setExplicitUserName] = useModelProperty<string>(
    "user",
    "/profile/name",
    { scope: "module-a" }
  );

  const handleRemoteNameChange = () => {
    setExplicitUserName(`Alice (modificado desde B)`);
  };

  return (
    <div
      style={{
        border: "1px solid #d93025",
        padding: "15px",
        borderRadius: "8px",
      }}
    >
      <h3>Microfrontend "Module B" (Scope: 'module-b')</h3>
      <p>
        <strong>Intento de acceso implícito a 'user.profile.name':</strong>
        <span style={{ color: "red", fontWeight: "bold" }}>
          {" "}
          {implicitUserName === undefined
            ? "Acceso Denegado (Correcto)"
            : "Error"}
        </span>
      </p>
      <p>
        <strong>
          Acceso explícito a 'user.profile.name' (scope: 'module-a'):
        </strong>
        <span style={{ color: "green", fontWeight: "bold" }}>
          {explicitUserName}
        </span>
      </p>
      <button onClick={handleRemoteNameChange}>
        Modificar Nombre de "Module A"
      </button>
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function ScopeIsolationExample() {
  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
    >
      <h2>🛡️ Demo de Aislamiento de Scopes en React</h2>
      <p>
        Cada módulo tiene su propio Provider, garantizando el aislamiento por
        defecto.
      </p>

      {/* Cada microfrontend tiene su propio Provider con su scope único */}
      <ModelProvider scope="module-a">
        <DataLoader scope="module-a" />
        <ModuleAView />
      </ModelProvider>

      <ModelProvider scope="module-b">
        <DataLoader scope="module-b" />
        <ModuleBView />
      </ModelProvider>
    </div>
  );
}

// Componente auxiliar para cargar los datos en el modelo correspondiente.
function DataLoader({ scope }: { scope: "module-a" | "module-b" }) {
  const manager = useModelManager();
  useEffect(() => {
    if (manager) {
      if (scope === "module-a" && !manager.hasModel("user")) {
        manager.create("user", {
          profile: { name: "Alice", email: "alice@zeus.com" },
        });
      }
      if (scope === "module-b" && !manager.hasModel("settings")) {
        manager.create("settings", { theme: "dark", language: "en" });
      }
    }
  }, [manager, scope]);
  return null; // No renderiza nada.
}
