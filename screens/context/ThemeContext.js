import { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const deviceColorScheme = useColorScheme(); // light or dark from OS
  const [themePreference, setThemePreference] = useState('auto'); // 'light', 'dark', 'auto'

  useEffect(() => {
    const loadPreference = async () => {
      const saved = await AsyncStorage.getItem('themePreference');
      if (saved) {
        setThemePreference(saved);
      }
    };
    loadPreference();
  }, []);

  const setPreference = async (preference) => {
    setThemePreference(preference);
    await AsyncStorage.setItem('themePreference', preference);
  };

  // Determine effective theme
  const isDark =
    themePreference === 'dark'
      ? true
      : themePreference === 'light'
      ? false
      : deviceColorScheme === 'dark';

  const theme = {
    isDark,
    colors: isDark
      ? { bg: '#121212', text: '#ffffff', card: '#1e1e1e' }
      : { bg: '#ffffff', text: '#000000', card: '#f0f0f0' },
  };

  return (
    <ThemeContext.Provider value={{ theme, themePreference, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
