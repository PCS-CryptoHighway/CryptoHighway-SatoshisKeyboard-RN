// A-5 spike (throwaway, branch sk-spike, never merged). Runs every probe once at launch and logs one
// `SPIKE {json}` line per result to logcat; the host script (spike/kos.sh) reads them, drives the
// scroll flings and pulls `dumpsys gfxinfo` per phase.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createMMKV } from 'react-native-mmkv';
import { AudioContext } from 'react-native-audio-api';
import { trigger } from 'react-native-haptic-feedback';
import { Canvas, Picture, Skia, createPicture } from '@shopify/react-native-skia';
import { FlashList } from '@shopify/flash-list';
import { useDerivedValue, useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { createClockStore, fmtUsd, fmtPct, isPrice, firstOf, pick, BEAT_MS, SK_CORE_SPIKE, type WsMessage } from '@ch/sk-core';
import { PROBES, runProbes, perfProbes } from './olcum/intlProbes';
import GOLDEN from './olcum/golden.json';

const now = () => performance.now();
const r2 = (n: number) => Math.round(n * 100) / 100;
const sleep = (ms: number) => new Promise<void>(res => setTimeout(res, ms));
const W = Dimensions.get('window').width;

type Line = { id: string; text: string; ok: boolean | null };

function log(id: string, data: Record<string, unknown>) {
  console.log('SPIKE ' + JSON.stringify({ id, ...data }));
}

function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => (s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN);
  const mean = s.reduce((a, b) => a + b, 0) / Math.max(1, s.length);
  return { n: s.length, mean: r2(mean), p50: r2(q(0.5)), p95: r2(q(0.95)), p99: r2(q(0.99)), max: r2(s[s.length - 1] ?? NaN) };
}

function frameStats(dts: number[]) {
  const st = stats(dts);
  return { ...st, fps: r2(1000 / st.mean), over25ms: dts.filter(d => d > 25).length, over33ms: dts.filter(d => d > 33.4).length };
}

// --- lab probes (no UI) ------------------------------------------------------------------------------

function intlLab(): Line[] {
  const got = runProbes();
  const golden = GOLDEN as Record<string, string>;
  const fails = PROBES.filter(p => got[p.id] !== golden[p.id]).map(p => ({ id: p.id, grup: p.grup, hermes: got[p.id], v8: golden[p.id] }));
  const byGroup: Record<string, { ok: number; total: number }> = {};
  for (const p of PROBES) {
    const g = (byGroup[p.grup] ??= { ok: 0, total: 0 });
    g.total++;
    if (got[p.id] === golden[p.id]) g.ok++;
  }
  log('intl', { byGroup, fails, hermesIntl: typeof (globalThis as any).HermesInternal?.getRuntimeProperties === 'function' ? (globalThis as any).HermesInternal.getRuntimeProperties() : null, deviceTz: Intl.DateTimeFormat().resolvedOptions().timeZone, deviceLocale: Intl.DateTimeFormat().resolvedOptions().locale });
  for (const f of fails) log('intl-fark', f);
  const perf = perfProbes(now);
  log('intl-perf', perf);
  return [
    ...Object.entries(byGroup).map(([g, v]) => ({ id: 'intl:' + g, text: `${v.ok}/${v.total} V8 ile aynı`, ok: v.ok === v.total })),
    { id: 'intl:perf', text: `fmtUsd ${perf['fmtUsd (cached NumberFormat)'].usPerCall} µs · fmtNum ${perf['fmtNum (toLocaleString per call)'].usPerCall} µs · NY saat ${perf['newYorkClock (formatToParts)'].usPerCall} µs`, ok: null },
  ];
}

function tsLab(): Line[] {
  const t0 = now();
  const store = createClockStore('sk');
  store.getState().setOffset(1_000_500, 1_000_000);
  store.getState().go('arcade');
  const s = store.getState();
  const msg: WsMessage = { type: 'market:price_update', symbol: 'BTCUSDT', price: 64000, ts: 1 };
  const ok =
    s.offsetMs === 500 && s.dunya === 'arcade' && s.kabuk === 'sk' && isPrice(msg) && firstOf(['esik', 'x'] as const) === 'esik' &&
    pick({ a: 1 as number | undefined }, 'a', 2) === 1 && BEAT_MS.strike === 900 && fmtUsd(1) === '$1.00';
  const ms = now() - t0;
  log('ts-tuketim', { ok, ms: r2(ms), version: SK_CORE_SPIKE });
  return [{ id: 'ts:@ch/sk-core', text: `${SK_CORE_SPIKE} ESM import + zustand store ${ok ? 'çalıştı' : 'HATALI'} (${r2(ms)} ms)`, ok }];
}

