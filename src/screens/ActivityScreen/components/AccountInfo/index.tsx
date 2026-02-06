import { Text, View, StyleSheet, Image } from 'react-native';
import { useProfile, useWallet } from '../../../../hook/profile/profile.hook';
import Spacer from '../../../../components/Spacer';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { formatNumberShort } from '../../../../utils/price';

const AccountInfo = () => {
  const { data: profile } = useProfile();
  const { data: wallet } = useWallet();
  const balance = wallet?.usdBalance || 0;
  return (
    <View style={styles.container}>
      <Text style={styles.name}>{profile?.name}</Text>
      <Spacer height={verticalScale(8)} />
      <Text style={styles.balance}>{'$' + formatNumberShort(balance)}</Text>
      <Spacer height={verticalScale(24)} />
      <View style={styles.itemSection}>
        <EquippedItemCard name="Item Name" image="" />
        <EquippedItemCard name="Item Name" image="" />
        <EquippedItemCard name="Item Name" image="" />
      </View>
    </View>
  );
};

export default AccountInfo;

type EquippedItemCardProps = {
  name: string;
  image: string;
};

const EquippedItemCard = ({ name, image }: EquippedItemCardProps) => {
  return (
    <View style={styles.itemContainer}>
      <Image source={{ uri: image }} style={styles.itemImage} />
      <Text style={styles.itemName}>{name}</Text>
    </View>
  );
};

export const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemContainer: {
    height: verticalScale(64),
    width: horizontalScale(72),
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: COLORS.white + 'CC',
  },
  balance: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(40),
    color: COLORS.white,
  },
  itemSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(8),
  },
  itemName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white + 'CC',
  },
  itemImage: {
    width: moderateScale(24),
    height: moderateScale(24),
  },
});
