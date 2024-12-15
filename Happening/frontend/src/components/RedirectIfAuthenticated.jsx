import React from "react";
import { useNavigate, Outlet, Navigate} from "react-router-dom";
import useAuth from "../hooks/useAuth";

const RedirectIfAuthenticated = () => {
    const navigate = useNavigate();
    const { auth } = useAuth();

    return auth?.accessToken ? <Navigate to="/" replace /> : <Outlet />;
};

export default RedirectIfAuthenticated;
