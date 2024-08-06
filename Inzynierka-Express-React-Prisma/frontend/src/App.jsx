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

      <Route element = {<RequireAuth allowedRole="user"/>}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/events" element={<EventList />} />
        <Route path="/create-event" element={<CreateEvent />} />
      </Route>
      
      </Routes>
    </BrowserRouter>
  );
}
//dodac Routes dla admina z allowedRole="admin"
export default App;
