import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { Heart } from 'lucide-react';
import { FavoritesContext } from '../context/FavoritesContext';

const CountryCard = ({ country }) => {
  const { isFavorite, toggleFavorite } = useContext(FavoritesContext);
  const favorite = isFavorite(country.cca3);

  const handleFavoriteClick = (e) => {
    e.preventDefault(); // Prevent navigating to details page when clicking heart
    toggleFavorite(country.cca3, country.name.common);
  };

  return (
    <Link to={`/country/${country.cca3}`}>
      <div className="country-card">
        <img src={country.flags.svg} alt={`Flag of ${country.name.common}`} className="card-flag" loading="lazy" />
        <div className="card-content">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h2 className="card-title">{country.name.common}</h2>
            <button 
              className={`favorite-btn ${favorite ? 'active' : ''}`}
              onClick={handleFavoriteClick}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: favorite ? '#ff4d4f' : 'var(--input-color)', transition: 'color 0.2s' }}
              title={favorite ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart size={24} fill={favorite ? '#ff4d4f' : 'none'} />
            </button>
          </div>
          <div className="card-details">
            <p><strong>Population:</strong> {country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> {country.region}</p>
            <p><strong>Capital:</strong> {country.capital?.[0] || 'N/A'}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CountryCard;