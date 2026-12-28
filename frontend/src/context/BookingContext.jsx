import React, { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'quickfixhub_booking_state';

const EMPTY_STATE = {
  category: '',
  pincode: '',
  providers: [],
  selectedProvider: null,
};

function loadInitialState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY_STATE, ...JSON.parse(raw) } : EMPTY_STATE;
  } catch {
    return EMPTY_STATE;
  }
}

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookingState, setBookingState] = useState(loadInitialState);

  const updateBooking = (partial) => {
    setBookingState((prev) => {
      const next = { ...prev, ...partial };
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const resetBooking = () => {
    setBookingState(EMPTY_STATE);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <BookingContext.Provider value={{ bookingState, updateBooking, resetBooking }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}
