// examples/03-react/DataTableExample.tsx
// 📊 React Component - Data Table with Filters

import React, { useEffect, useMemo } from "react";
import { ModelProvider, useModelManager, useModels } from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que muestra la tabla y los filtros ---
function TableView() {
  // 1. Usamos `useModels` para obtener un proxy reactivo al modelo.
  const models = useModels(["table"]);
  const { table } = models;

  // Si el modelo aún no se ha cargado, mostramos un mensaje.
  if (!table) {
    return <div>Cargando datos de la tabla...</div>;
  }

  // 2. Creamos la lista filtrada usando `useMemo`.
  const filteredData = useMemo(() => {
    if (!table.data) return [];
    const { department, status, search } = table.filters;
    const searchQuery = (search || "").toLowerCase();

    return table.data.filter((row: any) => {
      const departmentOk =
        department === "All" || row.department === department;
      const statusOk = status === "All" || row.status === status;
      const searchOk =
        !searchQuery || row.name.toLowerCase().includes(searchQuery);
      return departmentOk && statusOk && searchOk;
    });
  }, [
    table.data,
    table.filters.department,
    table.filters.status,
    table.filters.search,
  ]);

  // --- Handlers para los filtros ---
  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    table.filters[e.target.name] = e.target.value;
  };

  return (
    <div
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <h3>Filtros de la Tabla</h3>
      <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
        <input
          name="search"
          value={table.filters.search || ""}
          onChange={handleFilterChange}
          placeholder="Buscar por nombre..."
          style={{ padding: "8px" }}
        />
        <select
          name="department"
          value={table.filters.department}
          onChange={handleFilterChange}
          style={{ padding: "8px" }}
        >
          <option value="All">Todos los Departamentos</option>
          <option value="Engineering">Engineering</option>
          <option value="Marketing">Marketing</option>
          <option value="HR">HR</option>
        </select>
        <select
          name="status"
          value={table.filters.status}
          onChange={handleFilterChange}
          style={{ padding: "8px" }}
        >
          <option value="All">Todos los Estados</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <h3>Resultados ({filteredData.length})</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            <th
              style={{
                padding: "8px",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              ID
            </th>
            <th
              style={{
                padding: "8px",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              Nombre
            </th>
            <th
              style={{
                padding: "8px",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              Departamento
            </th>
            <th
              style={{
                padding: "8px",
                border: "1px solid #ddd",
                textAlign: "left",
              }}
            >
              Estado
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((row: any) => (
            <tr key={row.id}>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                {row.id}
              </td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                {row.name}
              </td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                {row.department}
              </td>
              <td style={{ padding: "8px", border: "1px solid #ddd" }}>
                {row.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function DataTableExample() {
  return (
    <ModelProvider scope="table-filters-demo">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "800px" }}
      >
        <h2>📊 Demo de Tabla de Datos con Filtros en React</h2>
        <DataLoader />
        <TableView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();
  useEffect(() => {
    if (manager && !manager.hasModel("table")) {
      manager.create("table", {
        filters: { department: "All", status: "All", search: "" },
        data: [
          { id: 1, name: "Alice", department: "Engineering", status: "Active" },
          { id: 2, name: "Bob", department: "Marketing", status: "Inactive" },
          {
            id: 3,
            name: "Charlie",
            department: "Engineering",
            status: "Active",
          },
          { id: 4, name: "Diana", department: "HR", status: "Pending" },
          { id: 5, name: "Eve", department: "Marketing", status: "Active" },
        ],
      });
    }
  }, [manager]);
  return null; // No renderiza nada.
}
