// examples/03-react/AuditLoggingExample.tsx
// 🔐 React Component - Audit Logging for Enterprise Features

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
  GlobalRegistry, // Importamos el singleton directamente
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra los datos y permite acciones auditables ---
function AuditView() {
  // 1. Usamos el hook para obtener el valor reactivo del rol.
  const [userRole, setUserRole] = useModelProperty<string>("profile", "/role");

  const handleRoleChange = () => {
    // 2. Esta acción será registrada en la consola porque la auditoría está activada.
    const newRole = userRole === "Admin" ? "Super Admin" : "Admin";
    console.log(`--- Acción del Usuario: Cambiando rol a "${newRole}" ---`);
    setUserRole(newRole);
  };

  const handleDumpState = () => {
    // 3. Esta acción también será registrada.
    console.log("--- Acción del Usuario: Inspeccionando estado global ---");
    GlobalRegistry.dumpState();
  };

  return (
    <div
      style={{
        border: "1px solid #c27ba0",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h3>Panel de Perfil (Scope: 'audit-demo')</h3>
      <p>
        Rol Actual: <strong>{userRole}</strong>
      </p>

      <div style={{ marginTop: "15px" }}>
        <button onClick={handleRoleChange}>Cambiar Rol</button>
        <button onClick={handleDumpState} style={{ marginLeft: "10px" }}>
          Inspeccionar Estado Global
        </button>
      </div>

      <div
        style={{
          marginTop: "20px",
          background: "#f5f5f5",
          padding: "10px",
          borderRadius: "4px",
        }}
      >
        <p>
          Abre la consola de tu navegador para ver los registros de auditoría
          detallados que se generan al hacer clic en los botones.
        </p>
      </div>
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function AuditLoggingExample() {
  // Habilitamos la auditoría global al renderizar este componente.
  useEffect(() => {
    console.log("--- Configuración: Habilitando auditoría global ---");
    GlobalRegistry.enableAuditing(true);

    // Deshabilitamos la auditoría al desmontar el componente para limpiar el estado.
    return () => {
      console.log("--- Limpieza: Deshabilitando auditoría global ---");
      GlobalRegistry.enableAuditing(false);
      GlobalRegistry.clear();
    };
  }, []);

  return (
    // 1. Pasamos la configuración de auditoría directamente al Provider.
    <ModelProvider
      scope="audit-demo"
      config={{ audit: { enabled: true }, security: { level: "enterprise" } }}
    >
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>🔐 Demo de Auditoría en React</h2>
        <p>Cada acción en este panel dejará un rastro en la consola.</p>

        <DataLoader />
        <AuditView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && !manager.hasModel("profile")) {
      manager.create("profile", {
        name: "Ana Torres",
        email: "ana.torres@zeus.com",
        role: "Admin",
        lastLogin: new Date().toISOString(),
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
