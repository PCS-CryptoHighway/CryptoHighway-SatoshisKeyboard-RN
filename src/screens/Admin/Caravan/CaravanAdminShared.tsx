import React from 'react';
import { girdiKanonik } from '../../../sk/terminal/bicim';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import BackHeader from '../../../components/BackHeader';
import { Theme } from '../../../providers/ThemeProvider/theme';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export const formatAdminDateTime = (value?: string) => {
  if (!value) {
    return 'Not available';
  }

  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const resolveErrorMessage = (error: unknown, fallback: string) => {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.trim()
  ) {
    return error.message;
  }

  return fallback;
};

export const sanitizeNumberInput = (value: string) => {
  const cleaned = girdiKanonik(value);
  const parts = cleaned.split('.');
  if (parts.length <= 2) {
    return cleaned;
  }

  return `${parts[0]}.${parts.slice(1).join('')}`;
};

const padNumber = (value: number) => String(value).padStart(2, '0');

export const formatDateTimeValue = (date: Date) => {
  return `${date.getUTCFullYear()}-${padNumber(date.getUTCMonth() + 1)}-${padNumber(date.getUTCDate())}T${padNumber(date.getUTCHours())}:${padNumber(date.getUTCMinutes())}:00.000Z`;
};

const parseDateInput = (value?: string) => {
  const parsed = value ? new Date(value) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }
  parsed.setUTCSeconds(0, 0);
  return parsed;
};

export type GuideSection = {
  title: string;
  body: string;
};

export const AdminHeader = ({
  title,
  onBack,
  guide,
}: {
  title: string;
  onBack: () => void;
  guide?: GuideSection[];
}) => {
  const styles = useStyles();
  const [guideVisible, setGuideVisible] = React.useState(false);

  return (
    <View style={styles.header}>
      <BackHeader
        onPress={onBack}
        title={title}
        rightComponent={
          guide && guide.length > 0 ? (
            <Pressable
              onPress={() => setGuideVisible(true)}
              style={styles.infoBadge}
            >
              <Text style={styles.infoBadgeText}>i</Text>
            </Pressable>
          ) : undefined
        }
      />
      {guide ? (
        <InfoGuideModal
          visible={guideVisible}
          title={title}
          sections={guide}
          onClose={() => setGuideVisible(false)}
        />
      ) : null}
    </View>
  );
};

export const InfoGuideModal = ({
  visible,
  title,
  sections,
  onClose,
}: {
  visible: boolean;
  title: string;
  sections: GuideSection[];
  onClose: () => void;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.guideHeader}>
            <Text style={styles.guideTitle}>{title}</Text>
            <Text style={styles.guideBadge}>GUIDE</Text>
          </View>

          <FlatList
            data={sections}
            keyExtractor={(_, i) => String(i)}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.guideSection}>
                <Text style={styles.guideSectionTitle}>{item.title}</Text>
                <Text style={styles.guideSectionBody}>{item.body}</Text>
              </View>
            )}
          />

          <Pressable onPress={onClose} style={styles.modalCloseButton}>
            <Text
              style={[styles.modalCloseText, { color: r('vurgu', K.primary) }]}
            >
              Got it
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export const HeroCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  theme: Theme;
  children?: React.ReactNode;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.heroCard}>
      <Text style={[styles.heroTitle, { color: r('metin', K.white2) }]}>
        {title}
      </Text>
      <Text
        style={[
          styles.heroDescription,
          { color: r('metinYumusak', K.textMutedDark) },
        ]}
      >
        {description}
      </Text>
      {children ? <View style={styles.heroExtra}>{children}</View> : null}
    </View>
  );
};

export const SectionCard = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  theme: Theme;
  children: React.ReactNode;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.sectionCard}>
      <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
        {title}
      </Text>
      <Text
        style={[
          styles.sectionSubtitle,
          { color: r('metinYumusak', K.textMutedDark) },
        ]}
      >
        {subtitle}
      </Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
};

export const StateCard = ({
  title,
  description,
  loading,
  children,
}: {
  theme: Theme;
  title: string;
  description: string;
  loading?: boolean;
  children?: React.ReactNode;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.stateCard}>
      {loading ? (
        <ActivityIndicator size="large" color={r('vurgu', K.cyan)} />
      ) : null}
      <Text style={[styles.stateTitle, { color: r('metin', K.white2) }]}>
        {title}
      </Text>
      <Text
        style={[styles.stateText, { color: r('metinYumusak', K.textMutedDark) }]}
      >
        {description}
      </Text>
      {children}
    </View>
  );
};

