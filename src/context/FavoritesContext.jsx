import { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('country-explorer-favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('country-explorer-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (countryCode, countryName) => {
    if (favorites.includes(countryCode)) {
      setFavorites(favorites.filter(code => code !== countryCode));
      toast(`Removed ${countryName} from favorites`, { icon: '💔' });
    } else {
      setFavorites([...favorites, countryCode]);
      toast.success(`Added ${countryName} to favorites!`, { icon: '❤️' });
    }
  };

  const isFavorite = (countryCode) => {
    return favorites.includes(countryCode);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};
