import { BrowserRouter } from "react-router-dom";
import { useHealth } from "./hooks/useHealth.js";
import Header, { NavTabs } from "./components/Header.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
  const { healthStatus } = useHealth();

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div className="container">
          <Header healthStatus={healthStatus} />
          <NavTabs />
          <AppRoutes />
        </div>
      </div>
    </BrowserRouter>
  );
}
