// examples/03-react/SecurityLevelsExample.tsx
// 🔐 React Component - Security Levels Demo

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
  GlobalRegistry,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente genérico para mostrar la configuración de un scope ---
function ScopeView({
  scopeName,
  securityLevel,
}: {
  scopeName: string;
  securityLevel: string;
}) {
  const [theme, setTheme] = useModelProperty<string>("settings", "/theme");

  const handleChange = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    console.log(
      `--- Acción del Usuario [${scopeName}]: Cambiando tema a "${newTheme}" ---`
    );
    setTheme(newTheme);
  };

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "15px",
        borderRadius: "8px",
        marginBottom: "15px",
      }}
    >
      <h3>Módulo con Scope: '{scopeName}'</h3>
      <p>
        <strong>Nivel de Seguridad:</strong> {securityLevel}
      </p>
      <p>
        <strong>Tema Actual:</strong> {theme}
      </p>
      <button onClick={handleChange}>Cambiar Tema</button>
      {securityLevel === "enterprise" && (
        <p style={{ color: "red", marginTop: "10px" }}>
          <em>
            (Observa la consola para ver los logs de auditoría de esta acción)
          </em>
        </p>
      )}
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function SecurityLevelsExample() {
  // Habilitamos la auditoría global para que los managers que la tengan activada puedan registrar.
  useEffect(() => {
    GlobalRegistry.enableAuditing(true);
    return () => {
      GlobalRegistry.enableAuditing(false);
      GlobalRegistry.clear();
    };
  }, []);

  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
    >
      <h2>🔐 Demo de Niveles de Seguridad en React</h2>
      <p>
        Cada módulo tiene una configuración de seguridad diferente. Solo el
        módulo "Enterprise" generará logs de auditoría detallados en la consola
        al cambiar el tema.
      </p>

      {/* 1. Nivel Básico: Sin validación automática, sin auditoría */}
      <ModelProvider
        scope="scope-basic"
        config={{ security: { level: "basic" }, audit: { enabled: false } }}
      >
        <DataLoader scope="scope-basic" />
        <ScopeView scopeName="scope-basic" securityLevel="basic" />
      </ModelProvider>

      {/* 2. Nivel Estándar: Con validación automática, sin auditoría */}
      <ModelProvider
        scope="scope-standard"
        config={{ security: { level: "standard" }, audit: { enabled: false } }}
      >
        <DataLoader scope="scope-standard" />
        <ScopeView scopeName="scope-standard" securityLevel="standard" />
      </ModelProvider>

      {/* 3. Nivel Empresarial: Con validación y auditoría completas */}
      <ModelProvider
        scope="scope-enterprise"
        config={{ security: { level: "enterprise" }, audit: { enabled: true } }}
      >
        <DataLoader scope="scope-enterprise" />
        <ScopeView scopeName="scope-enterprise" securityLevel="enterprise" />
      </ModelProvider>
    </div>
  );
}

// Componente auxiliar para cargar los datos en el modelo correspondiente.
function DataLoader({ scope }: { scope: string }) {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && !manager.hasModel("settings")) {
      manager.create("settings", { theme: "light", timeout: 3000 });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
