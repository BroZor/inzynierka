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
import PersistLogin from './components/PersistLogin';
import Missing from './components/Missing';
import './App.css';
import RequireAuth from './components/RequireAuth';
import RedirectIfAuthenticated from './components/RedirectIfAuthenticated';

import ResetPassword from './components/ResetPassword';

//zakazać zalogowanemu uzytkownikowi dostep do /register /login /reset-password

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        
          <Route path="/" element={<Home />} />


<<<<<<< HEAD
          <Route element={<RedirectIfAuthenticated />}>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/create-event" element={<CreateEvent />} />
=======
        <Route path="/event/:id" element={<EventDetail />} />
      </Route>
</Route>
>>>>>>> parent of 09a692f (event reports)

            <Route path="/event/:id" element={<EventDetail />} />

            <Route path="/reports" element={<Reports />} />
            <Route path="/reports/:id" element={<ReportDetails />} />
          </Route>
        

        <Route path="*" element={<Missing />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

