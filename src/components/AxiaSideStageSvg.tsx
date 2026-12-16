import React from 'react';
import {
  AXIA_OFFICIAL_SPECS,
  BrakeCaliperOption,
  BrakeRotorOption,
  PaintOption,
  PcdPattern,
  RimModel,
  computeTyreAndFitment,
} from '../data/catalog';
import { WheelAssemblyGroup } from './WheelAndBrakeSvg';

export type StageCameraView = 'side' | 'front-wheel' | 'rear-wheel' | 'blueprint';
export type StudioSceneTheme = 'pts-color' | 'porsche-light' | 'concrete-courtyard' | 'dark-showroom';

export interface AxiaBuildConfig {
  paint: PaintOption;
  customHex?: string | null;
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
  rideDropMm: number; // 0 to 45 mm
  aeroKitEnabled: boolean; // DFD 8398 Video Aero Package (Canards, Lip, Skirt, GT Wing, Carbon Caps)
  blackRoofWrap: boolean;
  windowTintPct: number; // 20..85 darkness %
  wheelSpinDeg: number; // 0..90 deg spoke spin
}

interface AxiaSideStageProps {
  config: AxiaBuildConfig;
  stockConfig?: AxiaBuildConfig;
  beforeAfterSplitPct?: number | null; // null = off, 0..100 = split curtain X %
  cameraView: StageCameraView;
  sceneTheme: StudioSceneTheme;
  showPtsBackdropTitle?: boolean;
  svgRef?: React.RefObject<SVGSVGElement>;
}

const GROUND_Y = 1740;
const Y = (hMm: number) => Number((GROUND_Y - hMm).toFixed(1));

const VIEWBOX_BY_CAMERA: Record<StageCameraView, string> = {
  side: '-250 70 4260 1850',
  'front-wheel': '130 980 1090 830',
  'rear-wheel': '2610 810 1190 980',
  blueprint: '-290 10 4360 1980',
};

/**
 * Renders a single complete Perodua Axia 2025 AV (D74A) vehicle instance in 1:1 mm coordinates
 */
