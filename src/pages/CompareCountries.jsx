import { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Star, Utensils, MapPin, Building, Palmtree } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const generateTourismData = (country) => {
  if (!country || !country.name) return null;
  const name = country.name.common;
  const len = name.length;
  const population = country.population || 1000000;
  
  // Seed-based random-ish generation
  const scoreBase = ((len * 17 + (population % 100)) % 40) + 60; // Base score 60-100

  const hotelNames = ["Grand Plaza", "Royal Palace", "The Continental", "Ocean View", "Mountain Retreat"];
  const restaurantNames = ["The Golden Spoon", "Taste of Heaven", "Spice Route", "Ocean Catch", "Bistro 42"];
  const stayTypes = ["Luxury Resort", "Boutique Hotel", "Cozy Hostel", "Beachfront Villa", "City Apartment"];

  const generateItems = (namesArr, type, iconType) => {
    return [1, 2, 3].map((i) => {
      const idx = (len * i + (population % 10)) % namesArr.length;
      return {
        name: `${name} ${namesArr[idx]}`,
        rating: ((len + i) % 2 === 0 ? 4.5 : 4.8) + (i * 0.1),
        desc: `A highly rated ${type} offering a premium experience.`
      };
    });
  };

  return {
    score: scoreBase,
    hotels: generateItems(hotelNames, "hotel"),
    restaurants: generateItems(restaurantNames, "restaurant"),
    stays: generateItems(stayTypes, "stay")
  };
};

