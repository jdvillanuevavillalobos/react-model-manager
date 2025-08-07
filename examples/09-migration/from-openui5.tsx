// examples/03-react/MigrationExample.tsx
// 🔄 React Component - Migrating from OpenUI5

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la comparación ---
function MigrationView() {
  // 1. Usamos el hook de la librería para un acceso directo y tipado
  const [name, setName] = useModelProperty<string>("user", "/profile/name");
  const [email, setEmail] = useModelProperty<string>("user", "/profile/email");

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <h3>📗 Zeus React Model Manager - El Enfoque Moderno</h3>
      <p>Formulario con "two-way binding" reactivo:</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input
          value={name || ""}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: "8px" }}
        />
        <input
          value={email || ""}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: "8px" }}
          type="email"
        />
      </div>
      <p style={{ marginTop: "15px" }}>
        <strong>Nombre:</strong> {name}, <strong>Email:</strong> {email}
      </p>

      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #eee",
          paddingTop: "10px",
        }}
      >
        <h3>📘 Comparación con OpenUI5 - El Enfoque Clásico</h3>
        <pre
          style={{
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
            whiteSpace: "pre-wrap",
          }}
        >
          {`
// --- OpenUI5 (Enfoque Clásico) ---
// Se necesita crear el modelo y registrarlo globalmente.
var oModel = new sap.ui.model.json.JSONModel({ /* ... */ });
sap.ui.getCore().setModel(oModel);

// En la vista XML, el binding es a través de strings.
// <Input value="{/user/profile/name}" />

// En el controlador, el acceso y la modificación son más verbosos.
var sName = this.getView().getModel().getProperty("/user/profile/name");
this.getView().getModel().setProperty("/user/profile/name", "Nuevo Nombre");
          `}
        </pre>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function MigrationExample() {
  return (
    <ModelProvider scope="migration-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
      >
        <h2>🔄 Demo de Migración desde OpenUI5 a React</h2>
        <DataLoader />
        <MigrationView />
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
          name: "Carlos Torres",
          email: "carlos@openui5.com",
          role: "Administrador",
        },
        settings: {
          theme: "sap_fiori_3",
          language: "es",
        },
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
