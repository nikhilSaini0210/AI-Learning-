import { StyleSheet, Text, View } from 'react-native';
import React, { FC, useMemo } from 'react';
import { rs } from '../../utils';
import { AppColors, Fonts } from '../../constants';
import { KeywordPills } from '../bookmarks';
import { universalStyles } from '../../styles';
import { TagIcon } from '../../assets/icons';
import { useTheme } from '../../hooks';

interface Props {
  keywords: string[];
}

const KeyWords: FC<Props> = ({ keywords }) => {
  const { Colors } = useTheme();
  const styles = useMemo(() => getStyles(Colors), [Colors]);

  return (
    <>
      <View style={universalStyles.iconTextCon}>
        <TagIcon s={rs.font(13)} />
        <Text style={styles.keyWordLabel}>Keywords</Text>
      </View>
      <KeywordPills keywords={keywords} />
    </>
  );
};

export default KeyWords;

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    keyWordLabel: {
      fontSize: rs.font(13),
      fontFamily: Fonts.SemiBold,
      color: Colors.textSecondary,
    },
  });
