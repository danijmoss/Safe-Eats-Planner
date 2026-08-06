import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AllergenKey } from '@/data/restaurants';

interface AllergiesContextType {
  myAllergies: Set<AllergenKey>;
  toggleAllergy: (key: AllergenKey) => void;
}

const AllergiesContext = createContext<AllergiesContextType>({
  myAllergies: new Set(),
  toggleAllergy: () => {},
});

const STORAGE_KEY = 'safeeats_my_allergies';

export function AllergiesProvider({ children }: { children: React.ReactNode }) {
  const [myAllergies, setMyAllergies] = useState<Set<AllergenKey>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val) {
        try {
          setMyAllergies(new Set(JSON.parse(val) as AllergenKey[]));
        } catch {}
      }
    });
  }, []);

  const toggleAllergy = (key: AllergenKey) => {
    setMyAllergies((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  return (
    <AllergiesContext.Provider value={{ myAllergies, toggleAllergy }}>
      {children}
    </AllergiesContext.Provider>
  );
}

export function useAllergies() {
  return useContext(AllergiesContext);
}
