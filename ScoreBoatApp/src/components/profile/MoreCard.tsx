import { Animated } from 'react-native';
import React, { FC } from 'react';
import CardWrap from './CardWrap';
import { InfoRow } from '../ui';
import Divider from './Divider';
import { LINKS, openLink, rs } from '../../utils';
import { AboutIcon, BlogIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  enterAnim: Animated.Value;
}

const MoreCard: FC<Props> = ({ enterAnim }) => {
  const { Colors } = useTheme();

  return (
    <CardWrap enterAnim={enterAnim}>
      <InfoRow
        icon={<BlogIcon s={rs.font(17)} c={Colors.gold} />}
        label="Blogs"
        onPress={() =>
          openLink(LINKS.BLOG, {
            alertMessage:
              'Could not open the Blog. Please try again later.',
          })
        }
      />
      <Divider />
      <InfoRow
        icon={<AboutIcon s={rs.font(17)} c={Colors.gold} />}
        label="About us"
        onPress={() =>
          openLink(LINKS.ABOUT_US, {
            alertMessage:
              'Could not open the About us. Please try again later.',
          })
        }
      />
    </CardWrap>
  );
};

export default MoreCard;
