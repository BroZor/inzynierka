// src/App.js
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
import Reports from './components/Reports';
import ReportDetails from './components/ReportDetails';
import './App.css';
import RequireAuth from './components/RequireAuth';
import RedirectIfAuthenticated from './components/RedirectIfAuthenticated';
import MyEvents from './components/MyEvents';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import AdminPanel from './components/AdminPanel';
import AdminEvents from './components/AdminEvents';
import AdminOpinions from './components/AdminOpinions';
import AdminUsers from './components/AdminUsers';


import EditEvent from './components/EditEvent';

// Zakazać zalogowanemu użytkownikowi dostęp do /register /login /reset-password

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route element={<PersistLogin />}>
          <Route path="/" element={<Home />} />

          <Route element={<RedirectIfAuthenticated />}>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} /> 
            <Route path="/reset-password/:token" element={<ResetPassword />} /> 
          </Route>

          <Route element={<RequireAuth allowedRole={'user'} />}> 
            <Route path="/profile" element={<Profile />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/create-event" element={<CreateEvent />} />
            <Route path="/edit-event/:eventId" element={<EditEvent />} />
            <Route path="/my-events" element={<MyEvents />} /> 

            <Route path="/event/:id" element={<EventDetail />} />

            
          </Route>
          <Route element={<RequireAuth allowedRole={'admin'} />}> 
          <Route path="/admin/*" element={<AdminPanel />}>
            <Route path="users" element={<AdminUsers />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="opinions" element={<AdminOpinions />} />
            
            <Route path="event/:id" element={<EventDetail />} />

            {/* <Route path="/event/:id" element={<EventDetail />} /> */}
          </Route>
          </Route>
        </Route>

        <Route path="*" element={<Missing />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

