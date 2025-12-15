import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import EventPage from './pages/EventPage';
import CalendarPage from './pages/CalendarPage';
import { Link } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
              <span>✨ EventFlow</span>
            </Link>
            <div className="flex gap-6">
              <Link to="/" className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600">Home</Link>
              <Link to="/calendar" className="text-sm font-medium text-slate-600 transition-colors hover:text-indigo-600">Calendar</Link>
            </div>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/events/:id" element={<EventPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
