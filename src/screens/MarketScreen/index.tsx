import React from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native'; // Gerekli importlar eklendi
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import LineChart from './LineChart';
import ActionPanel from './Action';
import Spacer from '../../components/Spacer';
import { verticalScale } from '../../utils/metrics';
import Trades from './Trades';

const MarketScreen = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'market' });

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View
          style={[
            styles.container,
            { backgroundColor: theme.colors.background },
          ]}
        >
          <SubHeader />
          <Spacer height={verticalScale(10)} />
          <LineChart />
          <Spacer height={verticalScale(10)} />
          <ActionPanel />
          <Spacer height={verticalScale(10)} />
          <Trades />
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default MarketScreen;
