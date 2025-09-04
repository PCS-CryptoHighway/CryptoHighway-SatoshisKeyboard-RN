import { View } from 'react-native';
import SubHeader from '../../components/SubHeader';
import Caravan from './Caravan';
import React, { useEffect, useState } from 'react';
import Merchant from './Merchant';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { getCurrentUser, IUser } from '../../services/user/userService';

const SilkroadScreen = () => {
  const { theme } = useTheme();
  const [user, setUser] = useState<IUser>();

  console.log(user);

  useEffect(() => {
    const fetchUser = async () => {
      console.log('Deneme');
      const user = await getCurrentUser();
      if (user) {
        setUser(user);
      }
    };
    fetchUser();
  }, [user]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader />
      <Caravan />
      <Merchant />
    </View>
  );
};

export default SilkroadScreen;
