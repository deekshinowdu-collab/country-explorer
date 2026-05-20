import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const TimeZoneWidget = ({ timezones }) => {
  const [countryTime, setCountryTime] = useState(null);
  const [diffString, setDiffString] = useState("");
  
  const primaryTimezone = timezones && timezones.length > 0 ? timezones[0] : null;

  useEffect(() => {
    if (!primaryTimezone) return;

    // Parse UTC string (e.g. "UTC+01:00", "UTC-05:00", or just "UTC")
    let offsetHours = 0;
    let offsetMinutes = 0;
    
    if (primaryTimezone !== "UTC") {
      const match = primaryTimezone.match(/UTC([+-])(\d{2}):(\d{2})/);
      if (match) {
        const sign = match[1] === '+' ? 1 : -1;
        offsetHours = parseInt(match[2], 10) * sign;
        offsetMinutes = parseInt(match[3], 10) * sign;
      }
    }

    const calculateTime = () => {
      const now = new Date();
      // Get UTC time in milliseconds
      const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
      
      // Apply the country's offset
      const countryOffsetMs = (offsetHours * 3600000) + (offsetMinutes * 60000);
      const targetDate = new Date(utcTime + countryOffsetMs);
      
      setCountryTime(targetDate);

      // Calculate difference from local time
      const localOffsetMs = -now.getTimezoneOffset() * 60000;
      const diffMs = countryOffsetMs - localOffsetMs;
      
      const diffHoursTotal = diffMs / 3600000;
      
      if (diffHoursTotal === 0) {
        setDiffString("Same time as your local time");
      } else if (diffHoursTotal > 0) {
        const h = Math.floor(diffHoursTotal);
        const m = Math.round((diffHoursTotal - h) * 60);
        const minStr = m > 0 ? ` and ${m} minutes` : '';
        setDiffString(`${h} hour${h !== 1 ? 's' : ''}${minStr} ahead of you`);
      } else {
        const h = Math.floor(Math.abs(diffHoursTotal));
        const m = Math.round((Math.abs(diffHoursTotal) - h) * 60);
        const minStr = m > 0 ? ` and ${m} minutes` : '';
        setDiffString(`${h} hour${h !== 1 ? 's' : ''}${minStr} behind you`);
      }
    };

    calculateTime(); // Initial run
    const intervalId = setInterval(calculateTime, 1000); // Update every second

    return () => clearInterval(intervalId); // Cleanup
  }, [primaryTimezone]);

  if (!primaryTimezone || !countryTime) return null;

  return (
    <div className="timezone-card">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 700 }}>
        <Clock size={20} color="#00C49F" /> Current Local Time
      </h3>
      
      <div className="timezone-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="live-clock">
          {countryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
        </div>
        
        <div className="timezone-info" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '1rem' }}>
          <span className="utc-badge">{primaryTimezone}</span>
          <p className="time-diff">{diffString}</p>
        </div>
      </div>
    </div>
  );
};

export default TimeZoneWidget;
