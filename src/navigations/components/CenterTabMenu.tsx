// src/navigations/components/CenterTabMenu.tsx
import React, { useMemo, useState } from 'react';
import { PlatformPressable } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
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
import { triggerFullRefresh } from '../../store/refreshStore';
import {
  useModuleStore,
  getModuleList,
  ModuleId,
  MODULE_REGISTRY,
} from '../../store/moduleStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../types';

type Props = React.ComponentProps<typeof PlatformPressable> & {
  routeName: ModuleId;
  tabBarHeight?: number;
};

const CenterTabMenu: React.FC<Props> = ({
  routeName,
  onPress,
  tabBarHeight = 60,
  children,
  style,
  ...rest
}) => {
  const { theme } = useTheme();
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { selectedModule, setSelectedModule } = useModuleStore();
  const [open, setOpen] = useState(false);

  // No need to extract focus/config manually anymore as we use children
  const moduleList = useMemo(() => getModuleList(), []);

  const handleSelectModule = (moduleId: ModuleId) => {
    const config = MODULE_REGISTRY[moduleId];
    setOpen(false);

    if (config.state === 'locked') {
      nav.navigate('LockScreen', {
        title: config.label,
        subtitle: config.lockMessage,
      });
    } else {
      setSelectedModule(moduleId);
    }
  };

  const MENU_WIDTH = horizontalScale(220);
  // Dynamic height based on content

  return (
    <>
      <PlatformPressable
        {...rest}
        onPress={(e: any) => {
          if (routeName === selectedModule) {
            triggerFullRefresh(routeName);
          }
          onPress?.(e);
        }}
        onLongPress={() => setOpen(true)}
        style={[style as ViewStyle, styles.centerItem]}
        hitSlop={8}
      >
        {/* Render standard children (label) */}
        {open ? <View style={styles.placeholder} /> : children}
      </PlatformPressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        {/* BACKDROP - Closes menu on tap */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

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
                  // height: auto based on content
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
    </>
  );
};

export default React.memo(CenterTabMenu);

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
  centerItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    width: verticalScale(56),
    height: verticalScale(56),
  },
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
    // Shadow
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
    // flex: 1 removed to allow auto height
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
