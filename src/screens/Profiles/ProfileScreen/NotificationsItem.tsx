import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface NotificationsItemProps {
  icon?: React.ReactNode;
  notificationName?: string;
  title: string;
  description: string;
  isDetail?: boolean;
}

const NotificationsItem: React.FC<NotificationsItemProps> = ({
  icon,
  notificationName = 'System',
  title,
  description,
  isDetail = false,
}) => {
  const { theme } = useTheme();

  const truncatedDescription = React.useMemo(() => {
    const words = description.split(' ');
    if (words.length <= 5 || isDetail) return description;
    return words.slice(0, 5).join(' ') + '...';
  }, [description, isDetail]);

  return (
    <View style={styles.container}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}

      <Text
        style={[
          styles.notificationName,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        {notificationName}
      </Text>

      <View style={styles.contentContainer}>
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {truncatedDescription}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(26),
    paddingVertical: verticalScale(8),
  },
  iconContainer: {
    width: horizontalScale(20),
    marginRight: horizontalScale(8),
  },
  notificationName: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
    width: horizontalScale(90),
  },
  contentContainer: {
    flex: 1,
    marginLeft: horizontalScale(8),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(10),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(10),
    marginTop: verticalScale(2),
  },
});

export default NotificationsItem;

