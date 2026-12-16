import React from 'react';
import {
  BrakeCaliperOption,
  BrakeRotorOption,
  PcdPattern,
  RimModel,
  WHEEL_FINISH_OVERRIDES,
  computeTyreAndFitment,
} from '../data/catalog';

export interface WheelAssemblyProps {
  uid: string;
  rim: RimModel;
  rimInch: 14 | 15 | 16 | 17;
  widthJ: number;
  offsetEt: number;
  pcd: PcdPattern;
  wheelFinishId: string;
  lugColorHex: string;
  caliper: BrakeCaliperOption;
  caliperColorHex: string;
  caliperLogoHex: string;
  rotor: BrakeRotorOption;
  rotorSizeMm: number;
  isRear?: boolean;
  showTyre?: boolean;
  wheelSpinDeg?: number;
}

function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [Number((r * Math.cos(rad)).toFixed(2)), Number((r * Math.sin(rad)).toFixed(2))];
}

function pts(coords: [number, number][]): string {
  return coords.map(([x, y]) => `${x},${y}`).join(' ');
}

function arcPath(r: number, startDeg: number, endDeg: number): string {
  const [sx, sy] = polar(r, startDeg);
  const [ex, ey] = polar(r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} ${sweep} ${ex} ${ey}`;
}

function sectorRingPath(
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number
): string {
  const [o1x, o1y] = polar(rOuter, startDeg);
  const [o2x, o2y] = polar(rOuter, endDeg);
  const [i2x, i2y] = polar(rInner, endDeg);
  const [i1x, i1y] = polar(rInner, startDeg);
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return [
    `M ${o1x} ${o1y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${o2x} ${o2y}`,
    `L ${i2x} ${i2y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${i1x} ${i1y}`,
    'Z',
  ].join(' ');
}

/**
 * Renders an entire wheel + tyre + brake rotor + brake caliper assembly centered at (0, 0)
 * where 1 SVG unit = 1 physical millimeter!
 */
export const WheelAssemblyGroup: React.FC<WheelAssemblyProps> = ({
  uid,
  rim,
  rimInch,
  widthJ,
  offsetEt,
  pcd,
  wheelFinishId,
  lugColorHex,
  caliper,
  caliperColorHex,
  caliperLogoHex,
  rotor,
  rotorSizeMm,
  isRear = false,
  showTyre = true,
  wheelSpinDeg = 18,
}) => {
  const fit = computeTyreAndFitment(rimInch, widthJ, offsetEt);
  const tyreR = fit.tyreOuterDiameterMm / 2;
  const rimOuterR = fit.rimOuterFlangeDiameterMm / 2;
  const rimBeadR = fit.rimBeadDiameterMm / 2;

  // Dynamic deep-dish lip & concavity driven by ET (15..48) and Width J (5.0..8.5)
  const dishFactor = Math.max(
    0,
    Math.min(1, (42 - offsetEt) / 26 + (widthJ - 5.5) * 0.14)
  );
  const lipThickness = 9 + dishFactor * 15; // outer step-lip depth in mm
  const spokeOuterR = rimOuterR - lipThickness * 0.72;
  const innerBarrelR = rimBeadR - 12;

  // Resolve wheel finish colors
  const finishOverride = WHEEL_FINISH_OVERRIDES.find((f) => f.id === wheelFinishId);
  const mainSpokeHex = finishOverride?.hex ?? rim.spokeColor;
  const hiSpokeHex = finishOverride?.highlight ?? rim.spokeHighlight;
  const shSpokeHex = finishOverride?.shadow ?? rim.spokeShadow;
  const lipHex = finishOverride?.hex ? finishOverride.highlight! : rim.lipColor;

  // Physically clamp brake rotor radius so rotor + caliper housing fit realistically inside the barrel
  const maxAllowedRotorR = innerBarrelR - (caliper.archType === 'oem-sliding' ? 12 : 17);
  const targetRotorDiameter = isRear ? Math.round(rotorSizeMm * 0.88) : rotorSizeMm;
  const rotorR = Math.max(96, Math.min(targetRotorDiameter / 2, maxAllowedRotorR));
  const hatR = Math.max(54, rotorR * 0.44);

  // Hub & PCD geometry in mm
  const hubOuterR = Math.min(54, spokeOuterR * 0.31);
  const capR = 25;
  const pcdRadius =
    pcd === '4x114.3' || pcd === '5x114.3' ? 39.5 : 36.5;

  // Caliper mounting angle:
  // Front-left wheel (nose facing left): trailing 2:15 o'clock position (68° clockwise from 12 o'clock)
  // Rear-left wheel: leading 9:45 o'clock position (-68° / 292° from 12 o'clock)
  const caliperCenterDeg = isRear ? -68 : 68;
  const isRearDrum = isRear && !caliper.rearDiscConversion;

  // Render Spoke Geometry according to RimArchType
  const renderSpokes = () => {
    const elements: React.ReactNode[] = [];
    const r0 = hubOuterR - 4;
    const r1 = spokeOuterR + 2;

    const addSymmetric = (count: number, builder: (angle: number, idx: number) => React.ReactNode) => {
      for (let i = 0; i < count; i++) {
        elements.push(
          <React.Fragment key={i}>{builder((360 / count) * i, i)}</React.Fragment>
        );
      }
    };

    switch (rim.archType) {
      case 'raxer-hr5': {
        // 5 sculpted split-Y spokes (10 curved motorsport arms) matching R HR5 MGM.jpg
        addSymmetric(5, (a) => {
          const rootL = polar(r0, a - 11);
          const rootR = polar(r0, a + 11);
          const splitC = polar(r0 + (r1 - r0) * 0.24, a);
          const innerCrotchL = polar(r0 + (r1 - r0) * 0.31, a - 4.5);
          const innerCrotchR = polar(r0 + (r1 - r0) * 0.31, a + 4.5);
          const tipL1 = polar(r1, a - 22.5);
          const tipL2 = polar(r1, a - 15.5);
          const tipR1 = polar(r1, a + 15.5);
          const tipR2 = polar(r1, a + 22.5);
          const midOutL = polar(r0 + (r1 - r0) * 0.58, a - 19);
          const midInL = polar(r0 + (r1 - r0) * 0.6, a - 12);
          const midInR = polar(r0 + (r1 - r0) * 0.6, a + 12);
          const midOutR = polar(r0 + (r1 - r0) * 0.58, a + 19);
          return (
            <g>
              <polygon
                points={pts([
                  rootL,
                  midOutL,
                  tipL1,
                  tipL2,
                  midInL,
                  innerCrotchL,
                  splitC,
                  innerCrotchR,
                  midInR,
                  tipR1,
                  tipR2,
                  midOutR,
                  rootR,
                ])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
              <polyline
                points={pts([rootL, midOutL, tipL1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.5}
                opacity={0.75}
              />
              <polyline
                points={pts([innerCrotchR, midInR, tipR1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.4}
                opacity={0.7}
              />
            </g>
          );
        });
        break;
      }

      case 'raxer-nex10': {
        // 5 narrow twin-V stepped pairs (10 sharp straight-tapered arms) matching R NEX10 17 MGM3.jpg
        addSymmetric(5, (a) => (
          <g>
            {[-13.5, 13.5].map((off, j) => {
              const b1 = polar(r0 - 2, a + off * 0.42 - 3.6);
              const b2 = polar(r0 - 2, a + off * 0.42 + 3.6);
              const t2 = polar(r1 + 3, a + off + 2.6);
              const t1 = polar(r1 + 3, a + off - 2.6);
              const s1 = polar(r0 + (r1 - r0) * 0.15, a + off * 0.52);
              const s2 = polar(r1 - 6, a + off);
              return (
                <g key={j}>
                  <polygon
                    points={pts([b1, t1, t2, b2])}
                    fill={`url(#${uid}-spoke-grad)`}
                    stroke={shSpokeHex}
                    strokeWidth={1}
                  />
                  {/* Step-spoke CNC center ridge */}
                  <line
                    x1={s1[0]}
                    y1={s1[1]}
                    x2={s2[0]}
                    y2={s2[1]}
                    stroke={hiSpokeHex}
                    strokeWidth={1.8}
                    opacity={0.85}
                  />
                </g>
              );
            })}
          </g>
        ));
        break;
      }

      case 'bbs-561065': {
        // 5 sleek slender Flow-Form Y-spokes matching FB_IMG_1755511794811.jpg
        addSymmetric(5, (a) => {
          const bL = polar(r0, a - 7.5);
          const bR = polar(r0, a + 7.5);
          const ySplit = polar(r0 + (r1 - r0) * 0.36, a);
          const yL = polar(r0 + (r1 - r0) * 0.34, a - 6.5);
          const yR = polar(r0 + (r1 - r0) * 0.34, a + 6.5);
          const tL1 = polar(r1 + 4, a - 21);
          const tL2 = polar(r1 + 4, a - 16);
          const tR1 = polar(r1 + 4, a + 16);
          const tR2 = polar(r1 + 4, a + 21);
          return (
            <g>
              <polygon
                points={pts([bL, yL, tL1, tL2, ySplit, tR1, tR2, yR, bR])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1}
                strokeLinejoin="round"
              />
              <polyline
                points={pts([bL, yL, tL1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.6}
                opacity={0.85}
              />
              <polyline
                points={pts([ySplit, tR1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.4}
                opacity={0.8}
              />
            </g>
          );
        });
        break;
      }

      case 'rx-297': {
        // 10 Gloss Black + Machined Face grooved spokes matching RX-297 GB+M
        addSymmetric(10, (a) => {
          const b1 = polar(r0, a - 5.2);
          const b2 = polar(r0, a + 5.2);
          const t2 = polar(r1 - 3, a + 3.8);
          const t1 = polar(r1 - 3, a - 3.8);
          const m1 = polar(r0 + 8, a - 2.6);
          const m2 = polar(r0 + 8, a + 2.6);
          const mt2 = polar(r1 - 6, a + 2.3);
          const mt1 = polar(r1 - 6, a - 2.3);
          const g1 = polar(r0 + 18, a);
          const g2 = polar(r1 - 11, a);
          return (
            <g>
              <polygon points={pts([b1, t1, t2, b2])} fill="#121417" />
              <polygon
                points={pts([m1, mt1, mt2, m2])}
                fill={finishOverride?.hex ? `url(#${uid}-spoke-grad)` : '#E4EBF2'}
              />
              <line
                x1={g1[0]}
                y1={g1[1]}
                x2={g2[0]}
                y2={g2[1]}
                stroke="#14171C"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>
          );
        });
        break;
      }

      case 'rx-114': {
        // 8 interlocking diamond Y-mesh spokes + outer flange pockets matching RX-114 DGM
        addSymmetric(8, (a) => {
          const bL = polar(r0, a - 5.5);
          const bR = polar(r0, a + 5.5);
          const mid = polar(r0 + (r1 - r0) * 0.42, a);
          const mL = polar(r0 + (r1 - r0) * 0.4, a - 5);
          const mR = polar(r0 + (r1 - r0) * 0.4, a + 5);
          const tL1 = polar(r1 - 3, a - 18.5);
          const tL2 = polar(r1 - 3, a - 13.5);
          const tR1 = polar(r1 - 3, a + 13.5);
          const tR2 = polar(r1 - 3, a + 18.5);
          return (
            <g>
              <polygon
                points={pts([bL, mL, tL1, tL2, mid, tR1, tR2, mR, bR])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={0.9}
              />
              <polyline
                points={pts([bL, mL, tL1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.3}
                opacity={0.8}
              />
              {/* Outer lip rectangular relief window */}
              <path
                d={sectorRingPath(r1 - 3.5, r1 + 1.5, a - 8.5, a + 8.5)}
                fill="#15181C"
                stroke={hiSpokeHex}
                strokeWidth={0.7}
                opacity={0.9}
              />
            </g>
          );
        });
        break;
      }

      case 'rx-vs01-hb':
      case 'rx-vs01-mbur': {
        // 5 braced twin-Y mesh spokes with side cross-struts matching RX-VS01 HB & MB+U+R
        const isMachinedRed = rim.archType === 'rx-vs01-mbur' && !finishOverride?.hex;
        addSymmetric(5, (a) => {
          const bL = polar(r0, a - 8);
          const bR = polar(r0, a + 8);
          const fork = polar(r0 + (r1 - r0) * 0.34, a);
          const fL = polar(r0 + (r1 - r0) * 0.32, a - 6.5);
          const fR = polar(r0 + (r1 - r0) * 0.32, a + 6.5);
          const tL1 = polar(r1 + 2, a - 23);
          const tL2 = polar(r1 + 2, a - 18);
          const tR1 = polar(r1 + 2, a + 18);
          const tR2 = polar(r1 + 2, a + 23);
          // Cross-brace sub-struts connecting toward neighbor Y-branch
          const subStartL = polar(r0 + (r1 - r0) * 0.62, a - 15.5);
          const subEndL = polar(r1 - 2, a - 31);
          const subStartR = polar(r0 + (r1 - r0) * 0.62, a + 15.5);
          const subEndR = polar(r1 - 2, a + 31);

          return (
            <g>
              {/* Sub-brace struts */}
              <line
                x1={subStartL[0]}
                y1={subStartL[1]}
                x2={subEndL[0]}
                y2={subEndL[1]}
                stroke={isMachinedRed ? '#15171A' : shSpokeHex}
                strokeWidth={4.4}
              />
              <line
                x1={subStartR[0]}
                y1={subStartR[1]}
                x2={subEndR[0]}
                y2={subEndR[1]}
                stroke={isMachinedRed ? '#15171A' : shSpokeHex}
                strokeWidth={4.4}
              />
              <line
                x1={subStartL[0]}
                y1={subStartL[1]}
                x2={subEndL[0]}
                y2={subEndL[1]}
                stroke={isMachinedRed ? '#CED6E0' : hiSpokeHex}
                strokeWidth={1.6}
              />
              <line
                x1={subStartR[0]}
                y1={subStartR[1]}
                x2={subEndR[0]}
                y2={subEndR[1]}
                stroke={isMachinedRed ? '#CED6E0' : hiSpokeHex}
                strokeWidth={1.6}
              />
              {/* Main Y-spoke dark body */}
              <polygon
                points={pts([bL, fL, tL1, tL2, fork, tR1, tR2, fR, bR])}
                fill={isMachinedRed ? '#111317' : `url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1}
              />
              {/* Diamond-cut machined silver top face */}
              <polyline
                points={pts([bL, fL, tL1])}
                fill="none"
                stroke={isMachinedRed ? '#F1F5F9' : hiSpokeHex}
                strokeWidth={isMachinedRed ? 2.4 : 1.5}
              />
              <polyline
                points={pts([bR, fR, tR2])}
                fill="none"
                stroke={isMachinedRed ? '#F1F5F9' : hiSpokeHex}
                strokeWidth={isMachinedRed ? 2.4 : 1.5}
              />
              <polyline
                points={pts([tL2, fork, tR1])}
                fill="none"
                stroke={isMachinedRed ? '#E2E8F0' : hiSpokeHex}
                strokeWidth={isMachinedRed ? 1.8 : 1.2}
              />
            </g>
          );
        });
        break;
      }

      case 'kuracing-vmesh': {
        // 8-root multi-layered Hyper Silver diamond Y-mesh matching KURACING photo
        addSymmetric(8, (a) => {
          const bL = polar(r0, a - 4.5);
          const bR = polar(r0, a + 4.5);
          const split = polar(r0 + (r1 - r0) * 0.3, a);
          const sL = polar(r0 + (r1 - r0) * 0.28, a - 4.5);
          const sR = polar(r0 + (r1 - r0) * 0.28, a + 4.5);
          const tL1 = polar(r1 + 1, a - 20.5);
          const tL2 = polar(r1 + 1, a - 16.5);
          const tR1 = polar(r1 + 1, a + 16.5);
          const tR2 = polar(r1 + 1, a + 20.5);
          // Secondary inner diamond bridge
          const bridge1 = polar(r0 + (r1 - r0) * 0.56, a - 11.5);
          const bridge2 = polar(r1 - 1, a - 3);
          const bridge3 = polar(r0 + (r1 - r0) * 0.56, a + 11.5);
          const bridge4 = polar(r1 - 1, a + 3);
          return (
            <g>
              <line
                x1={bridge1[0]}
                y1={bridge1[1]}
                x2={bridge2[0]}
                y2={bridge2[1]}
                stroke={mainSpokeHex}
                strokeWidth={3.2}
              />
              <line
                x1={bridge3[0]}
                y1={bridge3[1]}
                x2={bridge4[0]}
                y2={bridge4[1]}
                stroke={mainSpokeHex}
                strokeWidth={3.2}
              />
              <polygon
                points={pts([bL, sL, tL1, tL2, split, tR1, tR2, sR, bR])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={0.85}
              />
              <polyline
                points={pts([bL, sL, tL1])}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.4}
                opacity={0.9}
              />
            </g>
          );
        });
        break;
      }

      case 'raxer-rp10x':
      case 'volk-ce28n': {
        // 10 ultra-clean lightweight flow-formed / forged motorsport spokes
        const count = 10;
        addSymmetric(count, (a) => {
          const b1 = polar(r0 - 2, a - 4.8);
          const b2 = polar(r0 - 2, a + 4.8);
          const t2 = polar(r1 + 1, a + 3.0);
          const t1 = polar(r1 + 1, a - 3.0);
          const h1 = polar(r0 + 5, a - 2.2);
          const h2 = polar(r1 - 3, a - 1.6);
          return (
            <g>
              <polygon
                points={pts([b1, t1, t2, b2])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={0.95}
              />
              <line
                x1={h1[0]}
                y1={h1[1]}
                x2={h2[0]}
                y2={h2[1]}
                stroke={hiSpokeHex}
                strokeWidth={1.5}
                opacity={0.8}
              />
            </g>
          );
        });
        break;
      }

      case 'raxer-sr55x': {
        // 5 twin-parallel lightweight track spokes
        addSymmetric(5, (a) => (
          <g>
            {[-9.5, 9.5].map((off, j) => {
              const b1 = polar(r0 - 2, a + off * 0.65 - 3.6);
              const b2 = polar(r0 - 2, a + off * 0.65 + 3.6);
              const t2 = polar(r1 + 1, a + off + 2.8);
              const t1 = polar(r1 + 1, a + off - 2.8);
              return (
                <polygon
                  key={j}
                  points={pts([b1, t1, t2, b2])}
                  fill={`url(#${uid}-spoke-grad)`}
                  stroke={shSpokeHex}
                  strokeWidth={1}
                />
              );
            })}
          </g>
        ));
        break;
      }

      case 'volk-te37-sonic':
      case 'volk-te37-sl':
      case 'raxer-gp1k': {
        // Iconic 6-spoke wide concave forged monoblock (TE37 / GP1K)
        addSymmetric(6, (a, idx) => {
          const halfBase = rim.archType === 'raxer-gp1k' ? 10.5 : 13.5;
          const halfTip = rim.archType === 'raxer-gp1k' ? 8.2 : 10.8;
          const b1 = polar(r0 - 2, a - halfBase);
          const b2 = polar(r0 - 2, a + halfBase);
          const m2 = polar(r0 + (r1 - r0) * 0.5, a + halfTip * 1.04);
          const t2 = polar(r1, a + halfTip);
          const t1 = polar(r1, a - halfTip);
          const m1 = polar(r0 + (r1 - r0) * 0.5, a - halfTip * 1.04);

          // Authentic Volk Racing decal on one spoke (#2 spoke at 120 deg)
          const hasDecal = idx === 1 && rim.spokeDecalColor;
          const d1 = polar(r0 + (r1 - r0) * 0.36, a + halfTip * 0.56);
          const d2 = polar(r0 + (r1 - r0) * 0.84, a + halfTip * 0.56);

          return (
            <g>
              <polygon
                points={pts([b1, m1, t1, t2, m2, b2])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <polyline
                points={pts([b1, m1, t1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.8}
                opacity={0.78}
              />
              {hasDecal && (
                <line
                  x1={d1[0]}
                  y1={d1[1]}
                  x2={d2[0]}
                  y2={d2[1]}
                  stroke={rim.spokeDecalColor}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        });
        break;
      }

      case 'enkei-rpf1': {
        // Iconic Enkei RPF1: stepped inner pocket ring + 6 narrow parallel twin-spoke pairs
        const pocketR = r0 + (r1 - r0) * 0.22;
        elements.push(
          <circle
            key="rpf1-pocket"
            cx={0}
            cy={0}
            r={pocketR}
            fill="none"
            stroke={mainSpokeHex}
            strokeWidth={7}
          />
        );
        addSymmetric(6, (a) => (
          <g>
            {[-7.2, 7.2].map((off, j) => {
              const b1 = polar(pocketR - 3, a + off - 2.7);
              const b2 = polar(pocketR - 3, a + off + 2.7);
              const t2 = polar(r1 - 1, a + off + 2.3);
              const t1 = polar(r1 - 1, a + off - 2.3);
              return (
                <polygon
                  key={j}
                  points={pts([b1, t1, t2, b2])}
                  fill={`url(#${uid}-spoke-grad)`}
                  stroke={shSpokeHex}
                  strokeWidth={0.9}
                />
              );
            })}
          </g>
        ));
        break;
      }

      case 'work-meister-s1':
      case 'spoon-sw388':
      case 'raxer-neo05': {
        // 5 bold motorsport star spokes (+ gold perimeter assembly rivets on Meister S1)
        const isMeister = rim.archType === 'work-meister-s1';
        const spokeEnd = isMeister ? r1 - 5 : r1 + 1;
        if (isMeister) {
          for (let b = 0; b < 25; b++) {
            const [bx, by] = polar(r1 - 1.5, (360 / 25) * b);
            elements.push(
              <circle
                key={`bolt-${b}`}
                cx={bx}
                cy={by}
                r={2.1}
                fill="#D4AF37"
                stroke="#422006"
                strokeWidth={0.6}
              />
            );
          }
        }
        addSymmetric(5, (a) => {
          const hb = rim.archType === 'spoon-sw388' ? 14 : 15.5;
          const ht = rim.archType === 'spoon-sw388' ? 10.5 : 12;
          const b1 = polar(r0 - 2, a - hb);
          const b2 = polar(r0 - 2, a + hb);
          const t2 = polar(spokeEnd, a + ht);
          const t1 = polar(spokeEnd, a - ht);
          return (
            <g>
              <polygon
                points={pts([b1, t1, t2, b2])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <line
                x1={b1[0]}
                y1={b1[1]}
                x2={t1[0]}
                y2={t1[1]}
                stroke={hiSpokeHex}
                strokeWidth={1.6}
                opacity={0.7}
              />
            </g>
          );
        });
        break;
      }

      case 'raxer-sf1': {
        // 12-spoke rally tarmac wheel
        addSymmetric(12, (a) => {
          const b1 = polar(r0 - 2, a - 4.1);
          const b2 = polar(r0 - 2, a + 4.1);
          const t2 = polar(r1 + 1, a + 2.8);
          const t1 = polar(r1 + 1, a - 2.8);
          return (
            <polygon
              points={pts([b1, t1, t2, b2])}
              fill={`url(#${uid}-spoke-grad)`}
              stroke={shSpokeHex}
              strokeWidth={0.85}
            />
          );
        });
        break;
      }

      case 'axia-oem':
      default: {
        // Exact Perodua Axia 2025 AV OEM 14" 4-split-V (8-spoke) wheel from user video frame_11!
        addSymmetric(4, (a) => {
          const bL = polar(r0 - 2, a - 16);
          const bR = polar(r0 - 2, a + 16);
          const notch = polar(r0 + (r1 - r0) * 0.24, a);
          const nL = polar(r0 + (r1 - r0) * 0.26, a - 6.5);
          const nR = polar(r0 + (r1 - r0) * 0.26, a + 6.5);
          const tL1 = polar(r1, a - 26);
          const tL2 = polar(r1, a - 15.5);
          const tR1 = polar(r1, a + 15.5);
          const tR2 = polar(r1, a + 26);
          return (
            <g>
              <polygon
                points={pts([bL, tL1, tL2, nL, notch, nR, tR1, tR2, bR])}
                fill={`url(#${uid}-spoke-grad)`}
                stroke={shSpokeHex}
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
              <polyline
                points={pts([bL, tL1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.8}
                opacity={0.9}
              />
              <polyline
                points={pts([nR, tR1])}
                fill="none"
                stroke={hiSpokeHex}
                strokeWidth={1.6}
                opacity={0.85}
              />
            </g>
          );
        });
        break;
      }
    }

    return elements;
  };

  // Render High-Precision Rotor Surface Pattern (Drilled / Slotted / J-Hook / Carbon Ceramic)
  const renderRotorPattern = () => {
    const nodes: React.ReactNode[] = [];
    const rMin = hatR + 9;
    const rMax = rotorR - 7;

    if (rotor.pattern === 'cross-drilled' || rotor.pattern === 'carbon-ceramic') {
      const arms = 10;
      for (let i = 0; i < arms; i++) {
        const baseA = (360 / arms) * i;
        for (let k = 0; k < 3; k++) {
          const frac = (k + 0.5) / 3;
          const hr = rMin + (rMax - rMin) * frac;
          const ha = baseA + k * 7.5;
          const [hx, hy] = polar(hr, ha);
          nodes.push(
            <g key={`h-${i}-${k}`}>
              <circle cx={hx + 0.6} cy={hy + 0.6} r={2.8} fill="#E2E8F0" opacity={0.55} />
              <circle cx={hx} cy={hy} r={2.5} fill="#0E1014" stroke="#475569" strokeWidth={0.6} />
            </g>
          );
        }
      }
    } else if (rotor.pattern === 'slotted') {
      const slots = 8;
      for (let i = 0; i < slots; i++) {
        const a0 = (360 / slots) * i;
        const p1 = polar(rMin + 2, a0);
        const pm = polar((rMin + rMax) / 2, a0 + 10);
        const p2 = polar(rMax - 1, a0 + 22);
        const d = `M ${p1[0]} ${p1[1]} Q ${pm[0]} ${pm[1]} ${p2[0]} ${p2[1]}`;
        nodes.push(
          <g key={`sl-${i}`}>
            <path d={d} fill="none" stroke="#E2E8F0" strokeWidth={2.8} strokeLinecap="round" opacity={0.5} />
            <path d={d} fill="none" stroke="#111418" strokeWidth={1.9} strokeLinecap="round" />
          </g>
        );
      }
    } else if (rotor.pattern === 'drilled-slotted') {
      const groups = 6;
      for (let i = 0; i < groups; i++) {
        const a0 = (360 / groups) * i;
        const p1 = polar(rMin + 2, a0);
        const pm = polar((rMin + rMax) / 2, a0 + 9);
        const p2 = polar(rMax - 1, a0 + 20);
        const d = `M ${p1[0]} ${p1[1]} Q ${pm[0]} ${pm[1]} ${p2[0]} ${p2[1]}`;
        nodes.push(
          <g key={`ds-s-${i}`}>
            <path d={d} fill="none" stroke="#F1F5F9" strokeWidth={2.7} strokeLinecap="round" opacity={0.55} />
            <path d={d} fill="none" stroke="#0E1116" strokeWidth={1.85} strokeLinecap="round" />
          </g>
        );
        for (let k = 0; k < 3; k++) {
          const frac = (k + 0.5) / 3;
          const hr = rMin + (rMax - rMin) * frac;
          const ha = a0 + 28 + k * 6.5;
          const [hx, hy] = polar(hr, ha);
          nodes.push(
            <g key={`ds-h-${i}-${k}`}>
              <circle cx={hx + 0.5} cy={hy + 0.5} r={2.7} fill="#E2E8F0" opacity={0.6} />
              <circle cx={hx} cy={hy} r={2.4} fill="#0D0F13" stroke="#475569" strokeWidth={0.55} />
            </g>
          );
        }
      }
    } else if (rotor.pattern === 'ap-jhook') {
      // Staggered concentric motorsport J-Hook grooves
      const hooks = 8;
      for (let i = 0; i < hooks; i++) {
        const aOuter = (360 / hooks) * i;
        const rOut = rMin + (rMax - rMin) * 0.72;
        const [ox1, oy1] = polar(rOut - 10, aOuter);
        const [ox2, oy2] = polar(rOut + 5, aOuter + 9);
        const [ox3, oy3] = polar(rOut + 1, aOuter + 14);
        const dOut = `M ${ox1} ${oy1} Q ${ox2} ${oy2} ${ox3} ${oy3}`;

        const aInner = aOuter + 22.5;
        const rIn = rMin + (rMax - rMin) * 0.34;
        const [ix1, iy1] = polar(rIn - 6, aInner);
        const [ix2, iy2] = polar(rIn + 8, aInner + 11);
        const [ix3, iy3] = polar(rIn + 3, aInner + 17);
        const dIn = `M ${ix1} ${iy1} Q ${ix2} ${iy2} ${ix3} ${iy3}`;

        nodes.push(
          <g key={`jh-${i}`}>
            <path d={dOut} fill="none" stroke="#E2E8F0" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
            <path d={dOut} fill="none" stroke="#111419" strokeWidth={1.7} strokeLinecap="round" />
            <path d={dIn} fill="none" stroke="#E2E8F0" strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
            <path d={dIn} fill="none" stroke="#111419" strokeWidth={1.7} strokeLinecap="round" />
          </g>
        );
      }
    }

    return nodes;
  };

  // Render High-Precision Multi-Piston Brake Caliper with Logo, Pistons, Pins, Bleeder & Fluid Bridge
  const renderCaliper = () => {
    const isOem = caliper.archType === 'oem-sliding';
    const is6Pot =
      caliper.archType === 'brembo-6pot' ||
      caliper.archType === 'porsche-pccb' ||
      caliper.archType === 'endless-6pot' ||
      caliper.archType === 'ap-radical';

    const baseHalfSweep = isOem ? 20 : is6Pot ? 41 : 33;
    const halfSweep = isRear ? baseHalfSweep * 0.78 : baseHalfSweep;
    const startA = caliperCenterDeg - halfSweep;
    const endA = caliperCenterDeg + halfSweep;

    const calOuterR = Math.min(innerBarrelR - 3, rotorR + (isOem ? 10 : 14));
    const calInnerR = Math.max(hatR - 4, rotorR - (isOem ? 42 : is6Pot ? 56 : 50));
    const midR = (calInnerR + calOuterR) / 2;

    const logoPathId = `${uid}-cal-logo-arc`;
    // Keep text upright on both right (+68°) and left (-68°) calipers
    const logoArcD =
      caliperCenterDeg >= 0
        ? arcPath(midR + 2, startA + 5, endA - 5)
        : arcPath(midR + 2, endA - 5, startA + 5);

    const pistonAngles = isOem
      ? [caliperCenterDeg]
      : is6Pot && !isRear
        ? [caliperCenterDeg - 23, caliperCenterDeg, caliperCenterDeg + 23]
        : [caliperCenterDeg - 15, caliperCenterDeg + 15];

    const pistonRadii =
      is6Pot && !isRear ? [8.5, 10.2, 11.8] : isOem ? [12] : [10.5, 11.5];

    // Bleed nipple at top edge of caliper
    const topAngle = caliperCenterDeg >= 0 ? startA + 3 : endA - 3;
    const [bl1x, bl1y] = polar(calOuterR - 2, topAngle);
    const [bl2x, bl2y] = polar(calOuterR + 5.5, topAngle);

    // External fluid crossover pipe at bottom edge of caliper
    const botAngle = caliperCenterDeg >= 0 ? endA - 3 : startA + 3;
    const [fp1x, fp1y] = polar(calInnerR + 7, botAngle);
    const [fp2x, fp2y] = polar(calOuterR - 7, botAngle);

    return (
      <g>
        <defs>
          <path id={logoPathId} d={logoArcD} />
        </defs>

        {/* Brake pad swept friction contact shadow on rotor */}
        <path
          d={sectorRingPath(calInnerR - 3, rotorR, startA - 4, endA + 4)}
          fill="#07090C"
          opacity={0.34}
        />

        {/* Brake pad backing plate sticking slightly out of caliper jaws */}
        <path
          d={sectorRingPath(calInnerR + 3, calOuterR - 8, startA - 2, endA + 2)}
          fill="#2B3038"
          stroke="#475569"
          strokeWidth={0.8}
        />

        {/* Main Monoblock Caliper Housing */}
        <path
          d={sectorRingPath(calInnerR, calOuterR, startA, endA)}
          fill={caliperColorHex}
          stroke="#0B0D10"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />

        {/* 3D Specular Ridge & Bevel Highlight along outer caliper body */}
        <path
          d={sectorRingPath(midR + 4, calOuterR - 2.5, startA + 2, endA - 2)}
          fill="#FFFFFF"
          opacity={0.18}
        />
        <path
          d={sectorRingPath(calInnerR + 1.5, calInnerR + 7, startA + 1.5, endA - 1.5)}
          fill="#000000"
          opacity={0.24}
        />

        {/* AP Racing Radi-CAL open asymmetric web windows */}
        {caliper.archType === 'ap-radical' && (
          <>
            <path
              d={sectorRingPath(calOuterR - 11, calOuterR - 3, caliperCenterDeg - 22, caliperCenterDeg - 5)}
              fill="#171A20"
              stroke="#94A3B8"
              strokeWidth={0.7}
            />
            <path
              d={sectorRingPath(calOuterR - 11, calOuterR - 3, caliperCenterDeg + 5, caliperCenterDeg + 22)}
              fill="#171A20"
              stroke="#94A3B8"
              strokeWidth={0.7}
            />
          </>
        )}

        {/* Machined Circular Piston Relief Bosses & Titanium Hex Hardware */}
        {pistonAngles.map((pa, idx) => {
          const [px, py] = polar(midR - 1, pa);
          const pr = pistonRadii[idx] ?? 10;
          const [boltInX, boltInY] = polar(calInnerR + 5.5, pa);
          const [boltOutX, boltOutY] = polar(calOuterR - 5.5, pa);
          return (
            <g key={`pis-${idx}`}>
              <circle
                cx={px}
                cy={py}
                r={pr}
                fill="none"
                stroke="#000000"
                strokeWidth={1.6}
                opacity={0.28}
              />
              <circle
                cx={px}
                cy={py}
                r={pr - 1.4}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={0.9}
                opacity={0.24}
              />
              {!isOem && (
                <>
                  <circle cx={boltInX} cy={boltInY} r={2.1} fill="#CBD5E1" stroke="#1E293B" strokeWidth={0.6} />
                  <circle cx={boltOutX} cy={boltOutY} r={2.1} fill="#CBD5E1" stroke="#1E293B" strokeWidth={0.6} />
                </>
              )}
            </g>
          );
        })}

        {/* Stainless Pad Guide Pins & Anti-Rattle Cross-Spring Clip */}
        {!isOem && (
          <>
            <path
              d={sectorRingPath(calOuterR - 5.5, calOuterR - 1.2, caliperCenterDeg - 11, caliperCenterDeg + 11)}
              fill="#1A1D22"
              stroke="#94A3B8"
              strokeWidth={0.7}
            />
            {[-9, 9].map((pinOff, pIdx) => {
              const [p1x, p1y] = polar(calOuterR - 12, caliperCenterDeg + pinOff);
              const [p2x, p2y] = polar(calOuterR - 1, caliperCenterDeg + pinOff);
              return (
                <line
                  key={`pin-${pIdx}`}
                  x1={p1x}
                  y1={p1y}
                  x2={p2x}
                  y2={p2y}
                  stroke="#E2E8F0"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Bleed nipple */}
            <line
              x1={bl1x}
              y1={bl1y}
              x2={bl2x}
              y2={bl2y}
              stroke="#D4AF37"
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <circle cx={bl2x} cy={bl2y} r={1.8} fill="#111317" />
            {/* Fluid crossover line */}
            <line
              x1={fp1x}
              y1={fp1y}
              x2={fp2x}
              y2={fp2y}
              stroke="#CBD5E1"
              strokeWidth={2.2}
              strokeLinecap="round"
            />
          </>
        )}

        {/* Crisp Brand Typography on Caliper Face */}
        {caliper.logoText && (
          <text
            fill={caliperLogoHex}
            fontSize={
              caliper.archType === 'brembo-4pot' || caliper.archType === 'brembo-6pot'
                ? isRear
                  ? 11
                  : 13.5
                : isRear
                  ? 8.5
                  : 10.5
            }
            fontWeight={800}
            fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
            letterSpacing={caliper.logoText === 'PORSCHE' ? '2.2px' : '0.8px'}
          >
            <textPath href={`#${logoPathId}`} startOffset="50%" textAnchor="middle">
              {caliper.logoText}
            </textPath>
          </text>
        )}
      </g>
    );
  };

  // Render Dynamic PCD Lug Holes & Racing Lug Nuts (4x100, 4x114.3, 8H100/114.3, 5x100, 5x114.3)
  const renderPcdLugs = () => {
    const nodes: React.ReactNode[] = [];
    if (pcd === '8H100/114.3') {
      for (let i = 0; i < 8; i++) {
        const a = i * 45 + 22.5;
        const isPrimary = i % 2 === 0;
        const [lx, ly] = polar(isPrimary ? 36.5 : 39.2, a);
        nodes.push(
          <g key={`lug8-${i}`}>
            <circle cx={lx} cy={ly} r={5.4} fill="#0D0F13" stroke="#334155" strokeWidth={0.8} />
            {isPrimary ? (
              <>
                <circle cx={lx} cy={ly} r={3.7} fill={lugColorHex} stroke="#0F172A" strokeWidth={0.7} />
                <circle cx={lx} cy={ly} r={1.6} fill="#111827" />
              </>
            ) : (
              <circle cx={lx} cy={ly} r={2.5} fill="#1E242D" />
            )}
          </g>
        );
      }
    } else {
      const count = pcd.startsWith('5x') ? 5 : 4;
      const offsetDeg = count === 4 ? 45 : 36;
      for (let i = 0; i < count; i++) {
        const [lx, ly] = polar(pcdRadius, i * (360 / count) + offsetDeg);
        nodes.push(
          <g key={`lug-${i}`}>
            <circle cx={lx} cy={ly} r={6.1} fill="#0E1014" stroke="#334155" strokeWidth={0.9} />
            <circle cx={lx} cy={ly} r={4.2} fill={lugColorHex} stroke="#0F172A" strokeWidth={0.8} />
            <circle cx={lx} cy={ly} r={1.8} fill="#111827" />
          </g>
        );
      }
    }
    return nodes;
  };

  const [valveX, valveY] = polar(spokeOuterR - 3, 202);
  const [valveTipX, valveTipY] = polar(spokeOuterR - 11, 202);
  const [qcDotX, qcDotY] = polar(rimOuterR - 4.5, 74);

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-tyre-grad`} cx="50%" cy="50%" r="50%">
          <stop offset="62%" stopColor="#141619" />
          <stop offset="76%" stopColor="#262A30" />
          <stop offset="89%" stopColor="#1B1E23" />
          <stop offset="97%" stopColor="#2D323A" />
          <stop offset="100%" stopColor="#111316" />
        </radialGradient>

        <radialGradient id={`${uid}-rotor-grad`} cx="45%" cy="40%" r="55%">
          {rotor.pattern === 'carbon-ceramic' ? (
            <>
              <stop offset="0%" stopColor="#4A4F57" />
              <stop offset="55%" stopColor="#353940" />
              <stop offset="88%" stopColor="#4F555E" />
              <stop offset="100%" stopColor="#26292E" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#949CA6" />
              <stop offset="45%" stopColor="#D8DFE8" />
              <stop offset="75%" stopColor="#AAB2BD" />
              <stop offset="93%" stopColor="#E4EAF1" />
              <stop offset="100%" stopColor="#7C8591" />
            </>
          )}
        </radialGradient>

        <linearGradient id={`${uid}-spoke-grad`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={hiSpokeHex} />
          <stop offset="45%" stopColor={mainSpokeHex} />
          <stop offset="85%" stopColor={shSpokeHex} />
          <stop offset="100%" stopColor={mainSpokeHex} />
        </linearGradient>

        <linearGradient id={`${uid}-lip-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="35%" stopColor={lipHex} />
          <stop offset="75%" stopColor={shSpokeHex} />
          <stop offset="100%" stopColor={lipHex} />
        </linearGradient>

        <path id={`${uid}-tyre-top-arc`} d={arcPath((tyreR + rimOuterR) / 2 - 2, -62, 62)} />
        <path id={`${uid}-tyre-bot-arc`} d={arcPath((tyreR + rimOuterR) / 2 + 3, 242, 118)} />
        <path id={`${uid}-lip-text-arc`} d={arcPath(rimOuterR - lipThickness * 0.42, -140, 140)} />
      </defs>

      {/* 1. TYRE RUBBER SIDEWALL & TREAD SHOULDER (SPINS WITH WHEEL) */}
      {showTyre && (
        <g transform={wheelSpinDeg ? `rotate(${wheelSpinDeg})` : undefined}>
          <circle cx={0} cy={0} r={tyreR} fill={`url(#${uid}-tyre-grad)`} />
          {/* Outer tread shoulder blocks */}
          <circle
            cx={0}
            cy={0}
            r={tyreR - 3.5}
            fill="none"
            stroke="#0E1013"
            strokeWidth={5}
            strokeDasharray="7 5"
            opacity={0.75}
          />
          {/* Molded sidewall rib rings */}
          <circle
            cx={0}
            cy={0}
            r={(tyreR + rimOuterR) / 2 + (tyreR - rimOuterR) * 0.22}
            fill="none"
            stroke="#363B44"
            strokeWidth={1.1}
            opacity={0.65}
          />
          <circle
            cx={0}
            cy={0}
            r={rimOuterR + 4.5}
            fill="none"
            stroke="#0B0C0F"
            strokeWidth={3.2}
            opacity={0.85}
          />
          {/* Embossed Tyre Brand & Dynamic Tyre Size on Sidewall */}
          {tyreR - rimOuterR >= 36 && (
            <>
              <text
                fill="#525965"
                fontSize={Math.min(13.5, Math.max(9.5, (tyreR - rimOuterR) * 0.19))}
                fontWeight={800}
                fontFamily="'Orbitron', 'Inter', sans-serif"
                letterSpacing="2.5px"
              >
                <textPath href={`#${uid}-tyre-top-arc`} startOffset="50%" textAnchor="middle">
                  {fit.brandLabel}
                </textPath>
              </text>
              <text
                fill="#4B525E"
                fontSize={Math.min(12, Math.max(8.5, (tyreR - rimOuterR) * 0.17))}
                fontWeight={700}
                fontFamily="'Plus Jakarta Sans', sans-serif"
                letterSpacing="1.8px"
              >
                <textPath href={`#${uid}-tyre-bot-arc`} startOffset="50%" textAnchor="middle">
                  {fit.tyreSpec} · EXTRA LOAD
                </textPath>
              </text>
            </>
          )}
        </g>
      )}

      {/* 2. DEEP INNER WHEEL BARREL CAVITY */}
      <circle cx={0} cy={0} r={rimOuterR} fill="#0B0D11" />
      <circle
        cx={0}
        cy={0}
        r={innerBarrelR}
        fill="#12151B"
        stroke="#222730"
        strokeWidth={2}
      />

      {/* 3. BRAKE SYSTEM (OEM REAR DRUM OR HIGH-PRECISION ROTOR + MULTI-PISTON CALIPER) */}
      {isRearDrum ? (
        <g>
          <circle
            cx={0}
            cy={0}
            r={Math.min(108, innerBarrelR - 14)}
            fill="#23272E"
            stroke="#3B414C"
            strokeWidth={2.5}
          />
          <circle
            cx={0}
            cy={0}
            r={Math.min(82, innerBarrelR - 32)}
            fill="#1A1D23"
            stroke="#30353F"
            strokeWidth={1.5}
          />
        </g>
      ) : (
        <g>
          {/* Rotor Disc Friction Ring */}
          <circle
            cx={0}
            cy={0}
            r={rotorR}
            fill={`url(#${uid}-rotor-grad)`}
            stroke="#475569"
            strokeWidth={1.6}
          />
          {/* Concentric CNC lathe shimmer rings */}
          <circle
            cx={0}
            cy={0}
            r={rotorR * 0.84}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={0.7}
            opacity={rotor.pattern === 'carbon-ceramic' ? 0.08 : 0.28}
          />
          <circle
            cx={0}
            cy={0}
            r={rotorR * 0.67}
            fill="none"
            stroke="#1E293B"
            strokeWidth={0.7}
            opacity={0.25}
          />
          {/* Ceramic matrix cross-hatch texture */}
          {rotor.pattern === 'carbon-ceramic' && (
            <circle
              cx={0}
              cy={0}
              r={(rotorR + hatR) / 2}
              fill="none"
              stroke="#1F2329"
              strokeWidth={rotorR - hatR - 4}
              strokeDasharray="3 3"
              opacity={0.35}
            />
          )}

          {/* Drilled / Slotted / J-Hook Grooves (spins with rotor) */}
          <g transform={wheelSpinDeg ? `rotate(${wheelSpinDeg})` : undefined}>
            {renderRotorPattern()}
          </g>

          {/* Center Anodized Rotor Bell Hat & Floating Bobbins */}
          <g transform={wheelSpinDeg ? `rotate(${wheelSpinDeg})` : undefined}>
            <circle
              cx={0}
              cy={0}
              r={hatR}
              fill={rotor.hatColor}
              stroke="#111318"
              strokeWidth={1.8}
            />
            {rotor.floatingBobbins &&
              Array.from({ length: 10 }).map((_, bi) => {
                const [bx, by] = polar(hatR, bi * 36 + 18);
                return (
                  <g key={`bob-${bi}`}>
                    <circle cx={bx} cy={by} r={3.6} fill="#CBD5E1" stroke="#0F172A" strokeWidth={0.8} />
                    <circle cx={bx} cy={by} r={1.5} fill="#1E293B" />
                  </g>
                );
              })}
          </g>

          {/* Multi-Piston Brake Caliper Mounted Stationary Over Rotor */}
          {renderCaliper()}
        </g>
      )}

      {/* 4–7. ROTATING WHEEL BARREL LIP, SPOKES, LUGS & CENTER CAP */}
      <g transform={wheelSpinDeg ? `rotate(${wheelSpinDeg})` : undefined}>
        {/* Outer lip ring whose thickness responds dynamically to ET & Width J */}
        <circle
          cx={0}
          cy={0}
          r={rimOuterR - lipThickness / 2}
          fill="none"
          stroke={`url(#${uid}-lip-grad)`}
          strokeWidth={lipThickness}
        />
        <circle
          cx={0}
          cy={0}
          r={rimOuterR - 1.2}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.5}
          opacity={0.55}
        />
        {/* Optional Red / Blue Anodized Undercut Ring (e.g. RX-VS01 MB+U+R & Raxer RP10X) */}
        {rim.undercutColor && (
          <circle
            cx={0}
            cy={0}
            r={spokeOuterR - 3}
            fill="none"
            stroke={rim.undercutColor}
            strokeWidth={6.5}
            opacity={0.95}
          />
        )}

        {/* Tire Valve Stem */}
        <line
          x1={valveX}
          y1={valveY}
          x2={valveTipX}
          y2={valveTipY}
          stroke="#1E293B"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <circle cx={valveTipX} cy={valveTipY} r={1.8} fill="#94A3B8" />

        {/* 5. WHEEL SPOKES & CENTER HUB */}
        <circle
          cx={0}
          cy={0}
          r={hubOuterR}
          fill={`url(#${uid}-spoke-grad)`}
          stroke={shSpokeHex}
          strokeWidth={1.3}
        />
        {renderSpokes()}

        {/* Milled / Engraved Rim Lip Branding (RAXER, KURACING, GEAR RACING FORGED SERIES, FLOW FORM) */}
        {rim.lipText && (
          <text
            fill={rim.archType === 'rx-297' ? '#F8FAFC' : hiSpokeHex}
            fontSize={rim.archType === 'rx-297' ? 8.2 : 7.2}
            fontWeight={800}
            fontFamily="'Orbitron', 'Inter', sans-serif"
            letterSpacing={rim.archType === 'rx-297' ? '5px' : '2.2px'}
            opacity={0.92}
          >
            <textPath href={`#${uid}-lip-text-arc`} startOffset="50%" textAnchor="middle">
              {rim.lipText}
            </textPath>
          </text>
        )}

        {/* OEM Factory Blue QC Balance Dot on Perodua OEM Wheel (from video frame_11!) */}
        {rim.archType === 'axia-oem' && (
          <circle cx={qcDotX} cy={qcDotY} r={2.8} fill="#1D4ED8" />
        )}

        {/* 6. DYNAMIC PCD LUG HOLES & FORGED LUG NUTS */}
        {renderPcdLugs()}

        {/* 7. CENTER CAP BADGE */}
        <circle cx={0} cy={0} r={capR} fill="#14171C" stroke={hiSpokeHex} strokeWidth={1.6} />
        <circle
          cx={0}
          cy={0}
          r={capR - 3.5}
          fill={rim.archType === 'axia-oem' ? '#BFC7D1' : '#1B1F26'}
          stroke={rim.capAccent}
          strokeWidth={1.3}
        />
        <text
          x={0}
          y={3.6}
          textAnchor="middle"
          fill={rim.archType === 'axia-oem' ? '#334155' : rim.capAccent}
          fontSize={rim.capText.length >= 4 ? 8.2 : 12.5}
          fontWeight={800}
          fontFamily="'Orbitron', 'Plus Jakarta Sans', sans-serif"
          letterSpacing="0.6px"
        >
          {rim.capText}
        </text>
      </g>
    </g>
  );
};

/**
 * Standalone Wheel + Brake Thumbnail Preview SVG for Rim & Brake Selector Cards
 */
export const StandaloneWheelPreview: React.FC<
  Omit<WheelAssemblyProps, 'uid'> & { sizePx?: number }
> = ({ sizePx = 88, ...props }) => {
  const uid = React.useId().replace(/:/g, '');
  const fit = computeTyreAndFitment(props.rimInch, props.widthJ, props.offsetEt);
  const r = (props.showTyre === false ? fit.rimOuterFlangeDiameterMm : fit.tyreOuterDiameterMm) / 2 + 8;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      <WheelAssemblyGroup uid={`thumb-${uid}`} {...props} />
    </svg>
  );
};
