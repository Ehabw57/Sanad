import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import NewRequest from "./pages/NewRequest.jsx";
import RequestDetails from "./pages/RequestDetails.jsx";
import Profile from "./pages/Profile.jsx";
import Notifications from "./pages/Notifications.jsx";
import Privacy from "./pages/Privacy.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="muted pad">جارٍ التحميل…</p>;
  return user ? children : <Navigate to="/profile" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewRequest />} />
        <Route path="/requests/:id" element={<RequestDetails />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
