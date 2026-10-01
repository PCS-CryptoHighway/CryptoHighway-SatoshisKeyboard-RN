import { View, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  isUnread?: boolean;
}

const NotificationsItem: React.FC<NotificationsItemProps> = ({
  icon,
  notificationName = 'System',
  title,
  description,
  isDetail = false,
  isUnread = false,
}) => {
  const r = useRenk();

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
            color: r('metin', K.white2),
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
              color: r('metin', K.white2),
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            {
              color: r('metin', K.white2),
            },
          ]}
        >
          {truncatedDescription}
        </Text>
      </View>
      {isUnread && (
        <View
          style={[styles.unreadDot, { backgroundColor: r('zarar', K.error) }]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  iconContainer: {
    width: horizontalScale(20),
    marginRight: horizontalScale(8),
  },
  notificationName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    width: horizontalScale(90),
  },
  contentContainer: {
    flex: 1,
    marginLeft: horizontalScale(8),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    marginTop: verticalScale(2),
  },
  unreadDot: {
    width: horizontalScale(8),
    height: horizontalScale(8),
    borderRadius: horizontalScale(4),
    position: 'absolute',
    top: verticalScale(0),
    right: horizontalScale(0),
  },
});

export default NotificationsItem;
