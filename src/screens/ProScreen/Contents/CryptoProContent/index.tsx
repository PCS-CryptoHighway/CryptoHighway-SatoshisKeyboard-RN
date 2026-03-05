import React from 'react';
import { View } from 'react-native';
import { useCryptoProContentModel } from './hooks/useCryptoProContentModel';
import CryptoProPlaceholder from './components/CryptoProPlaceholder';

const CryptoProContent = () => {
  const model = useCryptoProContentModel();

  return (
    <View style={{ flex: 1 }}>
      <CryptoProPlaceholder title={model.title} description={model.description} />
    </View>
  );
};

export default React.memo(CryptoProContent);
