import type React from 'react';

export type SheetType = 'notice' | 'dialog' | 'form' | 'custom';
export type Priority = 'low' | 'normal' | 'high';

/* ===== Props ===== */
export type NoticeProps = {
  icon?: React.ReactNode;
  title?: string;
  message?: string;
  autoDismissMs?: number;
  primaryAction?: { label: string; onPress: () => void | Promise<void> };
};

export type DialogProps = {
  title: string;
  message?: string;
  primary: {
    label: string;
    onPress: () => void | Promise<void>;
    destructive?: boolean;
  };
  secondary?: { label: string; onPress: () => void | Promise<void> };
};

export type FormFieldSpec =
  | { key: string; type: 'text'; label: string; placeholder?: string }
  | { key: string; type: 'number'; label: string; placeholder?: string }
  | { key: string; type: 'switch'; label: string };

export type FormProps = {
  title?: string;
  fields: FormFieldSpec[];
  defaultValues?: Record<string, any>;
  submitLabel?: string;
  onSubmit: (
    values: Record<string, any>,
  ) => Promise<{ ok: true } | { ok: false; error?: string }>;
  onSuccess?: 'close' | 'stay';
};

// Custom sheet accepts a render function. The function receives the sheet id so
// callers can close/update via SheetAPI as needed.
export type CustomProps = {
  render: (id: string) => React.ReactNode;
};

import { ViewStyle } from 'react-native';

/* ===== Common ===== */
export type CommonSheet = {
  id: string;
  blocking?: boolean;
  priority?: Priority;
  allowBackdropClose?: boolean;
  analyticsKey?: string;
  snapPoints?: Array<string | number>;
  initialSnapIndex?: number;
  enableDynamicSizing?: boolean;
  maxDynamicContentSize?: number;
  wrapWithBase?: boolean;
  onClose?: () => void;
  backgroundStyle?: ViewStyle;
};

/* ===== Discriminated Sheets ===== */
export type NoticeSheet = CommonSheet & { type: 'notice'; props: NoticeProps };
export type DialogSheet = CommonSheet & { type: 'dialog'; props: DialogProps };
export type FormSheet = CommonSheet & { type: 'form'; props: FormProps };
export type CustomSheet = CommonSheet & { type: 'custom'; props: CustomProps };

export type AnySheet = NoticeSheet | DialogSheet | FormSheet | CustomSheet;

/* (Opsiyonel) Map tipi gerekiyorsa */
export type SheetPropsMap = {
  notice: NoticeProps;
  dialog: DialogProps;
  form: FormProps;
  custom: CustomProps;
};

/* (Opsiyonel) Generic görünüm istiyorsan: */
export type Sheet<T extends SheetType = SheetType> = T extends 'notice'
  ? NoticeSheet
  : T extends 'dialog'
  ? DialogSheet
  : T extends 'form'
  ? FormSheet
  : T extends 'custom'
  ? CustomSheet
  : never;

/* ===== Type Guards ===== */
export const isNotice = (s: AnySheet | undefined | null): s is NoticeSheet =>
  s?.type === 'notice';
export const isDialog = (s: AnySheet | undefined | null): s is DialogSheet =>
  s?.type === 'dialog';
export const isForm = (s: AnySheet | undefined | null): s is FormSheet =>
  s?.type === 'form';
export const isCustom = (s: AnySheet | undefined | null): s is CustomSheet =>
  s?.type === 'custom';
