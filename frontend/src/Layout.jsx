import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import NotificationBell from "./NotificationBell";

const ROLE_LABELS = {
  volunteer: "Voluntario",
  organization: "Organización",
  admin: "Administrador",
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">Plataforma de voluntariado</Link>
        {user?.role === "volunteer" && (
          <nav>
            <NavLink to="/perfil-voluntario">Mi perfil</NavLink>
            <NavLink to="/disponibilidad">Disponibilidad</NavLink>
            <NavLink to="/necesidades-compatibles">Dónde ayudar</NavLink>
            <NavLink to="/mis-participaciones">Mis participaciones</NavLink>
          </nav>
        )}
        {user?.role === "organization" && (
          <nav>
            <NavLink to="/perfil-organizacion">Mi organización</NavLink>
            <NavLink to="/necesidades">Necesidades</NavLink>
          </nav>
        )}
        {user && (
          <span className="userbox">
            {user.role !== "admin" && <NotificationBell />}
            <span>
              {user.username} ({ROLE_LABELS[user.role]})
            </span>
            <button onClick={handleLogout}>Salir</button>
          </span>
        )}
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}