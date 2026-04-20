import { Component, ErrorInfo, ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { rs } from '../utils';
import { AppColors, Fonts } from '../constants';

interface Props {
  children: ReactNode;
  Colors: AppColors;
  fallback?: (err: Error, reset: () => void) => React.ReactNode;
}
interface State {
  error: Error | null;
}

class AppErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(e: Error): State {
    return { error: e };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    // Sentry.captureException(error);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    const { children, fallback, Colors } = this.props;

    const styles = getStyles(Colors);

    if (!error) return children;
    if (fallback) return fallback(error, this.reset);
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.msg}>{error.message}</Text>
        <TouchableOpacity style={styles.btn} onPress={this.reset}>
          <Text style={styles.btnTxt}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const getStyles = (Colors: AppColors) =>
  StyleSheet.create({
    wrap: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: rs.moderateScale(24),
      backgroundColor: Colors.bgDarkBlue,
    },
    title: {
      fontSize: rs.font(20),
      fontFamily: Fonts.SemiBold,
      color: Colors.textPrimary,
      marginBottom: rs.moderateScale(8),
    },
    msg: {
      fontSize: rs.font(14),
      color: Colors.textSecondary,
      fontFamily: Fonts.Regular,
      textAlign: 'center',
      marginBottom: rs.moderateScale(24),
    },
    btn: {
      backgroundColor: Colors.flashCardBg,
      paddingHorizontal: rs.moderateScale(24),
      paddingVertical: rs.moderateScale(12),
      borderRadius: rs.scale(8),
    },
    btnTxt: {
      color: Colors.textPrimary,
      fontFamily: Fonts.SemiBold,
    },
  });

export default AppErrorBoundary;
