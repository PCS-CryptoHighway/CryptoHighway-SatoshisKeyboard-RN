import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types'; // MainStackParamList import ettiğine emin ol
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

  const isGameTabFocused = useNavigationState(state => {
    const currentRoute = state.routes[state.index];
    return currentRoute?.name === 'Game';
  });

  const { accessibilityState, accessibilityLabel, testID, style, children } =
    props;

  const navigateToGame = useCallback(
    (game: SelectedGame) => {
      switch (game) {
        case 'MineRift':
          navigation.navigate('MineRift');
          break;

        case 'Market':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'Market' },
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

        case 'LFA':
          navigation.navigate('SilkroadTab', {
            screen: 'Game',
            params: { screen: 'LFA' },
          });
          break;

        default:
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

    if (selectedGame === 'Game') {
      setOpen(true);
    } else {
      if (selectedGame === 'MineRift') {
        navigateToGame(selectedGame);
        return;
      }

      if (isGameTabFocused) {
        console.debug('[GameTabButton] Triggering refresh for:', selectedGame);
        triggerFullRefresh(selectedGame);
        return;
      }
      navigateToGame(selectedGame);
    }
  }, [selectedGame, navigateToGame, isGameTabFocused]);

  const handleLongPress = useCallback(() => {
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
      {
        name: 'LFA',
        icon: IMAGES.lfa,
        onPress: () => handleSelectGame('LFA'),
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
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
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
