import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext<{ userType: string; setUserType: React.Dispatch<React.SetStateAction<string>> }>({
  userType: 'funcionario',
  setUserType: () => {},
});

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userType, setUserType] = useState('funcionario'); // 'funcionario' ou 'admin'

  return (
    <UserContext.Provider value={{ userType, setUserType }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);