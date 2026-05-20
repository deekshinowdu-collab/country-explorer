import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function MapView({ latlng, name }) {
  if (!latlng) return null;

  return (
    <MapContainer center={latlng} zoom={5} style={{ height: "300px" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={latlng}>
        <Popup>{name}</Popup>
      </Marker>
    </MapContainer>
  );
}