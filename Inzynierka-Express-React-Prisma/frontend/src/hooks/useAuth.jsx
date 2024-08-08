import { useContext } from "react";
import AuthContext from "../context/AuthProvider";

const useAuth = () => { //hook ktory ulatwia nam kontekstowanie, po prostu bedziemy uzywac tego hooka dla szybszego pisania kodu
    return useContext(AuthContext);
}
export default useAuth;