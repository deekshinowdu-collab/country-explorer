export default function RegionFilter({ setRegion }) {
  return (
    <select onChange={(e) => setRegion(e.target.value)}>
      <option value="">All</option>
      <option value="Asia">Asia</option>
      <option value="Europe">Europe</option>
      <option value="Africa">Africa</option>
      <option value="Americas">Americas</option>
    </select>
  );
}