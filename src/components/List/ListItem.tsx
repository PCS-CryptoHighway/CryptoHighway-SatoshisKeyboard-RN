import React from 'react';
import { View } from 'react-native';

interface IListItem {}

type ListProps = {
  items: IListItem[];
};

const List: React.FC<IListItem> = () => {
  return <View></View>;
};

export default React.memo(List);
