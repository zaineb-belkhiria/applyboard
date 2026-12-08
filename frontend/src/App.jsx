import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import BoardPage from "./pages/BoardPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  return (
    <Routes>
      {/* Every route inside uses the Layout (sidebar + Outlet) */}
      <Route element={<Layout />}>
        <Route path="/board" element={<BoardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>

      {/* Any other address → /board */}
      <Route path="*" element={<Navigate to="/board" replace />} />
    </Routes>
  );
}