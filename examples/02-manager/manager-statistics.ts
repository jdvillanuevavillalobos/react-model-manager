// 📊 ModelManager - Statistics and Monitoring
// Purpose: Demonstrates monitoring and performance tracking
// Run: npx tsx examples/02-manager/manager-statistics.ts

import { ModelManager, GlobalRegistry } from "../../src/index";
import type { IJsonModel } from "../../src/types";

console.log("📊 ModelManager - Statistics and Monitoring");
console.log("=".repeat(50));
console.log("🎯 This shows monitoring and performance capabilities\n");

try {
  console.log("🔹 1. Setting up managers for monitoring");

  // Instanciamos los managers directamente
  const managers = {
    frontend: new ModelManager("zeus-frontend", { audit: { enabled: true } }),
    backend: new ModelManager("zeus-backend", { audit: { enabled: true } }),
    mobile: new ModelManager("zeus-mobile", { audit: { enabled: false } }),
  };

  // Los registramos en el GlobalRegistry
  GlobalRegistry.register("zeus-frontend", managers.frontend);
  GlobalRegistry.register("zeus-backend", managers.backend);
  GlobalRegistry.register("zeus-mobile", managers.mobile);

  console.log("   ✅ Created and registered 3 managers for monitoring");

  console.log("\n🔹 2. Populating with different data sizes");

  // Frontend models (medium size)
  managers.frontend.create("ui", {
    components: Array.from({ length: 50 }, (_, i) => ({ id: `comp-${i}` })),
  });
  managers.frontend.create("routing", {
    routes: Array.from({ length: 25 }, (_, i) => ({ path: `/route-${i}` })),
  });

  // Backend models (large size)
  managers.backend.create("database", {
    connections: Array.from({ length: 10 }, (_, i) => ({ id: `conn-${i}` })),
    queries: Array.from({ length: 200 }, (_, i) => ({ id: i })),
  });
  managers.backend.create("cache", {
    entries: Array.from({ length: 500 }, (_, i) => ({ key: `cache:key:${i}` })),
  });

  // Mobile models (small size)
  managers.mobile.create("device", { info: { platform: "iOS" } });
  managers.mobile.create("sync", {
    pending: Array.from({ length: 15 }, (_, i) => ({ id: i })),
  });

  console.log("   ✅ All managers populated with test data");

  console.log("\n🔹 3. Individual manager statistics");

  Object.entries(managers).forEach(([name, manager]) => {
    const stats = manager.getStatistics();
    console.log(`   📊 ${name.toUpperCase()} Manager Statistics:`);
    console.log(`      Scope: ${stats.scope}`);
    console.log(`      Models: ${stats.modelCount}`);
    console.log(`      Total size: ${stats.totalSize.toLocaleString()} bytes`);
  });

  console.log("\n🔹 4. Global registry statistics");

  // Obtenemos las estadísticas directamente del GlobalRegistry
  const globalStats = GlobalRegistry.getStatistics();
  const managerStats = GlobalRegistry.getManagerStatistics();
  console.log("   🌍 Global Statistics:");
  console.log("      Registry info:", JSON.stringify(globalStats, null, 2));
  console.log("      Manager details:", JSON.stringify(managerStats, null, 2));

  console.log("\n✅ Statistics and Monitoring - SUCCESS");
} catch (error) {
  console.error("\n❌ Statistics and Monitoring - FAILED:", error);
} finally {
  // Limpieza final para no afectar otras pruebas
  GlobalRegistry.clear();
}
