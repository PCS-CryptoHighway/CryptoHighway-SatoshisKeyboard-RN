// src/screens/Profiles/AccountInfoScreen/EditAvatar.tsx
import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import Edit from '../../../assets/icons/edit.svg';

interface EditAvatarProps {
  avatarUri?: string;
  onEdit?: () => void;
}

const DEFAULT_AVATAR = 'https://i.pravatar.cc/100?img=3';

const EditAvatar: React.FC<EditAvatarProps> = ({ avatarUri, onEdit }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <Image
        source={{ uri: avatarUri || DEFAULT_AVATAR }}
        style={styles.avatar}
      />

      {/* Edit Button */}
      <TouchableOpacity
        onPress={onEdit}
        style={[
          styles.editButton,
          {
            backgroundColor: theme.colors.text.muted2,
          },
        ]}
        activeOpacity={0.7}
      >
        <Edit
          width={horizontalScale(6)}
          height={horizontalScale(6)}
          fill={theme.colors.surfaceVariant}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    position: 'relative',
  },
  avatar: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    borderRadius: horizontalScale(30),
    backgroundColor: '#D9D9D9',
  },
  editButton: {
    position: 'absolute',
    bottom: verticalScale(5),
    right: horizontalScale(5),
    width: horizontalScale(12),
    height: horizontalScale(12),
    borderRadius: horizontalScale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default EditAvatar;
