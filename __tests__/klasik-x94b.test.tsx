/**
 * X94b · geri/başlık rolü 44 dp: `BackHeader` + Classic emir başlıkları + SK mağaza geri.
 * Görünen boy aynı kalır; basılabilir alan yerleşim ölçüsünden 44 × 44'e tamamlanır.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { DOKUNMA_HEDEFI } from '../src/utils/metrics';
import { useDokunmaPayi } from '../src/hook/useDokunmaPayi';
import BackHeader from '../src/components/BackHeader';

const kok = join(__dirname, '..');
const oku = (y: string) => readFileSync(join(kok, y), 'utf8');
const dolas = (d: string): string[] =>
  readdirSync(join(kok, d)).flatMap(a => {
    const y = join(d, a);
    if (a === '__tests__' || y.includes(join('screens', 'Admin'))) return [];
    return statSync(join(kok, y)).isDirectory() ? dolas(y) : /\.tsx$/.test(a) ? [y] : [];
  });

/** `<Pressable …>` açılış etiketi (süslü parantez derinliğiyle). */
const etiketler = (s: string): string[] => {
  const out: string[] = [];
  let i = s.indexOf('<Pressable');
  while (i >= 0) {
    let d = 0;
    let j = i + 10;
    for (; j < s.length; j++) {
      const c = s[j];
      if (c === '{') d++;
      else if (c === '}') d--;
      else if (c === '>' && d === 0) break;
    }
    out.push(s.slice(i, j));
    i = s.indexOf('<Pressable', j);
  }
  return out;
};

const yerlesim = (width: number, height: number) =>
  ({ nativeEvent: { layout: { x: 0, y: 0, width, height } } }) as never;

describe('useDokunmaPayi', () => {
  const Olc: React.FC<{ kayit: (p: ReturnType<typeof useDokunmaPayi>) => void }> = ({ kayit }) => {
    kayit(useDokunmaPayi());
    return null;
  };

  it('ölçülen boyu 44 dp\'ye tamamlar, büyük ölçüde pay açmaz', () => {
    let son!: ReturnType<typeof useDokunmaPayi>;
    act(() => {
      ReactTestRenderer.create(<Olc kayit={p => (son = p)} />);
    });
    expect(son.hitSlop).toBeUndefined(); // ölçü yokken uydurma pay yok
    act(() => son.onLayout(yerlesim(20, 20)));
    const p = son.hitSlop!;
    expect(20 + p.top! + p.bottom!).toBe(DOKUNMA_HEDEFI);
    expect(20 + p.left! + p.right!).toBe(DOKUNMA_HEDEFI);
    act(() => son.onLayout(yerlesim(220, 24)));
    expect(son.hitSlop).toEqual({ top: 10, bottom: 10, left: 0, right: 0 });
    expect(son.ustte).toEqual({ zIndex: 1 });
  });
});

describe('BackHeader', () => {
  it('başlıklı geri: yerleşimden sonra basılabilir boy 44 dp, görünen stil aynı', () => {
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      r = ReactTestRenderer.create(<BackHeader onPress={() => {}} title="Profil" testID="g" />);
    });
    const d = () => r.root.findAll(n => n.props.testID === 'g' && typeof n.props.onLayout === 'function')[0];
    const stil = d().props.style;
    act(() => d().props.onLayout(yerlesim(120, 24)));
    const p = d().props.hitSlop;
    expect(24 + p.top + p.bottom).toBeGreaterThanOrEqual(DOKUNMA_HEDEFI);
    expect(d().props.style).toEqual(stil);
    expect(JSON.stringify(stil)).toContain('"zIndex":1');
  });
});

describe('rol taraması: geri dönen her Pressable 44 dp', () => {
  const dosyalar = [...dolas('src/components'), ...dolas('src/screens'), ...dolas('src/sk')];
  const geriler = dosyalar.flatMap(y => {
    const s = oku(y);
    return etiketler(s)
      .filter(e => /goBack/.test(e))
      .map(e => ({ y, e, s }));
  });

  it('taranan küme boş değil (vakum yok)', () => {
    expect(geriler.length).toBeGreaterThanOrEqual(17);
  });

  it.each([
    'src/components/BackHeader.tsx',
    'src/screens/CreateOrderScreen/index.tsx',
    'src/screens/LimitOrderScreen/Header/index.tsx',
    'src/sk/ekranlar/magaza/MagazaEkrani.tsx',
    'src/sk/ekranlar/magaza/AbonelikDurumuEkrani.tsx',
  ])('%s ölçülen payı kullanır', y => {
    expect(oku(y)).toMatch(/useDokunmaPayi\(\)/);
    expect(oku(y)).toMatch(/onLayout=\{(payi|geriPayi)\.onLayout\}/);
    // Komşu payın üstüne binip dokunuşu yutmasın (Android, X94b mağaza ölçümü).
    expect(oku(y)).toMatch(/(payi|geriPayi)\.ustte/);
  });

  it('her geri: ölçülen pay ya da 44 boylu kutu + hitSlop', () => {
    const eksik = geriler
      .filter(({ e, s }) => {
        if (/Payi\.onLayout/.test(e)) return false;
        const kutu = /height:\s*(44|[\w.]*hedef)\b/;
        if (!/hitSlop=/.test(e)) return true;
        // Satır içi `height` adlı stilin üstüne yazar: varsa yalnız ona bakılır.
        if (/height:/.test(e)) return !kutu.test(e);
        const ad = e.match(/style=\{\[?\s*(\w+)\.(\w+)/);
        if (!ad) return true;
        const tanim = s.match(new RegExp(`\\b${ad[2]}:\\s*\\{[^}]*\\}`));
        return !(tanim && kutu.test(tanim[0]));
      })
      .map(({ y }) => y);
    expect(eksik).toEqual([]);
  });
});
