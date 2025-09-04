import React from 'react';
import { View } from 'react-native';

const Spacer: React.FC<{ height?: number; width?: number }> = ({
  height,
  width,
}) => {
  return <View style={{ height, width }} />;
};

export default Spacer;
