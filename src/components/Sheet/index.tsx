import React, { useEffect, useMemo, useRef } from 'react';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { useSheetStore } from '../../store/sheetStore';
import { isCustom } from './types';
import { NoticeBody } from './NoticeBody';
import { DialogBody } from './DialogBody';
import { FormBody } from './FormBody';
import { BaseSheet } from './BaseSheet';
import { StyleSheet, ViewStyle } from 'react-native';
import { moderateScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';

type Props = {
  containerStyle?: ViewStyle;
};

export const SheetHost: React.FC<Props> = ({ containerStyle }) => {
  const present = useSheetStore(s => s.present);
  const close = useSheetStore(s => s.close);
  const sheetRef = useRef<BottomSheet>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (present) {
      sheetRef.current?.expand();
    } else {
      sheetRef.current?.close();
    }
  }, [present]);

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

  return (
    <BottomSheet
      ref={sheetRef}
      index={present ? 0 : -1}
      // snapPoints={snapPoints}
      enableDynamicSizing
      enablePanDownToClose={!!present?.allowBackdropClose}
      onChange={idx => {
        if (idx === -1 && present) close(present.id);
      }}
      backgroundStyle={{
        borderTopLeftRadius: moderateScale(24),
        borderTopRightRadius: moderateScale(24),
        backgroundColor: theme.colors.surface,
      }}
      backdropComponent={backdrop}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.text.muted,
      }}
      style={[{ shadowOpacity: 0.1, shadowRadius: 10 }, containerStyle]}
      android_keyboardInputMode="adjustResize"
      keyboardBehavior="interactive"
    >
      <BottomSheetView>
        <BaseSheet>{Body}</BaseSheet>
      </BottomSheetView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'red',
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
  },
});
