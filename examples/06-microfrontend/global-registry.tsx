// examples\06-microfrontend\global-registry.tsx
// 🌍 React Component - Global Registry Inspection and Monitoring

import React, { useEffect, useState } from "react";
import {
  ModelProvider,
  useModelManager,
  GlobalRegistry, // Importamos el singleton directamente
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que actúa como el panel de inspección ---
function RegistryInspectorView() {
  // Estado para mantener y mostrar las estadísticas y datos del registro
  const [stats, setStats] = useState(() => GlobalRegistry.getStatistics());
  const [inspectionResult, setInspectionResult] = useState<any>(null);

  const refreshStats = () => {
    setStats(GlobalRegistry.getStatistics());
  };

  const handleInspectScope = () => {
    // Inspeccionamos el scope 'mf-header' como en el ejemplo
    const result = GlobalRegistry.inspectScope("mf-header");
    setInspectionResult(result);
  };

  const handleRemoveModel = () => {
    const modelName = "widgets";
    const scope = "mf-dashboard";
    const success = GlobalRegistry.removeModel(scope, modelName);
    if (success) {
      alert(`✅ Modelo "${modelName}" eliminado del scope "${scope}"`);
      refreshStats(); // Actualizamos las estadísticas para ver el cambio
    } else {
      alert(
        `❌ No se pudo eliminar el modelo "${modelName}" del scope "${scope}"`
      );
    }
  };

  return (
    <div
      style={{
        border: "1px solid #1a73e8",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h3>🌍 Panel de Inspección del Registro Global</h3>

      <div
        style={{ background: "#f5f5f5", padding: "10px", borderRadius: "4px" }}
      >
        <h4>Estadísticas Globales</h4>
        <pre>{JSON.stringify(stats, null, 2)}</pre>
        <button onClick={refreshStats}>Actualizar Estadísticas</button>
      </div>

      <div style={{ marginTop: "20px" }}>
        <h4>Acciones</h4>
        <button onClick={handleInspectScope}>
          Inspeccionar Scope 'mf-header'
        </button>
        <button onClick={handleRemoveModel} style={{ marginLeft: "10px" }}>
          Eliminar Modelo 'widgets'
        </button>
      </div>

      {inspectionResult && (
        <div
          style={{
            marginTop: "20px",
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
          }}
        >
          <h4>Resultado de la Inspección de 'mf-header'</h4>
          <pre>{JSON.stringify(inspectionResult, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

// --- Componente principal que configura los Providers y los datos ---
export function GlobalRegistryExample() {
  return (
    <div
      style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
    >
      <h2>🌍 Demo del Registro Global en React</h2>
      <p>
        Interactúa con el registro para ver el estado de todos los
        microfrontends.
      </p>

      {/* En una app real, cada Provider estaría en su propio microfrontend */}
      <ModelProvider scope="mf-header">
        <DataLoader scope="mf-header" />
      </ModelProvider>
      <ModelProvider scope="mf-users">
        <DataLoader scope="mf-users" />
      </ModelProvider>
      <ModelProvider scope="mf-dashboard">
        <DataLoader scope="mf-dashboard" />
        {/* El inspector puede vivir en cualquier parte, ya que accede al singleton global */}
        <RegistryInspectorView />
      </ModelProvider>
    </div>
  );
}

// Componente auxiliar para cargar los datos en el modelo correspondiente.
function DataLoader({
  scope,
}: {
  scope: "mf-header" | "mf-users" | "mf-dashboard";
}) {
  const manager = useModelManager();
  useEffect(() => {
    if (manager) {
      if (scope === "mf-header" && !manager.hasModel("theme")) {
        manager.create("theme", { current: "sap_horizon" });
      }
      if (scope === "mf-users" && !manager.hasModel("profile")) {
        manager.create("profile", { name: "Carlos Perez" });
      }
      if (scope === "mf-dashboard" && !manager.hasModel("widgets")) {
        manager.create("widgets", { active: 5, total: 12 });
      }
    }
  }, [manager, scope]);
  return null; // No renderiza nada.
}
