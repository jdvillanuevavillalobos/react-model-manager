// examples\04-react-integration\template-lists.tsx
// 📄 React Component - Rendering and Filtering Lists

import React, { useEffect, useMemo } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la lista y el filtro ---
function UserListView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo.
  const models = useModels(["userList"]);
  const { userList } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!userList) {
    return <div>Cargando lista de usuarios...</div>;
  }

  // 2. Creamos la lista filtrada usando `useMemo`.
  // Esto asegura que el filtrado solo se ejecute cuando los datos relevantes cambien.
  const filteredUsers = useMemo(() => {
    const query = (userList.filter.query || "").toLowerCase();
    if (!query) {
      return userList.users; // Si no hay búsqueda, devolvemos la lista completa
    }
    return userList.users.filter(
      (user: any) =>
        user.name.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query)
    );
  }, [userList.users, userList.filter.query]); // Dependencias del useMemo

  // --- Handlers para las interacciones ---
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    userList.filter.query = e.target.value;
  };

  const handleAddUser = () => {
    // La manipulación del array es directa gracias al Proxy.
    const newUser = {
      id: Date.now(),
      name: "Luis Sánchez",
      department: "HR",
    };
    userList.users.push(newUser);
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <input
        value={userList.filter.query || ""}
        onChange={handleFilterChange}
        placeholder="Buscar usuarios por nombre o departamento..."
        style={{ padding: "8px", width: "95%", marginBottom: "15px" }}
      />

      <ul style={{ listStyle: "none", padding: 0 }}>
        {filteredUsers.map((user: any) => (
          <li
            key={user.id}
            style={{ padding: "8px", borderBottom: "1px solid #eee" }}
          >
            <strong>{user.name}</strong> - {user.department}
          </li>
        ))}
      </ul>

      <button onClick={handleAddUser} style={{ marginTop: "15px" }}>
        Añadir Usuario
      </button>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function ListExample() {
  return (
    <ModelProvider scope="template-lists-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "500px" }}
      >
        <h2>📄 Demo de Listas y Filtros en React</h2>
        <DataLoader />
        <UserListView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();

  useEffect(() => {
    if (manager && !manager.hasModel("userList")) {
      manager.create("userList", {
        users: [
          { id: 1, name: "Ana García", department: "Engineering" },
          { id: 2, name: "Carlos López", department: "Design" },
          { id: 3, name: "María Rodríguez", department: "Engineering" },
        ],
        filter: {
          query: "",
        },
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
