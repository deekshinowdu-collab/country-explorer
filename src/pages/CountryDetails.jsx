import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Maximize, Clock, Globe, Camera, Sun, Cloud, CloudRain, Snowflake, CloudLightning, CloudFog, CloudDrizzle, Volume2, Languages } from 'lucide-react';
import toast from 'react-hot-toast';
import FoodExplorer from '../components/FoodExplorer';
import CurrencyConverter from '../components/CurrencyConverter';
import TimeZoneWidget from '../components/TimeZoneWidget';

const getWeatherIcon = (code) => {
  if (code === 0) return { icon: <Sun size={32} color="#facc15" />, text: 'Clear sky' };
  if (code >= 1 && code <= 3) return { icon: <Cloud size={32} color="#94a3b8" />, text: 'Partly cloudy' };
  if (code === 45 || code === 48) return { icon: <CloudFog size={32} color="#94a3b8" />, text: 'Fog' };
  if (code >= 51 && code <= 55) return { icon: <CloudDrizzle size={32} color="#60a5fa" />, text: 'Drizzle' };
  if (code >= 61 && code <= 67) return { icon: <CloudRain size={32} color="#3b82f6" />, text: 'Rain' };
  if (code >= 71 && code <= 86) return { icon: <Snowflake size={32} color="#bae6fd" />, text: 'Snow' };
  if (code >= 95 && code <= 99) return { icon: <CloudLightning size={32} color="#eab308" />, text: 'Thunderstorm' };
  return { icon: <Cloud size={32} color="#94a3b8" />, text: 'Unknown' };
};

const generateMockTouristPlaces = (countryName) => {
  const genericPlaces = [
    { name: "National Museum", type: "Museum" },
    { name: "City Center Square", type: "Landmark" },
    { name: "Grand Central Park", type: "Park" },
    { name: "Historic Old Town", type: "Historic Site" },
    { name: "Royal Palace", type: "Landmark" }
  ];

  if (countryName === "Brazil") {
    return [
      { name: "Christ the Redeemer", distance: "1,140 km from capital", desc: "Iconic Art Deco statue of Jesus Christ in Rio de Janeiro." },
      { name: "Sugarloaf Mountain", distance: "1,145 km from capital", desc: "Peak situated in Rio de Janeiro, known for its cableway and panoramic views." },
      { name: "Iguazu Falls", distance: "1,480 km from capital", desc: "Massive waterfalls of the Iguazu River on the border with Argentina." }
    ];
  }
  if (countryName === "India") {
    return [
      { name: "Taj Mahal", distance: "230 km from capital", desc: "An ivory-white marble mausoleum on the right bank of the river Yamuna." },
      { name: "Jaipur City Palace", distance: "280 km from capital", desc: "A complex of courtyards, gardens and buildings right in the center of the Old City." },
      { name: "Goa Beaches", distance: "1,900 km from capital", desc: "Famous for its pristine beaches, vibrant nightlife, and Portuguese heritage." }
    ];
  }
  if (countryName === "France") {
    return [
      { name: "Eiffel Tower", distance: "5 km from capital", desc: "Wrought-iron lattice tower on the Champ de Mars in Paris." },
      { name: "Louvre Museum", distance: "2 km from capital", desc: "The world's largest art museum and a historic monument in Paris." },
      { name: "Palace of Versailles", distance: "20 km from capital", desc: "Former royal residence built by King Louis XIV." }
    ];
  }
  
  const num = countryName.length;
  return [
    { 
      name: `${countryName} ${genericPlaces[num % genericPlaces.length].name}`, 
      distance: `${(num * 12) % 300 + 5} km from capital`,
      desc: `A popular ${genericPlaces[num % genericPlaces.length].type.toLowerCase()} visited by thousands of tourists annually.`
    },
    { 
      name: genericPlaces[(num + 2) % genericPlaces.length].name, 
      distance: `${(num * 25) % 800 + 10} km from capital`,
      desc: `Known for its stunning architecture and historical significance.`
    },
    { 
      name: `Grand Scenic Viewpoint`, 
      distance: `${(num * 40) % 1500 + 50} km from capital`,
      desc: `Offers breathtaking panoramic views of the surrounding natural landscape.`
    }
  ];
};

