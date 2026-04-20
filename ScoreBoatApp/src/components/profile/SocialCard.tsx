import { Animated } from 'react-native';
import React, { FC } from 'react';
import CardWrap from './CardWrap';
import { InfoRow } from '../ui';
import Divider from './Divider';
import { LINKS, openLink, rs } from '../../utils';
import { FacebookIcon, InstaIcon, StarIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  enterAnim: Animated.Value;
}

const SocialCard: FC<Props> = ({ enterAnim }) => {
  const { Colors } = useTheme();

  return (
    <CardWrap enterAnim={enterAnim}>
      <InfoRow
        icon={<StarIcon s={rs.font(17)} c={Colors.gold} />}
        label="Rate ScoreBoat"
        onPress={() =>
          openLink(LINKS.RATE_APP_ANDROID, {
            alertMessage:
              'Could not open the Privacy Policy. Please try again later.',
          })
        }
      />
      <Divider />
      <InfoRow
        icon={<FacebookIcon s={rs.font(17)} c={Colors.facebook} />}
        label="Facebook"
        onPress={() =>
          openLink(LINKS.FACEBOOK, {
            alertMessage:
              'Could not open the Facebook. Please try again later.',
          })
        }
      />
      <Divider />
      <InfoRow
        icon={<InstaIcon s={rs.font(17)} c={Colors.insta} />}
        label="Instagram"
        onPress={() =>
          openLink(LINKS.INSTA, {
            alertMessage:
              'Could not open the Instagram. Please try again later.',
          })
        }
      />
    </CardWrap>
  );
};

export default SocialCard;
