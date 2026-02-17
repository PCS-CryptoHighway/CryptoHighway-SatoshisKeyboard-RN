import { create } from 'zustand';
import {
  AnySheet,
  NoticeSheet,
  DialogSheet,
  FormSheet,
  NoticeProps,
  DialogProps,
  FormProps,
  SheetType,
  CustomSheet,
  CustomProps,
} from '../components/Sheet/types'; // <= YOLU KENDİ PROJENE GÖRE KONTROL ET

type State = {
  present?: AnySheet;
  queue: AnySheet[];

  // ---- Overload imzaları: çağırırken doğru props'u zorlar ----
  open: {
    (
      type: 'notice',
      props: NoticeProps,
      options?: Partial<Omit<NoticeSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'dialog',
      props: DialogProps,
      options?: Partial<Omit<DialogSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'form',
      props: FormProps,
      options?: Partial<Omit<FormSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'custom',
      props: CustomProps,
      options?: Partial<Omit<CustomSheet, 'type' | 'props'>>,
    ): string;
  };

  replace: {
    (
      type: 'notice',
      props: NoticeProps,
      options?: Partial<Omit<NoticeSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'dialog',
      props: DialogProps,
      options?: Partial<Omit<DialogSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'form',
      props: FormProps,
      options?: Partial<Omit<FormSheet, 'type' | 'props'>>,
    ): string;
    (
      type: 'custom',
      props: CustomProps,
      options?: Partial<Omit<CustomSheet, 'type' | 'props'>>,
    ): string;
  };

  update: (id: string, patch: Partial<AnySheet>) => void;
  close: (id?: string) => void;
  closeAll: () => void;
};

const genId = () => `${Date.now()}-${Math.round(Math.random() * 1e6)}`;

