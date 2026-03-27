import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../utils/theme';

interface Props { size?: number; variant?: 'default' | 'ember' | 'light'; }

export function SonderMark({ size = 40, variant = 'default' }: Props) {
  const c = {
    default: { outer: Colors.void, inner: Colors.void, iris: Colors.dusk, dot: Colors.mist },
    ember: { outer: Colors.ember, inner: Colors.ember, iris: '#EF9F27', dot: '#FBF7F0' },
    light: { outer: '#AFA9EC', inner: '#AFA9EC', iris: Colors.sonder, dot: Colors.reverie },
  }[variant];
  const r = size / 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={r} cy={r} r={r - 1} fill="none" stroke={c.outer} strokeWidth={1.5} />
      <Circle cx={r} cy={r} r={r * 0.5} fill={c.inner} />
      <Circle cx={r + r * 0.12} cy={r - r * 0.1} r={r * 0.22} fill={c.iris} />
      <Circle cx={r + r * 0.22} cy={r - r * 0.2} r={r * 0.08} fill={c.dot} />
    </Svg>
  );
}