function mmkvLab(): Line[] {
  const N = 10000;
  let t = now();
  const mm = createMMKV({ id: 'sk-spike' });
  const createMs = now() - t;
  const launches = (mm.getNumber('launches') ?? 0) + 1;
  mm.set('launches', launches);
  for (const k of mm.getAllKeys()) if (k !== 'launches') mm.remove(k);
  t = now();
  for (let i = 0; i < N; i++) mm.set('k' + i, 'v' + i);
  const setMs = now() - t;
  t = now();
  let hits = 0;
  for (let i = 0; i < N; i++) if (mm.getString('k' + i) === 'v' + i) hits++;
  const getMs = now() - t;
  const obj = { wallet: 'demo', gold: 1234.5, beats: Array.from({ length: 40 }, (_, i) => ({ i, at: 1790000000000 + i })) };
  t = now();
  for (let i = 0; i < 1000; i++) mm.set('j' + i, JSON.stringify(obj));
  for (let i = 0; i < 1000; i++) JSON.parse(mm.getString('j' + i) as string);
  const jsonMs = now() - t;
  const ok = hits === N;
  const res = { ok, launches, createMs: r2(createMs), set10k: r2(setMs), get10k: r2(getMs), json1kRoundTrip: r2(jsonMs), jsonBytes: JSON.stringify(obj).length };
  log('mmkv', res);
  return [{ id: 'mmkv', text: `create ${res.createMs} · set10k ${res.set10k} · get10k ${res.get10k} · json1k ${res.json1kRoundTrip} ms · açılış #${launches}`, ok }];
}

async function asyncStorageLab(): Promise<Line[]> {
  const N = 500;
  let t = now();
  for (let i = 0; i < N; i++) await AsyncStorage.setItem('spike' + i, 'v' + i);
  const setMs = now() - t;
  t = now();
  let hits = 0;
  for (let i = 0; i < N; i++) if ((await AsyncStorage.getItem('spike' + i)) === 'v' + i) hits++;
  const getMs = now() - t;
  await AsyncStorage.multiRemove(Array.from({ length: N }, (_, i) => 'spike' + i));
  const res = { ok: hits === N, set500: r2(setMs), get500: r2(getMs) };
  log('asyncstorage', res);
  return [{ id: 'asyncstorage', text: `kıyas: set500 ${res.set500} · get500 ${res.get500} ms`, ok: res.ok }];
}

function wav(seconds: number, sr: number): ArrayBuffer {
  const n = Math.floor(seconds * sr);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.sin((2 * Math.PI * 660 * i) / sr) * Math.exp(-i / (sr * 0.05)) * 12000), true);
  return buf;
}

async function audioLab(): Promise<Line[]> {
  let t = now();
  const ctx = new AudioContext();
  const createMs = now() - t;
  const sr = ctx.sampleRate;
  t = now();
  const len = Math.floor(sr * 0.04);
  const click = ctx.createBuffer(1, len, sr);
  const data = new Float32Array(len);
  for (let i = 0; i < len; i++) data[i] = Math.sin((2 * Math.PI * 1800 * i) / sr) * Math.exp(-i / (sr * 0.006)) * 0.5;
  click.copyToChannel(data, 0);
  const bufferMs = now() - t;
  const startCosts: number[] = [];
  const ct0 = ctx.currentTime;
  for (let i = 0; i < 30; i++) {
    const s0 = now();
    const src = ctx.createBufferSource();
    src.buffer = click;
    src.connect(ctx.destination);
    src.start(ctx.currentTime + 0.05 + i * 0.05);
    startCosts.push(now() - s0);
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  gain.gain.value = 0.15;
  osc.frequency.value = 440;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + 1.7);
  osc.stop(ctx.currentTime + 1.9);
  await sleep(800);
  const ct1 = ctx.currentTime;
  t = now();
  let decoded: { duration: number; sampleRate: number; length: number } | null = null;
  let decodeErr: string | null = null;
  try {
    const b = await ctx.decodeAudioData(wav(0.3, 44100));
    decoded = { duration: r2(b.duration), sampleRate: b.sampleRate, length: b.length };
  } catch (e) {
    decodeErr = e instanceof Error ? e.message : String(e);
  }
  const decodeMs = now() - t;
  await sleep(1400);
  const state = ctx.state;
  await ctx.close();
  const advanced = r2(ct1 - ct0);
  const ok = state === 'running' && advanced > 0.5 && decoded !== null;
  const res = { ok, state, sampleRate: sr, createMs: r2(createMs), clickBufferMs: r2(bufferMs), startCost: stats(startCosts), currentTimeAdvancedS: advanced, wallS: 0.8, decodeWav300msMs: r2(decodeMs), decoded, decodeErr };
  log('audio', res);
  return [{ id: 'audio-api', text: `ctx ${res.createMs} ms (${sr} Hz, ${state}) · start p50 ${res.startCost.p50} ms · saat +${advanced}s/0.8s · decode ${res.decodeWav300msMs} ms`, ok }];
}

