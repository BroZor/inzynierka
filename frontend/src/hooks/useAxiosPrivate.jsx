import { axiosPrivate } from "../api/axios";
import { useEffect } from "react";
import useRefreshToken from "./useRefreshToken";
import useAuth from "./useAuth";

//hookujemy axios.jsx dla użytkowania, aby wysyłał żądania do api
const useAxiosPrivate = () =>{
    const refresh = useRefreshToken();
    const {auth} = useAuth();

    //interceptors to są takie javascript event listenery, ale basic javascript. (nie potrzeba wiecej)
    useEffect(()=>{

       //interceptor żądania. PRzechwytuje każde żądanie przed wysłaniem go do backendu
        const requestIntercept = axiosPrivate.interceptors.request.use(
            config => { //każde żądanie ma jakiś config typu withCredentials, content-type application/json itp.
                    if(!config.headers['Authorization']){ //dołącza nagłówek 'Authorization', jeśli go brakuje 
                    
                        config.headers['Authorization'] = `Bearer ${auth?.accessToken}`; //aktualny accessToken na to żądanie
                        console.log('Adding Authorization header:', config.headers['Authorization']);
                    }
                    return config;
            }, (error) => Promise.reject(error)
        )




//responseIntercept przechwytuje odpowiedź z backendu.
        const responseIntercept = axiosPrivate.interceptors.response.use( 
            response => { //jeśli response jest dobra, to ją po prostu zwróć na frontend. status 200 OK
                console.log('Response received:', response);
                return response;
            }, 

            //obsługa wyjątków takich jak np: token expired(skończył się termin), 
            //token bad verify(token nie zgadza sie z naszym kluczem) itp.
            async(error) =>{ //serwer zwraca błąd
                const prevRequest = error?.config; //konfiguracja poprzedniego żądania, które spowodowało bład.


                if(error?.response?.status === 403 && !prevRequest?.sent){//expired access Token (Forbidden) i request nie został wysłany.
                    prevRequest.sent = true;
                    const newAccessToken = await refresh(); //accessToken expires, then we ask for new one, if we have a living valid RefreshToken(cookie and db comparison)
                    prevRequest.headers['Authorization'] = `Bearer ${newAccessToken}`; //podajemy do header nowy token
                    console.log(`Generating new accesstoken: ${newAccessToken}`);

                    return axiosPrivate(prevRequest);
                } 
                return Promise.reject(error);
            }
        )
        return () =>{
            //interceptors mogą się nawarstwiać. Po wielu requestach mogą zawierać śmieci. Należy je wyczyścić
            //eject - wyrzuć/ dane z responseIntercept
            axiosPrivate.interceptors.response.eject(requestIntercept);
            axiosPrivate.interceptors.request.eject(responseIntercept);

        }

    },[auth,refresh]) //reakcja na auth i refresh. Po wywołaniu refresh(ustawieniu nowego accessToken)
    //useEffect wykona się ponownie.
    return axiosPrivate;
}
export  default useAxiosPrivate;