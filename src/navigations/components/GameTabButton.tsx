import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';
import { Fragment, useCallback, useState } from 'react';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import List from '../../components/List';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { IMAGES } from '../../constants/images';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SelectedGame, useGameStore } from '../../store/gameStore';
import { triggerFullRefresh } from '../../store/refreshStore';

type TabNav = NativeStackNavigationProp<MainStackParamList>;

const GameTabButton = (props: BottomTabBarButtonProps) => {
  const navigation = useNavigation<TabNav>();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { selectedGame, setSelectedGame } = useGameStore();

  // Navigation state'den Game tab'ın seçili olup olmadığını kontrol et
  const isGameTabFocused = useNavigationState(state => {
    // SilkroadTab içindeki aktif route'u bul
    const currentRoute = state.routes[state.index];
    return currentRoute?.name === 'Game';
  });

  const { accessibilityState, accessibilityLabel, testID, style, children } =
    props;

  const navigateToGame = useCallback(
    (game: SelectedGame) => {
      switch (game) {
        case 'Market':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'Market' },
          });
          break;
        case 'MineRift':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'MineRift' },
          });
          break;
        case 'MergeFall':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'MergeFall' },
          });
          break;
        case 'PVPArena':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'PVPArena' },
          });
          break;
        default:
          // "Game" seçiliyse menüyü aç
          setOpen(true);
          break;
      }
    },
    [navigation],
  );

  const handlePress = useCallback(() => {
    console.debug('[GameTabButton] handlePress:', {
      selectedGame,
      isGameTabFocused,
    });

    // Eğer seçili oyun "Game" ise menüyü aç, değilse direkt o oyuna git
    if (selectedGame === 'Game') {
      setOpen(true);
    } else {
      // Eğer zaten Game tab aktifse, sadece sayfayı refresh et
      if (isGameTabFocused) {
        console.debug('[GameTabButton] Triggering refresh for:', selectedGame);
        triggerFullRefresh(selectedGame);
        // Zaten bu sayfadayız, navigate etmeye gerek yok
        return;
      }
      // Farklı tab'dan geliyorsak navigate et
      navigateToGame(selectedGame);
    }
  }, [selectedGame, navigateToGame, isGameTabFocused]);

  const handleLongPress = useCallback(() => {
    // Basılı tutulunca her zaman menüyü aç
    setOpen(true);
  }, []);

  const handleSelectGame = useCallback(
    (game: SelectedGame) => {
      setSelectedGame(game);
      setOpen(false);
      navigateToGame(game);
    },
    [setSelectedGame, navigateToGame],
  );

  const items = React.useMemo(
    () => [
      {
        name: 'Market',
        icon: IMAGES.minerift,
        onPress: () => handleSelectGame('Market'),
      },
      {
        name: 'PVP Arena',
        icon: IMAGES.minerift,
        onPress: () => handleSelectGame('PVPArena'),
      },
      {
        name: 'Mine Rift',
        icon: IMAGES.minerift,
        onPress: () => handleSelectGame('MineRift'),
      },
      {
        name: 'Merge Fall',
        icon: IMAGES.minerift,
        onPress: () => handleSelectGame('MergeFall'),
      },
    ],
    [handleSelectGame],
  );

  return (
    <Fragment>
      <Pressable
        accessibilityState={accessibilityState}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        onPress={handlePress}
        onLongPress={handleLongPress}
        delayLongPress={400}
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
              <List items={items} />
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