function hapticLab(): Line[] {
  const costs: number[] = [];
  let err: string | null = null;
  try {
    for (let i = 0; i < 20; i++) {
      const t = now();
      trigger(i % 2 ? 'impactLight' : 'notificationSuccess', { enableVibrateFallback: true, ignoreAndroidSystemSettings: true });
      costs.push(now() - t);
    }
  } catch (e) {
    err = e instanceof Error ? e.message : String(e);
  }
  const res = { ok: err === null, err, call: stats(costs) };
  log('haptic', res);
  return [{ id: 'haptic', text: `20 tetik · çağrı p50 ${res.call.p50} ms · max ${res.call.max} ms${err ? ' · ' + err : ''}`, ok: res.ok }];
}

function skiaOffscreenLab(): Line[] {
  const surface = Skia.Surface.MakeOffscreen(512, 512);
  const gpu = surface !== null;
  const surf = surface ?? Skia.Surface.Make(512, 512);
  if (!surf) {
    log('skia-offscreen', { ok: false, err: 'no surface' });
    return [{ id: 'skia:offscreen', text: 'yüzey açılamadı', ok: false }];
  }
  const canvas = surf.getCanvas();
  const paint = Skia.Paint();
  paint.setColor(Skia.Color('#F7931A'));
  const times: number[] = [];
  let w = 0;
  for (let k = 0; k < 20; k++) {
    const t = now();
    canvas.clear(Skia.Color('black'));
    for (let i = 0; i < 1000; i++) canvas.drawCircle((i * 37) % 512, (i * 91) % 512, 3 + (i % 5), paint);
    surf.flush();
    const img = surf.makeImageSnapshot();
    w = img.width();
    times.push(now() - t);
  }
  const res = { ok: w === 512, gpu, frame1000circles: stats(times) };
  log('skia-offscreen', res);
  return [{ id: 'skia:offscreen', text: `${gpu ? 'GPU' : 'CPU'} 1000 daire p50 ${res.frame1000circles.p50} ms · p95 ${res.frame1000circles.p95} ms`, ok: res.ok }];
}

// --- visual phases -----------------------------------------------------------------------------------

function useFrameMeter(id: string, durationMs: number, onDone: (id: string, dts: number[]) => void) {
  const dts = useSharedValue<number[]>([]);
  const start = useSharedValue(-1);
  const done = useSharedValue(false);
  useFrameCallback(fi => {
    'worklet';
    if (done.value) return;
    if (start.value < 0) start.value = fi.timestamp;
    if (fi.timeSincePreviousFrame !== null) {
      dts.modify(a => {
        'worklet';
        a.push(fi.timeSincePreviousFrame as number);
        return a;
      });
    }
    if (fi.timestamp - start.value >= durationMs) {
      done.value = true;
      scheduleOnRN(onDone, id, dts.value.slice());
    }
  });
}

function Parcaciklar({ n, id, durationMs, onDone }: { n: number; id: string; durationMs: number; onDone: (id: string, dts: number[]) => void }) {
  const clock = useSharedValue(0);
  useFrameCallback(fi => {
    'worklet';
    clock.value = fi.timestamp;
  });
  useFrameMeter(id, durationMs, onDone);
  const picture = useDerivedValue(() =>
    createPicture(canvas => {
      const paint = Skia.Paint();
      paint.setColor(Skia.Color('#F7931A'));
      const time = clock.value / 1000;
      for (let i = 0; i < n; i++) {
        const a = i * 3.883 + time * (0.6 + (i % 7) * 0.15);
        const rad = 18 + ((i * 37) % 150);
        canvas.drawCircle(W / 2 + Math.cos(a) * rad, 170 + Math.sin(a) * rad * 0.9, 1.5 + (i % 4), paint);
      }
    }),
  );
  return (
    <Canvas style={{ width: W, height: 340 }}>
      <Picture picture={picture} />
    </Canvas>
  );
}

type Row = { id: number; sira: number; deger: number; degisim: number };
const ROWS: Row[] = Array.from({ length: 5000 }, (_, i) => ({ id: i, sira: i + 1, deger: (5000 - i) * 1234.56, degisim: ((i * 7919) % 2001) / 100 - 10 }));

