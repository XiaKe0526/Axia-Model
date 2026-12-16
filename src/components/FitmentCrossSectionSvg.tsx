import React from 'react';
import { computeTyreAndFitment } from '../data/catalog';

interface FitmentCrossSectionProps {
  rimInch: 14 | 15 | 16 | 17;
  widthJ: number;
  offsetEt: number;
  spokeHex: string;
  caliperHex: string;
}

/**
 * Live Axial Cross-Section Visualizer showing how Rim Width (J) & Offset (ET)
 * shift the wheel barrel relative to the Perodua Axia D74A Fender Lip & Inner Strut.
 */
export const FitmentCrossSectionSvg: React.FC<FitmentCrossSectionProps> = ({
  rimInch,
  widthJ,
  offsetEt,
  spokeHex,
  caliperHex,
}) => {
  const fit = computeTyreAndFitment(rimInch, widthJ, offsetEt);

  // Scale: 1 mm = 0.85 SVG px around Hub Mounting Plane X = 145
  const scale = 0.82;
  const hubPlaneX = 152;
  const rimWidthPx = widthJ * 25.4 * scale;
  const etPx = offsetEt * scale;

  // Centerline of barrel shifts INWARD (right) as ET increases, OUTWARD (left) as ET decreases!
  // Wait: Left = Outer Fender Side, Right = Inner Suspension Strut Side
  const barrelCenterX = hubPlaneX + etPx;
  const outerRimX = barrelCenterX - rimWidthPx / 2;
  const innerRimX = barrelCenterX + rimWidthPx / 2;

  // OEM 5.0J ET40 outer rim plane sits at: hubPlaneX + 40*s - (5*25.4*s)/2
  const oemOuterX = hubPlaneX + 40 * scale - (5.0 * 25.4 * scale) / 2;
  // Axia outer fender lip sits 30mm outward (left) of OEM outer rim plane
  const fenderLipX = oemOuterX - 30 * scale;
  // Axia inner strut body sits 34mm inward (right) of OEM inner rim plane
  const oemInnerX = hubPlaneX + 40 * scale + (5.0 * 25.4 * scale) / 2;
  const strutX = oemInnerX + 34 * scale;

  const tyreWidthPx = fit.widthMm * scale;
  const tyreTopLeft = barrelCenterX - tyreWidthPx / 2;
  const tyreTopRight = barrelCenterX + tyreWidthPx / 2;

  const statusColor =
    fit.stanceStatus === 'flush'
      ? '#10B981'
      : fit.stanceStatus === 'oem-plus'
        ? '#38BDF8'
        : fit.stanceStatus === 'tucked'
          ? '#94A3B8'
          : '#F59E0B';

  return (
    <div className="fitment-diagram-card">
      <div className="fitment-diagram-header">
        <span className="fitment-diagram-title">LIVE AXIAL FITMENT · ET / J CROSS-SECTION</span>
        <span className="fitment-status-pill" style={{ borderColor: statusColor, color: statusColor }}>
          {fit.fenderGapFromFlushMm >= 0
            ? `+${fit.fenderGapFromFlushMm.toFixed(1)}mm Poke`
            : `${fit.fenderGapFromFlushMm.toFixed(1)}mm Tuck`}
        </span>
      </div>

      <svg viewBox="0 0 320 126" width="100%" height="116" style={{ display: 'block' }}>
        {/* Background grid */}
        <rect x={0} y={0} width={320} height={126} rx={8} fill="#0E1219" />

        {/* Fender Arch Outer Drop Line (Flush Reference Plane) */}
        <line
          x1={fenderLipX}
          y1={8}
          x2={fenderLipX}
          y2={118}
          stroke={statusColor}
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        {/* Painted Fender Sheet-Metal Lip Profile */}
        <path
          d={`M ${fenderLipX - 8} 8 L ${fenderLipX} 20 L ${fenderLipX + 18} 14 L ${fenderLipX + 65} 10`}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
        <rect x={4} y={104} width={60} height={14} rx={3} fill="#0E1219" opacity={0.92} />
        <text x={8} y={114} fill={statusColor} fontSize={8.5} fontWeight={700}>
          FENDER LIP
        </text>

        {/* Hub Mounting Pad Plane & Brake Rotor + Caliper Cross-Section */}
        <rect x={hubPlaneX} y={44} width={6} height={58} rx={1.5} fill="#94A3B8" />
        <rect x={hubPlaneX - 11} y={50} width={11} height={26} rx={3} fill={caliperHex} />
        <line x1={hubPlaneX} y1={16} x2={hubPlaneX} y2={118} stroke="#64748B" strokeWidth={1} strokeDasharray="2 2" />

        {/* Inner MacPherson Coilover Strut */}
        <rect x={strutX} y={14} width={15} height={96} rx={3} fill="#1E293B" stroke="#475569" strokeWidth={1.2} />
        {[0, 1, 2, 3].map((s) => (
          <line
            key={s}
            x1={strutX - 3}
            y1={26 + s * 14}
            x2={strutX + 18}
            y2={31 + s * 14}
            stroke="#EAB308"
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}
        <text x={Math.min(266, strutX - 4)} y={118} fill="#64748B" fontSize={8} fontWeight={700}>
          STRUT
        </text>

        {/* Tyre Cross-Section Crown & Stretched/Square Sidewalls */}
        <path
          d={`M ${outerRimX} 44 Q ${tyreTopLeft - 3} 28 ${tyreTopLeft + 5} 23 L ${tyreTopRight - 5} 23 Q ${tyreTopRight + 3} 28 ${innerRimX} 44 Z`}
          fill="#1F242D"
          stroke="#475569"
          strokeWidth={1.3}
        />

        {/* Alloy Rim Barrel (Width J) & Spoke Face curving to Hub Plane */}
        <rect
          x={outerRimX}
          y={44}
          width={rimWidthPx}
          height={44}
          rx={2}
          fill="rgba(148, 163, 184, 0.14)"
          stroke="#CBD5E1"
          strokeWidth={1.8}
        />
        {/* Spoke profile connecting outer lip to hub mounting pad */}
        <path
          d={`M ${outerRimX + 4} 45 Q ${(outerRimX + hubPlaneX) / 2} 54 ${hubPlaneX} 58 L ${hubPlaneX} 76 Q ${(outerRimX + hubPlaneX) / 2} 72 ${outerRimX + 4} 87 Z`}
          fill={spokeHex}
          opacity={0.88}
        />

        {/* Barrel Centerline (CL) & ET Dimension Indicator */}
        <line
          x1={barrelCenterX}
          y1={36}
          x2={barrelCenterX}
          y2={94}
          stroke="#38BDF8"
          strokeWidth={1.1}
          strokeDasharray="3 2"
        />
        <rect x={barrelCenterX - 30} y={96} width={60} height={14} rx={3} fill="#0E1219" opacity={0.92} />
        <text x={barrelCenterX} y={106} textAnchor="middle" fill="#38BDF8" fontSize={8.5} fontWeight={700}>
          {widthJ.toFixed(1)}J · ET{offsetEt}
        </text>
      </svg>

      <div className="fitment-metrics-row">
        <span>{fit.stanceLabel}</span>
        <span>Tyre: {fit.tyreSpec}</span>
      </div>
    </div>
  );
};
