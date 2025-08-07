// examples\03-composables\use-model-single.tsx
// 🎯 Este es un componente de React que demuestra el uso
// del hook `useModelProperty` para acceder a propiedades individuales.

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente de Perfil de Usuario ---
function UserProfileCard() {
  // Usamos el hook para cada propiedad que necesitamos
  const [name, setName] = useModelProperty<string>("user", "/profile/name", {
    defaultValue: "N/A",
  });
  const [email, setEmail] = useModelProperty<string>("user", "/profile/email");
  const [loginCount, setLoginCount] = useModelProperty<number>(
    "user",
    "/stats/loginCount",
    { defaultValue: 0 }
  );

  const handleNameChange = () => {
    setName(`David R. (${Math.random().toString(36).substring(7)})`);
  };

  const handleLogin = () => {
    setLoginCount(loginCount + 1);
  };

  return (
    <div
      style={{
        border: "1px solid #ddd",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "15px",
      }}
    >
      <h4>Tarjeta de Perfil de Usuario</h4>
      <p>
        <strong>Nombre:</strong> {name}
      </p>
      <p>
        <strong>Email:</strong> {email}
      </p>
      <p>
        <strong>Inicios de Sesión:</strong> {loginCount}
      </p>
      <button onClick={handleNameChange}>Cambiar Nombre</button>
      <button onClick={handleLogin} style={{ marginLeft: "10px" }}>
        Simular Login
      </button>
    </div>
  );
}

// --- Componente de Configuración de la App ---
function AppSettingsPanel() {
  const [theme, setTheme] = useModelProperty<string>(
    "user",
    "/preferences/theme"
  );
  const [mfa, setMfa] = useModelProperty<boolean>("app", "/features/mfa");

  const handleThemeChange = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const toggleMfa = () => {
    setMfa(!mfa);
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px" }}
    >
      <h4>Panel de Configuración</h4>
      <p>
        <strong>Tema Actual:</strong> {theme}
      </p>
      <p>
        <strong>MFA Habilitado:</strong> {mfa ? "Sí" : "No"}
      </p>
      <button onClick={handleThemeChange}>Cambiar Tema</button>
      <button onClick={toggleMfa} style={{ marginLeft: "10px" }}>
        Activar/Desactivar MFA
      </button>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function SinglePropertyExample() {
  return (
    // El ModelProvider crea el ModelManager y lo pone a disposición de los hijos.
    <ModelProvider scope="single-prop-demo">
      <div style={{ fontFamily: "sans-serif", padding: "20px" }}>
        <h2>
          🎯 Demo de <code>useModelProperty</code>
        </h2>
        <p>
          Cada tarjeta es un componente separado que accede al mismo estado
          subyacente.
        </p>

        {/* Componente para inicializar los datos del modelo */}
        <DataLoader />

        <UserProfileCard />
        <AppSettingsPanel />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();

  useEffect(() => {
    if (manager) {
      if (!manager.hasModel("user")) {
        manager.create("user", {
          profile: { name: "David Rodriguez", email: "david@zeus.com" },
          preferences: { theme: "light" },
          stats: { loginCount: 142 },
        });
      }
      if (!manager.hasModel("app")) {
        manager.create("app", {
          features: { mfa: false },
        });
      }
    }
  }, [manager]);

  return null; // Este componente no renderiza nada.
}