const Satir = React.memo(({ item }: { item: Row }) => (
  <View style={st.row}>
    <Text style={st.rank}>#{item.sira}</Text>
    <Text style={st.name}>test satırı {item.id}</Text>
    <Text style={st.val}>{fmtUsd(item.deger)}</Text>
    <Text style={[st.pct, { color: item.degisim >= 0 ? '#3c3' : '#e44' }]}>{fmtPct(item.degisim)}</Text>
  </View>
));

function Liste({ onDone }: { onDone: (id: string, dts: number[]) => void }) {
  const mountAt = useRef(now()).current;
  useFrameMeter('flashlist-frames', 25000, onDone);
  return (
    <FlashList
      data={ROWS}
      renderItem={({ item }) => <Satir item={item} />}
      keyExtractor={x => String(x.id)}
      onLoad={({ elapsedTimeInMs }) => log('flashlist-onload', { ok: true, rows: ROWS.length, elapsedTimeInMs: r2(elapsedTimeInMs), mountToLoadMs: r2(now() - mountAt) })}
    />
  );
}

// --- app ---------------------------------------------------------------------------------------------

type Phase = 'lab' | 'skia500' | 'skia2000' | 'flash';

export default function SpikeApp() {
  const [lines, setLines] = useState<Line[]>([]);
  const [phase, setPhase] = useState<Phase>('lab');
  const add = useCallback((ls: Line[]) => setLines(prev => [...prev, ...ls]), []);
  const t0 = useRef(now()).current;

  useEffect(() => {
    (async () => {
      log('phase', { phase: 'lab', sinceMountMs: r2(now() - t0) });
      for (const lab of [tsLab, intlLab, mmkvLab, hapticLab, skiaOffscreenLab]) {
        try {
          add(lab());
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          log('lab-throw', { lab: lab.name, msg });
          add([{ id: lab.name, text: 'THROW ' + msg, ok: false }]);
        }
        await sleep(50);
      }
      for (const lab of [asyncStorageLab, audioLab]) {
        try {
          add(await lab());
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          log('lab-throw', { lab: lab.name, msg });
          add([{ id: lab.name, text: 'THROW ' + msg, ok: false }]);
        }
      }
      await sleep(1500);
      log('phase', { phase: 'skia500' });
      setPhase('skia500');
    })();
  }, [add, t0]);

  const onFrames = useCallback(
    (id: string, dts: number[]) => {
      const s = frameStats(dts);
      log(id, { ok: true, ...s });
      add([{ id, text: `${s.fps} fps · p50 ${s.p50} · p99 ${s.p99} · max ${s.max} ms · >25ms ${s.over25ms}`, ok: null }]);
      if (id === 'skia500-frames') {
        log('phase', { phase: 'skia2000' });
        setPhase('skia2000');
      } else if (id === 'skia2000-frames') {
        log('phase', { phase: 'flash' });
        setPhase('flash');
      } else if (id === 'flashlist-frames') {
        log('phase', { phase: 'bitti' });
      }
    },
    [add],
  );

  const ozet = useMemo(() => lines.map(l => `${l.ok === null ? '·' : l.ok ? '✓' : '✗'} ${l.id}: ${l.text}`).join('\n'), [lines]);

  return (
    <View style={st.root}>
      <Text style={st.title}>A-5 SPIKE · atılır · faz: {phase}</Text>
      <ScrollView style={st.ozet}>
        <Text style={st.mono}>{ozet}</Text>
      </ScrollView>
      <View style={st.stage}>
        {phase === 'skia500' && <Parcaciklar key="500" n={500} id="skia500-frames" durationMs={8000} onDone={onFrames} />}
        {phase === 'skia2000' && <Parcaciklar key="2000" n={2000} id="skia2000-frames" durationMs={8000} onDone={onFrames} />}
        {phase === 'flash' && <Liste onDone={onFrames} />}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0b0f', paddingTop: 36 },
  title: { color: '#F7931A', fontSize: 14, fontWeight: '700', paddingHorizontal: 12, paddingBottom: 6 },
  ozet: { maxHeight: 300, paddingHorizontal: 12 },
  mono: { color: '#ddd', fontSize: 10.5, fontFamily: 'monospace', lineHeight: 15 },
  stage: { flex: 1, borderTopWidth: 1, borderTopColor: '#333' },
  row: { flexDirection: 'row', alignItems: 'center', height: 44, paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#222' },
  rank: { color: '#888', width: 56, fontSize: 12, fontFamily: 'monospace' },
  name: { color: '#ddd', flex: 1, fontSize: 13 },
  val: { color: '#fff', width: 120, textAlign: 'right', fontSize: 13, fontFamily: 'monospace' },
  pct: { width: 70, textAlign: 'right', fontSize: 12, fontFamily: 'monospace' },
});