const languagePhrases = {
  'English': { hello: "Hello", thankYou: "Thank you", welcome: "Welcome", code: 'en-US' },
  'Spanish': { hello: "Hola", thankYou: "Gracias", welcome: "Bienvenido", code: 'es-ES' },
  'French': { hello: "Bonjour", thankYou: "Merci", welcome: "Bienvenue", code: 'fr-FR' },
  'German': { hello: "Hallo", thankYou: "Danke", welcome: "Willkommen", code: 'de-DE' },
  'Italian': { hello: "Ciao", thankYou: "Grazie", welcome: "Benvenuto", code: 'it-IT' },
  'Portuguese': { hello: "Olá", thankYou: "Obrigado", welcome: "Bem-vindo", code: 'pt-PT' },
  'Russian': { hello: "Привет", thankYou: "Спасибо", welcome: "Добро пожаловать", code: 'ru-RU' },
  'Japanese': { hello: "こんにちは", thankYou: "ありがとう", welcome: "ようこそ", code: 'ja-JP' },
  'Chinese': { hello: "你好", thankYou: "谢谢", welcome: "欢迎", code: 'zh-CN' },
  'Arabic': { hello: "مرحبا", thankYou: "شكرا", welcome: "أهلا بك", code: 'ar-SA' },
  'Hindi': { hello: "नमस्ते", thankYou: "धन्यवाद", welcome: "स्वागत हे", code: 'hi-IN' },
  'Korean': { hello: "안녕하세요", thankYou: "감사합니다", welcome: "환영합니다", code: 'ko-KR' },
};

