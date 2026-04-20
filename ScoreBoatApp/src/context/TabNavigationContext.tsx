import { createContext, FC, useCallback, useRef } from 'react';
import { ContextProps, TabNavigationContextValue } from './contsants';
import { TabKey } from '../navigation/BottomTabbar';


export const TabNavigationContext = createContext<TabNavigationContextValue>({
  switchTab: () => {},
  _register: () => {},
});

export const TabNavigationProvider: FC<ContextProps> = ({ children }) => {
  const setterRef = useRef<((tab: TabKey) => void) | null>(null);

  const _register = useCallback((setter: (tab: TabKey) => void) => {
    setterRef.current = setter;
  }, []);

  const switchTab = useCallback((tab: TabKey) => {
    setterRef.current?.(tab);
  }, []);

  return (
    <TabNavigationContext.Provider value={{ switchTab, _register }}>
      {children}
    </TabNavigationContext.Provider>
  );
};
