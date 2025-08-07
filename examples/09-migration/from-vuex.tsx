// examples/03-react/VuexMigrationExample.tsx
// 🔄 React Component - Migrating from Vuex/Redux

import React, { useEffect } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la comparación ---
function MigrationView() {
  // 1. Usamos el hook de la librería para un acceso directo y tipado.
  const [name, setName] = useModelProperty<string>("user", "/name");
  const [email, setEmail] = useModelProperty<string>("user", "/email");

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <h3>📗 Zeus React Model Manager - El Enfoque Directo</h3>
      <p>Formulario con "two-way binding" reactivo:</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <input
          value={name || ""}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: "8px" }}
          placeholder="Nombre"
        />
        <input
          value={email || ""}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: "8px" }}
          type="email"
          placeholder="Email"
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
        <h3>📘 Comparación con Redux Toolkit (Análogo de Vuex en React)</h3>
        <pre
          style={{
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
            whiteSpace: "pre-wrap",
          }}
        >
          {`
// --- Redux Toolkit (Enfoque con Store Centralizado) ---
// Se necesita definir un 'slice' con estado, reducers y actions.
import { createSlice, configureStore } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: { name: 'David', email: 'david@zeus.com' },
  reducers: {
    setName: (state, action) => {
      state.name = action.payload;
    },
  },
});

const store = configureStore({ reducer: { user: userSlice.reducer } });

// En el componente, se necesita usar hooks de Redux (useSelector, useDispatch).
function MyComponent() {
    const name = useSelector(state => state.user.name);
    const dispatch = useDispatch();
    return <input value={name} onChange={(e) => dispatch(setName(e.target.value))} />;
}
          `}
        </pre>
        <div style={{ marginTop: "10px" }}>
          <h4>✅ Beneficios Clave de Zeus Model Manager:</h4>
          <ul>
            <li>
              <strong>Sin Boilerplate:</strong> No se necesitan `reducers`,
              `actions`, `dispatch` ni `selectors`.
            </li>
            <li>
              <strong>Simplicidad:</strong> La actualización es directa, sin
              `commit` o `dispatch`.
            </li>
            <li>
              <strong>API Nativa de React:</strong> La API `[value, setValue]`
              se siente como el hook `useState` nativo.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function VuexMigrationExample() {
  return (
    <ModelProvider scope="vuex-migration">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
      >
        <h2>🔄 Demo de Migración desde Vuex/Redux</h2>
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
        name: "David",
        email: "david@zeus.com",
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
