import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';
import { Fragment, useMemo, useState } from 'react';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import List from '../../components/List';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { IMAGES } from '../../constants/images';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabNav = NativeStackNavigationProp<MainStackParamList>;

const GameTabButton = (props: BottomTabBarButtonProps) => {
  const navigation = useNavigation<TabNav>();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  const {
    accessibilityState,
    accessibilityLabel,
    onLongPress,
    testID,
    style, // tab bar'ın verdiği style'ı da ekleyelim
    children,
  } = props;

  const items = React.useMemo(
    () => [
      {
        name: 'Market',
        icon: IMAGES.minerift,
        onPress: () => {
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'Market' },
          });
        },
      },
      {
        name: 'FightArena',
        icon: IMAGES.minerift,
        onPress: () => {
          navigation.navigate('MineRift');
        },
      },
      {
        name: 'MineRift',
        icon: IMAGES.minerift,
        onPress: () => {
          navigation.navigate('MineRift');
        },
      },
      {
        name: 'MergeFall',
        icon: IMAGES.minerift,
        onPress: () => {
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'MergeFall' },
          });
        },
      },
    ],
    [navigation],
  );

  return (
    <Fragment>
      <Pressable
        accessibilityState={accessibilityState}
        accessibilityLabel={accessibilityLabel}
        onLongPress={onLongPress}
        testID={testID}
        onPress={() => setOpen(true)} // ikon tıklanınca menü aç
        style={style}
      >
        {children}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        {/* backdrop: tüm alanı kaplasın; tıklayınca kapansın */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          {/* Menüyü absolute pozisyonla sabitliyoruz */}
          <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
            <View
              style={[
                styles.menuContainer,
                {
                  bottom:
                    verticalScale(78) +
                    (insets.bottom === 0 ? verticalScale(15) : 0),
                },
              ]}
            >
              <List
                items={items.map(it => ({
                  ...it,
                  onPress: () => {
                    setOpen(false);
                    it.onPress();
                  },
                }))}
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </Fragment>
  );
};

export default GameTabButton;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
  },
  menuContainer: {
    position: 'absolute',
    right: horizontalScale(8),
  },
});
