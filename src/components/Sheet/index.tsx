import React, { useEffect, useMemo, useRef } from 'react';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useSheetStore } from '../../store/sheetStore';
import { SheetType, isCustom } from './types';
import { NoticeBody } from './NoticeBody';
import { DialogBody } from './DialogBody';
import { FormBody } from './FormBody';
import { BaseSheet } from './BaseSheet';
import { StyleSheet, ViewStyle } from 'react-native';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';

type Props = {
  containerStyle?: ViewStyle;
};

const DEFAULT_FALLBACK_SNAP_POINTS: Array<string | number> = ['40%', '75%'];
const DEFAULT_SNAP_POINTS: Record<SheetType, Array<string | number>> = {
  notice: ['30%'],
  dialog: ['35%', '55%'],
  form: ['45%', '75%'],
  custom: ['50%', '80%'],
};
const MAX_SHEET_HEIGHT = verticalScale(852 * 0.7);

export const SheetHost: React.FC<Props> = ({ containerStyle }) => {
  const present = useSheetStore(s => s.present);
  const close = useSheetStore(s => s.close);
  const sheetRef = useRef<BottomSheet>(null);
  const { theme } = useTheme();

  const backdrop = (props: any) => (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      pressBehavior={present?.allowBackdropClose ? 'close' : 'none'}
    />
  );

  const Body = useMemo(() => {
    if (!present) return null;
    if (present.type === 'notice')
      return <NoticeBody id={present.id} props={present.props} />;
    if (present.type === 'dialog')
      return <DialogBody id={present.id} props={present.props} />;
    if (present.type === 'form')
      return <FormBody id={present.id} props={present.props} />;
    if (isCustom(present)) return present.props.render(present.id);
    return null;
  }, [present]);

  const snapPoints = useMemo(() => {
    if (!present) return DEFAULT_FALLBACK_SNAP_POINTS;
    // Dinamik boyda tek nokta ölçülen boydur; varsayılan eklenirse ikinci durak doğar.
    if (present.enableDynamicSizing && !present.snapPoints?.length) return [];
    const defaults =
      DEFAULT_SNAP_POINTS[present.type] ?? DEFAULT_FALLBACK_SNAP_POINTS;
    return present.snapPoints?.length ? present.snapPoints : defaults;
  }, [present]);

  const initialSnapIndex = useMemo(() => {
    if (!present) return 0;
    const idx = present.initialSnapIndex ?? (snapPoints.length > 1 ? 1 : 0);
    return Math.max(0, Math.min(idx, snapPoints.length - 1));
  }, [present, snapPoints]);

  const enableDynamicSizing = present?.enableDynamicSizing ?? false;
  const resolvedMaxDynamicSize =
    present?.maxDynamicContentSize ?? MAX_SHEET_HEIGHT;

  useEffect(() => {
    if (present) {
      sheetRef.current?.snapToIndex(initialSnapIndex);
    } else {
      sheetRef.current?.close();
    }
  }, [present, initialSnapIndex]);

  const shouldWrapWithBase = present?.wrapWithBase ?? true;

  return (
    <BottomSheet
      ref={sheetRef}
      index={present ? initialSnapIndex : -1}
      snapPoints={snapPoints}
      enableDynamicSizing={enableDynamicSizing}
      maxDynamicContentSize={
        enableDynamicSizing ? resolvedMaxDynamicSize : undefined
      }
      enablePanDownToClose={!!present?.allowBackdropClose}
      onChange={idx => {
        if (idx === -1 && present) close(present.id);
      }}
      backgroundStyle={[
        {
          borderTopLeftRadius: moderateScale(24),
          borderTopRightRadius: moderateScale(24),
          backgroundColor: COLORS.surface2Active,
        },
        present?.backgroundStyle,
      ]}
      backdropComponent={backdrop}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.text.muted,
      }}
      style={[containerStyle]}
      android_keyboardInputMode="adjustResize"
      keyboardBehavior="interactive"
    >
      {shouldWrapWithBase ? (
        <BottomSheetView style={styles.sheetView}>
          <BaseSheet>{Body}</BaseSheet>
        </BottomSheetView>
      ) : (
        Body
      )}
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'red',
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
  },
  sheetView: {
    maxHeight: MAX_SHEET_HEIGHT,
  },
});
