"use client";

import { useEffect, useState } from "react";

export default function useLocalStorage<T>(
  key: string,
  initialValue: T
) {
  const [value, setValue] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);

      if (stored) {
        setValue(JSON.parse(stored));
      }
    } catch (error) {
      console.error(error);
    }

    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(error);
    }
  }, [key, value, loaded]);

  return [value, setValue] as const;
}