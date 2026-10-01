import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RegistrationParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  verticalScale,
  moderateScale,
  horizontalScale,
} from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useRegAvatar } from './hooks/useRegAvatar';
import { AvatarKind } from '../../../services/avatar/avatar.types';
import { Avatar } from '../../../hook/useAvatarSelect';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegAvatar'>;

const FILTER_KEYS: { kind: AvatarKind; labelKey: string }[] = [
  { kind: 'AI', labelKey: 'registration.avatar.filters.ai' },
  { kind: 'HUMAN', labelKey: 'registration.avatar.filters.humans' },
  { kind: 'ANIMAL', labelKey: 'registration.avatar.filters.animals' },
];

const RegAvatarScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const sharedStyles = useSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const {
    name,
    username,
    filteredAvatars,
    filter,
    onFilterChange,
    selectedId,
    selectedAvatar,
    selectAvatar,
    isReady,
    onSubmit,
  } = useRegAvatar();

  const previewUri = selectedAvatar?.url ?? null;

  const renderAvatarItem = useCallback(
    ({ item }: { item: Avatar }) => {
      const isSelected = selectedId === item.avatarId;
      return (
        <Pressable style={styles.avatarItem} onPress={() => selectAvatar(item)}>
          <View
            style={[styles.avatarRing, isSelected && styles.avatarRingSelected]}
          >
            <Image source={{ uri: item.url }} style={styles.avatarImage} />
            {isSelected && (
              <View style={styles.checkBadge}>
                <Icon name="tick" size={20} />
              </View>
            )}
          </View>
        </Pressable>
      );
    },
    [selectedId, selectAvatar, styles],
  );

  const keyExtractor = useCallback((item: Avatar) => item.avatarId, []);

  const ItemSeparator = useCallback(
    () => <Spacer height={verticalScale(16)} />,
    [],
  );

  const ListHeader = useMemo(
    () => (
      <View style={{ paddingHorizontal: horizontalScale(16) }}>
        <View style={styles.previewSection}>
          <View style={styles.previewRing}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.previewAvatar} />
            ) : (
              <View
                style={[styles.previewAvatar, { backgroundColor: r('girdi', K.white5) }]}
              />
            )}
          </View>
          <Text style={styles.previewName}>{name}</Text>
          <Text style={styles.previewUsername}>@{username}</Text>
        </View>

        <View style={styles.filterBar}>
          {FILTER_KEYS.map(({ kind, labelKey }) => (
            <Pressable
              key={kind}
              style={[
                styles.filterItem,
                filter === kind && styles.filterItemActive,
              ]}
              onPress={() => onFilterChange(kind)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === kind && styles.filterTextActive,
                ]}
              >
                {t(labelKey)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Spacer height={verticalScale(20)} />
      </View>
    ),
    [previewUri, name, username, filter, onFilterChange, t, styles, r],
  );

  return (
    <View
      style={[
        sharedStyles.container,
        { backgroundColor: r('zemin', K.black2), paddingTop: insets.top },
      ]}
    >
      {/* Header with Skip */}
      <View style={{ paddingHorizontal: horizontalScale(16) }}>
        <BackHeader
          onPress={goBack}
          title={t('registration.avatar.header')}
          rightComponent={
            <Pressable onPress={() => onSubmit(true)}>
              <Text style={styles.skipText}>
                {t('registration.avatar.skip')}
              </Text>
            </Pressable>
          }
        />
      </View>

      {!isReady ? (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator color={r('vurgu', K.cyan)} size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredAvatars}
          keyExtractor={keyExtractor}
          numColumns={3}
          ListHeaderComponent={ListHeader}
          renderItem={renderAvatarItem}
          columnWrapperStyle={{
            gap: horizontalScale(16),
            paddingHorizontal: horizontalScale(16),
          }}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom, verticalScale(100)),
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View
        style={[
          sharedStyles.bottomContainer,
          {
            backgroundColor: r('zemin', K.black2),
            paddingBottom: Math.max(insets.bottom, verticalScale(16)),
          },
        ]}
      >
        <Button
          label={t('registration.avatar.button')}
          onPress={() => onSubmit(false)}
          color={
            selectedId
              ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)]
              : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]
          }
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default RegAvatarScreen;
