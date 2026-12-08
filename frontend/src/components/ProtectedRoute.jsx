import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps every private page: not logged in → Login page
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still asking /me: show nothing yet (otherwise a reload would flash the Login page)
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">
        Loading…
      </div>
    );
  }

  // Not logged in: go to /login, and remember where we wanted to go
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  return <Outlet />; // logged in: show the page
}