import { useState, useEffect } from 'react';
import { Coins, ArrowRightLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const CurrencyConverter = ({ baseCurrencyCode, baseCurrencyName }) => {
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(1);
  const [targetCurrency, setTargetCurrency] = useState('USD');

  useEffect(() => {
    if (!baseCurrencyCode) {
      setLoading(false);
      return;
    }

    const fetchRates = async () => {
      try {
        setLoading(true);
        // Using ExchangeRate-API (free, no key required)
        const response = await fetch(`https://open.er-api.com/v6/latest/${baseCurrencyCode}`);
        if (!response.ok) throw new Error('Failed to fetch exchange rates');
        
        const data = await response.json();
        setRates(data.rates || {});
        
        // If the base currency is USD, set target to EUR by default so it's not converting USD to USD
        if (baseCurrencyCode === 'USD') setTargetCurrency('EUR');
      } catch (err) {
        console.error('Error fetching exchange rates:', err);
        // Don't toast error on every fail, just fail silently to not annoy user
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
  }, [baseCurrencyCode]);

  if (!baseCurrencyCode) return null;
  if (loading) return <div className="converter-card loading-skeleton" style={{ height: '200px', borderRadius: 'var(--radius)', background: 'var(--card-bg)' }}></div>;
  if (Object.keys(rates).length === 0) return null; // Hide if API fails

  const targetRate = rates[targetCurrency];
  const convertedAmount = targetRate ? (amount * targetRate).toFixed(2) : '---';

  const handleAmountChange = (e) => {
    const val = parseFloat(e.target.value);
    setAmount(isNaN(val) ? '' : val);
  };

  return (
    <div className="converter-card">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.2rem', fontWeight: 700 }}>
        <Coins size={20} color="#00C49F" /> Currency Converter
      </h3>
      
      <div className="converter-inputs">
        <div className="input-group">
          <label style={{ display: 'block', fontSize: '0.85rem', opacity: 0.7, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Amount ({baseCurrencyCode})
          </label>
          <div className="input-wrapper">
            <input 
              type="number" 
              min="0" 
              value={amount} 
              onChange={handleAmountChange}
              className="converter-amount-input"
            />
          </div>
        </div>

        <div className="converter-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ArrowRightLeft size={24} color="#00C49F" />
        </div>

        <div className="input-group">
          <label style={{ display: 'block', fontSize: '0.85rem', opacity: 0.7, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Convert To
          </label>
          <select 
            value={targetCurrency} 
            onChange={(e) => setTargetCurrency(e.target.value)}
            className="converter-select-input"
          >
            {Object.keys(rates).map(currency => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="converted-result">
        <span className="result-amount">{convertedAmount}</span>
        <span className="result-currency">{targetCurrency}</span>
      </div>
      <p style={{ fontSize: '0.85rem', opacity: 0.6, textAlign: 'center', marginTop: '1rem', fontStyle: 'italic' }}>
        1 {baseCurrencyCode} = {targetRate?.toFixed(4)} {targetCurrency}
      </p>
    </div>
  );
};

export default CurrencyConverter;
