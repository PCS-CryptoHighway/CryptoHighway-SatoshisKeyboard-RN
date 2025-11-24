import React from 'react';
import { View, StyleSheet } from 'react-native';

type BaseSheetProps = {
  header?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
};

export const BaseSheet: React.FC<BaseSheetProps> = ({
  header,
  children,
  footer,
}) => {
  return (
    <View style={styles.container}>
      {header ? <View style={styles.header}>{header}</View> : null}
      <View style={styles.body}>{children}</View>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    width: '100%',
    maxHeight: '100%',
    flexGrow: 1,
  },
  header: {},
  body: {
    flexGrow: 1,
    flex: 1,
    width: '100%',
  },
  footer: {},
});
