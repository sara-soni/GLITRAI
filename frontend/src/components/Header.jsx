import { NavLink } from "react-router-dom";

export default function Header({ healthStatus }) {
  return (
    <header className="header">
      <div className="logo-area">
        <div className="logo-icon">G</div>
        <div>
          <h1 className="logo-text">GlitrAI</h1>
          <div className="tagline">Mini Content Engine — React Frontend</div>
        </div>
      </div>
      <div className="status-badge">
        <span className="status-dot" />
        <span>{healthStatus}</span>
      </div>
    </header>
  );
}

export function NavTabs() {
  return (
    <nav className="nav-tabs">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `nav-tab${isActive ? " active" : ""}`}
      >
        Studio Generator
      </NavLink>
      <NavLink
        to="/comfyui"
        className={({ isActive }) => `nav-tab${isActive ? " active" : ""}`}
      >
        Assignment 2: ComfyUI Workflow
      </NavLink>
    </nav>
  );
}
