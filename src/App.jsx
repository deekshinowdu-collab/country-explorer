import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';
import { FavoritesProvider } from './context/FavoritesContext';
import CountryDetails from './pages/CountryDetails';import CompareCountries from './pages/CompareCountries';
import Dashboard from './pages/Dashboard';
import Recommendations from './pages/Recommendations';
import Quiz from './pages/Quiz';
import TravelPlanner from './pages/TravelPlanner';

function App() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <FavoritesProvider>
      <Router>
        <div className="app">
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--card-bg)',
                color: 'var(--foreground)',
                border: '1px solid var(--input-color)',
              },
            }}
          />
          <Navbar theme={theme} toggleTheme={toggleTheme} />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/country/:code" element={<CountryDetails />} />
            <Route path="/compare" element={<CompareCountries />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/discover" element={<Recommendations />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/planner" element={<TravelPlanner />} />
          </Routes>
        </main>
      </div>
      </Router>
    </FavoritesProvider>
  );
}

export default App;
