import React from 'react';
import { View } from 'react-native';
import { useCaravanProContentModel } from './hooks/useCaravanProContentModel';
import CaravanProPlaceholder from './components/CaravanProPlaceholder';

const CaravanProContent = () => {
  const model = useCaravanProContentModel();

  return (
    <View style={{ flex: 1 }}>
      <CaravanProPlaceholder title={model.title} description={model.description} />
    </View>
  );
};

export default React.memo(CaravanProContent);
