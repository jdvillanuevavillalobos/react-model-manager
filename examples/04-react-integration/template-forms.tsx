// examples/03-react/FormExample.tsx
// 📝 React Component - Form Binding with Validation

import React, { useEffect, useState, useMemo } from "react";
import {
  ModelProvider,
  useModelManager,
  useModels,
  IJsonModel,
} from "../../src/index"; // Asegúrate de que la ruta sea correcta

// --- Componente que renderiza el formulario y maneja la validación ---
function FormView() {
  // 1. Obtenemos el proxy al modelo 'user'
  const models = useModels(["user"]);
  const { user } = models;

  // Obtenemos la instancia del modelo directamente para acceder a sus métodos de validación
  const manager = useModelManager();
  const userModel = useMemo(() => manager?.getModel("user"), [manager]);

  // 2. Estado para los errores y la validez general
  const [errors, setErrors] = useState<{ [key: string]: string | undefined }>(
    {}
  );
  const [isValid, setIsValid] = useState(false);

  // 3. Efecto para suscribirse a los cambios y actualizar la validación
  useEffect(() => {
    if (!userModel) return;

    const updateValidationState = () => {
      setErrors({
        name: userModel.getErrors("/profile/name")[0],
        email: userModel.getErrors("/profile/email")[0],
      });
      setIsValid(userModel.validate());
    };

    // Actualizamos al montar el componente
    updateValidationState();

    // Nos suscribimos a cualquier cambio de propiedad para re-validar
    (userModel as IJsonModel).on("property-changed", updateValidationState);

    // Limpiamos la suscripción al desmontar llamando al método .off()
    return () => {
      (userModel as IJsonModel).off("property-changed", updateValidationState);
    };
  }, [userModel]);

  if (!user) {
    return <div>Cargando formulario...</div>;
  }

  // --- Handlers para los inputs ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // El proxy actualiza el modelo automáticamente
    user.profile[e.target.name] = e.target.value;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      alert(
        "✅ Formulario válido. Enviando datos: " +
          JSON.stringify(userModel?.getData())
      );
      console.log("✅ Formulario válido:", userModel?.getData());
    } else {
      alert("❌ El formulario contiene errores.");
      console.warn("❌ Errores en formulario:", userModel?.getErrors());
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px" }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <div>
          <input
            name="name"
            value={user.profile.name || ""}
            onChange={handleChange}
            placeholder="Nombre completo"
            style={{
              padding: "8px",
              width: "95%",
              borderColor: errors.name ? "red" : "#ccc",
            }}
          />
          {errors.name && (
            <p style={{ color: "red", margin: "5px 0 0" }}>{errors.name}</p>
          )}
        </div>
        <div>
          <input
            name="email"
            type="email"
            value={user.profile.email || ""}
            onChange={handleChange}
            placeholder="Correo electrónico"
            style={{
              padding: "8px",
              width: "95%",
              borderColor: errors.email ? "red" : "#ccc",
            }}
          />
          {errors.email && (
            <p style={{ color: "red", margin: "5px 0 0" }}>{errors.email}</p>
          )}
        </div>
        <div>
          <input
            name="phone"
            value={user.profile.phone || ""}
            onChange={handleChange}
            placeholder="Teléfono"
            style={{ padding: "8px", width: "95%" }}
          />
        </div>
        <button
          type="submit"
          disabled={!isValid}
          style={{
            padding: "10px",
            cursor: isValid ? "pointer" : "not-allowed",
          }}
        >
          Guardar
        </button>
      </div>
    </form>
  );
}

// --- Componente principal que configura el Provider y los datos ---
export function FormExample() {
  return (
    <ModelProvider scope="template-forms">
      <div
        style={{ fontFamily: "sans-serif", padding: "20px", maxWidth: "400px" }}
      >
        <h2>📝 Demo de Formulario con Validación</h2>
        <DataLoader />
        <FormView />
      </div>
    </ModelProvider>
  );
}

// Componente auxiliar para cargar los datos y validadores en el modelo una sola vez.
function DataLoader() {
  const manager = useModelManager();

  useEffect(() => {
    if (manager && !manager.hasModel("user")) {
      const model = manager.create(
        "user",
        {
          profile: { name: "", email: "", phone: "" },
        },
        { enableValidation: true }
      );

      // Agregar reglas de validación
      model.addValidator("/profile/name", {
        validate: (v) => typeof v === "string" && v.trim().length >= 3,
        message: "El nombre debe tener al menos 3 caracteres",
      });

      model.addValidator("/profile/email", {
        validate: (v) =>
          typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: "El formato del email no es válido",
      });
    }
  }, [manager]);

  return null; // No renderiza nada.
}
