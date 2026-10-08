import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useP1xGirdi } from '../../../sk/para/p1xGirdi';
import { kurEtiketi } from '../../../sk/para/kurAdi';

// --- Component ---

type MarginInputProps = {
  value: string;
  onChange: (value: string) => void;
  currency?: string;
};

const MarginInput = ({
  value,
  onChange,
  currency = 'USD',
}: MarginInputProps) => {
  const r = useRenk();
  // `value` P1X defteridir (100 P1X = $1); oyuncu sanal $ yazar ve okur (`useP1xGirdi`).
  const girdi = useP1xGirdi(value, onChange);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: r('girdi', K.surfaceDark4) },
      ]}
    >
      <TextInput
        {...girdi}
        style={[styles.input, { color: r('metin', K.white2) }]}
      />

      {/* Right Currency Symbol */}
      <Text style={[styles.currency, { color: r('soluk', K.textMutedDark2) }]}>
        {kurEtiketi(currency)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: verticalScale(20),
    width: horizontalScale(140),
    borderRadius: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(8),
  },
  input: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    flex: 1,
    height: '100%',
    padding: 0,
  },
  currency: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(4),
  },
});

export default React.memo(MarginInput);
