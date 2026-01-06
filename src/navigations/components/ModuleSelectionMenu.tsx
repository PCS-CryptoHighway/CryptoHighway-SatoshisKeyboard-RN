// src/navigations/components/ModuleSelectionMenu.tsx
import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import LockIcon from '../../assets/icons/password.svg';
import {
  useModuleStore,
  getModuleList,
  ModuleId,
  MODULE_REGISTRY,
} from '../../store/moduleStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';

type Props = {
  visible: boolean;
  onClose: () => void;
  tabBarHeight: number;
};

const ModuleSelectionMenu: React.FC<Props> = ({
  visible,
  onClose,
  tabBarHeight,
}) => {
  const { theme } = useTheme();
  // Get the parent stack navigator for LockScreen navigation
  const stackNav =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  // Get the tab navigator - we need to use getParent or navigate through TerminalTab
  const { selectedModule, setSelectedModule } = useModuleStore();

  const moduleList = useMemo(() => getModuleList(), []);

  const handleSelectModule = (moduleId: ModuleId) => {
    const config = MODULE_REGISTRY[moduleId];
    onClose();

    if (config.state === 'locked') {
      stackNav.navigate('LockScreen', {
        title: config.label,
        subtitle: config.lockMessage,
      });
    } else {
      setSelectedModule(moduleId);
      // Navigate to ModuleMain through the TerminalTab nested navigator
      stackNav.navigate('TerminalTab', { screen: 'ModuleMain' });
    }
  };

  const MENU_WIDTH = horizontalScale(220);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* BACKDROP - Closes menu on tap */}
      <Pressable style={styles.backdrop} onPress={onClose} />

      {/* CONTAINER */}
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {/* MENU BUBBLE */}
        <View
          style={[
            styles.menuAnchor,
            {
              bottom: verticalScale(tabBarHeight) + moderateScale(16),
            },
          ]}
        >
          <View
            style={[
              styles.menuContainer,
              {
                width: MENU_WIDTH,
                backgroundColor: COLORS.surfaceDark3,
              },
            ]}
          >
            <View style={styles.listWrap}>
              {moduleList.map((item, index) => (
                <ModuleMenuItem
                  key={index}
                  label={item.label}
                  state={item.state}
                  isSelected={selectedModule === item.id}
                  onPress={() => handleSelectModule(item.id)}
                />
              ))}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default React.memo(ModuleSelectionMenu);

type ModuleMenuItemProps = {
  label: string;
  state: 'active' | 'locked';
  isSelected: boolean;
  onPress: () => void;
};

const ModuleMenuItem: React.FC<ModuleMenuItemProps> = ({
  label,
  state,
  isSelected,
  onPress,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.menuItem,
        { backgroundColor: isSelected ? COLORS.surfaceDark4 : 'transparent' },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[styles.menuItemLabel, { color: theme.colors.onBackground }]}
      >
        {label}
      </Text>

      <View style={styles.statusContainer}>
        {state === 'locked' && (
          <LockIcon
            height={verticalScale(16)}
            width={horizontalScale(12)}
            fill={theme.colors.onBackground}
            style={{ opacity: 0.6 }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  menuAnchor: {
    position: 'absolute',
    alignSelf: 'center',
  },
  menuContainer: {
    borderRadius: moderateScale(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  listWrap: {
    width: '100%',
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(12),
    gap: verticalScale(4),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
  },
  menuItemLabel: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
  statusContainer: {
    marginLeft: 'auto',
  },
});
