// examples/03-react/PerformanceMonitoringExample.tsx
// ⚡ React Component - Performance Monitoring Demo

import React, { useEffect, useState } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

interface BenchmarkResults {
  accessTime: number;
  updateTime: number;
}

// --- Componente que ejecuta y muestra los resultados del benchmark ---
function BenchmarkView() {
  const manager = useModelManager();
  const [results, setResults] = useState<BenchmarkResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Obtenemos la referencia a una propiedad del modelo grande.
  const [metricValue, setMetricValue] = useModelProperty<number>(
    "metrics",
    "/data/5000/value"
  );

  const runBenchmark = () => {
    if (!manager || !manager.hasModel("metrics")) {
      alert("El modelo grande aún no se ha cargado. Por favor, espera.");
      return;
    }

    setIsLoading(true);
    setResults(null);

    // Usamos setTimeout para permitir que la UI se actualice a "Cargando..."
    setTimeout(() => {
      // 2. Medir rendimiento de acceso (lectura)
      const accessStart = performance.now();
      for (let i = 0; i < 1000; i++) {
        // Leemos el valor actual. La variable no se usa, solo medimos el acceso.
        const _ = metricValue;
      }
      const accessEnd = performance.now();

      // 3. Medir rendimiento de actualización (escritura)
      const updateStart = performance.now();
      for (let i = 0; i < 1000; i++) {
        setMetricValue(Math.random() * 100);
      }
      const updateEnd = performance.now();

      setResults({
        accessTime: accessEnd - accessStart,
        updateTime: updateEnd - updateStart,
      });
      setIsLoading(false);
    }, 50); // Pequeño delay para el renderizado del estado de carga
  };

  return (
    <div
      style={{
        border: "1px solid #e8710a",
        padding: "20px",
        borderRadius: "8px",
      }}
    >
      <h3>Panel de Benchmark de Rendimiento</h3>
      <p>
        Este panel prueba el rendimiento de lectura y escritura en un modelo con
        10,000 entradas.
      </p>

      <button onClick={runBenchmark} disabled={isLoading}>
        {isLoading
          ? "Ejecutando..."
          : "Ejecutar Benchmark (1000 lecturas y 1000 escrituras)"}
      </button>

      {results && (
        <div
          style={{
            marginTop: "20px",
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
          }}
        >
          <h4>Resultados:</h4>
          <p>
            ⏱️ <strong>Tiempo de Acceso (1000 lecturas):</strong>{" "}
            {results.accessTime.toFixed(2)}ms
          </p>
          <p>
            ✏️ <strong>Tiempo de Actualización (1000 escrituras):</strong>{" "}
            {results.updateTime.toFixed(2)}ms
          </p>
        </div>
      )}
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function PerformanceMonitoringExample() {
  return (
    <ModelProvider scope="perf-scope" config={{ audit: { enabled: false } }}>
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>⚡ Demo de Monitoreo de Rendimiento en React</h2>
        <p>Ejecuta un benchmark para medir el rendimiento de la librería.</p>

        <DataLoader />
        <BenchmarkView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar el modelo grande una sola vez.
function DataLoader() {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && !manager.hasModel("metrics")) {
      console.log(
        "--- Configuración: Creando modelo grande de 10,000 entradas... ---"
      );
      manager.create("metrics", {
        data: Array.from({ length: 10000 }, (_, i) => ({
          id: i,
          value: Math.random() * 100,
          timestamp: Date.now() - i * 1000,
        })),
      });
      console.log("--- ✅ Modelo grande creado. ---");
    }
  }, [manager]);
  return null; // No renderiza nada.
}
