// examples\05-reactivity\watch-effects.tsx
// 🎯 React Component with Side Effects using useEffect (like Vue's `watch`)

import React, { useEffect, useState } from "react";
import {
  ModelProvider,
  useModelManager,
  useModelProperty,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el estado y ejecuta los efectos secundarios ---
function AppView() {
  // 1. Obtenemos los valores reactivos del modelo.
  const [userStatus, setUserStatus] = useModelProperty<string>(
    "user",
    "/profile/status"
  );
  const [userTheme, setUserTheme] = useModelProperty<string>(
    "user",
    "/preferences/theme"
  );

  // Estado local para mostrar el valor guardado en localStorage
  const [savedTheme, setSavedTheme] = useState(() =>
    localStorage.getItem("preferred-theme")
  );

  // 2. EFECTO SECUNDARIO 1: Reaccionar al cambio de 'userStatus'.
  // Este useEffect se ejecutará cada vez que el valor de `userStatus` cambie.
  useEffect(() => {
    // El código aquí dentro es el "efecto secundario".
    console.log(`🔁 EFECTO: El estado del usuario cambió a -> ${userStatus}`);
    if (userStatus === "online") {
      console.log(
        "   ✅ Usuario conectado - Simulando llamada a API de analytics..."
      );
    }
  }, [userStatus]); // La dependencia `userStatus` le dice a React cuándo ejecutar el efecto.

  // 3. EFECTO SECUNDARIO 2: Reaccionar al cambio de 'userTheme'.
  useEffect(() => {
    if (userTheme) {
      console.log(
        `🎨 EFECTO: El tema cambió a -> ${userTheme}. Guardando en localStorage...`
      );
      localStorage.setItem("preferred-theme", userTheme);
      setSavedTheme(userTheme); // Actualizamos el estado local para verlo en la UI
    }
  }, [userTheme]); // La dependencia es `userTheme`.

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <p>
        Estado del Usuario:
        <strong style={{ color: userStatus === "online" ? "green" : "gray" }}>
          {userStatus}
        </strong>
      </p>
      <p>
        Tema de la App: <strong>{userTheme}</strong>
      </p>

      <div style={{ marginTop: "15px" }}>
        <button
          onClick={() =>
            setUserStatus(userStatus === "online" ? "offline" : "online")
          }
        >
          Cambiar Estado
        </button>
        <button
          onClick={() => setUserTheme(userTheme === "dark" ? "light" : "dark")}
          style={{ marginLeft: "10px" }}
        >
          Cambiar Tema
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
          Abre la consola de tu navegador para ver los mensajes de los efectos
          secundarios.
        </p>
        <p>
          Tema guardado en localStorage: <strong>{savedTheme}</strong>
        </p>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function WatchEffectsExample() {
  return (
    <ModelProvider scope="watch-effects">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "600px" }}
      >
        <h2>🎯 Demo de Efectos Secundarios (`useEffect`) en React</h2>
        <p>Cambia el estado o el tema y observa la consola del navegador.</p>

        <DataLoader />
        <AppView />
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
        profile: { name: "David", email: "david@zeus.com", status: "offline" },
        preferences: { theme: "light", language: "en" },
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