export const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  theme: Theme;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  multiline?: boolean;
  editable?: boolean;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.inputLabel, { color: r('soluk', K.textMutedDark) }]}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={r('solukIkincil', K.textMutedDark)}
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          {
            color: r('metin', K.white2),
            height: multiline ? verticalScale(120) : verticalScale(56),
          },
          !editable ? styles.inputReadonly : null,
        ]}
      />
    </View>
  );
};

export const SelectField = ({
  label,
  value,
  placeholder,
  onPress,
  disabled,
}: {
  label: string;
  value?: string;
  placeholder: string;
  theme: Theme;
  onPress: () => void;
  disabled?: boolean;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.inputLabel, { color: r('soluk', K.textMutedDark) }]}>
        {label}
      </Text>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={[styles.selectField, disabled ? styles.inputReadonly : null]}
      >
        <Text
          style={[
            styles.selectValue,
            {
              color: value
                ? r('metin', K.white2)
                : r('solukIkincil', K.textMutedDark),
            },
          ]}
        >
          {value || placeholder}
        </Text>
        <Text style={[styles.selectAction, { color: r('vurgu', K.cyan) }]}>
          Select
        </Text>
      </Pressable>
    </View>
  );
};

export const ActionCard = ({
  title,
  description,
  eyebrow,
  accent,
  disabled,
  onPress,
}: {
  title: string;
  description: string;
  eyebrow: string;
  accent: string;
  disabled?: boolean;
  theme: Theme;
  onPress: () => void;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.actionCard, disabled ? styles.actionCardDisabled : null]}
    >
      <View style={[styles.actionAccent, { backgroundColor: accent }]} />
      <View style={styles.actionCopy}>
        <Text style={[styles.actionEyebrow, { color: accent }]}>{eyebrow}</Text>
        <Text style={[styles.actionTitle, { color: r('metin', K.white2) }]}>
          {title}
        </Text>
        <Text
          style={[
            styles.actionDescription,
            { color: r('metinYumusak', K.textMutedDark) },
          ]}
        >
          {description}
        </Text>
      </View>
    </Pressable>
  );
};

export const MetricChip = ({
  label,
  value,
}: {
  label: string;
  value: string;
  theme: Theme;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.metricChip}>
      <Text style={[styles.metricLabel, { color: r('soluk', K.textMutedDark) }]}>
        {label}
      </Text>
      <Text style={[styles.metricValue, { color: r('metin', K.white2) }]}>
        {value}
      </Text>
    </View>
  );
};

type SelectionOption = {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
};

