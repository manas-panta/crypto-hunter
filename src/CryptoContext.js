import React, { createContext, useState, useContext, useEffect } from "react";

const Crypto = createContext();

const CryptoContext = ({ children }) => {
  const [currency, setCurrency] = useState("INR");   // example state
  const[symbol, setSymbol] = useState("₹");
  
  useEffect(() =>{
    if (currency === "INR") setSymbol("₹");
    else if (currency === "USD") setSymbol("$");
  })
  return (
    <Crypto.Provider value={{ currency,symbol, setCurrency, }}>
      {children}
    </Crypto.Provider>
  );
};

// custom hook for easy access
export const CryptoState = () => {
  return useContext(Crypto);
};

export default CryptoContext;
