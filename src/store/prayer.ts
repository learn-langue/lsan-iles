import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Place } from '../domain/prayer';

interface PrayerState {
  /** Lieu choisi (ville de la liste ou position de l'appareil). */
  place: Place | null;
  methodId: string | null;
  setPlace: (p: Place) => void;
  setMethod: (id: string) => void;
}

/** Réglages de l'onglet Prière, gardés sur l'appareil, séparés de la progression. */
export const usePrayer = create<PrayerState>()(
  persist(
    (set) => ({
      place: null,
      methodId: null,
      setPlace: (place) => set({ place }),
      setMethod: (methodId) => set({ methodId }),
    }),
    { name: 'lsan-priere', storage: createJSONStorage(() => localStorage) },
  ),
);
