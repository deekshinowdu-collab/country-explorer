import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Trash2, Save, PlaneTakeoff } from 'lucide-react';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Haversine formula to calculate distance between two coordinates in km
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const TravelPlanner = () => {
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [itinerary, setItinerary] = useState([]);
  const [savedPlans, setSavedPlans] = useState(() => {
    const saved = localStorage.getItem('country-explorer-travel-plans');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=cca3,name,latlng,flags,capital,region');
        if (response.ok) {
          const data = await response.json();
          const validData = data.filter(c => c.latlng && c.latlng.length === 2);
          setCountries(validData);
        }
      } catch (err) {
        console.error("Failed to fetch countries", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setSearchResults([]);
      return;
    }
    const results = countries.filter(c => 
      c.name.common.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 5);
    setSearchResults(results);
  }, [searchTerm, countries]);

  useEffect(() => {
    localStorage.setItem('country-explorer-travel-plans', JSON.stringify(savedPlans));
  }, [savedPlans]);

  const addToItinerary = (country) => {
    if (itinerary.find(c => c.cca3 === country.cca3)) {
      toast.error(`${country.name.common} is already in your itinerary!`);
      return;
    }
    setItinerary([...itinerary, country]);
    setSearchTerm('');
    setSearchResults([]);
    toast.success(`Added ${country.name.common}`);
  };

  const removeFromItinerary = (cca3) => {
    setItinerary(itinerary.filter(c => c.cca3 !== cca3));
  };

  const savePlan = () => {
    if (itinerary.length < 2) {
      toast.error('Add at least 2 countries to save a plan.');
      return;
    }
    const newPlan = {
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      route: itinerary.map(c => c.name.common).join(' ✈️ '),
      countries: itinerary
    };
    setSavedPlans([newPlan, ...savedPlans]);
    setItinerary([]);
    toast.success('Travel plan saved successfully!', { icon: '💾' });
  };

  const loadPlan = (plan) => {
    setItinerary(plan.countries);
    toast.success('Travel plan loaded!');
  };

  const deletePlan = (id) => {
    setSavedPlans(savedPlans.filter(p => p.id !== id));
    toast.success('Plan deleted.');
  };

  // Calculations
  let totalDistance = 0;
  for (let i = 0; i < itinerary.length - 1; i++) {
    const c1 = itinerary[i];
    const c2 = itinerary[i+1];
    totalDistance += calculateDistance(c1.latlng[0], c1.latlng[1], c2.latlng[0], c2.latlng[1]);
  }
  
  // Basic cost estimation: $0.15 per km + $100 base fee per flight leg
  const estimatedCost = (totalDistance * 0.15) + ((itinerary.length > 1 ? itinerary.length - 1 : 0) * 100);

  const polylinePositions = itinerary.map(c => c.latlng);

  if (loading) return <div className="loading">Loading Map Data...</div>;

  return (
    <div className="container planner-container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#00C49F', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <PlaneTakeoff size={40} /> Interactive Travel Planner
        </h2>
        <p style={{ opacity: 0.8, fontSize: '1.1rem' }}>Build your dream itinerary, calculate distances, and estimate costs.</p>
      </div>

      <div className="planner-layout" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', minHeight: '600px' }}>
        
        {/* Left Side: Controls & Itinerary */}
        <div className="planner-controls" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Search Box */}
          <div className="planner-search" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--card-bg)', padding: '0 1rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
              <Search size={20} color="var(--input-color)" />
              <input 
                type="text" 
                placeholder="Search to add a country..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '1rem', border: 'none', background: 'transparent', color: 'var(--foreground)', fontSize: '1rem', outline: 'none' }}
              />
            </div>
            
            {searchResults.length > 0 && (
              <ul className="search-dropdown" style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--card-bg)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', zIndex: 1000, maxHeight: '250px', overflowY: 'auto', listStyle: 'none', padding: '0.5rem 0', marginTop: '0.5rem' }}>
                {searchResults.map(country => (
                  <li 
                    key={country.cca3} 
                    onClick={() => addToItinerary(country)}
                    style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid rgba(128,128,128,0.1)' }}
                    className="dropdown-item"
                  >
                    <img src={country.flags.svg} alt="" style={{ width: '30px', borderRadius: '2px' }} />
                    <span>{country.name.common}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Itinerary List */}
          <div className="itinerary-card" style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', flexGrow: 1 }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={20}/> Your Route</h3>
            
            {itinerary.length === 0 ? (
              <p style={{ opacity: 0.6, fontStyle: 'italic', textAlign: 'center', padding: '2rem 0' }}>Search and add countries to start building your route.</p>
            ) : (
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {itinerary.map((country, index) => (
                  <li key={country.cca3} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(128,128,128,0.05)', borderRadius: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontWeight: 800, color: '#00C49F' }}>{index + 1}</span>
                      <img src={country.flags.svg} alt="" style={{ width: '24px', borderRadius: '2px' }} />
                      <span style={{ fontWeight: 600 }}>{country.name.common}</span>
                    </div>
                    <button onClick={() => removeFromItinerary(country.cca3)} style={{ color: '#ff4d4f', padding: '0.25rem', borderRadius: '4px', hover: { background: 'rgba(255,0,0,0.1)'} }}>
                      <Trash2 size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Summary Panel */}
          <div className="summary-card" style={{ background: 'linear-gradient(135deg, rgba(0, 136, 254, 0.1), rgba(0, 196, 159, 0.1))', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid rgba(0, 196, 159, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontWeight: 600 }}>Total Flight Distance:</span>
              <span style={{ fontWeight: 800 }}>{Math.round(totalDistance).toLocaleString()} km</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <span style={{ fontWeight: 600 }}>Est. Travel Cost:</span>
              <span style={{ fontWeight: 800, color: '#00C49F' }}>${Math.round(estimatedCost).toLocaleString()}</span>
            </div>
            <button 
              onClick={savePlan}
              disabled={itinerary.length < 2}
              style={{ width: '100%', padding: '1rem', background: itinerary.length < 2 ? 'rgba(128,128,128,0.2)' : 'linear-gradient(135deg, #0088FE, #00C49F)', color: itinerary.length < 2 ? 'var(--foreground)' : 'white', border: 'none', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: itinerary.length < 2 ? 'not-allowed' : 'pointer', transition: 'transform 0.2s' }}
            >
              <Save size={20} /> Save Travel Plan
            </button>
          </div>

          {/* Saved Plans */}
          {savedPlans.length > 0 && (
            <div className="saved-plans-card" style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)' }}>
              <h3 style={{ marginBottom: '1rem' }}>Saved Plans</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {savedPlans.map(plan => (
                  <li key={plan.id} style={{ padding: '1rem', background: 'rgba(128,128,128,0.05)', borderRadius: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>{plan.date}</span>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => loadPlan(plan)} style={{ background: '#00C49F', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '4px', fontSize: '0.85rem' }}>Load</button>
                        <button onClick={() => deletePlan(plan.id)} style={{ background: 'rgba(255,0,0,0.1)', color: '#ff4d4f', padding: '0.25rem 0.5rem', borderRadius: '4px' }}><Trash2 size={16}/></button>
                      </div>
                    </div>
                    <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{plan.route}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>

        {/* Right Side: Leaflet Map */}
        <div className="planner-map" style={{ borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: 'var(--shadow)', minHeight: '500px', zIndex: 1 }}>
          <MapContainer 
            center={[20, 0]} 
            zoom={2} 
            scrollWheelZoom={true} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {itinerary.map((country, index) => (
              <Marker key={`${country.cca3}-${index}`} position={country.latlng}>
                <Popup>
                  <strong>{index + 1}. {country.name.common}</strong><br/>
                  {country.capital?.[0]}
                </Popup>
              </Marker>
            ))}
            {polylinePositions.length > 1 && (
              <Polyline 
                positions={polylinePositions} 
                color="#00C49F" 
                weight={4} 
                dashArray="10, 10" 
                opacity={0.8}
              />
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default TravelPlanner;
