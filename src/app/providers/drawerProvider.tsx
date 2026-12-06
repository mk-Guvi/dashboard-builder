"use client";

import ZtDrawer, { ZtDrawerPropsT } from "@/components/zt-components/ZtDrawer";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";

interface DrawerProviderProps {
  children: React.ReactNode;
}

const initialState: ZtDrawerPropsT = {
  content: <></>,
  open: false,
  onClose: () => {},
};
interface DrawerContextI {
  handleState: (payload: Partial<ZtDrawerPropsT>) => void;
  clearState: () => void;
}
export const DrawerContext = createContext<DrawerContextI>({
  handleState: () => {},
  clearState: () => {},
});

const DrawerProvider: React.FC<DrawerProviderProps> = ({ children }) => {
  const [state, setState] = useState<ZtDrawerPropsT>(initialState);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleState = useCallback((payload: Partial<ZtDrawerPropsT>) => {
    setState((prev) => ({ ...prev, ...payload }));
  }, []);

  const clearState = useCallback(() => {
    handleState({open:false})
  }, []);

  const contextValue = useMemo(
    () => ({
      ...state,
      handleState,
      clearState,
    }),
    [state, handleState, clearState]
  );

  return (
    <DrawerContext.Provider value={contextValue}>
      {children}
      {isMounted ? <ZtDrawer {...state} onClose={clearState} /> : null}
    </DrawerContext.Provider>
  );
};

export const useDrawer = () => {
  const context = useContext(DrawerContext);
  if (!context) {
    throw new Error("useDrawer must be used within the DrawerProvider");
  }
  return context;
};

export default DrawerProvider;
