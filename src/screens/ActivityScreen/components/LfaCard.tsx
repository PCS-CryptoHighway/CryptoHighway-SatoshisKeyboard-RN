import { View } from 'react-native';
import ActivityCard from './ActivityCard';
import LFA from '../../../components/LFA/LFA';

const LfaCard = () => {
  return (
    <ActivityCard>
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        <View style={{ flex: 1 }} />
        <LFA />
      </View>
    </ActivityCard>
  );
};

export default LfaCard;
