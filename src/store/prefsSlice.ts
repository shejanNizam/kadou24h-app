import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { Language } from '@/types/api';

interface PrefsState {
  loaded: boolean;
  language: Language;
  /** The first-launch language screen was completed. */
  onboarded: boolean;
  /** The moto-taxi guide (3 steps before the map) was seen or skipped */
  rideGuideSeen: boolean;
}

const initialState: PrefsState = {
  loaded: false,
  language: Language.fr,
  onboarded: false,
  rideGuideSeen: false,
};

const prefsSlice = createSlice({
  name: 'prefs',
  initialState,
  reducers: {
    prefsLoaded(state, action: PayloadAction<Partial<Omit<PrefsState, 'loaded'>>>) {
      Object.assign(state, action.payload);
      state.loaded = true;
    },
    languageChosen(state, action: PayloadAction<Language>) {
      state.language = action.payload;
      state.onboarded = true;
    },
    rideGuideDone(state) {
      state.rideGuideSeen = true;
    },
  },
});

export const { prefsLoaded, languageChosen, rideGuideDone } = prefsSlice.actions;
export default prefsSlice.reducer;
