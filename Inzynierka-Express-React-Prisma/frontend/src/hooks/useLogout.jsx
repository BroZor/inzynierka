import axios from '../api/axios'
import useAuth from './useAuth'

export const useLogout = () => {
    const {setAuth} = useAuth();

  const logout = async () =>{
    setAuth({}); //empty current Auth state

    try{
        const response = await axios.post('/logout',{},{
            withCredentials: true
        });
    }catch(err){
        console.error(err);
    }
  }
  return logout;
}

export default useLogout
