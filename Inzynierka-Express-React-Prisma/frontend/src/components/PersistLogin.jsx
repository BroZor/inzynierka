import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import useRefreshToken from '../hooks/useRefreshToken';
import useAuth from '../hooks/useAuth';

const PersistLogin = () => {
    const [isLoading, setIsLoading] = useState(true); //operacja weryfikacji refreshToken trwa : true
    const refresh = useRefreshToken();
    const { auth, persist } = useAuth();

    useEffect(() => {

        //jeśli wykryje refreshToken w ciasteczku, to
        const verifyRefreshToken = async () => {
            console.log('verifyRefreshToken');
            try {
                
                await refresh();
            }
            catch (err) {
                console.error(err);
            }
            finally {
                setIsLoading(false); // Sprawdź, czy komponent jest zamontowany przed ustawieniem stanu
            }
        }
        
        console.log(`before refresh ${auth?.accessToken}`);
        console.log(`warunek ${!auth.accessToken }`);
        if (!auth?.accessToken ) { //&& persist usuniete
            verifyRefreshToken();
        } else {
            setIsLoading(false);
        }
        console.log(`after refresh ${auth?.accessToken}`);
    }, [])

    useEffect(() => {
        console.log(`isLoading: ${isLoading}`)
        console.log(`aT: ${JSON.stringify(auth?.accessToken)}`)
    }, [isLoading])

    return (
        <>
            {isLoading
                    ? <p>Loading...</p>
                    : <Outlet />
            }
        </>
    )
}

export default PersistLogin