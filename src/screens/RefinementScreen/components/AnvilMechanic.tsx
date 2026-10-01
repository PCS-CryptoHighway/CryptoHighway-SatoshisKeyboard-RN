import React from 'react';
import { View, Image } from 'react-native';
import { useStyles } from '../styles';
import { IMAGES } from '../../../constants/images';

interface Props {
  selectedImage: any | null; // Can be uri or local require
  isProcessing: boolean;
  onSelectedImageError?: () => void;
}

const AnvilMechanic: React.FC<Props> = ({
  selectedImage,
  isProcessing,
  onSelectedImageError,
}) => {
  const styles = useStyles();

  const imageSource =
    typeof selectedImage === 'string' ? { uri: selectedImage } : selectedImage;

  return (
    <View style={styles.anvilArea}>
      <Image
        source={IMAGES.anvil}
        style={[styles.anvilImage, isProcessing && styles.anvilActive]}
        resizeMode="contain"
      />

      {selectedImage && (
        <View style={styles.anvilItem}>
          <Image
            source={imageSource}
            style={styles.anvilItemImage}
            resizeMode="contain"
            onError={onSelectedImageError}
          />
        </View>
      )}
    </View>
  );
};

export default AnvilMechanic;
