import { useLocation,Navigate, Outlet} from "react-router-dom";
import useAuth from "../hooks/useAuth";

const RequireAuth = ({allowedRole}) => {
    const {auth} = useAuth();
    const location = useLocation();

    return( //czy zalogowany to ma dostep
        auth?.accessToken//czy zalogowany? jesli mamy accesstoken to znaczy że mamy też refresh token i aktywnie odświeżane tokeny.
        ?<Outlet/>  //dostep do dzieci konkretnej lokacji (np routes w App.jsx objete będą requireAuth i jej dzieci są accessible dla np. zalogowanych uzytkownikow)
        : <Navigate to="/login" state={{from:location}} replace/> //odczytuje gdzie bylismy, wiec przy powrocie wrocimy tam skad przyszlismy
    );
}

export default RequireAuth;



//czy zalogowany i w zaleznosci od user czy admin ma dostep do roznych Routes
/*
  return(
        //mozna przerobic na auth?.roles?.find(role=>allowedRoles?.includes(role)) ale rowniez mozna zrobic po prostu RequireAdminAuth.jsx dla routes adminowych
        auth?.role === allowedRole//czy rola uzytkownika jest zgodna? jesli tak to ma dostep
        ?<Outlet/>  //dostep do dzieci konkretnej lokacji (np routes w App.jsx objete będą requireAuth i jej dzieci są accessible dla np. zalogowanych uzytkownikow)
        : auth?.user//rola sie nie zgadza? sprawdzamy czy jest zalogowany, pewnie nie ma po prostu odpowiedniej roli
        ? 
        <Navigate to="/unauthorized" state={{from:location}} replace/>  //przekierowanie na unauthorized, jesli jest zalogowany
        : <Navigate to="/login" state={{from:location}} replace/> //odczytuje gdzie bylismy, wiec przy powrocie wrocimy tam skad przyszlismy
    );
}
*/