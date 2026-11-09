import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useItem } from '../../hook/item/useItem';
import { SheetAPI } from '../../store/sheetStore';
import Button from '../Button';

interface Props {
  id: string; // Sheet ID
  itemId: string;
}

export const ItemDetailBody: React.FC<Props> = ({ id, itemId }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data: item, isLoading, error } = useItem(itemId);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !item) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {t('common.error')}
        </Text>
        <Button
          label={t('common.close')}
          onPress={() => SheetAPI.close(id)}
          style={[{ marginTop: 20, width: 200 }]}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BottomSheetScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.imageContainer}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View
              style={[
                styles.imagePlaceholder,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
            />
          )}
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            {item.name}
          </Text>

          <View style={styles.tagsRow}>
            {item.game && (
              <View
                style={[
                  styles.tag,
                  { backgroundColor: theme.colors.surfaceVariant2 },
                ]}
              >
                <Text
                  style={[styles.tagText, { color: theme.colors.onBackground }]}
                >
                  {item.game}
                </Text>
              </View>
            )}
            {item.category && (
              <View
                style={[
                  styles.tag,
                  { backgroundColor: theme.colors.surfaceVariant2 },
                ]}
              >
                <Text
                  style={[styles.tagText, { color: theme.colors.onBackground }]}
                >
                  {item.category}
                </Text>
              </View>
            )}
          </View>

          <Text
            style={[styles.description, { color: theme.colors.text.muted }]}
          >
            {item.description}
          </Text>
        </View>
      </BottomSheetScrollView>

      <View style={styles.footer}>
        <Button
          label={t('common.close')}
          onPress={() => SheetAPI.close(id)}
          filled={false}
          style={[styles.closeButton]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: '100%',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingTop: verticalScale(24),
    flexGrow: 1,
    paddingBottom: verticalScale(20),
  },
  imageContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  image: {
    width: horizontalScale(150),
    height: horizontalScale(150),
    borderRadius: moderateScale(16),
  },
  imagePlaceholder: {
    width: horizontalScale(150),
    height: horizontalScale(150),
    borderRadius: moderateScale(16),
  },
  content: {
    paddingHorizontal: horizontalScale(24),
  },
  title: {
    fontSize: moderateScale(24),
    fontFamily: 'Inter-Bold',
    marginBottom: verticalScale(12),
    textAlign: 'center',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: horizontalScale(8),
    marginBottom: verticalScale(24),
  },
  tag: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(8),
  },
  tagText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
  },
  description: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
    lineHeight: verticalScale(20),
    textAlign: 'center',
  },
  errorText: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Medium',
  },
  footer: {
    paddingHorizontal: horizontalScale(24),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(32),
  },
  closeButton: {
    width: '100%',
    height: verticalScale(45),
    borderRadius: moderateScale(12),
  },
});
