import { StyleSheet, View } from 'react-native';
import ListItem, { ListItemProps } from './ListItem';
import { moderateScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import React from 'react';

type ListProps = {
  items: ListItemProps[];
};

const List: React.FC<ListProps> = ({ items }) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      {items.map((item, index) => {
        return (
          <ListItem
            key={index}
            name={item.name}
            onPress={item.onPress}
            icon={item.icon}
          />
        );
      })}
    </View>
  );
};

export default React.memo(List);

const styles = StyleSheet.create({
  container: {
    padding: moderateScale(8),
    borderRadius: moderateScale(4),
  },
});
