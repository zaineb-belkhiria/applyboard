import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Classes for a sidebar link: highlighted when it's the current page
const linkClass = ({ isActive }) =>
  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition " +
  (isActive
    ? "bg-indigo-50 text-indigo-700"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900");

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();                          // the server clears the cookie
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="flex w-60 flex-col border-r border-slate-200 bg-white p-4">
        <div className="mb-8 px-3">
          <p className="text-lg font-bold text-indigo-600">ApplyBoard</p>
          <p className="text-xs text-slate-400">Internships in Germany</p>
        </div>

        <nav className="space-y-1">
          <NavLink to="/board" className={linkClass}>📋 Board</NavLink>
          <NavLink to="/applications" className={linkClass}>📄 Applications</NavLink>
          <NavLink to="/dashboard" className={linkClass}>📊 Dashboard</NavLink>
        </nav>

        {/* ↓↓↓ THE NEW BLOCK IS HERE: after </nav>, before </aside> ↓↓↓ */}
        <div className="mt-auto border-t border-slate-200 px-3 pt-4 text-sm">
          <p className="font-medium text-slate-700">{user.name}</p>
          <p className="text-xs text-slate-400">{user.email}</p>
          <button
            onClick={handleLogout}
            className="mt-3 text-xs font-medium text-slate-500 hover:text-rose-600"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* The current page appears here */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}