import { useTranslation } from 'react-i18next';
import {
  FlatList,
  ImageSourcePropType,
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
import { IMAGES } from '../../constants/images';
import Edit from '../../assets/icons/edit.svg';
import { useAvatarSelect } from '../../hook/useAvatarSelect';
import { useMemo, useRef, useState } from 'react';
import Filter from './Filter';
import { TYPOGRAPHY } from '../../theme/typography';

type AvatarSelectProps = {
  value: string;
  onChange: (value: string) => void;
  onAvatarChange?: (payload: {
    id: string;
    image: ImageSourcePropType;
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
      defaultFilter: 'animal',
    });

  const [selectedAvatarId, setSelectedAvatarId] = useState<string | undefined>(
    undefined,
  );

  const inputRef = useRef<TextInput>(null);

  const selectedAvatarImage = useMemo(() => {
    const chosen = selectedAvatarId
      ? avatars.find(a => a.avatarId === selectedAvatarId)?.image
      : undefined;

    if (chosen) return chosen;
    if (filteredAvatars[0]) return filteredAvatars[0].image;

    // fallback olarak animal avatar
    return IMAGES.animal_avatar;
  }, [selectedAvatarId, avatars, filteredAvatars]);

  const handleChange = (txt: string) => {
    if (txt.includes(' ')) {
      // Boşlukları tamamen yok et
      const noSpace = txt.replace(/ /g, '').slice(0, 20);

      // Yalnızca boşluk eklenmişse (başka değişiklik yoksa) hiç set etme → sıfır etki
      if (noSpace === value) return;

      // Boşluk içeren paste vb. durumlarda boşluksuz halini set et
      onChange(noSpace);
      return;
    }
    // Normal akış: boşluk yoksa direkt set et (max len güvence)
    onChange(txt.slice(0, 20));
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('title')}
      </Text>
      <Spacer height={verticalScale(8)} />
      <Avatar size={horizontalScale(120)} avatar={selectedAvatarImage} />
      <View style={styles.usernameSection}>
        <TextInput
          ref={inputRef}
          style={[styles.username, { color: theme.colors.onBackground }]}
          value={value}
          onChangeText={txt => handleChange(txt)}
          maxLength={20}
        />
        <Pressable
          onPress={() => {
            console.log('tıklandı');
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
            value={cat.categoryName}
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
        ItemSeparatorComponent={() => (
          <View style={{ height: verticalScale(16) }} />
        )}
        contentContainerStyle={{ paddingBottom: verticalScale(16) }}
        renderItem={({ item }) => {
          const isSelected = selectedAvatarId === item.avatarId;
          return (
            <Avatar
              size={horizontalScale(105)}
              avatar={item.image}
              onPress={() => {
                setSelectedAvatarId(item.avatarId),
                  onAvatarChange?.({ id: item.avatarId, image: item.image });
              }}
            />
          );
        }}
      />
    </View>
  );
};

export default AvatarSelect;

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
  gridItem: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderRadius: horizontalScale(12),
    overflow: 'hidden',
  },
});