const CountryDetails = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tourismInfo, setTourismInfo] = useState(null);
  const [touristPlaces, setTouristPlaces] = useState([]);
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://restcountries.com/v3.1/alpha/${code}?fields=flags,coatOfArms,name,population,region,subregion,capital,capitalInfo,latlng,tld,currencies,languages,borders,area,timezones,continents,maps`);
        if (!response.ok) throw new Error('Country not found');
        const data = await response.json();
        const countryData = Array.isArray(data) ? data[0] : data;
        setCountry(countryData);
        setTouristPlaces(generateMockTouristPlaces(countryData.name.common));
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCountry();
  }, [code]);

  useEffect(() => {
    if (!country?.name?.common) return;
    
    const fetchTourism = async () => {
      try {
        let res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/Tourism_in_${country.name.common}`);
        if (!res.ok) {
          res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${country.name.common}`);
        }
        if (res.ok) {
          const data = await res.json();
          setTourismInfo(data);
        }
      } catch (err) {
        console.error("Failed to fetch tourism info", err);
      }
    };

    fetchTourism();
  }, [country?.name?.common]);

  useEffect(() => {
    if (!country) return;
    const fetchWeather = async () => {
      const latlng = country.capitalInfo?.latlng || country.latlng;
      if (!latlng || latlng.length !== 2) return;
      
      try {
        setWeatherLoading(true);
        const [lat, lng] = latlng;
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
        if (!res.ok) throw new Error('Weather fetch failed');
        const data = await res.json();
        setWeather(data.current_weather);
      } catch (err) {
        console.error(err);
      } finally {
        setWeatherLoading(false);
      }
    };
    fetchWeather();
  }, [country]);

  if (loading) return <div className="loading">Loading details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!country) return null;

  const nativeName = country.name?.nativeName 
    ? Object.values(country.name.nativeName)[0]?.common 
    : country.name?.common;
    
  const currencies = country.currencies 
    ? Object.values(country.currencies).map(c => c.name).join(', ') 
    : 'N/A';
  const currencyCode = country.currencies ? Object.keys(country.currencies)[0] : null;
  const currencyName = country.currencies ? Object.values(country.currencies)[0]?.name : null;
    
  const languagesList = country.languages ? Object.values(country.languages) : [];
  const primaryLanguage = languagesList.length > 0 ? languagesList[0] : null;
  const languages = languagesList.join(', ') || 'N/A';

  const phraseData = primaryLanguage ? languagePhrases[primaryLanguage] : null;

  const playAudio = (text, langCode) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech so it doesn't queue up endlessly
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Try to find a matching voice installed on the user's OS
      const voices = window.speechSynthesis.getVoices();
      const matchLang = langCode ? langCode.split('-')[0] : 'en';
      const voice = voices.find(v => v.lang.startsWith(matchLang));
      
      if (voice) {
        utterance.voice = voice;
      } else {
        utterance.lang = langCode || 'en-US';
      }
      
      utterance.rate = 0.9; // Speak slightly slower for clarity
      
      // Show a toast so the user knows it's trying to play
      toast.success(`Playing audio: "${text}"`, { icon: '🔊' });
      
      window.speechSynthesis.speak(utterance);
    } else {
      toast.error('Audio pronunciation is not supported in your browser.');
    }
  };

  return (
    <div className="container">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} />
        Back
      </button>

      <div className="details-layout">
        <div className="images-section">
          <img 
            src={country.flags?.svg} 
            alt={`Flag of ${country.name?.common}`} 
            className="details-flag" 
          />
          {country.coatOfArms?.svg && (
            <div className="coat-of-arms-container">
              <h3>Coat of Arms</h3>
              <img 
                src={country.coatOfArms.svg} 
                alt={`Coat of Arms of ${country.name?.common}`} 
                className="details-coat-of-arms" 
              />
            </div>
          )}
        </div>
        
        <div className="info-section">
          <h1 className="details-title">{country.name?.common}</h1>
          
          <div className="details-info-grid">
            <div className="info-column">
              <p><strong>Native Name:</strong> {nativeName}</p>
              <p><strong>Population:</strong> {country.population?.toLocaleString()}</p>
              <p><strong>Region:</strong> {country.region}</p>
              <p><strong>Sub Region:</strong> {country.subregion || 'N/A'}</p>
              <p><strong>Capital:</strong> {country.capital?.[0] || 'N/A'}</p>
              <p><strong>Top Level Domain:</strong> {country.tld?.[0] || 'N/A'}</p>
            </div>
            
            <div className="info-column">
              <p><strong>Currencies:</strong> {currencies}</p>
              <p><strong>Languages:</strong> {languages}</p>
              <p className="flex-item"><Maximize size={16}/> <strong>Area:</strong> {country.area?.toLocaleString()} km²</p>
              <p className="flex-item"><Clock size={16}/> <strong>Timezones:</strong> {country.timezones?.join(', ')}</p>
              <p className="flex-item"><Globe size={16}/> <strong>Continents:</strong> {country.continents?.join(', ')}</p>
              {country.maps?.googleMaps && (
                <p className="flex-item">
                  <MapPin size={16}/>
                  <strong>Maps:</strong> 
                  <a href={country.maps.googleMaps} target="_blank" rel="noopener noreferrer" className="map-link">View on Google Maps</a>
                </p>
              )}
            </div>
            
            {/* Weather Widget */}
            {(weather || weatherLoading) && (
              <div className="weather-card">
                <h3>Current Weather in {country.capital?.[0] || country.name?.common}</h3>
                {weatherLoading ? (
                  <p>Loading weather...</p>
                ) : weather ? (
                  <div className="weather-content">
                    <div className="weather-icon-wrapper">
                      {getWeatherIcon(weather.weathercode).icon}
                    </div>
                    <div className="weather-info">
                      <span className="weather-temp">{Math.round(weather.temperature)}°C</span>
                      <span className="weather-desc">{getWeatherIcon(weather.weathercode).text}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
            
            {/* Language Guide Widget */}
            {phraseData && (
              <div className="language-guide-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Languages size={20} color="#00C49F" /> Learn {primaryLanguage}
                </h3>
                <div className="phrase-list">
                  <div className="phrase-item">
                    <div className="phrase-text">
                      <span className="phrase-en">Hello</span>
                      <span className="phrase-local">{phraseData.hello}</span>
                    </div>
                    <button className="audio-btn" onClick={() => playAudio(phraseData.hello.split(' (')[0], phraseData.code)} title="Listen">
                      <Volume2 size={18} />
                    </button>
                  </div>
                  <div className="phrase-item">
                    <div className="phrase-text">
                      <span className="phrase-en">Thank you</span>
                      <span className="phrase-local">{phraseData.thankYou}</span>
                    </div>
                    <button className="audio-btn" onClick={() => playAudio(phraseData.thankYou.split(' (')[0], phraseData.code)} title="Listen">
                      <Volume2 size={18} />
                    </button>
                  </div>
                  <div className="phrase-item">
                    <div className="phrase-text">
                      <span className="phrase-en">Welcome</span>
                      <span className="phrase-local">{phraseData.welcome}</span>
                    </div>
                    <button className="audio-btn" onClick={() => playAudio(phraseData.welcome.split(' (')[0], phraseData.code)} title="Listen">
                      <Volume2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Time Zone Widget */}
            {country.timezones && (
              <TimeZoneWidget timezones={country.timezones} />
            )}
            
            {/* Currency Converter Widget */}
            {currencyCode && (
              <CurrencyConverter baseCurrencyCode={currencyCode} baseCurrencyName={currencyName} />
            )}
          </div>
            
          <FoodExplorer countryName={country.name.common} />

          {country.borders && country.borders.length > 0 && (
            <div className="borders">
              <span className="borders-title">Border Countries:</span>
              <div className="borders-list">
                {country.borders.map(border => (
                  <Link key={border} to={`/country/${border}`} className="border-btn">
                    {border}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {tourismInfo && (
            <div className="tourism-section">
              <h2 className="tourism-title">
                <Camera size={24} /> 
                {tourismInfo.title.includes('Tourism in') ? 'Tourism Spotlight' : `About ${country.name?.common}`}
              </h2>
              <div className="tourism-content">
                {tourismInfo.thumbnail?.source && (
                  <img 
                    src={tourismInfo.thumbnail.source} 
                    alt={tourismInfo.title} 
                    className="tourism-image"
                  />
                )}
                
                <div className="tourism-text-container">
                  <p className="tourism-text">{tourismInfo.extract}</p>
                  
                  <div className="tourist-places">
                    <h3>Top Destinations in {country.name?.common}</h3>
                    <ol className="places-list">
                      {touristPlaces.map((place, index) => (
                        <li key={index} className="place-item">
                          <div className="place-header">
                            <strong>{place.name}</strong>
                            <span className="place-distance"><MapPin size={14}/> {place.distance}</span>
                          </div>
                          <p className="place-desc">{place.desc}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CountryDetails;