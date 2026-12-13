import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { CalendarDays, FlaskConical, LayoutDashboard, ListChecks, LogOut, SquareKanban, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

const links = [
  { to: "/board", label: "Board", icon: SquareKanban },
  { to: "/applications", label: "Applications", icon: ListChecks },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/profile", label: "Profile & CV", icon: UserRound },
];

const linkClass = ({ isActive }) =>
  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition " +
  (isActive
    ? "bg-brand-soft text-brand"
    : "text-muted hover:bg-surface-2 hover:text-fg");

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-line bg-surface/80 px-4 py-5 backdrop-blur">
        <div className="px-2">
          <Logo />
        </div>

        <nav className="mt-8 space-y-1">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/70">Workspace</p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon className="size-[18px]" strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User card */}
        <div className="mt-auto rounded-2xl border border-line bg-surface-2/60 p-3">
          <div className="flex items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-fg">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="flex h-9 flex-1 items-center justify-center gap-2 rounded-xl border border-line text-xs font-medium text-muted transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <LogOut className="size-3.5" />
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Page */}
      <main className="relative min-w-0 flex-1">
        {/* soft emerald glow at the top, stronger in dark mode */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgb(16_185_129/0.08),transparent)] dark:bg-[radial-gradient(60%_100%_at_50%_0%,rgb(16_185_129/0.14),transparent)]" />
        {/* Demo accounts: say it clearly, and invite to sign up */}
        {user.isDemo && (
          <div className="relative flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-sm text-amber-900 dark:text-amber-200">
            <FlaskConical className="size-4" />
            <span>You're exploring a <b>demo account</b>. Everything works, and it's deleted after 24 hours.</span>
            <Link
              to="/signup"
              onClick={async (e) => {
                e.preventDefault();
                await logout(); // leave the demo first, otherwise /signup sends us back to the board
                navigate("/signup");
              }}
              className="font-semibold underline underline-offset-2"
            >
              Create my own account →
            </Link>
          </div>
        )}
        <div className="relative mx-auto max-w-6xl px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
