import { Animated } from 'react-native';
import React, { FC } from 'react';
import CardWrap from './CardWrap';
import { InfoRow } from '../ui';
import Divider from './Divider';
import { LINKS, openLink, rs } from '../../utils';
import { DescriptionIcon, ShieldIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  enterAnim: Animated.Value;
}

const LegalCard: FC<Props> = ({ enterAnim }) => {
  const { Colors } = useTheme();

  return (
    <CardWrap enterAnim={enterAnim}>
      <InfoRow
        icon={<ShieldIcon s={rs.font(17)} c={Colors.gold} />}
        label="Privacy Policy"
        onPress={() =>
          openLink(LINKS.PRIVACY_POLICY, {
            alertMessage:
              'Could not open the Privacy Policy. Please try again later.',
          })
        }
      />
      <Divider />
      <InfoRow
        icon={<DescriptionIcon s={rs.font(17)} c={Colors.gold} />}
        label="Terms and Conditions"
        onPress={() =>
          openLink(LINKS.TERMS_CONDITIONS, {
            alertMessage:
              'Could not open the Terms & Conditions. Please try again later.',
          })
        }
      />
    </CardWrap>
  );
};

export default LegalCard;
