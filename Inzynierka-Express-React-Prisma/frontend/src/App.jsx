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
import AdminEventDetail from './components/AdminGetEvent';

// Zakazać zalogowanemu użytkownikowi dostęp do /register /login /reset-password

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route element={<PersistLogin />}>
          {/* Home route */}
          <Route path="/" element={<Home />} />

          {/* Routes for unauthenticated users */}
          <Route element={<RedirectIfAuthenticated />}>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>

          {/* Routes for regular users */}
          <Route element={<RequireAuth allowedRole={'user'} />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/events" element={<EventList />} />
            <Route path="/create-event" element={<CreateEvent />} />
            <Route path="/edit-event/:eventId" element={<EditEvent />} />
            <Route path="/my-events" element={<MyEvents />} />
            <Route path="/event/:id" element={<EventDetail />} />  {/* Regular user access to event detail */}
          </Route>

          {/* Routes for admin */}
          <Route element={<RequireAuth allowedRole={'admin'} />}>
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/events" element={<AdminEvents />} />
            <Route path="/admin/opinions" element={<AdminOpinions />} />
            <Route path="/admin/getevent/:id" element={<AdminEventDetail />} /> {/* Admin access to event details */}
            
          </Route>

          {/* Missing route */}
          <Route path="*" element={<Missing />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
