import React, { useState, useEffect } from 'react';
import {BrowserRouter, Routes, Route} from 'react-router-dom';
import Register from "./components/Register";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import './App.css'
//import 'bootstrap/dist/css/bootstrap.min.css';


function App() {
 

  return (
    <BrowserRouter>
    <Navbar/>
<Routes>
    <Route path= '/' element={<Home />}></Route>
    <Route path= '/register' element={<Register />}></Route>

</Routes>

</BrowserRouter>
  )
}

export default App
