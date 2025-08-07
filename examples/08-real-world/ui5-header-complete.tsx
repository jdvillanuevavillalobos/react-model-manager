// examples/03-react/UI5HeaderExample.tsx
// 🧭 React Component - Real-World UI5 Header Example

import React, { useEffect } from 'react';
import {
  ModelProvider,
  useModelManager,
  useModels,
} from '../../src/index'; // Asegúrate de que la ruta sea correcta

// --- Componente que simula el ShellBar ---
function HeaderView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo a todos los modelos necesarios.
  const models = useModels(['user', 'notifications', 'app']);
  const { user, notifications, app } = models;

  // Si algún modelo aún no se ha cargado, mostramos un estado de carga.
  if (!user || !notifications || !app) {
    return <div>Cargando header...</div>;
  }

  // --- Handler para la acción ---
  const markAllAsRead = () => {
    // La manipulación de datos es directa y sencilla gracias al Proxy.
    notifications.items.forEach((n: any) => {
      if (!n.read) n.read = true;
    });
    notifications.inbox.unreadCount = 0;
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '10px 20px', 
      background: '#354a5f', 
      color: 'white',
      borderRadius: '8px'
    }}>
      {/* Lado izquierdo: Título de la App */}
      <div>
        <h2 style={{ margin: 0 }}>{app.info.name}</h2>
        <span style={{ fontSize: '0.8em' }}>v{app.info.version}</span>
      </div>

      {/* Lado derecho: Notificaciones y Perfil */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative' }}>
          <span>🔔</span>
          {notifications.inbox.unreadCount > 0 &&
            <span style={{
              position: 'absolute',
              top: '-5px',
              right: '-10px',
              background: 'red',
              borderRadius: '50%',
              padding: '2px 6px',
              fontSize: '0.7em'
            }}>
              {notifications.inbox.unreadCount}
            </span>
          }
        </div>
        <button onClick={markAllAsRead} style={{background: 'none', border: '1px solid white', color: 'white', borderRadius: '4px', cursor: 'pointer'}}>
          Marcar todo como leído
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>{user.profile.name}</span>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#0070f3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold'
          }}>
            {user.profile.initials}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function UI5HeaderExample() {
  return (
    <ModelProvider scope="ui5-header">
      <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '800px' }}>
        <h2>🧭 Demo de Header Completo en React</h2>
        <DataLoader />
        <HeaderView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
    const manager = useModelManager();
    useEffect(() => {
        if (manager && !manager.hasModel('user')) {
            manager.create('user', {
                profile: { name: 'David Rodriguez', initials: 'DR', avatar: '/assets/avatars/david.jpg', role: 'Administrator' }
            });
            manager.create('notifications', {
                inbox: { unreadCount: 2 }, // Coincide con los no leídos
                items: [
                    { id: 1, title: 'New login from Chrome', read: false },
                    { id: 2, title: 'Audit report generated', read: false },
                    { id: 3, title: 'MFA required on next login', read: true }
                ]
            });
            manager.create('app', {
                info: { name: 'Zeus Identity', version: '3.2.1' },
                features: { search: true, notifications: true, userMenu: true }
            });
        }
    }, [manager]);
    return null; // No renderiza nada.
}
