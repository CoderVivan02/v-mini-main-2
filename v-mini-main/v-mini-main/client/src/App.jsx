import { Toaster } from "react-hot-toast";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import { getStoredUser } from "./services/session";

const ProtectedRoute = () => {
  const user = getStoredUser();
  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

const PublicRoute = () => {
  return <Outlet />;
};

const HomeRedirect = () => {
  return <Navigate to="/login" replace />;
};

const App = () => (
  <>
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <DashboardPage />
            </AppLayout>
          }
        />
      </Route>
      <Route path="*" element={<HomeRedirect />} />
    </Routes>

    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "rgba(15, 23, 42, 0.92)",
          color: "#e2e8f0",
          border: "1px solid rgba(148, 163, 184, 0.18)",
          backdropFilter: "blur(18px)"
        }
      }}
    />
  </>
);

export default App;
