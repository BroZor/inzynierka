import { createContext,useState } from "react";

const AuthContext = createContext({});


//export 1
//AuthProvider eksportowany jako dzieci, które będą reprezentować to co jest realnie zagnieżdżone w AuthProvider
export const AuthProvider = ({children}) => {
    const [auth, setAuth] = useState({});

    return(
    <AuthContext.Provider value={{auth,setAuth}}>
    {children} 
    </AuthContext.Provider>

    )
}
//children are components that are nested in AuthProvider

//export 2
export default AuthContext;