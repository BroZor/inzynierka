import axios, { axiosPrivate } from "../api/axios";
import { useEffect } from "react";
import useRefreshToken from "./useRefreshToken";
import useAuth from "./useAuth";

//hookujemy axios.jsx dla użytkowania
const useAxiosPrivate = () =>{
    const refresh = useRefreshToken();
    const {auth} = useAuth();

    //interceptors to są takie javascript event listenery, ale basic javascript. (nie potrzeba wiecej)
    useEffect(()=>{

        //first try(brak header Authorization) or a retry(po ustawieniu header Authorization)
        const requestIntercept = axiosPrivate.interceptors.request.use(
            config => { //każde żądanie ma jakiś config typu withCredentials, content-type application/json itp.
                    if(!config.headers['Authorization']){ //if the header does not exist
                        //jesli header istnieje to znaczy ze accessToken został odnowniony na bazie refreshtoken(responseIntercept)
                        config.headers['Authorization'] = `Bearer ${auth?.accessToken}`;
                        console.log(`Tutaj jestem w requestIntercept`);
                        console.log('Adding Authorization header:', config.headers['Authorization']);
                    }
                    return config;
            }, (error) => Promise.reject(error)
        )




        const responseIntercept = axiosPrivate.interceptors.response.use(
            response => {
                console.log('Response received:', response);
                return response;
            }, //jeśli response jest dobra, to zwróć response. status 200 OK

            //obsługa wyjątków takich jak np: token expired(skończył się termin), 
            //token bad verify(token nie zgadza sie z naszym kluczem) itp.
            async(error) =>{ //serwer zwraca błąd
                const prevRequest = error?.config;
                if(error?.response?.status === 403 && !prevRequest?.sent){//expired access Token (Forbidden)
                    prevRequest.sent = true;
                    const newAccessToken = await refresh(); //accessToken expires, then we ask for new one, if we have a living valid RefreshToken(cookie and db comparison)
                    prevRequest.headers['Authorization'] = `Bearer ${newAccessToken}` //podajemy do header nowy token
                    console.log(`2nd accesstoken: ${newAccessToken}`);
                    console.log(`Tutaj jestem w responseIntercept`);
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