export const SelectionModal = ({
  visible,
  title,
  options,
  onClose,
  onSelect,
  selectedId,
}: {
  visible: boolean;
  title: string;
  options: SelectionOption[];
  onClose: () => void;
  onSelect: (id: string) => void;
  selectedId?: string;
  theme: Theme;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={[styles.modalTitle, { color: r('metin', K.white2) }]}>
            {title}
          </Text>
          <FlatList
            data={options}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const selected = item.id === selectedId;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                  style={[
                    styles.modalOption,
                    selected ? styles.modalOptionSelected : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.modalOptionTitle,
                      { color: r('metin', K.white2) },
                    ]}
                  >
                    {item.title}
                  </Text>
                  {item.subtitle ? (
                    <Text
                      style={[
                        styles.modalOptionSubtitle,
                        { color: r('metinYumusak', K.textMutedDark) },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  ) : null}
                  {item.meta ? (
                    <Text
                      style={[
                        styles.modalOptionMeta,
                        { color: r('soluk', K.textMutedDark) },
                      ]}
                    >
                      {item.meta}
                    </Text>
                  ) : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <Text
                style={[
                  styles.modalEmptyText,
                  { color: r('soluk', K.textMutedDark) },
                ]}
              >
                No options available.
              </Text>
            }
          />
          <Pressable onPress={onClose} style={styles.modalCloseButton}>
            <Text style={[styles.modalCloseText, { color: r('vurgu', K.cyan) }]}>
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const adjustDatePart = (
  date: Date,
  part: 'year' | 'month' | 'day' | 'hour' | 'minute',
  diff: number,
) => {
  const next = new Date(date);
  if (part === 'year') next.setUTCFullYear(next.getUTCFullYear() + diff);
  if (part === 'month') next.setUTCMonth(next.getUTCMonth() + diff);
  if (part === 'day') next.setUTCDate(next.getUTCDate() + diff);
  if (part === 'hour') next.setUTCHours(next.getUTCHours() + diff);
  if (part === 'minute') next.setUTCMinutes(next.getUTCMinutes() + diff);
  next.setUTCSeconds(0, 0);
  return next;
};

const DatePartControl = ({
  label,
  value,
  onDecrement,
  onIncrement,
}: {
  label: string;
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
  theme: Theme;
}) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.datePartCard}>
      <Text
        style={[styles.datePartLabel, { color: r('soluk', K.textMutedDark) }]}
      >
        {label}
      </Text>
      <Pressable onPress={onIncrement} style={styles.datePartButton}>
        <Text style={[styles.datePartAction, { color: r('vurgu', K.cyan) }]}>
          +
        </Text>
      </Pressable>
      <Text style={[styles.datePartValue, { color: r('metin', K.white2) }]}>
        {value}
      </Text>
      <Pressable onPress={onDecrement} style={styles.datePartButton}>
        <Text style={[styles.datePartAction, { color: r('vurgu', K.cyan) }]}>
          -
        </Text>
      </Pressable>
    </View>
  );
};

export const DateTimePickerModal = ({
  visible,
  title,
  initialValue,
  onClose,
  onConfirm,
  theme,
}: {
  visible: boolean;
  title: string;
  initialValue?: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
  theme: Theme;
}) => {
  const r = useRenk();
  const styles = useStyles();
  const [workingDate, setWorkingDate] = React.useState<Date>(
    parseDateInput(initialValue),
  );

  React.useEffect(() => {
    if (visible) {
      setWorkingDate(parseDateInput(initialValue));
    }
  }, [initialValue, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Text style={[styles.modalTitle, { color: r('metin', K.white2) }]}>
            {title}
          </Text>
          <Text
            style={[
              styles.datePreview,
              { color: r('metinYumusak', K.textMutedDark) },
            ]}
          >
            {formatDateTimeValue(workingDate)}
          </Text>
          <View style={styles.dateGrid}>
            <DatePartControl
              label="Year"
              value={String(workingDate.getUTCFullYear())}
              onIncrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'year', 1))
              }
              onDecrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'year', -1))
              }
              theme={theme}
            />
            <DatePartControl
              label="Month"
              value={padNumber(workingDate.getUTCMonth() + 1)}
              onIncrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'month', 1))
              }
              onDecrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'month', -1))
              }
              theme={theme}
            />
            <DatePartControl
              label="Day"
              value={padNumber(workingDate.getUTCDate())}
              onIncrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'day', 1))
              }
              onDecrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'day', -1))
              }
              theme={theme}
            />
            <DatePartControl
              label="Hour"
              value={padNumber(workingDate.getUTCHours())}
              onIncrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'hour', 1))
              }
              onDecrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'hour', -1))
              }
              theme={theme}
            />
            <DatePartControl
              label="Minute"
              value={padNumber(workingDate.getUTCMinutes())}
              onIncrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'minute', 1))
              }
              onDecrement={() =>
                setWorkingDate(previous => adjustDatePart(previous, 'minute', -1))
              }
              theme={theme}
            />
          </View>
          <View style={styles.modalActionsRow}>
            <Pressable onPress={onClose} style={styles.modalSecondaryAction}>
              <Text
                style={[
                  styles.modalCloseText,
                  { color: r('soluk', K.textMutedDark) },
                ]}
              >
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                onConfirm(formatDateTimeValue(workingDate));
                onClose();
              }}
              style={styles.modalPrimaryAction}
            >
              <Text
                style={[styles.modalCloseText, { color: r('vurgu', K.cyan) }]}
              >
                Apply
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const baseSurface = (r: RenkFn) => ({
  backgroundColor: r('kart', K.cardBg),
  borderColor: r('vurgu', K.cyan20, 0.2),
});

