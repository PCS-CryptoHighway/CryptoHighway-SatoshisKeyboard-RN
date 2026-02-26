import { useTranslation } from 'react-i18next';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Avatar from '../../components/Avatar';
import Edit from '../../assets/icons/edit.svg';
import { useAvatarSelect } from '../../hook/useAvatarSelect';
import { useMemo, useRef, useState } from 'react';
import Filter from './Filter';
import { TYPOGRAPHY } from '../../theme/typography';

// Props artık ImageSourcePropType beklemiyor, string bekliyor
type AvatarSelectProps = {
  value: string;
  onChange: (value: string) => void;
  onAvatarChange?: (payload: {
    id: string;
    url: string; // image yerine url
  }) => void;
};

const AvatarSelect: React.FC<AvatarSelectProps> = ({
  value,
  onChange,
  onAvatarChange,
}) => {
  const { t } = useTranslation(undefined, {
    keyPrefix: 'storyboard.avatarselect',
  });
  const { theme } = useTheme();

  const { categories, filteredAvatars, avatars, filter, setFilter } =
    useAvatarSelect({
      defaultFilter: 'ANIMAL',
    });

  const [selectedAvatarId, setSelectedAvatarId] = useState<string | undefined>(
    undefined,
  );
  const inputRef = useRef<TextInput>(null);

  // String URL hesaplama
  const selectedAvatarUrl = useMemo(() => {
    // 1. Kullanıcı bir şeye tıkladıysa onu bul
    if (selectedAvatarId) {
      const chosen = avatars.find(a => a.avatarId === selectedAvatarId);
      if (chosen) return chosen.url;
    }
    // 2. Tıklamadıysa listedeki ilk elemanı göster (Varsayılan)
    if (filteredAvatars.length > 0) {
      return filteredAvatars[0].url;
    }
    // 3. O da yoksa boş string (veya placeholder bir url)
    return '';
  }, [selectedAvatarId, avatars, filteredAvatars]);

  const handleChange = (txt: string) => {
    if (txt.includes(' ')) {
      const noSpace = txt.replace(/ /g, '').slice(0, 20);
      if (noSpace === value) return;
      onChange(noSpace);
      return;
    }
    onChange(txt.slice(0, 20));
  };

  const seperator = () => <View style={{ height: verticalScale(16) }} />;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('title')}
      </Text>
      <Spacer height={verticalScale(8)} />

      {/* Büyük Seçili Avatar */}
      {/* Not: Avatar bileşenin source objesi beklediği için { uri: ... } yapıyoruz */}
      <Avatar
        size={horizontalScale(120)}
        avatar={selectedAvatarUrl ? { uri: selectedAvatarUrl } : undefined}
      />

      <View style={styles.usernameSection}>
        <TextInput
          ref={inputRef}
          style={[styles.username, { color: theme.colors.onBackground }]}
          value={value}
          onChangeText={handleChange}
          maxLength={20}
        />
        <Pressable
          onPress={() => {
            inputRef.current?.focus();
          }}
        >
          <Edit height={horizontalScale(16)} width={horizontalScale(16)} />
        </Pressable>
      </View>
      <Spacer height={verticalScale(40)} />

      <View style={styles.filterSection}>
        {categories.map(cat => (
          <Filter
            key={cat.categoryId}
            value={cat.categoryKey}
            focused={filter === cat.categoryId}
            onChange={() => setFilter(cat.categoryId)}
          />
        ))}
      </View>
      <Spacer height={verticalScale(22)} />

      <FlatList
        data={filteredAvatars}
        keyExtractor={item => item.avatarId}
        numColumns={3}
        columnWrapperStyle={{ gap: horizontalScale(16) }}
        ItemSeparatorComponent={seperator}
        contentContainerStyle={{ paddingBottom: verticalScale(16) }}
        renderItem={({ item }) => {
          return (
            <Avatar
              size={horizontalScale(105)}
              // Listeleme elemanlarında da string'i objeye çeviriyoruz
              avatar={{ uri: item.url }}
              onPress={() => {
                setSelectedAvatarId(item.avatarId);
                // Parent'a sadece string URL gönderiyoruz
                onAvatarChange?.({ id: item.avatarId, url: item.url });
              }}
            />
          );
        }}
      />
    </View>
  );
};

export default AvatarSelect;

// Styles aynı kalabilir...
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-Medium',
    alignSelf: 'flex-start',
  },
  usernameSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  username: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-Medium',
    width: horizontalScale(172),
    textAlign: 'center',
  },
  filterSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(8),
  },
});
