// src/navigations/components/CenterTabButton.tsx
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
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import BubbleCard from '../../components/BubbleCard';
import { TYPOGRAPHY } from '../../theme/typography';
import LockIcon from '../../assets/icons/password.svg';
import GearIcon from '../../assets/icons/GearSix.svg';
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

const CenterTabButton: React.FC<Props> = ({
  routeName,
  onPress,
  tabBarHeight = 60,
  children,
  style,
  ...rest
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { selectedModule, setSelectedModule } = useModuleStore();
  const [open, setOpen] = useState(false);

  // Extract focus state from accessibilityState
  const isFocused = rest.accessibilityState?.selected;
  const config = MODULE_REGISTRY[selectedModule];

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

  const BUBBLE_HEIGHT = verticalScale(380);
  const BUBBLE_WIDTH = horizontalScale(220);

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
        {open ? (
          <View style={styles.placeholder} />
        ) : (
          <Text
            style={{
              fontSize: moderateScale(11),
              textAlign: 'center',
              textAlignVertical: 'center',
              includeFontPadding: false,
              color: isFocused
                ? theme.colors.primary
                : theme.colors.onBackground,
              fontFamily: 'DMSans-Bold',
            }}
          >
            {config.label}
          </Text>
        )}
      </PlatformPressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        {/* BACKDROP */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        {/* CONTAINER */}
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          {/* CANCEL BUTTON */}
          <View
            style={[
              styles.cancelContainer,
              {
                height:
                  verticalScale(70) +
                  (insets.bottom === 0 ? verticalScale(15) : insets.bottom),
                paddingBottom: Platform.select({
                  android:
                    insets.bottom === 0 ? verticalScale(15) : insets.bottom,
                  ios: insets.bottom,
                }),
              },
            ]}
            pointerEvents="box-none"
          >
            <Pressable
              onPress={() => setOpen(false)}
              hitSlop={10}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>✕</Text>
            </Pressable>
          </View>

          {/* MENU BUBBLE */}
          <View
            style={[
              styles.menuAnchor,
              {
                bottom: verticalScale(tabBarHeight) + moderateScale(16),
              },
            ]}
          >
            <BubbleCard
              width={BUBBLE_WIDTH}
              height={BUBBLE_HEIGHT}
              fill={COLORS.surfaceDark3}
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
            </BubbleCard>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default React.memo(CenterTabButton);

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
  cancelContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.white,
    height: verticalScale(48),
    width: verticalScale(48),
    borderRadius: verticalScale(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -verticalScale(30),
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  cancelText: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: COLORS.black,
  },
  menuAnchor: {
    position: 'absolute',
    alignSelf: 'center',
  },
  listWrap: {
    width: '100%',
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(12),
    paddingBottom: verticalScale(55),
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
