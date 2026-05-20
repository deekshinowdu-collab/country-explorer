import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import CountryCard from '../components/CountryCard';
import toast from 'react-hot-toast';

const Recommendations = () => {
  const [countries, setCountries] = useState([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=cca3,flags,name,population,region,subregion,capital,area,landlocked');
        if (response.ok) {
          const data = await response.json();
          setCountries(data);
        }
      } catch (err) {
        console.error("Failed to fetch countries", err);
      }
    };
    fetchAll();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    
    // Simulate AI thinking delay for UX
    setTimeout(() => {
      const scoredCountries = countries.map(country => {
        let score = 0;
        const q = query.toLowerCase();
        
        // --- Region Matching ---
        if (q.includes('europe') && country.region === 'Europe') score += 10;
        if (q.includes('asia') && country.region === 'Asia') score += 10;
        if (q.includes('africa') && country.region === 'Africa') score += 10;
        if (q.includes('america') && country.region === 'Americas') score += 10;
        if (q.includes('oceania') && country.region === 'Oceania') score += 10;

        // --- Population Matching ---
        if ((q.includes('small') || q.includes('tiny') || q.includes('quiet')) && country.population < 5000000) score += 5;
        if ((q.includes('large') || q.includes('big') || q.includes('crowded')) && country.population > 50000000) score += 5;

        // --- Geography/Climate Matching ---
        if ((q.includes('island') || q.includes('beach') || q.includes('ocean')) && !country.landlocked) score += 5;
        if ((q.includes('warm') || q.includes('hot') || q.includes('tropical'))) {
          if (['Africa', 'Oceania', 'South America'].includes(country.region) || country.subregion?.includes('Caribbean')) {
            score += 5;
          }
        }
        if ((q.includes('cold') || q.includes('snow') || q.includes('winter'))) {
          if (['Northern Europe', 'North America', 'Eastern Europe'].includes(country.subregion)) {
            score += 5;
          }
        }
        
        // --- Keyword Matching (Bonus points for direct hits) ---
        if (country.name.common.toLowerCase().includes(q) || country.subregion?.toLowerCase().includes(q)) {
          score += 15;
        }

        return { ...country, score };
      });

      // Sort by score and take top 6, filtering out those with 0 score unless nothing matched
      let sorted = scoredCountries.sort((a, b) => b.score - a.score);
      
      const topMatches = sorted.filter(c => c.score > 0).slice(0, 6);
      
      if (topMatches.length === 0 && sorted.length > 0) {
        // Fallback if no keywords matched perfectly, just return random
        const shuffled = sorted.sort(() => 0.5 - Math.random());
        setResults(shuffled.slice(0, 3));
        toast.error("Couldn't find exact matches, here are some random suggestions!");
      } else {
        setResults(topMatches);
        if (topMatches.length > 0) {
          toast.success("Found some great recommendations for you!");
        }
      }
      
      setIsSearching(false);
      setHasSearched(true);
    }, 800);
  };

  return (
    <div className="container recommend-container">
      <div className="recommend-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <Sparkles size={48} className="ai-icon" style={{ color: '#00C49F', marginBottom: '1rem' }} />
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>Discover Your Next Destination</h2>
        <p style={{ fontSize: '1.1rem', opacity: 0.8 }}>Tell us what you're looking for, and our smart engine will find the perfect country.</p>
      </div>

      <form className="ai-search-box" onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', maxWidth: '800px', margin: '0 auto 4rem auto' }}>
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'Warm island with a small population' or 'Cold European country'" 
          className="ai-input"
          style={{ flex: 1, padding: '1.2rem', borderRadius: 'var(--radius)', border: '1px solid var(--input-color)', background: 'var(--card-bg)', color: 'var(--foreground)', fontSize: '1.1rem', outline: 'none', boxShadow: 'var(--shadow)' }}
        />
        <button type="submit" className="ai-submit-btn" disabled={isSearching || countries.length === 0} style={{ padding: '0 2rem', borderRadius: 'var(--radius)', border: 'none', background: 'linear-gradient(135deg, #0088FE, #00C49F)', color: 'white', fontWeight: 700, fontSize: '1.1rem', cursor: 'pointer', boxShadow: 'var(--shadow)', opacity: isSearching ? 0.7 : 1 }}>
          {isSearching ? 'Thinking...' : 'Find Matches'}
        </button>
      </form>

      {hasSearched && (
        <div className="recommend-results" style={{ animation: 'fadeIn 0.5s ease-out' }}>
          <h3 style={{marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 800, textAlign: 'center'}}>Top Recommendations</h3>
          <div className="countries-grid">
            {results.map((country) => (
              <CountryCard key={country.cca3} country={country} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Recommendations;
