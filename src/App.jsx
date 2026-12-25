
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import AdminLayout from "./components/AdminLayout";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Gallery from "./pages/Gallery";
import Serials from "./pages/Serials";
import Biodata from "./pages/Biodata";
import Experience from "./pages/Experience";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("adminToken");

  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="serials" element={<Serials />} />
        <Route path="biodata" element={<Biodata />} />
        <Route path="experience" element={<Experience />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
