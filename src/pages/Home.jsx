import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import CountryCard from '../components/CountryCard';
import toast from 'react-hot-toast';

const Home = () => {
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=cca3,flags,name,population,region,capital');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setCountries(data);
        setFilteredCountries(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  useEffect(() => {
    let result = countries;

    if (searchTerm) {
      result = result.filter((country) =>
        country.name.common.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (regionFilter) {
      result = result.filter((country) => country.region === regionFilter);
    }

    setFilteredCountries(result);
  }, [searchTerm, regionFilter, countries]);

  useEffect(() => {
    if (!loading && !error && filteredCountries.length === 0 && (searchTerm || regionFilter)) {
      toast.error('No countries found matching your search.', { id: 'no-results-toast' });
    } else {
      toast.dismiss('no-results-toast');
    }
  }, [filteredCountries.length, loading, error, searchTerm, regionFilter]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="container">
      <div className="controls">
        <div className="search-bar">
          <Search size={20} color="var(--input-color)" />
          <input
            type="text"
            placeholder="Search for a country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="region-filter"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
        >
          <option value="">Filter by Region</option>
          <option value="Africa">Africa</option>
          <option value="Americas">Americas</option>
          <option value="Asia">Asia</option>
          <option value="Europe">Europe</option>
          <option value="Oceania">Oceania</option>
        </select>
      </div>

      <div style={{ marginBottom: '2rem', opacity: 0.8, fontWeight: 600 }}>
        Showing {filteredCountries.length} {filteredCountries.length === 1 ? 'country' : 'countries'}
      </div>

      <div className="countries-grid">
        {filteredCountries.map((country) => (
          <CountryCard key={country.cca3} country={country} />
        ))}
      </div>
      
      {filteredCountries.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '4rem', width: '100%' }}>
          <h2>No countries found</h2>
        </div>
      )}
    </div>
  );
};

export default Home;