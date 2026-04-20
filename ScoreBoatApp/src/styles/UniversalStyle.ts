import { StyleSheet } from 'react-native';
import { rs } from '../utils';
import { Colors } from '../constants';

export const universalStyles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scollCon: {
    flexGrow: 1,
    paddingHorizontal: rs.wp(2),
    paddingTop: rs.verticalScale(52),
  },
  viewCon: {
    paddingHorizontal: rs.wp(2),
    paddingTop: rs.verticalScale(52),
  },
  paddingHorizontal: { paddingHorizontal: rs.wp(2) },
  navbar: {
    justifyContent: 'space-between',
    paddingHorizontal: rs.wp(2),
    paddingTop: rs.verticalScale(52),
  },
  navBerText: {
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: rs.wp(2),
    paddingBottom: rs.verticalScale(60),
    paddingTop: rs.verticalScale(8),
  },
  mrTop: { marginTop: rs.verticalScale(8) },
  marginUniTop: {
    marginTop: rs.verticalScale(16),
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overFlow: {
    overflow: 'hidden',
  },
  screen: {
    flex: 1,
    backgroundColor: Colors.bgDeep,
  },
  iconTextCon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rs.scale(5),
  },
  hint: {
    marginTop: rs.verticalScale(10),
    alignSelf: 'flex-end',
  },
  mrBottom: { marginBottom: rs.verticalScale(5) },
  textCenter: {
    alignItems: 'center',
  },
  loaderMarginBottom: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: rs.verticalScale(150),
  },
});

export const SHADOW_BASE = {
  shadowOffset: { width: 0, height: 0 },
} as const;
