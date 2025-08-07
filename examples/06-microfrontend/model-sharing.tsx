// examples/03-react/ModelSharingExample.tsx
// 🎯 React Component - Model Sharing Between Microfrontends

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que simula el Microfrontend del Header ---
// Este componente "posee" el modelo original del tema.
function HeaderView() {
  // Accede a su propio modelo de tema
  const [theme, setTheme] = useModelProperty<string>("theme", "/current");
  const [darkMode, setDarkMode] = useModelProperty<boolean>(
    "theme",
    "/darkMode"
  );

  return (
    <div
      style={{
        border: "1px solid #0070f3",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "20px",
      }}
    >
      <h3>Header Microfrontend (Scope: 'header')</h3>
      <p>Este componente es el dueño del modelo 'theme'.</p>
      <p>
        <strong>Tema actual:</strong> {theme}
      </p>
      <p>
        <strong>Modo Oscuro:</strong> {darkMode ? "Activado" : "Desactivado"}
      </p>
    </div>
  );
}

// --- Componente que simula el Microfrontend de Configuración ---
// Este componente "consume" y modifica el modelo del header.
function SettingsView() {
  // 1. Accedemos al modelo 'theme' del scope 'header' explícitamente.
  const [sharedTheme, setSharedTheme] = useModelProperty<string>(
    "theme",
    "/current",
    { scope: "header" }
  );
  const [sharedDarkMode, setSharedDarkMode] = useModelProperty<boolean>(
    "theme",
    "/darkMode",
    { scope: "header" }
  );

  const handleThemeChange = () => {
    // 2. Al llamar a setSharedTheme, estamos modificando el modelo original en el scope 'header'.
    const newTheme =
      sharedTheme === "sap_horizon" ? "sap_fiori_3_dark" : "sap_horizon";
    setSharedTheme(newTheme);
  };

  const toggleDarkMode = () => {
    setSharedDarkMode(!sharedDarkMode);
  };

  return (
    <div
      style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px" }}
    >
      <h3>Settings Microfrontend (Scope: 'settings')</h3>
      <p>Este componente lee y escribe en el modelo del scope 'header'.</p>
      <p>
        <strong>Tema compartido (leído desde 'header'):</strong> {sharedTheme}
      </p>
      <button onClick={handleThemeChange}>Cambiar Tema desde Settings</button>
      <button onClick={toggleDarkMode} style={{ marginLeft: "10px" }}>
        Activar/Desactivar Modo Oscuro desde Settings
      </button>
      <p style={{ color: "#0070f3", marginTop: "10px" }}>
        <em>
          Observa cómo el componente del header se actualiza instantáneamente.
        </em>
      </p>
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function ModelSharingExample() {
  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
    >
      <h2>🎯 Demo de Modelos Compartidos en React</h2>
      <p>
        Simulando dos microfrontends que comparten y sincronizan el estado del
        tema.
      </p>

      {/* Cada microfrontend tiene su propio Provider con su scope único */}
      <ModelProvider scope="header">
        <DataLoader scope="header" />
        <HeaderView />
      </ModelProvider>

      <ModelProvider scope="settings">
        {/* Este Provider no necesita un DataLoader porque no crea sus propios modelos */}
        <SettingsView />
      </ModelProvider>
    </div>
  );
}

// Componente auxiliar para cargar los datos en el modelo correspondiente.
function DataLoader({ scope }: { scope: "header" }) {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && scope === "header" && !manager.hasModel("theme")) {
      manager.create("theme", {
        current: "sap_horizon",
        darkMode: false,
      });
    }
  }, [manager, scope]);
  return null; // No renderiza nada.
}
