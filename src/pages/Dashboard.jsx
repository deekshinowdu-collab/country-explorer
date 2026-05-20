import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [populationData, setPopulationData] = useState([]);
  const [regionData, setRegionData] = useState([]);

  // Colors for the Pie Chart
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28DFF', '#FF6666'];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('https://restcountries.com/v3.1/all?fields=name,population,region');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();

        // Process data for Population Bar Chart (Top 10)
        const sortedByPop = [...data].sort((a, b) => b.population - a.population);
        const top10Pop = sortedByPop.slice(0, 10).map((country) => ({
          name: country.name.common,
          population: country.population,
        }));
        setPopulationData(top10Pop);

        // Process data for Region Pie Chart
        const regionCounts = data.reduce((acc, country) => {
          const region = country.region || 'Unknown';
          acc[region] = (acc[region] || 0) + 1;
          return acc;
        }, {});

        const regionArray = Object.keys(regionCounts).map((key) => ({
          name: key,
          value: regionCounts[key],
        })).sort((a, b) => b.value - a.value); // Sort for better visualization

        setRegionData(regionArray);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip" style={{ backgroundColor: 'var(--card-bg)', padding: '10px', border: '1px solid var(--input-color)', borderRadius: '8px' }}>
          <p className="label" style={{ fontWeight: 'bold', marginBottom: '5px' }}>{`${label}`}</p>
          <p className="intro">{`${payload[0].name}: ${payload[0].value.toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  if (loading) return <div className="loading">Loading Statistics...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="container dashboard-container">
      <div className="dashboard-header">
        <h2>Global Statistics Dashboard</h2>
        <p>Explore data visualizations of countries worldwide.</p>
      </div>

      <div className="charts-grid">
        {/* Population Bar Chart */}
        <div className="chart-card">
          <h3>Top 10 Most Populated Countries</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={populationData}
                margin={{ top: 20, right: 30, left: 40, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  tick={{ fill: 'var(--foreground)' }} 
                  interval={0}
                  height={80}
                />
                <YAxis 
                  tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                  tick={{ fill: 'var(--foreground)' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="population" name="Population" fill="#8884d8" radius={[4, 4, 0, 0]}>
                  {
                    populationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))
                  }
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Region Distribution Pie Chart */}
        <div className="chart-card">
          <h3>Country Distribution by Region</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
