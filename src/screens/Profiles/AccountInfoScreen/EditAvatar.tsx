// src/screens/Profiles/AccountInfoScreen/EditAvatar.tsx
import React, { useCallback } from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import Edit from '../../../assets/icons/edit.svg';
import { AvatarSelectBody } from './AvatarSelectBody';
import { SheetAPI } from '../../../store/sheetStore';
import { useProfile } from '../../../hook/profile/profile.hook';

const EditAvatar = () => {
  const r = useRenk();
  const styles = useStyles();
  const initialAvatarUrl = useProfile().data?.avatarUrl ?? '';

  const handleEditAvatar = useCallback(() => {
    SheetAPI.open(
      'custom',
      {
        render: id => <AvatarSelectBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['65%', '95%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
        enableDynamicSizing: false,
      },
    );
  }, []);

  return (
    <View style={styles.container}>
      <Image source={{ uri: initialAvatarUrl }} style={styles.avatar} />

      <TouchableOpacity
        onPress={handleEditAvatar}
        style={[
          styles.editButton,
          {
            backgroundColor: r('soluk', K.textMutedDark2),
          },
        ]}
        activeOpacity={0.7}
      >
        <Edit
          width={horizontalScale(6)}
          height={horizontalScale(6)}
          fill={r('zemin', K.surfaceDark4)}
        />
      </TouchableOpacity>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    position: 'relative',
  },
  avatar: {
    width: horizontalScale(60),
    height: horizontalScale(60),
    borderRadius: horizontalScale(30),
    backgroundColor: r('girdi', K.hD9D9D9),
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
}));

export default EditAvatar;
