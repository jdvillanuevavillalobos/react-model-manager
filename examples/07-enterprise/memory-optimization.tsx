// examples\07-enterprise\memory-optimization.tsx
// 💾 React Component - Memory Optimization Demo

import React, { useEffect, useState, useRef } from "react";
import { ModelProvider, useModelManager } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el estado y permite acciones de optimización ---
function OptimizationView() {
  const manager = useModelManager();
  const [modelNames, setModelNames] = useState<string[]>([]);

  // Usamos useRef para guardar el backup sin causar re-renderizados
  const backup = useRef<Record<string, string> | null>(null);

  // Función para actualizar la lista de modelos en la UI
  const refreshModelList = () => {
    if (manager) {
      setModelNames(manager.getModelNames());
    }
  };

  // Sincronizamos la lista de modelos al montar el componente
  useEffect(() => {
    refreshModelList();
  }, [manager]);

  if (!manager) {
    return <div>Cargando manager...</div>;
  }

  // --- Handlers para los botones de acción ---
  const handleRemoveModel = (modelName: string) => {
    console.log(`--- Acción: Eliminando modelo "${modelName}" ---`);
    manager.removeModel(modelName);
    refreshModelList();
  };

  const handleBackupAndClear = () => {
    console.log("--- Acción: Haciendo backup y limpiando ---");
    backup.current = manager.exportModels();
    console.log(
      "💾 Backup creado para los modelos:",
      Object.keys(backup.current)
    );
    manager.clear();
    refreshModelList();
  };

  const handleRestore = () => {
    if (backup.current) {
      console.log("--- Acción: Restaurando desde backup ---");
      manager.importModels(backup.current);
      backup.current = null; // Limpiamos el backup después de restaurar
      refreshModelList();
    } else {
      alert("No hay ningún backup para restaurar.");
    }
  };

  return (
    <div
      style={{
        border: "1px solid #5f6368",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h3>Panel de Optimización de Memoria (Scope: 'memory-scope')</h3>
      <div
        style={{ background: "#f5f5f5", padding: "10px", borderRadius: "4px" }}
      >
        <p>
          <strong>Modelos Actualmente en Memoria:</strong>
        </p>
        {modelNames.length > 0 ? (
          <ul>
            {modelNames.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : (
          <p>No hay modelos en este scope.</p>
        )}
      </div>

      <div style={{ marginTop: "15px" }}>
        <h4>Acciones de Limpieza</h4>
        <button onClick={() => handleRemoveModel("session")}>
          Eliminar 'session'
        </button>
        <button
          onClick={() => handleRemoveModel("logs")}
          style={{ marginLeft: "10px" }}
        >
          Eliminar 'logs' (grande)
        </button>
      </div>

      <div style={{ marginTop: "15px" }}>
        <h4>Acciones de Backup</h4>
        <button onClick={handleBackupAndClear}>
          Hacer Backup y Limpiar Todo
        </button>
        <button
          onClick={handleRestore}
          style={{ marginLeft: "10px" }}
          disabled={!backup.current}
        >
          Restaurar desde Backup
        </button>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function MemoryOptimizationExample() {
  return (
    <ModelProvider scope="memory-scope" config={{ audit: { enabled: true } }}>
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>💾 Demo de Optimización de Memoria en React</h2>
        <p>Realiza acciones para gestionar los modelos en memoria.</p>

        <DataLoader />
        <OptimizationView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && manager.getModelNames().length === 0) {
      console.log("--- Configuración: Creando modelos de prueba ---");
      manager.create("session", {
        token: "xyz1234567890",
        expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      });
      manager.create("profile", {
        name: "Carlos Díaz",
        role: "User",
      });
      manager.create("logs", {
        entries: Array.from({ length: 1000 }, (_, i) => ({
          id: i + 1,
          action: "access",
        })),
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
