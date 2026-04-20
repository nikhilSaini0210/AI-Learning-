import React, { FC } from 'react';
import MainNavigator from './MainNavigator';
import { TabNavigationProvider } from '../context';

const MainNavigatorWrapper: FC = () => {
  return (
    <TabNavigationProvider>
      <MainNavigator />
    </TabNavigationProvider>
  );
};

export default MainNavigatorWrapper;
