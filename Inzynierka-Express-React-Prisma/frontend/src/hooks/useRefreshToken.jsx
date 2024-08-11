import axios from '../api/axios';
import useAuth from './useAuth';

const useRefreshToken = () => {
    const { setAuth } = useAuth();  // Destrukturyzacja obiektu zwróconego przez useAuth

    const refresh = async () => {
        try {
            const response = await axios.post('/refresh', {}, {
                withCredentials: true  // Enables sending cookies with request
            });
            setAuth(prev => {
                console.log(JSON.stringify(prev)); // Current auth state
                console.log(response.data.accessToken); // New access token from backend
                return { ...prev, accessToken: response.data.accessToken }; // Update state with new token
                
            });
            console.log(`Refreshed accessToken: ${accessToken}`);
            return response.data.accessToken;
        } catch (error) {
            console.error('Error refreshing token:', error);
            throw error; // Re-throw to handle it later if necessary
        }
    }
    return refresh;
}

export default useRefreshToken;
