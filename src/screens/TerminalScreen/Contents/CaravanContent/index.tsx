import React from 'react';
import { View } from 'react-native';
import CaravanPlaceholder from './components/CaravanPlaceholder';
import { useCaravanContentModel } from './hooks/useCaravanContentModel';

const CaravanContent = () => {
  const model = useCaravanContentModel();

  return (
    <View style={{ flex: 1 }}>
      <CaravanPlaceholder title={model.title} description={model.description} />
    </View>
  );
};

export default React.memo(CaravanContent);
