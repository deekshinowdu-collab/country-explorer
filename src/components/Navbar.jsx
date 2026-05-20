import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ theme, toggleTheme }) => {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <h1>Country Explorer</h1>
      </Link>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/compare" className="nav-link">Compare</Link>
        <Link to="/dashboard" className="nav-link">Dashboard</Link>
        <Link to="/discover" className="nav-link" style={{ color: '#00C49F' }}>Discover AI</Link>
        <Link to="/planner" className="nav-link">Planner</Link>
        <Link to="/quiz" className="nav-link">Quiz</Link>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;