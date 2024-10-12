import axios from '../api/axios';
import useAuth from './useAuth';
import { jwtDecode } from "jwt-decode";  // Importuj bibliotekę do dekodowania JWT

const useRefreshToken = () => {
    const { setAuth } = useAuth();

    const refresh = async () => {
        const response = await axios.get('/refresh', {
            withCredentials: true
        });

        // Dekodowanie tokena
        const decoded = jwtDecode(response.data.accessToken);
        const role = decoded.UserInfo.role; // Pobierz rolę z dekodowanego tokena

        setAuth(prev => {
            console.log(JSON.stringify(prev));
            console.log(`nowy token: ${response.data.accessToken}`);
            return { 
                ...prev, 
                accessToken: response.data.accessToken, 
                role: role // Dodaj rolę do stanu auth
            }
        });
        
        return response.data.accessToken;
    }

    return refresh;
};

export default useRefreshToken;