export const useSheetStore = create<State>((set, get) => ({
  present: undefined,
  queue: [],

  // ---- Tek implementasyon (overload'lar için) ----
  open: (
    type: SheetType,
    props: NoticeProps | DialogProps | FormProps | CustomProps,
    options?: any,
  ) => {
    const id = options?.id ?? genId();
    const common = {
      id,
      blocking: options?.blocking ?? type !== 'notice', // dialog/form default blocking
      priority: options?.priority ?? 'normal',
      allowBackdropClose: options?.allowBackdropClose ?? type === 'notice',
      analyticsKey: options?.analyticsKey,
      snapPoints: options?.snapPoints,
      initialSnapIndex: options?.initialSnapIndex,
      enableDynamicSizing: options?.enableDynamicSizing,
      maxDynamicContentSize: options?.maxDynamicContentSize,
      wrapWithBase: options?.wrapWithBase ?? true,
      onClose: options?.onClose,
      backgroundStyle: options?.backgroundStyle,
    };

    const incoming: AnySheet =
      type === 'notice'
        ? ({ ...common, type, props: props as NoticeProps } as NoticeSheet)
        : type === 'dialog'
        ? ({ ...common, type, props: props as DialogProps } as DialogSheet)
        : type === 'form'
        ? ({ ...common, type, props: props as FormProps } as FormSheet)
        : ({ ...common, type, props: props as CustomProps } as CustomSheet);

    const { present, queue } = get();

    // dedupe
    if (incoming.analyticsKey) {
      if (present?.analyticsKey === incoming.analyticsKey) {
        set({ present: { ...present, props: (incoming as any).props } });
        return id;
      }
      const idx = queue.findIndex(
        q => q.analyticsKey === incoming.analyticsKey,
      );
      if (idx !== -1) {
        const copy = queue.slice();
        copy[idx] = { ...copy[idx], props: (incoming as any).props };
        set({ queue: copy });
        return id;
      }
    }

    // blocking politikası
    if (present && present.blocking && incoming.blocking) {
      set({ queue: [...queue, incoming] });
      return id;
    }

    set({ present: incoming });
    return id;
  },

  replace: (
    type: SheetType,
    props: NoticeProps | DialogProps | FormProps | CustomProps,
    options?: any,
  ) => {
    const id = options?.id ?? genId();
    const common = {
      id,
      blocking: options?.blocking ?? type !== 'notice',
      priority: options?.priority ?? 'normal',
      allowBackdropClose: options?.allowBackdropClose ?? type === 'notice',
      analyticsKey: options?.analyticsKey,
      snapPoints: options?.snapPoints,
      initialSnapIndex: options?.initialSnapIndex,
      enableDynamicSizing: options?.enableDynamicSizing,
      maxDynamicContentSize: options?.maxDynamicContentSize,
      wrapWithBase: options?.wrapWithBase ?? true,
      onClose: options?.onClose,
      backgroundStyle: options?.backgroundStyle,
    };

    const incoming: AnySheet =
      type === 'notice'
        ? ({ ...common, type, props: props as NoticeProps } as NoticeSheet)
        : type === 'dialog'
        ? ({ ...common, type, props: props as DialogProps } as DialogSheet)
        : type === 'form'
        ? ({ ...common, type, props: props as FormProps } as FormSheet)
        : ({ ...common, type, props: props as CustomProps } as CustomSheet);

    set({ present: incoming });
    return id;
  },

  update: (id, patch) => {
    const { present, queue } = get();
    if (present?.id === id) {
      set({ present: { ...present, ...patch } as AnySheet });
      return;
    }
    const idx = queue.findIndex(q => q.id === id);
    if (idx !== -1) {
      const copy = queue.slice();
      copy[idx] = { ...copy[idx], ...patch } as AnySheet;
      set({ queue: copy });
    }
  },

  close: id => {
    const { present, queue } = get();
    if (!present) return;

    if (!id || id === present.id) {
      if (present.onClose) {
        try {
          present.onClose();
        } catch (e) {
          console.warn('Sheet onClose error:', e);
        }
      }
      const next = queue[0];
      set({ present: next, queue: next ? queue.slice(1) : [] });
      return;
    }

    const idx = queue.findIndex(q => q.id === id);
    if (idx !== -1) {
      const copy = queue.slice();
      copy.splice(idx, 1);
      set({ queue: copy });
    }
  },

  closeAll: () => set({ present: undefined, queue: [] }),
}));

// 1) Overload’ları bir interface olarak tanımla
interface OpenFn {
  (
    type: 'notice',
    props: NoticeProps,
    options?: Partial<Omit<NoticeSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'dialog',
    props: DialogProps,
    options?: Partial<Omit<DialogSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'form',
    props: FormProps,
    options?: Partial<Omit<FormSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'custom',
    props: CustomProps,
    options?: Partial<Omit<CustomSheet, 'type' | 'props'>>,
  ): string;
}

interface ReplaceFn {
  (
    type: 'notice',
    props: NoticeProps,
    options?: Partial<Omit<NoticeSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'dialog',
    props: DialogProps,
    options?: Partial<Omit<DialogSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'form',
    props: FormProps,
    options?: Partial<Omit<FormSheet, 'type' | 'props'>>,
  ): string;
  (
    type: 'custom',
    props: CustomProps,
    options?: Partial<Omit<CustomSheet, 'type' | 'props'>>,
  ): string;
}

// 2) Getter'ı bu tipe cast et
const open: OpenFn = ((...args: any[]) =>
  (useSheetStore.getState().open as any)(...args)) as OpenFn;

const replace: ReplaceFn = ((...args: any[]) =>
  (useSheetStore.getState().replace as any)(...args)) as ReplaceFn;

const update = (id: string, patch: Partial<AnySheet>) =>
  useSheetStore.getState().update(id, patch);

export const SheetAPI = {
  open,
  replace,
  update,
  close: (id?: string) => useSheetStore.getState().close(id),
  closeAll: () => useSheetStore.getState().closeAll(),
};
