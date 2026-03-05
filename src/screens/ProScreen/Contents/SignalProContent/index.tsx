import React from 'react';
import { View } from 'react-native';
import { useSignalProContentModel } from './hooks/useSignalProContentModel';
import SignalProPlaceholder from './components/SignalProPlaceholder';

const SignalProContent = () => {
  const model = useSignalProContentModel();

  return (
    <View style={{ flex: 1 }}>
      <SignalProPlaceholder title={model.title} description={model.description} />
    </View>
  );
};

export default React.memo(SignalProContent);
