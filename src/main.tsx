import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";
import { runMigration } from "./lib/migrate";
import { revokeStoredPromotions } from "./services/promoService";

console.log('[main] Starting app initialization...');

// Run localStorage migration before first render — safe, never destructive
try {
  runMigration();
  console.log('[main] Migration complete');
} catch (e) {
  console.error('[main] Migration error:', e);
}

try {
  revokeStoredPromotions();
  console.log('[main] Promo revocation complete');
} catch (e) {
  console.error('[main] Promo revocation error:', e);
}

console.log('[main] Creating React root...');
const rootElement = document.getElementById("root");
console.log('[main] Root element:', rootElement);

if (!rootElement) {
  console.error('[main] Root element not found!');
} else {
  try {
    const root = createRoot(rootElement);
    console.log('[main] Root created, rendering...');
    root.render(
      <StrictMode>
        <AppWrapper>
          <App />
        </AppWrapper>
      </StrictMode>
    );
    console.log('[main] Render complete');
  } catch (e) {
    console.error('[main] Render error:', e);
  }
}
