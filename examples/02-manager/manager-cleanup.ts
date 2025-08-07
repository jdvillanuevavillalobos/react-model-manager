// 🗑️ ModelManager - Memory Management and Cleanup
// Purpose: Demonstrates proper cleanup and memory management
// Run: npx tsx examples/02-manager/manager-cleanup.ts

import { ModelManager, GlobalRegistry } from "../../src/index";

console.log("🗑️ ModelManager - Memory Management and Cleanup");
console.log("=".repeat(55));
console.log("🎯 This shows proper cleanup and memory management\n");

try {
  console.log("🔹 1. Initial state verification");

  // Accedemos a las estadísticas directamente desde el singleton GlobalRegistry
  const initialStats = GlobalRegistry.getStatistics();
  console.log("   📊 Initial global state:");
  console.log(`      Total managers: ${initialStats.totalManagers}`);
  console.log(`      Total models: ${initialStats.totalModels}`);
  console.log(`      Active scopes: [${initialStats.scopes.join(", ")}]`);

  console.log("\n🔹 2. Creating managers and models for cleanup testing");

  // Instanciamos los managers directamente
  const managers = {
    temp1: new ModelManager("zeus-temp-1"),
    temp2: new ModelManager("zeus-temp-2"),
    temp3: new ModelManager("zeus-temp-3"),
    persistent: new ModelManager("zeus-persistent"),
  };

  // Registramos cada manager en el GlobalRegistry
  GlobalRegistry.register("zeus-temp-1", managers.temp1);
  GlobalRegistry.register("zeus-temp-2", managers.temp2);
  GlobalRegistry.register("zeus-temp-3", managers.temp3);
  GlobalRegistry.register("zeus-persistent", managers.persistent);

  console.log("   ✅ Created and registered 4 managers for cleanup testing");

  // --- El resto de la lógica de población de datos es idéntica ---

  console.log("\n🔹 3. Populating with test data");
  managers.temp1.create("simple", { name: "Simple Model" });
  managers.temp2.create("users", { list: [{ id: 1, name: "User 1" }] });
  const temp3Model = managers.temp3.create("complex", { data: { value: 1 } });
  temp3Model.on("property-changed", () => {}); // Listener para probar limpieza
  managers.persistent.create("important", {
    criticalData: "This should not be cleaned up",
  });
  console.log("   ✅ All managers populated with test data");

  console.log("\n🔹 4. Pre-cleanup statistics");
  const preCleanupGlobal = GlobalRegistry.getStatistics();
  console.log("   🌍 Pre-cleanup global:");
  console.log(`      Total managers: ${preCleanupGlobal.totalManagers}`);
  console.log(`      Total models: ${preCleanupGlobal.totalModels}`);

  console.log("\n🔹 5. Selective model cleanup");
  managers.temp1.removeModel("simple");
  console.log('   🗑️ Removed "simple" model from temp1');

  console.log("\n🔹 6. Complete manager cleanup");
  managers.temp3.clear();
  console.log("   🗑️ Cleared temp3 manager completely");

  console.log("\n🔹 9. Global registry cleanup");
  console.log("\n   🗑️ Cleaning up global registry...");
  console.log("      Scopes before cleanup:", GlobalRegistry.getAllScopes());

  // Unregister temp managers from global registry
  GlobalRegistry.unregister("zeus-temp-1");
  GlobalRegistry.unregister("zeus-temp-2");
  GlobalRegistry.unregister("zeus-temp-3");

  console.log("      Scopes after cleanup:", GlobalRegistry.getAllScopes());

  console.log("\n🔹 10. Post-cleanup verification");
  const postCleanupStats = GlobalRegistry.getStatistics();
  console.log("   📊 Post-cleanup global statistics:");
  console.log(`      Total managers: ${postCleanupStats.totalManagers}`);
  console.log(`      Total models: ${postCleanupStats.totalModels}`);
  console.log(`      Active scopes: [${postCleanupStats.scopes.join(", ")}]`);

  console.log("\n   ✅ Verifying persistent data integrity:");
  const persistentData = managers.persistent.getModel("important");
  console.log("      Persistent data still exists:", !!persistentData);
  console.log(
    "      Persistent data value:",
    persistentData?.getProperty("/criticalData")
  );

  // ========================================================================
  // ✅ CORREGIDO: Ejemplos de buenas prácticas para React
  // ========================================================================
  console.log("\n🔹 11. Cleanup best practices demonstration");
  console.log("\n   💡 Cleanup Best Practices:");

  console.log("\n      🎯 Example: React Component Unmount Cleanup");
  console.log(`
      // In a React component
      import { useEffect } from 'react';
      import { useModelManager } from '@telcomdataperu/zeus-react-model-manager';

      function MyComponent() {
        const manager = useModelManager(); // Obtiene el manager del Provider

        useEffect(() => {
          // Crear modelos específicos para este componente
          manager?.create('componentData', { /* ... */ });

          // La función de retorno de useEffect se ejecuta al desmontar
          return () => {
            console.log('Cleaning up component models...');
            manager?.removeModel('componentData');
          };
        }, [manager]); // Se ejecuta cuando el manager está disponible

        return <div>My Component</div>;
      }
    `);

  // Final cleanup of persistent manager
  console.log("\n   🗑️ Final cleanup of persistent manager...");
  managers.persistent.clear();
  GlobalRegistry.unregister("zeus-persistent");

  const absoluteFinalStats = GlobalRegistry.getStatistics();
  console.log(
    `      Absolute final managers: ${absoluteFinalStats.totalManagers}`
  );

  console.log("\n✅ Memory Management and Cleanup - SUCCESS");
} catch (error) {
  console.error("\n❌ Memory Management and Cleanup - FAILED:", error);
}
