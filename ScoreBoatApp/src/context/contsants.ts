import { ReactNode } from 'react';
import { TabKey } from '../navigation/BottomTabbar';

export interface ContextProps {
  children: ReactNode;
}

export interface TabNavigationContextValue {
  switchTab: (tab: TabKey) => void;
  _register: (setter: (tab: TabKey) => void) => void;
}

export interface TabScreenProps {
  switchTab: (tab: TabKey) => void;
}
