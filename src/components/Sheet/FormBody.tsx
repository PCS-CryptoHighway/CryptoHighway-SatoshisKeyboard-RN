import React, { useMemo, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  Switch,
  Pressable,
} from 'react-native';
import { FormProps, FormFieldSpec } from './types';
import { SheetAPI } from '../../store/sheetStore';
import { useTranslation } from 'react-i18next';

type Props = { id: string; props: FormProps };

export const FormBody: React.FC<Props> = ({ id, props }) => {
  const { t } = useTranslation();
  const [values, setValues] = useState<Record<string, any>>(
    props.defaultValues ?? {},
  );
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const onChange = (key: string, v: any) =>
    setValues(prev => ({ ...prev, [key]: v }));

  const fields = useMemo(() => props.fields ?? [], [props.fields]);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const res = await props.onSubmit(values);
      if (res.ok) {
        if (props.onSuccess !== 'stay') SheetAPI.close(id);
      } else {
        setError(res.error ?? t('formSheet.errorFallback'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      {props.title ? <Text style={styles.title}>{props.title}</Text> : null}

      <View style={{ gap: 12 }}>
        {fields.map((f: FormFieldSpec) => {
          if (f.type === 'text' || f.type === 'number') {
            const kbType = f.type === 'number' ? 'numeric' : 'default';
            return (
              <View key={f.key}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={f.placeholder}
                  keyboardType={kbType as any}
                  value={values[f.key]?.toString?.() ?? ''}
                  onChangeText={metin =>
                    onChange(f.key, f.type === 'number' ? Number(metin) : metin)
                  }
                />
              </View>
            );
          }
          if (f.type === 'switch') {
            return (
              <View key={f.key} style={styles.switchRow}>
                <Text style={styles.label}>{f.label}</Text>
                <Switch
                  value={!!values[f.key]}
                  onValueChange={v => onChange(f.key, v)}
                />
              </View>
            );
          }
          return null;
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.submit, busy && { opacity: 0.7 }]}
        onPress={submit}
        disabled={busy}
      >
        <Text style={styles.submitText}>{props.submitLabel ?? t('common.submit')}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  title: { fontSize: 16, fontFamily: 'Inter-Bold' },
  label: { fontSize: 13, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  error: { color: '#d00', marginTop: 4 },
  submit: {
    marginTop: 8,
    backgroundColor: '#222',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: { color: 'white', fontWeight: '700' },
});
