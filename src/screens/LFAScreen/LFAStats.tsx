import { View, Text } from 'react-native';
import { useUserLfaStats } from '../../hook/LFA/lfa.hook';

const LFAStats = () => {
  const { data, isLoading } = useUserLfaStats();
  return (
    <View>
      <Text>LFA Stats</Text>
    </View>
  );
};

export default LFAStats;