const AxiaVehicleInstance: React.FC<{
  uid: string;
  cfg: AxiaBuildConfig;
}> = ({ uid, cfg }) => {
  const fit = computeTyreAndFitment(cfg.rimInch, cfg.widthJ, cfg.offsetEt);
  const tyreR = fit.tyreOuterDiameterMm / 2;

  // Tires always rest firmly on Y(0); body shifts with tyre radius delta minus suspension lowering drop
  const wheelCenterH = tyreR;
  const bodyShiftH = tyreR - AXIA_OFFICIAL_SPECS.oemTyreOuterDiameterMm / 2 - cfg.rideDropMm;
  const bodyTranslateY = Number((-bodyShiftH).toFixed(2));

  const baseHex = cfg.customHex || cfg.paint.hex;
  const hiHex = cfg.customHex ? '#FFFFFF' : cfg.paint.highlightHex;
  const deepHex = cfg.customHex ? '#1E242B' : cfg.paint.deepHex;
  const shiftHex = cfg.paint.secondaryShiftHex || hiHex;

  const isMatteOrSatin = cfg.paint.finish === 'matte' || cfg.paint.finish === 'satin';
  const isGloss =
    cfg.paint.finish === 'solid' ||
    cfg.paint.finish === 'metallic' ||
    cfg.paint.finish === 'pearl' ||
    cfg.paint.finish === 'gloss-wrap';
  const isChameleon = cfg.paint.finish === 'chameleon';
  const isCarbonBody = cfg.paint.finish === 'carbon';

  const fAxleX = AXIA_OFFICIAL_SPECS.frontAxleX; // 670 mm
  const rAxleX = AXIA_OFFICIAL_SPECS.rearAxleX; // 3195 mm

  // Exact circular wheel arch cutouts concentric with (670, 295) and (3195, 295), R = 342 mm
  // Points (cx + 332, 213), (cx, 637), (cx - 320, 174) all lie on circle R = 342 mm!
  const bodySilhouettePath = [
    `M ${fAxleX - 332} ${Y(213)}`, // (338, Y(213)) front edge of front arch
    `L 230 ${Y(196)}`,
    `Q 92 ${Y(198)} 36 ${Y(232)}`,
    `Q 12 ${Y(295)} 3 ${Y(385)}`,
    `Q -2 ${Y(455)} 10 ${Y(555)}`, // x = 0 mm front nose apex
    `Q 22 ${Y(642)} 56 ${Y(695)}`,
    `Q 64 ${Y(710)} 86 ${Y(722)}`, // hood leading lip
    `C 265 ${Y(818)} 605 ${Y(908)} 935 ${Y(958)}`, // sculpted DNGA clamshell hood
    `L 964 ${Y(966)}`, // wiper cowl step
    `C 1190 ${Y(1178)} 1418 ${Y(1392)} 1618 ${Y(1468)}`, // sleek A-pillar & windshield
    `C 1815 ${Y(1501)} 1965 ${Y(1505)} 2110 ${Y(1505)}`, // exact 1,505 mm official roof peak!
    `C 2490 ${Y(1505)} 2845 ${Y(1488)} 3095 ${Y(1456)}`, // roof sweep to tailgate hinge
    `L 3252 ${Y(1464)}`, // integrated AV factory roof spoiler top
    `Q 3266 ${Y(1452)} 3255 ${Y(1434)}`,
    `L 3168 ${Y(1412)}`, // tuck under spoiler to rear glass
    `C 3345 ${Y(1272)} 3465 ${Y(1158)} 3568 ${Y(1056)}`, // rear windshield slope
    `Q 3648 ${Y(1022)} 3688 ${Y(945)}`, // wrap-around AV taillight spine
    `Q 3700 ${Y(880)} 3686 ${Y(812)}`,
    `Q 3746 ${Y(782)} 3758 ${Y(685)}`, // rear bumper step
    `Q 3763 ${Y(565)} 3750 ${Y(435)}`, // x = 3,760 mm rearmost bumper apex
    `Q 3736 ${Y(310)} 3704 ${Y(254)}`,
    `Q 3630 ${Y(224)} ${rAxleX + 332} ${Y(213)}`, // (3527, Y(213)) trailing edge of rear arch
    // True circular rear wheel arch R = 342 mm over rear axle (3195, 295)
    `A 342 342 0 0 0 ${rAxleX} ${Y(637)}`,
    `A 342 342 0 0 0 ${rAxleX - 320} ${Y(174)}`, // (2875, Y(174))
    // Flat DNGA rocker sill between wheel arches
    `L ${fAxleX + 338} ${Y(174)}`, // (1008, Y(174))
    // True circular front wheel arch R = 342 mm over front axle (670, 295)
    `A 342 342 0 0 0 ${fAxleX} ${Y(637)}`,
    `A 342 342 0 0 0 ${fAxleX - 332} ${Y(213)}`,
    'Z',
  ].join(' ');

  // Glasshouse window surround path
  const windowFramePath = [
    `M 1118 ${Y(964)}`,
    `C 1305 ${Y(1148)} 1475 ${Y(1312)} 1642 ${Y(1418)}`,
    `C 1845 ${Y(1446)} 2035 ${Y(1450)} 2240 ${Y(1448)}`,
    `C 2545 ${Y(1444)} 2785 ${Y(1426)} 2962 ${Y(1386)}`,
    `Q 3022 ${Y(1366)} 3038 ${Y(1258)}`,
    `Q 3044 ${Y(1165)} 2982 ${Y(1095)}`,
    `Q 2935 ${Y(1056)} 2855 ${Y(1046)}`,
    `L 2042 ${Y(998)}`,
    `L 1118 ${Y(964)}`,
    'Z',
  ].join(' ');

  const frontTintOpacity = Math.min(0.88, Math.max(0.22, (cfg.windowTintPct - 15) / 100));
  const rearTintOpacity = Math.min(0.94, Math.max(0.38, (cfg.windowTintPct + 12) / 100));

  return (
    <g>
      <defs>
        {/* Main 3D Studio Sheet-Metal Vertical Contour Shader */}
        <linearGradient id={`${uid}-body-vert`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hiHex} />
          <stop offset="16%" stopColor={baseHex} />
          <stop offset="44%" stopColor={isChameleon ? shiftHex : hiHex} />
          <stop offset="50%" stopColor={baseHex} />
          <stop offset="78%" stopColor={deepHex} />
          <stop offset="93%" stopColor={baseHex} />
          <stop offset="100%" stopColor={deepHex} />
        </linearGradient>

        {/* Chameleon / Metallic Longitudinal Sheen Overlay */}
        <linearGradient id={`${uid}-body-horiz`} x1="0%" y1="20%" x2="100%" y2="75%">
          <stop offset="0%" stopColor={hiHex} stopOpacity={isChameleon ? 0.45 : 0.18} />
          <stop offset="48%" stopColor={baseHex} stopOpacity={0} />
          <stop offset="100%" stopColor={isChameleon ? shiftHex : deepHex} stopOpacity={isChameleon ? 0.55 : 0.24} />
        </linearGradient>

        {/* 3K Carbon Fiber Twill Micro-Weave Pattern */}
        <pattern id={`${uid}-carbon-pat`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="14" height="14" fill="#181A1F" />
          <rect x="0" y="0" width="7" height="7" fill="#2D323B" />
          <rect x="7" y="7" width="7" height="7" fill="#2D323B" />
          <rect x="0" y="7" width="7" height="7" fill="#21252C" />
          <line x1="0" y1="0" x2="14" y2="0" stroke="#47505E" strokeWidth="0.8" opacity="0.45" />
        </pattern>

        {/* Ruby LED Taillight Glow */}
        <linearGradient id={`${uid}-taillight-grad`} x1="0%" y1="0%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#7F1D1D" />
          <stop offset="45%" stopColor="#DC2626" />
          <stop offset="85%" stopColor="#FF3B3B" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>

        {/* Window Sky Reflection Gradient */}
        <linearGradient id={`${uid}-glass-refl`} x1="15%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.34} />
          <stop offset="38%" stopColor="#DCEBFF" stopOpacity={0.12} />
          <stop offset="55%" stopColor="#0F172A" stopOpacity={0} />
          <stop offset="100%" stopColor="#94A3B8" stopOpacity={0.14} />
        </linearGradient>

        {/* Studio Ground Contact Shadow */}
        <radialGradient id={`${uid}-ground-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity={0.68} />
          <stop offset="65%" stopColor="#000000" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0} />
        </radialGradient>

        <clipPath id={`${uid}-body-clip`}>
          <path d={bodySilhouettePath} />
        </clipPath>
        <clipPath id={`${uid}-window-clip`}>
          <path d={windowFramePath} />
        </clipPath>
      </defs>

      {/* 1. STUDIO FLOOR AMBIENT & TIRE CONTACT SHADOWS */}
      <ellipse cx={1930} cy={GROUND_Y + 8} rx={1920} ry={46} fill={`url(#${uid}-ground-shadow)`} />
      <ellipse cx={fAxleX} cy={GROUND_Y + 4} rx={250} ry={22} fill="#000000" opacity={0.65} />
      <ellipse cx={rAxleX} cy={GROUND_Y + 4} rx={250} ry={22} fill="#000000" opacity={0.65} />

      {/* 2. DARK ACOUSTIC INNER FENDER WELLS & COILOVER STRUTS (BEHIND WHEELS) */}
      <g transform={`translate(0, ${bodyTranslateY})`}>
        {/* Underbody chassis floor */}
        <rect x={340} y={Y(310)} width={3160} height={145} rx={20} fill="#0E1014" />

        {/* Front & Rear Fender Liner Cavities */}
        {[fAxleX, rAxleX].map((ax, idx) => (
          <g key={`well-${idx}`}>
            <circle cx={ax} cy={Y(295)} r={354} fill="#0A0C10" />
            <circle cx={ax} cy={Y(295)} r={336} fill="#11141B" />
          </g>
        ))}
      </g>

      {/* 3. FRONT & REAR HIGH-PRECISION WHEEL + TYRE + ROTOR + CALIPER ASSEMBLIES */}
      <g transform={`translate(${fAxleX}, ${Y(wheelCenterH)})`}>
        <WheelAssemblyGroup
          uid={`${uid}-front-wheel`}
          rim={cfg.rim}
          rimInch={cfg.rimInch}
          widthJ={cfg.widthJ}
          offsetEt={cfg.offsetEt}
          pcd={cfg.pcd}
          wheelFinishId={cfg.wheelFinishId}
          lugColorHex={cfg.lugColorHex}
          caliper={cfg.caliper}
          caliperColorHex={cfg.caliperColorHex}
          caliperLogoHex={cfg.caliperLogoHex}
          rotor={cfg.rotor}
          rotorSizeMm={cfg.rotorSizeMm}
          wheelSpinDeg={cfg.wheelSpinDeg}
          isRear={false}
        />
      </g>

      <g transform={`translate(${rAxleX}, ${Y(wheelCenterH)})`}>
        <WheelAssemblyGroup
          uid={`${uid}-rear-wheel`}
          rim={cfg.rim}
          rimInch={cfg.rimInch}
          widthJ={cfg.widthJ}
          offsetEt={cfg.offsetEt}
          pcd={cfg.pcd}
          wheelFinishId={cfg.wheelFinishId}
          lugColorHex={cfg.lugColorHex}
          caliper={cfg.caliper}
          caliperColorHex={cfg.caliperColorHex}
          caliperLogoHex={cfg.caliperLogoHex}
          rotor={cfg.rotor}
          rotorSizeMm={cfg.rotorSizeMm}
          wheelSpinDeg={cfg.wheelSpinDeg}
          isRear={true}
        />
      </g>

      {/* 4. PAINTED / WRAPPED 2025 PERODUA AXIA AV BODY SHELL (IN FRONT OF TOP TIRE TUCK) */}
      <g transform={`translate(0, ${bodyTranslateY})`}>
        {/* Base Body Paint or Carbon Wrap */}
        <path
          d={bodySilhouettePath}
          fill={isCarbonBody ? `url(#${uid}-carbon-pat)` : `url(#${uid}-body-vert)`}
        />
        {!isCarbonBody && (
          <path d={bodySilhouettePath} fill={`url(#${uid}-body-horiz)`} />
        )}

        {/* Clipped Studio Reflections, Sculpted Creases, Roof Wrap & Fender Flares */}
        <g clipPath={`url(#${uid}-body-clip)`}>
          {/* Optional Gloss Black Contrast Roof Wrap */}
          {cfg.blackRoofWrap && (
            <path
              d={`M 1520 ${Y(1530)} L 3290 ${Y(1530)} L 3260 ${Y(1425)} L 1575 ${Y(1425)} Z`}
              fill="#14171C"
            />
          )}

          {/* Upper Shoulder & Hood Softbox Specular Highlight Ribbon */}
          <path
            d={`M 55 ${Y(708)} C 280 ${Y(815)} 620 ${Y(902)} 960 ${Y(952)} L 3590 ${Y(1035)} L 3610 ${Y(982)} L 950 ${Y(908)} C 610 ${Y(862)} 275 ${Y(775)} 45 ${Y(675)} Z`}
            fill="#FFFFFF"
            opacity={isMatteOrSatin ? 0.11 : isCarbonBody ? 0.08 : 0.28}
          />

          {/* Crisp Gloss Studio Horizon Reflection Band (Sharp on Spray Paint, Diffused on Satin/Matte Wrap) */}
          {isGloss && (
            <path
              d={`M 20 ${Y(585)} Q 1850 ${Y(655)} 3740 ${Y(695)} L 3740 ${Y(650)} Q 1850 ${Y(612)} 20 ${Y(545)} Z`}
              fill="#FFFFFF"
              opacity={0.22}
            />
          )}

          {/* Dynamic DNGA Lower Door Scallop Character Crease & Shadow */}
          <path
            d={`M 1035 ${Y(345)} L 2810 ${Y(410)} L 2845 ${Y(275)} L 1020 ${Y(255)} Z`}
            fill="#000000"
            opacity={isCarbonBody ? 0.25 : 0.14}
          />
          <line
            x1={1035}
            y1={Y(347)}
            x2={2815}
            y2={Y(412)}
            stroke="#FFFFFF"
            strokeWidth={3.5}
            opacity={isMatteOrSatin ? 0.18 : 0.42}
          />

          {/* Sculpted 3D Circular Fender Blister Flare Highlights (matching video frame_11!) */}
          <path
            d={`M ${fAxleX - 365} ${Y(235)} A 382 382 0 0 1 ${fAxleX + 372} ${Y(215)}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={8}
            opacity={isMatteOrSatin ? 0.14 : 0.32}
          />
          <path
            d={`M ${rAxleX - 356} ${Y(215)} A 382 382 0 0 1 ${rAxleX + 365} ${Y(242)}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={8}
            opacity={isMatteOrSatin ? 0.14 : 0.32}
          />
          {/* Thin rolled wheel-arch lip rim shadow */}
          <circle cx={fAxleX} cy={Y(295)} r={344} fill="none" stroke="#0F172A" strokeWidth={4} opacity={0.35} />
          <circle cx={rAxleX} cy={Y(295)} r={344} fill="none" stroke="#0F172A" strokeWidth={4} opacity={0.35} />

          {/* CRISP AUTOMOTIVE PANEL SHUTLINES */}
          {/* Clamshell Hood-to-Fender Shutline (video frame_00 & frame_11) */}
          <path
            d={`M 455 ${Y(790)} C 625 ${Y(855)} 785 ${Y(908)} 958 ${Y(958)}`}
            fill="none"
            stroke="#14181F"
            strokeWidth={3}
            opacity={0.72}
          />
          {/* Front Bumper-to-Fender Diagonal Shutline (video frame_00) */}
          <path
            d={`M 265 ${Y(660)} L ${fAxleX - 245} ${Y(535)}`}
            fill="none"
            stroke="#14181F"
            strokeWidth={2.8}
            opacity={0.72}
          />
          {/* Rear Bumper-to-Quarter Diagonal Shutline (video frame_05) */}
          <path
            d={`M 3530 ${Y(835)} L ${rAxleX + 245} ${Y(535)}`}
            fill="none"
            stroke="#14181F"
            strokeWidth={2.8}
            opacity={0.72}
          />
          {/* Front Door Leading Edge Shutline */}
          <path
            d={`M 1085 ${Y(964)} Q 1052 ${Y(620)} 1068 ${Y(182)}`}
            fill="none"
            stroke="#11141A"
            strokeWidth={3.4}
            opacity={0.82}
          />
          {/* B-Pillar / Front-to-Rear Door Shutline + Black Rubber Door Edge Guard (frame_09) */}
          <path
            d={`M 2042 ${Y(998)} Q 2048 ${Y(615)} 2018 ${Y(182)}`}
            fill="none"
            stroke="#0D1015"
            strokeWidth={cfg.aeroKitEnabled ? 5.2 : 3.4}
            opacity={0.88}
          />
          {/* Rear Door Trailing Shutline curving around rear arch + Black Edge Guard (frame_04 & frame_08) */}
          <path
            d={`M 2992 ${Y(1105)} C 2960 ${Y(885)} 2915 ${Y(695)} 2812 ${Y(285)}`}
            fill="none"
            stroke="#0D1015"
            strokeWidth={cfg.aeroKitEnabled ? 5.2 : 3.4}
            opacity={0.88}
          />
        </g>

        {/* Subtle Body Outline Stroke */}
        <path
          d={bodySilhouettePath}
          fill="none"
          stroke="#0F172A"
          strokeWidth={2.2}
          opacity={0.35}
        />

        {/* 5. GLASSHOUSE, BLACK PILLARS & 2025 AV RHD INTERIOR SILHOUETTE */}
        <path d={windowFramePath} fill="#0F141C" stroke="#0B0E13" strokeWidth={8} />

        <g clipPath={`url(#${uid}-window-clip)`}>
          {/* Interior Cabin Backdrop (Daylight through opposite glass) */}
          <rect x={1100} y={Y(1470)} width={1960} height={540} fill="#3A4B5C" opacity={0.52} />

          {/* 2025 Axia AV Interior Silhouette: Dashboard, 9" Floating Display Audio, Steering, Semi-Bucket Seats */}
          {/* Dashboard cowl */}
          <path d={`M 1110 ${Y(950)} L 1385 ${Y(1045)} L 1435 ${Y(955)} Z`} fill="#171C24" />
          {/* 9-inch Floating Touchscreen Display Audio */}
          <rect
            x={1345}
            y={Y(1088)}
            width={24}
            height={68}
            rx={4}
            transform={`rotate(-12 1345 ${Y(1088)})`}
            fill="#0F172A"
            stroke="#38BDF8"
            strokeWidth={2}
          />
          {/* RHD Leather Steering Wheel */}
          <ellipse
            cx={1465}
            cy={Y(1045)}
            rx={16}
            ry={48}
            transform={`rotate(-22 1465 ${Y(1045)})`}
            fill="none"
            stroke="#1E242E"
            strokeWidth={11}
          />
          {/* AV Semi-Bucket Front Seat & Integrated Headrest with Red Accent */}
          <path
            d={`M 1735 ${Y(965)} Q 1785 ${Y(1195)} 1845 ${Y(1315)} Q 1905 ${Y(1325)} 1922 ${Y(1255)} L 1885 ${Y(965)} Z`}
            fill="#1A1F28"
          />
          <path
            d={`M 1795 ${Y(1045)} Q 1828 ${Y(1185)} 1862 ${Y(1275)}`}
            fill="none"
            stroke="#DC2626"
            strokeWidth={3.5}
            opacity={0.75}
          />
          {/* Rear Seat Headrest */}
          <path
            d={`M 2690 ${Y(1015)} Q 2725 ${Y(1215)} 2785 ${Y(1245)} Q 2835 ${Y(1240)} 2830 ${Y(1025)} Z`}
            fill="#181C24"
          />

          {/* Front Window Glass Tint */}
          <rect
            x={1100}
            y={Y(1470)}
            width={935}
            height={540}
            fill="#0B1519"
            opacity={frontTintOpacity}
          />
          {/* Rear Privacy Window Glass Tint (Darker in video frame_08 & frame_09) */}
          <rect
            x={2035}
            y={Y(1470)}
            width={1030}
            height={540}
            fill="#080B10"
            opacity={rearTintOpacity}
          />

          {/* Curved Sky Reflection across Glasshouse */}
          <path d={windowFramePath} fill={`url(#${uid}-glass-refl)`} />

          {/* Satin-Black B-Pillar Sash & Rear Quarter Fixed-Glass Bar */}
          <polygon
            points={`1995,${Y(1455)} 2088,${Y(1455)} 2075,${Y(992)} 1988,${Y(992)}`}
            fill="#14171D"
          />
          <line
            x1={2042}
            y1={Y(1455)}
            x2={2035}
            y2={Y(992)}
            stroke="#090B0E"
            strokeWidth={3}
          />
          {/* Rear door quarter glass divider bar (video frame_08) */}
          <line
            x1={2795}
            y1={Y(1415)}
            x2={2828}
            y2={Y(1038)}
            stroke="#14171D"
            strokeWidth={15}
          />
        </g>

        {/* Black C-Pillar Upper Aero Garnish Triangle merging into rear glass (video frame_05!) */}
        <polygon
          points={`3062,${Y(1412)} 3172,${Y(1412)} 3538,${Y(1082)} 3465,${Y(1098)}`}
          fill="#15181E"
        />
        {/* Rear Tailgate Wiper Blade Profile (video frame_05) */}
        <path
          d={`M 3535 ${Y(1085)} L 3415 ${Y(1205)}`}
          stroke="#111419"
          strokeWidth={8}
          strokeLinecap="round"
        />

        {/* 6. AV SMOKED MULTI-LED HEADLAMP (SIDE PROFILE — video frame_00 & frame_02) */}
        <g>
          <path
            d={`M 54 ${Y(695)} Q 225 ${Y(762)} 465 ${Y(792)} Q 395 ${Y(715)} 270 ${Y(658)} Q 135 ${Y(652)} 54 ${Y(695)} Z`}
            fill="#14181F"
            stroke="#0B0E13"
            strokeWidth={3}
          />
          {/* Internal triple LED reflector chambers */}
          <polygon points={`95,${Y(692)} 185,${Y(722)} 172,${Y(678)} 88,${Y(675)}`} fill="#CBD5E1" opacity={0.8} />
          <polygon points={`198,${Y(726)} 292,${Y(752)} 275,${Y(698)} 186,${Y(682)}`} fill="#E2E8F0" opacity={0.85} />
          <polygon points={`305,${Y(756)} 405,${Y(776)} 365,${Y(725)} 290,${Y(704)}`} fill="#94A3B8" opacity={0.75} />
          {/* Glowing White AV Lower LED DRL Light Bar */}
          <path
            d={`M 68 ${Y(682)} Q 195 ${Y(668)} 348 ${Y(714)}`}
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={6.5}
            strokeLinecap="round"
          />
          {/* Front Chrome Grille Bar Corner Tip */}
          <polygon points={`12,${Y(585)} 56,${Y(682)} 52,${Y(652)} 8,${Y(562)}`} fill="#E2E8F0" />
        </g>

        {/* 7. FRONT BUMPER C-BEZEL, DRL BLADE, SENSOR & VIDEO 3x DIVE-PLANE CANARDS (frame_00) */}
        <g>
          {/* Matte-black C-shaped fog/DRL housing */}
          <path
            d={`M 68 ${Y(472)} L 152 ${Y(485)} L 165 ${Y(428)} L 245 ${Y(422)} L 235 ${Y(395)} L 145 ${Y(395)} L 118 ${Y(298)} L 78 ${Y(305)} Z`}
            fill="#171A20"
            stroke="#0D0F14"
            strokeWidth={2}
          />
          {/* Horizontal LED DRL lens inside C-bezel */}
          <line x1={132} y1={Y(410)} x2={228} y2={Y(412)} stroke="#E2E8F0" strokeWidth={6} strokeLinecap="round" />
          {/* Front corner parking sensor dot (frame_00) */}
          <circle cx={125} cy={Y(458)} r={6.5} fill="#111419" stroke="#334155" strokeWidth={1.5} />

          {/* DFD 8398 Video Aero: 3x Stacked Gloss-Black / Carbon Front Canards + Front Splitter Lip */}
          {cfg.aeroKitEnabled && (
            <g>
              {/* Front Lower Splitter Lip */}
              <path
                d={`M -16 ${Y(184)} L 340 ${Y(184)} L 332 ${Y(212)} L 32 ${Y(218)} Q -10 ${Y(205)} -16 ${Y(184)} Z`}
                fill="#14171D"
                stroke="#334155"
                strokeWidth={1.5}
              />
              <line x1={-6} y1={Y(194)} x2={315} y2={Y(194)} stroke="#94A3B8" strokeWidth={1.8} opacity={0.6} />

              {/* 3x Stacked Front Bumper Dive-Plane Canards (frame_00!) */}
              {[0, 1, 2].map((ci) => {
                const xStart = 188 + ci * 14;
                const hStart = 395 - ci * 52;
                const xEnd = 318 + ci * 8;
                const hEnd = 468 - ci * 54;
                return (
                  <path
                    key={`canard-${ci}`}
                    d={`M ${xStart} ${Y(hStart)} Q ${(xStart + xEnd) / 2} ${Y(hStart + 12)} ${xEnd} ${Y(hEnd)} L ${xEnd - 8} ${Y(hEnd - 17)} Q ${(xStart + xEnd) / 2} ${Y(hStart - 4)} ${xStart + 6} ${Y(hStart - 8)} Z`}
                    fill="#14171C"
                    stroke="#475569"
                    strokeWidth={1}
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* 8. GLOSS-BLACK / CARBON AERO SIDE SKIRT (video frame_03 & frame_09, exact h=150mm clearance!) */}
        {cfg.aeroKitEnabled && (
          <g>
            <path
              d={`M ${fAxleX + 336} ${Y(184)} L ${rAxleX - 318} ${Y(184)} L ${rAxleX - 322} ${Y(150)} L ${fAxleX + 340} ${Y(150)} Z`}
              fill="#14171C"
              stroke="#2D3542"
              strokeWidth={1.4}
            />
            <line
              x1={fAxleX + 350}
              y1={Y(172)}
              x2={rAxleX - 330}
              y2={Y(172)}
              stroke="#94A3B8"
              strokeWidth={2}
              opacity={0.5}
            />
          </g>
        )}

        {/* 9. CARBON M-STYLE RIBBED SIDE MIRROR WITH LED TURN SIGNAL (video frame_10!) */}
        <g>
          {/* Door mount stalk */}
          <polygon points={`1165,${Y(945)} 1235,${Y(948)} 1255,${Y(982)} 1185,${Y(978)}`} fill="#14171C" />
          {/* Mirror cap housing (3K Carbon in Aero Spec, Body Color in OEM Spec) */}
          <path
            d={`M 1142 ${Y(995)} Q 1145 ${Y(1068)} 1245 ${Y(1072)} Q 1325 ${Y(1070)} 1332 ${Y(1012)} Q 1326 ${Y(972)} 1235 ${Y(972)} Q 1145 ${Y(974)} 1142 ${Y(995)} Z`}
            fill={cfg.aeroKitEnabled ? `url(#${uid}-carbon-pat)` : `url(#${uid}-body-vert)`}
            stroke="#0F1319"
            strokeWidth={2.4}
          />
          {/* Twin sculpted upper aero ribs on carbon mirror cover (frame_10!) */}
          {cfg.aeroKitEnabled && (
            <>
              <path d={`M 1178 ${Y(1048)} Q 1235 ${Y(1056)} 1295 ${Y(1046)}`} fill="none" stroke="#94A3B8" strokeWidth={2.5} opacity={0.75} />
              <path d={`M 1172 ${Y(1030)} Q 1235 ${Y(1038)} 1302 ${Y(1028)}`} fill="none" stroke="#94A3B8" strokeWidth={2.5} opacity={0.75} />
            </>
          )}
          {/* Integrated clear LED turn-signal strip (frame_10!) */}
          <path
            d={`M 1146 ${Y(994)} L 1228 ${Y(990)} L 1222 ${Y(978)} L 1152 ${Y(982)} Z`}
            fill="#F1F5F9"
            stroke="#475569"
            strokeWidth={1.2}
          />
        </g>

        {/* 10. CARBON DOOR HANDLES + INNER BOWLS + 'AXIA' ORANGE/RED GARNISH (video frame_08 & frame_09!) */}
        {[
          { x: 1815, h: 890, hasSmartBtn: true },
          { x: 2685, h: 938, hasSmartBtn: false },
        ].map((hdl, idx) => (
          <g key={`handle-${idx}`}>
            {/* Recessed inner door bowl */}
            <ellipse
              cx={hdl.x + 82}
              cy={Y(hdl.h - 4)}
              rx={52}
              ry={36}
              fill={cfg.aeroKitEnabled ? '#12151B' : deepHex}
              stroke="#0D1015"
              strokeWidth={2}
            />
            {/* Top 'AXIA' badge garnish plate (video frame_08 & frame_09!) */}
            {cfg.aeroKitEnabled && (
              <g>
                <polygon
                  points={`${hdl.x + 22},${Y(hdl.h + 34)} ${hdl.x + 126},${Y(hdl.h + 36)} ${hdl.x + 136},${Y(hdl.h + 16)} ${hdl.x + 14},${Y(hdl.h + 15)}`}
                  fill="#161920"
                  stroke="#334155"
                  strokeWidth={1.2}
                />
                <line
                  x1={hdl.x + 42}
                  y1={Y(hdl.h + 25)}
                  x2={hdl.x + 96}
                  y2={Y(hdl.h + 26)}
                  stroke="#F59E0B"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
                <line
                  x1={hdl.x + 60}
                  y1={Y(hdl.h + 20)}
                  x2={hdl.x + 112}
                  y2={Y(hdl.h + 20)}
                  stroke="#EF4444"
                  strokeWidth={2.2}
                />
              </g>
            )}
            {/* Main pull handle bar */}
            <rect
              x={hdl.x}
              y={Y(hdl.h + 10)}
              width={162}
              height={24}
              rx={11}
              fill={cfg.aeroKitEnabled ? `url(#${uid}-carbon-pat)` : baseHex}
              stroke="#0B0D12"
              strokeWidth={2.2}
            />
            {hdl.hasSmartBtn && (
              <rect x={hdl.x + 22} y={Y(hdl.h + 3)} width={16} height={9} rx={3} fill="#CBD5E1" />
            )}
          </g>
        ))}

        {/* 11. ROUND 3K CARBON-FIBER FUEL CAP ON REAR QUARTER (video frame_05!) */}
        <g>
          <circle
            cx={3142}
            cy={Y(888)}
            r={78}
            fill={cfg.aeroKitEnabled ? `url(#${uid}-carbon-pat)` : `url(#${uid}-body-vert)`}
            stroke="#11151C"
            strokeWidth={3}
          />
          {cfg.aeroKitEnabled && (
            <>
              <path
                d={`M 3082 ${Y(912)} Q 3142 ${Y(932)} 3202 ${Y(912)}`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth={2.5}
                opacity={0.55}
              />
              <path
                d={`M 3085 ${Y(864)} Q 3142 ${Y(848)} 3198 ${Y(864)}`}
                fill="none"
                stroke="#0B0E12"
                strokeWidth={3}
                opacity={0.65}
              />
            </>
          )}
        </g>

        {/* 12. AV WRAP-AROUND SMOKED RUBY-RED LED TAILLIGHT (video frame_05 & frame_07!) */}
        <g>
          {/* Gloss-black smoked outer surround bezel */}
          <path
            d={`M 3335 ${Y(982)} Q 3485 ${Y(1058)} 3615 ${Y(1038)} L 3688 ${Y(948)} Q 3700 ${Y(878)} 3686 ${Y(814)} L 3555 ${Y(832)} Q 3445 ${Y(915)} 3335 ${Y(982)} Z`}
            fill="#121419"
            stroke="#090B0E"
            strokeWidth={2.5}
          />
          {/* Glowing Ruby-Red Upper & Mid LED Light Chambers */}
          <path
            d={`M 3385 ${Y(980)} Q 3505 ${Y(1034)} 3618 ${Y(1018)} L 3674 ${Y(946)} L 3672 ${Y(895)} L 3485 ${Y(922)} Z`}
            fill={`url(#${uid}-taillight-grad)`}
          />
          {/* Horizontal smoked divider bar inside ruby lamp (frame_05!) */}
          <line x1={3415} y1={Y(958)} x2={3672} y2={Y(938)} stroke="#18080A" strokeWidth={7} />
          {/* Lower smoked clear horizontal reverse/signal ribs (frame_07!) */}
          <polygon
            points={`3555,${Y(904)} 3674,${Y(892)} 3676,${Y(830)} 3570,${Y(844)}`}
            fill="#3B2A2E"
          />
          {[0, 1, 2].map((ri) => (
            <line
              key={`rib-${ri}`}
              x1={3575}
              y1={Y(886 - ri * 17)}
              x2={3670}
              y2={Y(876 - ri * 17)}
              stroke="#CBD5E1"
              strokeWidth={2.4}
              opacity={0.55}
            />
          ))}
        </g>

        {/* 13. REAR BUMPER CARBON / BLACK AERO SIDE SPAT & DIFFUSER TRIM (video frame_05 & frame_07!) */}
        {cfg.aeroKitEnabled && (
          <path
            d={`M 3668 ${Y(595)} L 3746 ${Y(572)} Q 3742 ${Y(415)} 3706 ${Y(254)} L 3662 ${Y(264)} Q 3705 ${Y(420)} 3668 ${Y(595)} Z`}
            fill="#14171D"
            stroke="#334155"
            strokeWidth={1.5}
          />
        )}

        {/* 14. ELEVATED GLOSS-BLACK GT ROOF WING SPOILER + SCULPTED ENDPLATE (video frame_03 & frame_05!) */}
        {cfg.aeroKitEnabled && (
          <g>
            {/* Uprights mounting to OEM spoiler */}
            <polygon points={`3172,${Y(1456)} 3228,${Y(1460)} 3255,${Y(1522)} 3205,${Y(1518)}`} fill="#111318" />
            {/* Main GT Wing Airfoil */}
            <path
              d={`M 3145 ${Y(1522)} Q 3265 ${Y(1552)} 3388 ${Y(1536)} L 3375 ${Y(1506)} Q 3260 ${Y(1518)} 3155 ${Y(1504)} Z`}
              fill="#15181F"
              stroke="#475569"
              strokeWidth={1.5}
            />
            {/* Glossy black side endplate */}
            <path
              d={`M 3128 ${Y(1532)} L 3362 ${Y(1554)} L 3392 ${Y(1488)} L 3215 ${Y(1476)} Z`}
              fill="#101318"
              stroke="#64748B"
              strokeWidth={1.6}
            />
          </g>
        )}

        {/* Roof Shark-Fin / Pole Antenna */}
        <path
          d={`M 2885 ${Y(1478)} Q 2935 ${Y(1528)} 2982 ${Y(1532)} L 2992 ${Y(1470)} Z`}
          fill={cfg.blackRoofWrap ? '#14171C' : baseHex}
          stroke="#0F172A"
          strokeWidth={1.5}
        />
      </g>
    </g>
  );
};

/**
 * Official Perodua CAD Engineering Dimension Lines Overlay (3,760 mm × 1,505 mm, WB 2,525 mm, GC 150 mm)
 */
const OfficialBlueprintOverlay: React.FC<{ cfg: AxiaBuildConfig }> = ({ cfg }) => {
  const fit = computeTyreAndFitment(cfg.rimInch, cfg.widthJ, cfg.offsetEt);
  const liveHeight = Math.round(
    AXIA_OFFICIAL_SPECS.heightMm +
      (fit.tyreOuterDiameterMm - AXIA_OFFICIAL_SPECS.oemTyreOuterDiameterMm) / 2 -
      cfg.rideDropMm
  );
  const liveClearance = Math.max(85, AXIA_OFFICIAL_SPECS.groundClearanceMm - cfg.rideDropMm);

  const lineStroke = '#38BDF8';
  const subStroke = 'rgba(56, 189, 248, 0.38)';
  const textFill = '#E0F2FE';

  return (
    <g fontFamily="'Orbitron', 'Inter', sans-serif">
      {/* Ground Datum Line */}
      <line x1={-160} y1={GROUND_Y} x2={3940} y2={GROUND_Y} stroke={lineStroke} strokeWidth={2} strokeDasharray="12 8" opacity={0.65} />

      {/* 1. WHEELBASE: 2,525 mm + FRONT OVERHANG 670 mm + REAR OVERHANG 565 mm */}
      {[0, 670, 3195, 3760].map((xPos) => (
        <line
          key={`v-${xPos}`}
          x1={xPos}
          y1={GROUND_Y - 260}
          x2={xPos}
          y2={GROUND_Y + 135}
          stroke={subStroke}
          strokeWidth={2}
          strokeDasharray="6 6"
        />
      ))}

      {/* Sub-dimension row: Overhangs & Wheelbase */}
      <line x1={0} y1={GROUND_Y + 72} x2={3760} y2={GROUND_Y + 72} stroke={lineStroke} strokeWidth={2.5} />
      {[0, 670, 3195, 3760].map((xPos) => (
        <line key={`tick1-${xPos}`} x1={xPos} y1={GROUND_Y + 56} x2={xPos} y2={GROUND_Y + 88} stroke={lineStroke} strokeWidth={3} />
      ))}
      <text x={335} y={GROUND_Y + 56} textAnchor="middle" fill={textFill} fontSize={26} fontWeight={700}>
        670 mm
      </text>
      <text x={1932} y={GROUND_Y + 56} textAnchor="middle" fill={textFill} fontSize={30} fontWeight={800}>
        WHEELBASE · 2,525 mm (Perodua Official)
      </text>
      <text x={3477} y={GROUND_Y + 56} textAnchor="middle" fill={textFill} fontSize={26} fontWeight={700}>
        565 mm
      </text>

      {/* Overall Length row: 3,760 mm */}
      <line x1={0} y1={GROUND_Y + 145} x2={3760} y2={GROUND_Y + 145} stroke="#F8FAFC" strokeWidth={3} />
      <line x1={0} y1={GROUND_Y + 125} x2={0} y2={GROUND_Y + 165} stroke="#F8FAFC" strokeWidth={3.5} />
      <line x1={3760} y1={GROUND_Y + 125} x2={3760} y2={GROUND_Y + 165} stroke="#F8FAFC" strokeWidth={3.5} />
      <rect x={1470} y={GROUND_Y + 118} width={820} height={52} rx={10} fill="#0F172A" stroke={lineStroke} strokeWidth={2} />
      <text x={1880} y={GROUND_Y + 153} textAnchor="middle" fill="#FFFFFF" fontSize={30} fontWeight={800}>
        OVERALL LENGTH · 3,760 mm
      </text>

      {/* 2. OVERALL HEIGHT: 1,505 mm OEM / Live Lowered */}
      <line x1={2100} y1={Y(liveHeight)} x2={3910} y2={Y(liveHeight)} stroke={subStroke} strokeWidth={2} strokeDasharray="8 6" />
      <line x1={3885} y1={Y(liveHeight)} x2={3885} y2={GROUND_Y} stroke="#F8FAFC" strokeWidth={3} />
      <line x1={3865} y1={Y(liveHeight)} x2={3905} y2={Y(liveHeight)} stroke="#F8FAFC" strokeWidth={3.5} />
      <line x1={3865} y1={GROUND_Y} x2={3905} y2={GROUND_Y} stroke="#F8FAFC" strokeWidth={3.5} />
      <g transform={`translate(3935, ${Y(liveHeight / 2)}) rotate(-90)`}>
        <text x={0} y={0} textAnchor="middle" fill="#FFFFFF" fontSize={28} fontWeight={800}>
          HEIGHT · {liveHeight.toLocaleString()} mm {cfg.rideDropMm > 0 ? `(OEM 1,505 - ${cfg.rideDropMm}mm)` : '(OEM AV)'}
        </text>
      </g>

      {/* 3. GROUND CLEARANCE: 150 mm OEM */}
      <line x1={1520} y1={Y(liveClearance)} x2={1520} y2={GROUND_Y} stroke="#34D399" strokeWidth={3.5} />
      <rect x={1545} y={Y(liveClearance + 22)} width={430} height={46} rx={8} fill="#064E3B" stroke="#34D399" strokeWidth={2} />
      <text x={1760} y={Y(liveClearance - 10)} textAnchor="middle" fill="#A7F3D0" fontSize={24} fontWeight={700}>
        CLEARANCE · {liveClearance} mm
      </text>

      {/* 4. ACTIVE WHEEL / TYRE / ROTOR CALLOUT */}
      <rect x={-210} y={95} width={1160} height={155} rx={18} fill="rgba(15, 23, 42, 0.88)" stroke={lineStroke} strokeWidth={2} />
      <text x={-175} y={145} fill="#38BDF8" fontSize={25} fontWeight={800}>
        PERODUA AXIA 2025 AV (D74A) · 1:1 MILLIMETER SCALE
      </text>
      <text x={-175} y={185} fill="#F8FAFC" fontSize={23} fontWeight={600}>
        Width 1,665 mm · Track 1,465/1,460 mm · Wheel {cfg.rimInch}&quot;×{cfg.widthJ.toFixed(1)}J ET{cfg.offsetEt} ({cfg.pcd})
      </text>
      <text x={-175} y={222} fill="#94A3B8" fontSize={21} fontWeight={600}>
        Tyre {fit.tyreSpec} (Ø {fit.tyreOuterDiameterMm.toFixed(0)} mm) · Rotor Ø {cfg.rotorSizeMm} mm · {fit.stanceLabel}
      </text>
    </g>
  );
};

export const AxiaSideStageSvg: React.FC<AxiaSideStageProps> = ({
  config,
  stockConfig,
  beforeAfterSplitPct = null,
  cameraView,
  sceneTheme,
  showPtsBackdropTitle = false,
  svgRef,
}) => {
  const uid = React.useId().replace(/:/g, '');
  const viewBox =
    showPtsBackdropTitle && cameraView === 'side'
      ? '-260 -130 4280 2320'
      : VIEWBOX_BY_CAMERA[cameraView];
  const [vbX, vbY, vbW, vbH] = viewBox.split(' ').map(Number);

  const activeHex = config.customHex || config.paint.hex;
  const activeDeep = config.customHex ? '#182028' : config.paint.deepHex;

  // Determine studio background colors by theme (matching Porsche PTS & Porsche Configurator screenshots!)
  let bgTop = '#EAECEF';
  let bgMid = '#F6F7F9';
  let bgFloor = '#DCDFE4';
  let ptsTitleFill = 'rgba(255, 255, 255, 0.34)';

  if (sceneTheme === 'pts-color') {
    bgTop = activeDeep;
    bgMid = activeHex;
    bgFloor = activeDeep;
    ptsTitleFill = 'rgba(255, 255, 255, 0.36)';
  } else if (sceneTheme === 'dark-showroom' || cameraView === 'blueprint') {
    bgTop = '#0B0F17';
    bgMid = '#151C28';
    bgFloor = '#0D121B';
    ptsTitleFill = 'rgba(255, 255, 255, 0.08)';
  } else if (sceneTheme === 'concrete-courtyard') {
    bgTop = '#CFC9BE';
    bgMid = '#DDD8CE';
    bgFloor = '#B5AEA2';
    ptsTitleFill = 'rgba(15, 23, 42, 0.09)';
  } else {
    // Porsche Configurator Clean Studio White/Grey
    bgTop = '#E4E7EC';
    bgMid = '#F5F7FA';
    bgFloor = '#D8DCE3';
    ptsTitleFill = 'rgba(15, 23, 42, 0.08)';
  }

  const splitWorldX =
    beforeAfterSplitPct !== null ? vbX + (vbW * beforeAfterSplitPct) / 100 : null;

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        transition: 'viewBox 0.45s ease',
        userSelect: 'none',
      }}
    >
      <defs>
        <linearGradient id={`${uid}-stage-bg`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={bgTop} />
          <stop offset="62%" stopColor={bgMid} />
          <stop offset="79%" stopColor={bgFloor} />
          <stop offset="100%" stopColor={bgTop} />
        </linearGradient>

        <radialGradient id={`${uid}-stage-spot`} cx="50%" cy="56%" r="52%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={sceneTheme === 'pts-color' ? 0.35 : 0.45} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>

        {splitWorldX !== null && (
          <>
            <clipPath id={`${uid}-clip-before`}>
              <rect x={vbX - 500} y={vbY - 500} width={splitWorldX - (vbX - 500)} height={vbH + 1000} />
            </clipPath>
            <clipPath id={`${uid}-clip-after`}>
              <rect x={splitWorldX} y={vbY - 500} width={vbX + vbW + 500 - splitWorldX} height={vbH + 1000} />
            </clipPath>
          </>
        )}
      </defs>

      {/* STUDIO STAGE WALL & FLOOR */}
      <rect x={vbX - 600} y={vbY - 600} width={vbW + 1200} height={vbH + 1200} fill={`url(#${uid}-stage-bg)`} />
      <rect x={vbX - 600} y={vbY - 600} width={vbW + 1200} height={vbH + 1200} fill={`url(#${uid}-stage-spot)`} />

      {/* Subtle CAD grid in Blueprint View */}
      {cameraView === 'blueprint' && (
        <g opacity={0.14}>
          {Array.from({ length: 24 }).map((_, gx) => (
            <line
              key={`gx-${gx}`}
              x1={-200 + gx * 200}
              y1={-100}
              x2={-200 + gx * 200}
              y2={2000}
              stroke="#38BDF8"
              strokeWidth={1.5}
            />
          ))}
          {Array.from({ length: 12 }).map((_, gy) => (
            <line
              key={`gy-${gy}`}
              x1={-300}
              y1={gy * 200}
              x2={4200}
              y2={gy * 200}
              stroke="#38BDF8"
              strokeWidth={1.5}
            />
          ))}
        </g>
      )}

      {/* Studio Horizon Seam Line */}
      <line
        x1={-800}
        y1={GROUND_Y - 65}
        x2={4600}
        y2={GROUND_Y - 65}
        stroke={sceneTheme === 'dark-showroom' || cameraView === 'blueprint' ? '#334155' : '#000000'}
        strokeWidth={2}
        opacity={0.12}
      />

      {/* PORSCHE PAINT-TO-SAMPLE GIANT BACKGROUND TYPOGRAPHY (BEHIND UPPER ROOFLINE!) */}
      {(showPtsBackdropTitle || sceneTheme === 'pts-color') && cameraView === 'side' && (
        <text
          x={1920}
          y={455}
          textAnchor="middle"
          fill={ptsTitleFill}
          fontSize={config.paint.name.length > 14 ? 380 : 500}
          fontWeight={800}
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          letterSpacing="-10px"
        >
          {config.customHex ? 'Custom PTS' : config.paint.name}
        </text>
      )}

      {/* VEHICLE RENDER (WITH OPTIONAL PORSCHE BEFORE/AFTER SPLIT CURTAIN) */}
      {splitWorldX !== null && stockConfig ? (
        <>
          <g clipPath={`url(#${uid}-clip-before)`}>
            <AxiaVehicleInstance uid={`${uid}-stock`} cfg={stockConfig} />
          </g>
          <g clipPath={`url(#${uid}-clip-after)`}>
            <AxiaVehicleInstance uid={`${uid}-custom`} cfg={config} />
          </g>
          {/* Split Curtain Divider Line */}
          <line
            x1={splitWorldX}
            y1={vbY}
            x2={splitWorldX}
            y2={vbY + vbH}
            stroke="#FFFFFF"
            strokeWidth={vbW * 0.0032}
          />
        </>
      ) : (
        <AxiaVehicleInstance uid={`${uid}-main`} cfg={config} />
      )}

      {/* OFFICIAL PERODUA DIMENSIONS OVERLAY */}
      {cameraView === 'blueprint' && <OfficialBlueprintOverlay cfg={config} />}
    </svg>
  );
};
