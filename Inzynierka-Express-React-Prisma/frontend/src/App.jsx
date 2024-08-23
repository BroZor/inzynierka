// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Register from './components/Register';
import Login from './components/Login';
import Profile from './components/Profile';
import EventList from './components/EventList';
import CreateEvent from './components/CreateEvent';
import EventDetail from './components/EventDetail';
import Logout from './components/Logout';
import PersistLogin from './components/PersistLogin';
import Missing from './components/Missing';
import './App.css';
import RequireAuth from './components/RequireAuth';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

<Route element = {<PersistLogin />}>
      <Route element = {<RequireAuth />}> 
        <Route path="/profile" element={<Profile />} />
        <Route path="/events" element={<EventList />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/logout" element={<Logout/>}></Route>
        <Route path="/event/:id" element={<EventDetail />} />
      </Route>
</Route>

    <Route path="*" element = {<Missing/>} />
      </Routes>
    </BrowserRouter>
  );s
}
//dodac Routes dla admina z allowedRole="admin"
export default App;
