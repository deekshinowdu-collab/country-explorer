import { Utensils } from 'lucide-react';

const culinaryData = {
  'Italy': [
    { name: 'Pizza Margherita', desc: 'A typical Neapolitan pizza, made with San Marzano tomatoes, mozzarella cheese, fresh basil, salt, and extra-virgin olive oil.', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80' },
    { name: 'Pasta Carbonara', desc: 'A classic Roman pasta dish made with egg, hard cheese, cured pork, and black pepper.', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=600&q=80' }
  ],
  'Japan': [
    { name: 'Sushi', desc: 'Vinegared rice usually with some sugar and salt, accompanying a variety of ingredients, such as seafood, often raw, and vegetables.', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80' },
    { name: 'Ramen', desc: 'A Japanese noodle soup dish consisting of Chinese-style wheat noodles served in a meat or fish-based broth, often flavored with soy sauce or miso.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80' }
  ],
  'Mexico': [
    { name: 'Tacos', desc: 'A traditional Mexican dish consisting of a small hand-sized corn or wheat tortilla topped with a filling.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80' },
    { name: 'Guacamole', desc: 'An avocado-based dip, spread, or salad first developed in Mexico.', image: 'https://images.unsplash.com/photo-1596645318182-d28c8942b083?w=600&q=80' }
  ],
  'India': [
    { name: 'Butter Chicken', desc: 'A curry of chicken in a spiced tomato, butter and cream sauce.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&q=80' },
    { name: 'Samosa', desc: 'A fried or baked pastry with a savory filling, including ingredients such as spiced potatoes, onions, peas.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80' }
  ],
  'France': [
    { name: 'Croissant', desc: 'A buttery, flaky, viennoiserie pastry of Austrian origin, named for its historical crescent shape.', image: 'https://images.unsplash.com/photo-1555507036-ab1f40ce88cb?w=600&q=80' },
    { name: 'Macarons', desc: 'A sweet meringue-based confection made with egg white, icing sugar, granulated sugar, almond meal, and food coloring.', image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=600&q=80' }
  ],
  'United States': [
    { name: 'Hamburger', desc: 'A sandwich consisting of one or more cooked patties of ground meat, usually beef, placed inside a sliced bread roll or bun.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80' },
    { name: 'Apple Pie', desc: 'A pie in which the principal filling ingredient is apple, often served with whipped cream or ice cream.', image: 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a9?w=600&q=80' }
  ],
  'Brazil': [
    { name: 'Feijoada', desc: 'A stew of beans with beef and pork, which is a typical Portuguese dish. Feijoada is considered the national dish of Brazil.', image: 'https://images.unsplash.com/photo-1582236746889-ab9964e56ba2?w=600&q=80' }
  ]
};

const FoodExplorer = ({ countryName }) => {
  const foods = culinaryData[countryName];

  if (!foods || foods.length === 0) {
    return null; // Gracefully hide if no data for this country
  }

  return (
    <div className="food-explorer-section" style={{ marginTop: '3rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '1.8rem', fontWeight: 800 }}>
        <Utensils size={28} color="#00C49F" /> Culinary Delights of {countryName}
      </h3>
      <div className="food-explorer-grid">
        {foods.map((food, index) => (
          <div key={index} className="food-card">
            <div className="food-image-wrapper">
              <img src={food.image} alt={food.name} className="food-image" loading="lazy" />
            </div>
            <div className="food-info">
              <h4 className="food-name">{food.name}</h4>
              <p className="food-desc">{food.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FoodExplorer;
