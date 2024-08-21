import { useContext } from "react";
import AuthContext from "../context/AuthProvider";

const useAuth = () => { //hook ktory ulatwia nam kontekstowanie, po prostu bedziemy uzywac tego hooka dla szybszego pisania kodu
    const { auth } = useContext(AuthContext);
    return useContext(AuthContext);
}
export default useAuth;