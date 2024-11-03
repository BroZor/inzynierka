import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
//import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css'

import { AuthProvider } from './context/AuthProvider.jsx' //tutaj importujemy AuthProvider

ReactDOM.createRoot(document.getElementById('root')).render(

  //React.StrictMode Rozwala onClick i inne funkcje w react, podobno dzialaja
  //2 razy w trybie deweloperskim zeby nie bylo problemow, ale ingeruje z update i create w SQL na backendzie ;(
  //<React.StrictMode>
    <AuthProvider>
    <App />
    </AuthProvider>
    
  //</React.StrictMode>,
)
