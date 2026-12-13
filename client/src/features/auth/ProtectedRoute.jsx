import { Navigate, Outlet } from "react-router-dom";
import { isTokenValid } from "../../services/authHeaders";

// שומר על ראוטים שדורשים התחברות - רק אם יש טוקן תקף (קיים ולא פג תוקפו) ב-localStorage
// ממשיכים לדף המבוקש (Outlet), אחרת מפנים ל-login
function ProtectedRoute() {
  if (!isTokenValid()) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
