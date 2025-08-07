// examples/03-react/NotificationCenterExample.tsx
// 🔔 React Component - Real-World Notification Center

import React, { useEffect, useMemo } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra el centro de notificaciones ---
function NotificationCenterView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo.
  const models = useModels(["notifications"]);
  const { notifications } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!notifications) {
    return <div>Cargando notificaciones...</div>;
  }

  // 2. Creamos listas derivadas usando `useMemo`.
  const unreadItems = useMemo(
    () => (notifications.items || []).filter((n: any) => !n.read),
    [notifications.items] // Se recalcula solo si el array de items cambia
  );

  const readItems = useMemo(
    () => (notifications.items || []).filter((n: any) => n.read),
    [notifications.items]
  );

  // --- Handlers para las acciones ---
  const markAsRead = (id: number) => {
    const notif = notifications.items.find((n: any) => n.id === id);
    if (notif && !notif.read) {
      notif.read = true;
      // Sincronizamos el contador con la longitud real de la lista de no leídos
      notifications.inbox.unreadCount = unreadItems.length - 1;
    }
  };

  const markAllAsRead = () => {
    notifications.items.forEach((n: any) => {
      if (!n.read) n.read = true;
    });
    notifications.inbox.unreadCount = 0;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h3>
          Centro de Notificaciones ({notifications.inbox.unreadCount} no leídas)
        </h3>
        <button onClick={markAllAsRead} disabled={unreadItems.length === 0}>
          Marcar todo como leído
        </button>
      </div>

      <h4>No Leídas</h4>
      {unreadItems.length > 0 ? (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {unreadItems.map((n: any) => (
            <li
              key={n.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px",
                borderBottom: "1px solid #eee",
              }}
            >
              <span>
                <strong>[{n.type.toUpperCase()}]</strong> {n.title}
              </span>
              <button onClick={() => markAsRead(n.id)}>
                Marcar como leída
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>¡No tienes notificaciones nuevas!</p>
      )}

      <h4 style={{ marginTop: "20px" }}>Leídas</h4>
      {readItems.length > 0 ? (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {readItems.map((n: any) => (
            <li
              key={n.id}
              style={{
                padding: "8px",
                borderBottom: "1px solid #eee",
                color: "#888",
              }}
            >
              <span>
                <strong>[{n.type.toUpperCase()}]</strong> {n.title}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay notificaciones leídas.</p>
      )}
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function NotificationCenterExample() {
  return (
    <ModelProvider scope="notifications-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "700px" }}
      >
        <h2>🔔 Demo de Centro de Notificaciones en React</h2>
        <DataLoader />
        <NotificationCenterView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && !manager.hasModel("notifications")) {
      manager.create("notifications", {
        inbox: {
          unreadCount: 3, // El contador inicial debe coincidir con los items no leídos
          lastChecked: new Date().toISOString(),
        },
        items: [
          { id: 1, title: "Welcome to Zeus", type: "info", read: false },
          { id: 2, title: "Update your profile", type: "warning", read: false },
          { id: 3, title: "New login detected", type: "error", read: false },
          { id: 4, title: "Settings saved", type: "success", read: true },
        ],
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
