// examples\05-reactivity\reactive-comparison.tsx
// 📊 React Component - Reactivity Comparison

import React, { useEffect, useMemo } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la comparación ---
function ComparisonView() {
  // 1. Usamos el hook de la librería para un acceso directo y tipado
  const [userName, setUserName] = useModelProperty<string>("user", "/name");
  const [loginCount, setLoginCount] = useModelProperty<number>(
    "user",
    "/loginCount",
    { defaultValue: 0 }
  );

  // 2. Creamos un valor derivado con `useMemo`
  const userGreeting = useMemo(
    () => `Hola ${userName}, has iniciado sesión ${loginCount} veces`,
    [userName, loginCount]
  );

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <h3>🔍 Reactividad con Zeus React Model Manager:</h3>
      <p>
        <strong>Nombre:</strong> {userName}
      </p>
      <p>
        <strong>Logins:</strong> {loginCount}
      </p>
      <p>
        <strong>Mensaje:</strong> {userGreeting}
      </p>
      <button onClick={() => setUserName("Carlos R.")}>Cambiar Nombre</button>
      {/* ✅ CORREGIDO: Pasamos el nuevo valor directamente */}
      <button
        onClick={() => setLoginCount(loginCount + 1)}
        style={{ marginLeft: "10px" }}
      >
        +1 Login
      </button>

      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #eee",
          paddingTop: "10px",
        }}
      >
        <h3>📚 Comparativa con otras opciones en React:</h3>
        <pre
          style={{
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "4px",
            whiteSpace: "pre-wrap",
          }}
        >
          {`
// --- React Nativo (useState + useContext) ---
// Es más verboso y requiere pasar 'dispatch' o callbacks.
const UserContext = createContext(null);
function UserProvider({ children }) {
  const [user, setUser] = useState({ name: 'Carlos', count: 42 });
  return <UserContext.Provider value={{ user, setUser }}>{children}</UserContext.Provider>;
}
function useUser() {
  const { user, setUser } = useContext(UserContext);
  const setName = (name) => setUser(u => ({...u, name}));
  return [user.name, setName];
}

// --- Zustand (equivalente a Pinia) ---
// Requiere definir un 'store' por separado.
import { create } from 'zustand';

const useUserStore = create((set) => ({
  name: 'Carlos Ruiz',
  loginCount: 42,
  setName: (name) => set({ name }),
  incrementLogin: () => set(state => ({ loginCount: state.loginCount + 1 })),
}));

function MyComponent() {
    const name = useUserStore(state => state.name);
    const setName = useUserStore(state => state.setName);
}
          `}
        </pre>
        <div style={{ marginTop: "10px" }}>
          <h4>✅ Ventajas de Zeus Model Manager:</h4>
          <ul>
            <li>
              <strong>Sin Boilerplate:</strong> No se necesitan stores, actions
              ni reducers.
            </li>
            <li>
              <strong>Acceso Directo:</strong> La API `[value, setValue]` es
              simple y familiar.
            </li>
            <li>
              <strong>Centrado en el Modelo:</strong> La lógica de datos
              (validación, eventos) vive en el modelo, no en el store.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function ReactivityComparisonExample() {
  return (
    <ModelProvider scope="reactivity-comparison">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
      >
        <h2>📊 Comparación de Reactividad en React</h2>
        <DataLoader />
        <ComparisonView />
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
        name: "Carlos Ruiz",
        email: "carlos@zeus.com",
        loginCount: 42,
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
