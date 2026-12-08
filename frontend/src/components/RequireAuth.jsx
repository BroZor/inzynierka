import { useLocation, Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const RequireAuth = ({ allowedRole }) => {
    const { auth } = useAuth();
    const location = useLocation();

    // Sprawdzenie, czy użytkownik ma odpowiednią rolę
    const hasAccess = auth?.role === allowedRole;

    return (
        hasAccess ? (
            <Outlet /> // Umożliwienie dostępu, jeśli rola się zgadza
        ) : (
            auth?.accessToken ? (
                // Jeśli użytkownik jest zalogowany, ale nie ma odpowiedniej roli
                <Navigate to="/" state={{ from: location }} replace /> // Przekierowanie
            ) : (
                // Jeśli użytkownik nie jest zalogowany
                <Navigate to="/login" state={{ from: location }} replace /> // Przekierowanie do logowania
            )
        )
    );
};

export default RequireAuth;