const useStyles = ekranStili(r => ({
  actionAccent: {
    borderRadius: 999,
    height: '100%',
    width: horizontalScale(4),
  },
  actionCard: {
    ...baseSurface(r),
    borderRadius: moderateScale(24),
    borderWidth: 1,
    flexDirection: 'row',
    gap: horizontalScale(14),
    marginTop: verticalScale(12),
    padding: horizontalScale(18),
  },
  actionCardDisabled: {
    opacity: 0.5,
  },
  actionCopy: {
    flex: 1,
  },
  actionDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(19),
    marginTop: verticalScale(8),
  },
  actionEyebrow: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    letterSpacing: 0.3,
  },
  actionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    marginTop: verticalScale(10),
  },
  dateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  datePartAction: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  datePartButton: {
    alignItems: 'center',
    paddingVertical: verticalScale(4),
  },
  datePartCard: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    minWidth: horizontalScale(88),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
  },
  datePartLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    textAlign: 'center',
  },
  datePartValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    textAlign: 'center',
  },
  datePreview: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
  },
  header: {
    paddingHorizontal: horizontalScale(12),
    paddingTop: verticalScale(Platform.OS === 'android' ? 34 : 52),
  },
  heroCard: {
    ...baseSurface(r),
    borderRadius: moderateScale(28),
    borderWidth: 1,
    padding: horizontalScale(20),
  },
  heroDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
  },
  heroExtra: {
    marginTop: verticalScale(18),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
  },
  input: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
  },
  inputContainer: {
    marginBottom: verticalScale(14),
  },
  inputLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(8),
  },
  inputReadonly: {
    opacity: 0.65,
  },
  metricChip: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(18),
    borderWidth: 1,
    minWidth: horizontalScale(92),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
  },
  metricLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
  metricValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    marginTop: verticalScale(4),
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    justifyContent: 'flex-end',
    marginTop: verticalScale(16),
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: r('perde', K.h00000099),
    flex: 1,
    justifyContent: 'center',
    padding: horizontalScale(20),
  },
  modalCard: {
    backgroundColor: r('kart', K.cardBg),
    borderColor: r('vurgu', K.cyan20, 0.2),
    borderRadius: moderateScale(24),
    borderWidth: 1,
    maxHeight: '82%',
    padding: horizontalScale(18),
    width: '100%',
  },
  modalCloseButton: {
    alignItems: 'center',
    marginTop: verticalScale(14),
    paddingVertical: verticalScale(10),
  },
  modalCloseText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  modalEmptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    paddingVertical: verticalScale(24),
    textAlign: 'center',
  },
  modalOption: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    marginBottom: verticalScale(10),
    padding: horizontalScale(14),
  },
  modalOptionMeta: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    marginTop: verticalScale(6),
  },
  modalOptionSelected: {
    borderColor: r('vurgu', K.cyan40, 0.4),
  },
  modalOptionSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(6),
  },
  modalOptionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  modalPrimaryAction: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(6),
  },
  modalSecondaryAction: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(6),
  },
  modalTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(16),
  },
  sectionBody: {
    marginTop: verticalScale(18),
  },
  sectionCard: {
    ...baseSurface(r),
    borderRadius: moderateScale(24),
    borderWidth: 1,
    marginTop: verticalScale(18),
    padding: horizontalScale(18),
  },
  sectionSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    marginTop: verticalScale(6),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  selectAction: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  selectField: {
    alignItems: 'center',
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: verticalScale(56),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
  },
  selectValue: {
    flex: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    paddingRight: horizontalScale(10),
  },
  stateCard: {
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(40),
  },
  stateText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
  stateTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
    marginTop: verticalScale(18),
    textAlign: 'center',
  },
  infoBadge: {
    alignItems: 'center',
    backgroundColor: r('girdi', K.white10),
    borderColor: r('vurgu', K.cyan20, 0.2),
    borderRadius: 999,
    borderWidth: 1,
    height: moderateScale(32),
    justifyContent: 'center',
    width: moderateScale(32),
  },
  infoBadgeText: {
    color: r('metin', K.white),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
  },
  guideHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: horizontalScale(10),
    marginBottom: verticalScale(16),
  },
  guideTitle: {
    color: r('metin', K.white),
    flex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  guideBadge: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: 999,
    color: r('vurguUstu', K.white),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    letterSpacing: 0.5,
    overflow: 'hidden',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
  },
  guideSection: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    marginBottom: verticalScale(10),
    padding: horizontalScale(14),
  },
  guideSectionTitle: {
    color: r('metin', K.white),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginBottom: verticalScale(6),
  },
  guideSectionBody: {
    color: r('metinYumusak', K.hA0A0A0),
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
  },
}));
