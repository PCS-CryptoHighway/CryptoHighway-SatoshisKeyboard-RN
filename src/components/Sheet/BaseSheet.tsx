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
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  header: {},
  body: {},
  footer: {},
});