const CompareCountries = () => {
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [countryAId, setCountryAId] = useState('');
  const [countryBId, setCountryBId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=cca3,name,population,region,flags');
        if (response.ok) {
          const data = await response.json();
          const sorted = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
          setCountries(sorted);
        }
        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch countries', err);
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const countryA = countries.find(c => c.cca3 === countryAId);
  const countryB = countries.find(c => c.cca3 === countryBId);

  const dataA = countryA ? generateTourismData(countryA) : null;
  const dataB = countryB ? generateTourismData(countryB) : null;

  const getWinnerCountry = () => {
    if (!dataA || !dataB) return null;
    if (dataA.score > dataB.score) return countryA;
    if (dataB.score > dataA.score) return countryB;
    return null;
  };

  const winnerCountry = getWinnerCountry();
  const winnerName = winnerCountry ? winnerCountry.name.common : "It's a Tie!";
  const winnerData = winnerCountry === countryA ? dataA : (winnerCountry === countryB ? dataB : null);

  const [winnerInfo, setWinnerInfo] = useState(null);

  useEffect(() => {
    if (!winnerCountry) {
      setWinnerInfo(null);
      return;
    }
    
    const fetchTourism = async () => {
      try {
        let res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/Tourism_in_${winnerCountry.name.common}`);
        if (!res.ok) {
          res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${winnerCountry.name.common}`);
        }
        if (res.ok) {
          const data = await res.json();
          setWinnerInfo(data);
        }
      } catch (err) {
        console.error("Failed to fetch winner info", err);
      }
    };

    fetchTourism();
  }, [winnerCountry]);

  if (loading) return <div className="loading">Loading countries...</div>;

  return (
    <div className="container compare-page">
      <button className="back-btn" onClick={() => navigate(-1)} style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={20} />
        Back
      </button>

      <h1 className="compare-title">Compare Destinations</h1>
      <p className="compare-subtitle">Select two countries to compare hotels, restaurants, stays, and discover the best choice for your next trip.</p>

      <div className="compare-selectors">
        <div className="selector-group">
          <label>Destination A</label>
          <select value={countryAId} onChange={(e) => setCountryAId(e.target.value)} className="country-select">
            <option value="">Select first country</option>
            {countries.map(c => (
              <option key={c.cca3} value={c.cca3} disabled={c.cca3 === countryBId}>{c.name.common}</option>
            ))}
          </select>
        </div>
        
        <div className="vs-badge">VS</div>
        
        <div className="selector-group">
          <label>Destination B</label>
          <select value={countryBId} onChange={(e) => setCountryBId(e.target.value)} className="country-select">
            <option value="">Select second country</option>
            {countries.map(c => (
              <option key={c.cca3} value={c.cca3} disabled={c.cca3 === countryAId}>{c.name.common}</option>
            ))}
          </select>
        </div>
      </div>

      {countryA && countryB && dataA && dataB && (
        <div className="comparison-results">
          <div className="winner-banner">
            <Trophy size={32} color="gold" />
            <h2>
              {winnerName === "It's a Tie!" ? "It's a Tie!" : `The Best Choice is: ${winnerName}`}
            </h2>
            <p>Based on our tourism index score</p>
          </div>

          <div className="compare-grid">
            {/* Country A Column */}
            <div className={`compare-column ${winnerName === countryA.name.common ? 'winner-column' : ''}`}>
              <div className="compare-header">
                <img src={countryA.flags.svg} alt={countryA.name.common} className="compare-flag" />
                <h3>{countryA.name.common}</h3>
                <div className="score-badge">Score: {dataA.score}/100</div>
              </div>
              
              <div className="compare-section">
                <h4><Building size={18} /> Top Hotels</h4>
                <ul className="compare-list">
                  {dataA.hotels.map((h, i) => (
                    <li key={i}>
                      <strong>{h.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {h.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="compare-section">
                <h4><Utensils size={18} /> Best Restaurants</h4>
                <ul className="compare-list">
                  {dataA.restaurants.map((r, i) => (
                    <li key={i}>
                      <strong>{r.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {r.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="compare-section">
                <h4><Palmtree size={18} /> Popular Stays</h4>
                <ul className="compare-list">
                  {dataA.stays.map((s, i) => (
                    <li key={i}>
                      <strong>{s.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {s.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Country B Column */}
            <div className={`compare-column ${winnerName === countryB.name.common ? 'winner-column' : ''}`}>
              <div className="compare-header">
                <img src={countryB.flags.svg} alt={countryB.name.common} className="compare-flag" />
                <h3>{countryB.name.common}</h3>
                <div className="score-badge">Score: {dataB.score}/100</div>
              </div>
              
              <div className="compare-section">
                <h4><Building size={18} /> Top Hotels</h4>
                <ul className="compare-list">
                  {dataB.hotels.map((h, i) => (
                    <li key={i}>
                      <strong>{h.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {h.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="compare-section">
                <h4><Utensils size={18} /> Best Restaurants</h4>
                <ul className="compare-list">
                  {dataB.restaurants.map((r, i) => (
                    <li key={i}>
                      <strong>{r.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {r.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="compare-section">
                <h4><Palmtree size={18} /> Popular Stays</h4>
                <ul className="compare-list">
                  {dataB.stays.map((s, i) => (
                    <li key={i}>
                      <strong>{s.name}</strong>
                      <span className="rating"><Star size={14} fill="currentColor"/> {s.rating}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {winnerCountry && winnerData && winnerInfo && (
            <div className="winner-spotlight">
              <h2 className="spotlight-title">✨ Spotlight on {winnerCountry.name.common} ✨</h2>
              
              <div className="spotlight-intro">
                <div className="spotlight-text">
                  <h3>About {winnerCountry.name.common}</h3>
                  <p>{winnerInfo.extract}</p>
                </div>
              </div>

              <div className="spotlight-gallery">
                <h3>Famous Places & Stays in {winnerCountry.name.common}</h3>
                <div className="gallery-grid">
                  {[...winnerData.hotels, ...winnerData.restaurants, ...winnerData.stays].slice(0, 6).map((item, idx) => (
                    <div key={idx} className="gallery-card">
                      <div className="gallery-info">
                        <h4>{item.name}</h4>
                        <div className="gallery-rating"><Star size={14} fill="currentColor" color="#ffb400"/> {item.rating}</div>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default CompareCountries;
