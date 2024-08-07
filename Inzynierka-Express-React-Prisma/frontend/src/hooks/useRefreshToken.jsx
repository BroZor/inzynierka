import axios from '../api/axios';
import useAuth from './useAuth';

const useRefreshToken = () => {
    const setAuth = useAuth();
    const refresh = async () =>{
        const response = await axios.get('/refresh',{
            withCredentials:true  //enables sending cookies with request
        });
        setAuth(prev => {
            console.log(JSON.stringify(prev)); //to co było we froncie
            console.log(response.data.accessToken); //to co dostaniemy z backendu
            return {...prev,accessToken:response.data.accessToken} //nadpisz poprzedni token tym nowym odświeżonym
        });
        return response.data.accessToken;
    }
  return refresh;
}

export default useRefreshToken;