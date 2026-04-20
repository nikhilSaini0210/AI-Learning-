import { Animated, Switch } from 'react-native';
import React, { FC, useState } from 'react';
import CardWrap from './CardWrap';
import { InfoRow } from '../ui';
import Divider from './Divider';
import { rs } from '../../utils';
import { GlobeIcon, MoonIcon, RefreshIcon, SunIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';
import { useSettingsStore } from '../../store';

interface Props {
  enterAnim: Animated.Value;
}

const SettingsCard: FC<Props> = ({ enterAnim }) => {
  const [notifs, setNotifs] = useState(true);
  const resetSettings = useSettingsStore(s => s.resetSettings);
  const { Colors, isDark, setTheme } = useTheme();

  const toggleTheme = (value: boolean) => {
    setTheme(value ? 'dark' : 'light');
  };

  const onResetSettings = () => {
    resetSettings();
  };

  return (
    <CardWrap enterAnim={enterAnim}>
      {/* <InfoRow
        icon={<Notification s={rs.font(17)} c={Colors.gold} />}
        label="Notifications"
        right={
          <Switch
            value={notifs}
            onValueChange={setNotifs}
            trackColor={{ false: Colors.tabBorder, true: Colors.goldDim }}
            thumbColor={notifs ? Colors.gold : Colors.textMuted}
          />
        }
      />
      <Divider /> */}
      <InfoRow
        icon={
          isDark ? (
            <MoonIcon s={rs.font(17)} c={Colors.gold} />
          ) : (
            <SunIcon s={rs.font(17)} c={Colors.gold} />
          )
        }
        label={isDark ? 'Dark Mode' : 'Light Mode'}
        right={
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: Colors.tabBorder, true: Colors.goldDim }}
            thumbColor={isDark ? Colors.gold : Colors.textMuted}
          />
        }
      />
      <Divider />
      <InfoRow
        icon={<GlobeIcon s={rs.font(17)} c={Colors.gold} />}
        label="Language"
        value="English"
        onPress={() => {}}
      />
      <Divider />
      
      <InfoRow
        icon={<RefreshIcon s={rs.font(17)} c={Colors.gold} />}
        label="Reset Settings"
        onPress={onResetSettings}
      />
    </CardWrap>
  );
};

export default SettingsCard;
