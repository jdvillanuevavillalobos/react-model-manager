// 🏢 ModelManager - Scoped Management for Microfrontends
// Purpose: Demonstrates scoped managers for microfrontend architecture
// Run: npx tsx examples/02-manager/manager-scoped.ts

import { ModelManager, GlobalRegistry } from "../../src/index";

console.log("🏢 ModelManager - Scoped Management for Microfrontends");
console.log("=".repeat(60));
console.log("🎯 This shows microfrontend-ready scoped management\n");

try {
  console.log("🔹 1. Creating and registering multiple scoped managers");

  // Creamos las instancias de ModelManager
  const headerManager = new ModelManager("zeus-header", {
    security: { level: "enterprise" },
    audit: { enabled: true },
  });

  const userManager = new ModelManager("zeus-users", {
    security: { level: "standard" },
    audit: { enabled: true },
  });

  const notificationManager = new ModelManager("zeus-notifications", {
    security: { level: "basic" },
    audit: { enabled: false },
  });

  const analyticsManager = new ModelManager("zeus-analytics", {
    security: { level: "enterprise" },
    audit: { enabled: true },
  });

  // Las registramos en el GlobalRegistry
  GlobalRegistry.register("zeus-header", headerManager);
  GlobalRegistry.register("zeus-users", userManager);
  GlobalRegistry.register("zeus-notifications", notificationManager);
  GlobalRegistry.register("zeus-analytics", analyticsManager);

  console.log("   ✅ Created and registered 4 scoped managers");

  // --- El resto del código es idéntico, ya que la API de ModelManager no ha cambiado ---

  console.log("\n🔹 2. Populating scoped models");

  headerManager.create("app", { title: "Zeus Identity Platform" });
  headerManager.create("navigation", {
    items: [{ id: "dashboard", label: "Dashboard" }],
  });

  userManager.create("profile", { name: "David Rodriguez" });
  userManager.create("session", { token: "jwt-token-..." });

  notificationManager.create("inbox", { unreadCount: 12 });

  analyticsManager.create("dashboard", {
    widgets: [{ id: "users", value: 1247 }],
  });

  console.log("   ✅ All scopes populated with relevant models");

  console.log("\n🔹 3. Scope isolation verification");

  console.log("   📋 Header scope models:", headerManager.getModelNames());
  console.log("   📋 User scope models:", userManager.getModelNames());

  console.log("\n🔹 4. Cross-scope data access");
  console.log("   🏠 Header scope data:");
  console.log(
    "      App title:",
    headerManager.getModel("app")?.getProperty("/title")
  );

  console.log("   👤 User scope data:");
  console.log(
    "      Profile name:",
    userManager.getModel("profile")?.getProperty("/name")
  );

  console.log("\n🔹 6. Scope-specific operations");
  headerManager.getModel("app")?.setProperty("/title", "Zeus IDP v3.1");
  console.log(
    "\n   🎨 Header: App title updated to:",
    headerManager.getModel("app")?.getProperty("/title")
  );

  console.log("\n✅ Scoped Management - SUCCESS");
  console.log("🎯 Microfrontend-ready architecture with proper isolation");
} catch (error) {
  console.error("\n❌ Scoped Management - FAILED:", error);
} finally {
  // Limpieza final para no afectar otras pruebas
  GlobalRegistry.clear();
}
