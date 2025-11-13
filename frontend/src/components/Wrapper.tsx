import React, {memo, ReactNode} from 'react';
import {
  View,
  StatusBar,
  ViewStyle,
  ColorValue,
  StatusBarStyle,
  StyleProp,
  StyleSheet,
} from 'react-native';

import {Edges, SafeAreaView} from 'react-native-safe-area-context';
import { colors } from '../helpers';

interface SafeAreaContainerProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  statusBarColor?: ColorValue;
  edges?: Edges;
  barStyleTheme?: StatusBarStyle;
  accessible?: boolean;
}

const Wrapper: React.FC<SafeAreaContainerProps> = ({
  children,
  style,
  statusBarColor,
  edges,
  barStyleTheme,
  accessible = false,
}) => {
  return (
    <SafeAreaView
      accessible={accessible}
      style={[styles.safeArea, {backgroundColor: statusBarColor}]}
      edges={edges ?? ['top', 'left', 'right']}>
      <StatusBar
        barStyle={barStyleTheme ?? 'light-content'}
        backgroundColor={statusBarColor ?? colors.white}
      />
      <View style={[styles.container, style]}>{children}</View>
    </SafeAreaView>
  );
};

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: colors.gray,
  },
});

export default memo(Wrapper);
