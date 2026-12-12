import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

function PlaceholderPage({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-2xl border border-[#E7E9EE] bg-white p-8 shadow-xs">
      <h2 className="text-lg font-semibold text-[#111318]">{title}</h2>
      <p className="mt-1 text-sm text-[#6B7280]">{subtitle}</p>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route
                path="/"
                element={
                  <PlaceholderPage
                    title="Upcoming Events"
                    subtitle="Dashboard module loading in next step."
                  />
                }
              />
              <Route
                path="/bookings"
                element={
                  <PlaceholderPage
                    title="My Bookings"
                    subtitle="Bookings module loading in next step."
                  />
                }
              />
            </Route>
          </Route>

          <Route element={<ProtectedRoute requireAdmin />}>
            <Route element={<AppShell />}>
              <Route
                path="/admin"
                element={
                  <PlaceholderPage
                    title="Admin Console"
                    subtitle="Admin management module loading in next step."
                  />
                }
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
