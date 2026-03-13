import { createContext, useContext } from 'react';

const RequestAcceptContext = createContext<((requestId: string) => void) | null>(null);

export const useRequestAccept = () => {
  const context = useContext(RequestAcceptContext);
  if (!context) {
    throw new Error('useRequestAccept must be used within RequestAcceptProvider');
  }
  return context;
};

export { RequestAcceptContext };