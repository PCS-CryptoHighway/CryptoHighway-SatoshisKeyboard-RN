import { View, Text, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import Down from '../../../assets/icons/down.svg';
import Up from '../../../assets/icons/up.svg';
import { StyleSheet } from 'react-native';

interface ProfileItemProps {
  icon: React.ReactNode;
  text: string;
  children?: React.ReactNode;
  defaultExpanded?: boolean;
  onPress: () => void;
  badgeCount?: number;
}

const ProfileItem: React.FC<ProfileItemProps> = ({
  icon,
  text,
  children,
  defaultExpanded = false,
  onPress,
  badgeCount,
}) => {
  const { theme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
    >
      {/* Header Row */}
      <TouchableOpacity style={styles.headerRow} onPress={onPress}>
        <View style={styles.leftContent}>
          {icon}
          <Text
            style={[
              styles.profileItemText,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            {text}
          </Text>
        </View>

        <View style={styles.rightContent}>
          {typeof badgeCount === 'number' && badgeCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {badgeCount > 9 ? '+9' : badgeCount}
              </Text>
            </View>
          )}

          <TouchableOpacity
            onPress={toggleExpand}
            style={styles.expandButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {isExpanded ? (
              <Up
                fill={theme.colors.text.muted2}
                width={horizontalScale(16)}
                height={horizontalScale(16)}
              />
            ) : (
              <Down
                color={theme.colors.text.muted2}
                width={horizontalScale(16)}
                height={horizontalScale(16)}
              />
            )}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Expandable Content */}
      {isExpanded && children && (
        <View style={styles.contentContainer}>{children}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: moderateScale(6),
    marginTop: verticalScale(16),
    marginHorizontal: horizontalScale(16),
    paddingHorizontal: horizontalScale(10),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(6),
    alignItems: 'center',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  profileItemText: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(8),
  },
  expandButton: {
    padding: horizontalScale(4),
  },
  contentContainer: {
    paddingBottom: verticalScale(10),
  },
  badge: {
    backgroundColor: COLORS.error,
    borderRadius: moderateScale(10),
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
    marginRight: horizontalScale(4),
  },
  badgeText: {
    color: COLORS.white,
    fontSize: moderateScale(10),
    fontWeight: 'bold',
  },
});

export default ProfileItem;
