import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Disc,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Palette,
  RotateCcw,
  Ruler,
  Sliders,
  Sparkles,
  SplitSquareHorizontal,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  AXIA_OFFICIAL_SPECS,
  BRAKE_CALIPERS,
  BRAKE_ROTORS,
  CALIPER_COLORS,
  LUG_NUT_OPTIONS,
  PAINT_OPTIONS,
  PaintCategory,
  PaintOption,
  PcdPattern,
  RIM_CATALOG,
  ROTOR_SIZES_MM,
  RimCategory,
  RimModel,
  WHEEL_FINISH_OVERRIDES,
  computeTyreAndFitment,
} from './data/catalog';
import {
  AxiaBuildConfig,
  AxiaSideStageSvg,
  StageCameraView,
  StudioSceneTheme,
} from './components/AxiaSideStageSvg';
import { StandaloneWheelPreview } from './components/WheelAndBrakeSvg';
import { FitmentCrossSectionSvg } from './components/FitmentCrossSectionSvg';

type AppViewTab = 'pts' | 'configurator' | 'rim-gallery';

const BASE_CAR_PRICE_MYR = 49500; // Official Perodua Axia 2025 1.0L AV OTR Malaysia price

/**
 * Generates Porsche Paint-to-Sample 3D curved sheet-metal swatch background CSS
 */
function getPtsTileBackground(p: PaintOption): string {
  if (p.finish === 'carbon') {
    return `repeating-linear-gradient(135deg, #1b1e24 0px, #1b1e24 5px, #2d323c 5px, #2d323c 10px)`;
  }
  if (p.finish === 'chameleon') {
    return `linear-gradient(135deg, ${p.deepHex} 0%, ${p.hex} 34%, ${p.highlightHex} 52%, ${p.secondaryShiftHex || p.hex} 76%, ${p.deepHex} 100%)`;
  }
  if (p.finish === 'matte' || p.finish === 'satin') {
    return `linear-gradient(135deg, ${p.hex} 0%, ${p.highlightHex} 46%, ${p.deepHex} 78%, ${p.hex} 100%)`;
  }
  // Gloss / Metallic Porsche PTS diagonal reflection ridge
  return `linear-gradient(135deg, ${p.hex} 0%, ${p.highlightHex} 38%, ${p.deepHex} 54%, ${p.hex} 78%, ${p.highlightHex} 100%)`;
}

export const App: React.FC = () => {
  // Default state starts with Porsche PTS Mintgruen OR DFD 8398 Video Spec — let's default to Mintgruen in PTS view or Ivory White Video Spec with 1-click toggle, AND equip Brembo Red + Raxer HR5 MGM so user immediately sees high-precision rims & brakes!
  const [activeTab, setActiveTab] = useState<AppViewTab>('configurator');

  // Paint & Wrapping state
  const [paint, setPaint] = useState<PaintOption>(
    () => PAINT_OPTIONS.find((p) => p.id === 'pts-mintgruen') || PAINT_OPTIONS[0]
  );
  const [customHex, setCustomHex] = useState<string | null>(null);
  const [ptsFilter, setPtsFilter] = useState<'all' | PaintCategory>('all');
  const [cfgPaintFilter, setCfgPaintFilter] = useState<'all' | PaintCategory>('all');
  const [favourites, setFavourites] = useState<string[]>(['pts-mintgruen', 'oem-ivory-white']);

  // Rim & Fitment state (14-17 inch, ET, J, PCD)
  const [rim, setRim] = useState<RimModel>(
    () => RIM_CATALOG.find((r) => r.id === 'raxer-hr5-mgm') || RIM_CATALOG[0]
  );
  const [rimCategory, setRimCategory] = useState<RimCategory>('all');
  const [showRealRimPhotoInGrid, setShowRealRimPhotoInGrid] = useState<boolean>(true);
  const [rimInch, setRimInch] = useState<14 | 15 | 16 | 17>(16);
  const [widthJ, setWidthJ] = useState<number>(7.0);
  const [offsetEt, setOffsetEt] = useState<number>(35);
  const [pcd, setPcd] = useState<PcdPattern>('4x100');
  const [wheelFinishId, setWheelFinishId] = useState<string>('default');
  const [lugId, setLugId] = useState<string>('black');

  // High-Precision Brake Caliper & Rotor state
  const [caliperId, setCaliperId] = useState<string>('brembo-gt-4pot');
  const [caliperColorId, setCaliperColorId] = useState<string>('brembo-red');
  const [rotorId, setRotorId] = useState<string>('drilled-slotted');
  const [rotorSizeMm, setRotorSizeMm] = useState<number>(305);

  // Stance & DFD 8398 Video Aero Package state
  const [rideDropMm, setRideDropMm] = useState<number>(22);
  const [aeroKitEnabled, setAeroKitEnabled] = useState<boolean>(true);
  const [blackRoofWrap, setBlackRoofWrap] = useState<boolean>(false);
  const [windowTintPct, setWindowTintPct] = useState<number>(58);
  const [wheelSpinDeg, setWheelSpinDeg] = useState<number>(18);
  const [lockFitmentOnRimChange, setLockFitmentOnRimChange] = useState<boolean>(false);

  // Studio Camera, Theme, Before/After Curtain, Lightbox & Summary Modals
  const [cameraView, setCameraView] = useState<StageCameraView>('side');
  const [sceneTheme, setSceneTheme] = useState<StudioSceneTheme>('porsche-light');
  const [beforeAfterPct, setBeforeAfterPct] = useState<number | null>(null);
  const [inspectedRimPhoto, setInspectedRimPhoto] = useState<RimModel | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const stageSvgRef = useRef<SVGSVGElement>(null);

  const activeCaliper = useMemo(
    () => BRAKE_CALIPERS.find((c) => c.id === caliperId) || BRAKE_CALIPERS[0],
    [caliperId]
  );
  const activeRotor = useMemo(
    () => BRAKE_ROTORS.find((r) => r.id === rotorId) || BRAKE_ROTORS[0],
    [rotorId]
  );
  const activeLug = useMemo(
    () => LUG_NUT_OPTIONS.find((l) => l.id === lugId) || LUG_NUT_OPTIONS[0],
    [lugId]
  );

  const resolvedCaliperColors = useMemo(() => {
    const sw = CALIPER_COLORS.find((c) => c.id === caliperColorId) || CALIPER_COLORS[0];
    if (sw.hex === 'default') {
      return { body: activeCaliper.defaultColor, text: activeCaliper.logoColor };
    }
    return { body: sw.hex, text: sw.textHex };
  }, [caliperColorId, activeCaliper]);

  // Current user build configuration
  const currentConfig: AxiaBuildConfig = useMemo(
    () => ({
      paint,
      customHex,
      rim,
      rimInch,
      widthJ,
      offsetEt,
      pcd,
      wheelFinishId,
      lugColorHex: activeLug.hex,
      caliper: activeCaliper,
      caliperColorHex: resolvedCaliperColors.body,
      caliperLogoHex: resolvedCaliperColors.text,
      rotor: activeRotor,
      rotorSizeMm,
      rideDropMm,
      aeroKitEnabled,
      blackRoofWrap,
      windowTintPct,
      wheelSpinDeg,
    }),
    [
      paint,
      customHex,
      rim,
      rimInch,
      widthJ,
      offsetEt,
      pcd,
      wheelFinishId,
      activeLug,
      activeCaliper,
      resolvedCaliperColors,
      activeRotor,
      rotorSizeMm,
      rideDropMm,
      aeroKitEnabled,
      blackRoofWrap,
      windowTintPct,
      wheelSpinDeg,
    ]
  );

  // Stock Factory Perodua Axia 2025 AV Baseline (for Before/After Comparison!)
  const stockOemConfig: AxiaBuildConfig = useMemo(() => {
    const oemPaint = PAINT_OPTIONS.find((p) => p.id === 'oem-ivory-white')!;
    const oemRim = RIM_CATALOG.find((r) => r.id === 'axia-av-oem')!;
    const oemCaliper = BRAKE_CALIPERS.find((c) => c.id === 'oem-sliding')!;
    const oemRotor = BRAKE_ROTORS.find((r) => r.id === 'oem-smooth')!;
    return {
      paint: oemPaint,
      customHex: null,
      rim: oemRim,
      rimInch: 14,
      widthJ: 5.0,
      offsetEt: 40,
      pcd: '4x100',
      wheelFinishId: 'default',
      lugColorHex: '#D8E0E8',
      caliper: oemCaliper,
      caliperColorHex: oemCaliper.defaultColor,
      caliperLogoHex: oemCaliper.logoColor,
      rotor: oemRotor,
      rotorSizeMm: 234,
      rideDropMm: 0,
      aeroKitEnabled: false,
      blackRoofWrap: false,
      windowTintPct: 35,
      wheelSpinDeg: 18,
    };
  }, []);

  const fitment = useMemo(
    () => computeTyreAndFitment(rimInch, widthJ, offsetEt),
    [rimInch, widthJ, offsetEt]
  );

  const totalPriceMyr = useMemo(() => {
    const paintCost = customHex ? 4800 : paint.priceMyr;
    const aeroCost = aeroKitEnabled ? 1850 : 0;
    const roofCost = blackRoofWrap ? 450 : 0;
    const coiloverCost = rideDropMm > 0 ? 2400 : 0;
    return (
      BASE_CAR_PRICE_MYR +
      paintCost +
      rim.priceMyr +
      activeCaliper.priceMyr +
      activeRotor.priceMyr +
      aeroCost +
      roofCost +
      coiloverCost
    );
  }, [paint, customHex, rim, activeCaliper, activeRotor, aeroKitEnabled, blackRoofWrap, rideDropMm]);

  const filteredPtsPaints = useMemo(
    () =>
      ptsFilter === 'all'
        ? PAINT_OPTIONS
        : PAINT_OPTIONS.filter((p) => p.category === ptsFilter),
    [ptsFilter]
  );

  const filteredCfgPaints = useMemo(
    () =>
      cfgPaintFilter === 'all'
        ? PAINT_OPTIONS
        : PAINT_OPTIONS.filter((p) => p.category === cfgPaintFilter),
    [cfgPaintFilter]
  );

  const filteredRims = useMemo(
    () =>
      rimCategory === 'all'
        ? RIM_CATALOG
        : RIM_CATALOG.filter((r) => r.categories.includes(rimCategory)),
    [rimCategory]
  );

  const downloadsFolderRims = useMemo(
    () => RIM_CATALOG.filter((r) => r.photoSlug),
    []
  );

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 2800);
  };

  // Equip a rim model and load its authentic default specs unless user locked fitment
  const handleSelectRim = (nextRim: RimModel) => {
    setRim(nextRim);
    if (!lockFitmentOnRimChange) {
      setRimInch(nextRim.defaultInch);
      setWidthJ(nextRim.defaultWidthJ);
      setOffsetEt(nextRim.defaultEt);
      setPcd(nextRim.defaultPcd);
    }
    setWheelFinishId('default');
  };

  // Reset to exact DFD 8398 Video Reference Car
  const handleLoadVideoReferenceSpec = () => {
    const ivory = PAINT_OPTIONS.find((p) => p.id === 'oem-ivory-white')!;
    const oemRim = RIM_CATALOG.find((r) => r.id === 'axia-av-oem')!;
    setPaint(ivory);
    setCustomHex(null);
    handleSelectRim(oemRim);
    setCaliperId('oem-sliding');
    setCaliperColorId('signature');
    setRotorId('oem-smooth');
    setRotorSizeMm(234);
    setRideDropMm(0);
    setAeroKitEnabled(true);
    setBlackRoofWrap(false);
    setWindowTintPct(58);
    setBeforeAfterPct(null);
    triggerToast('Loaded DFD 8398 Video Reference Specification');
  };

  // Step previous/next colour in PTS Showcase
  const stepPtsColor = (dir: -1 | 1) => {
    const list = filteredPtsPaints.length > 0 ? filteredPtsPaints : PAINT_OPTIONS;
    const idx = list.findIndex((p) => p.id === paint.id);
    const next = list[(idx + dir + list.length) % list.length];
    setCustomHex(null);
    setPaint(next);
  };

  // Export High-Resolution 2400px PNG Render of Active View
  const handleDownloadPng = () => {
    const svgEl = stageSvgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 2400;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const a = document.createElement('a');
        a.download = `Perodua-Axia-2025-AV-${paint.name.replace(/\s+/g, '-')}-${rim.id}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
        triggerToast('Downloaded 2400×1350 HD Studio PNG Render');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const cycleSceneTheme = () => {
    const order: StudioSceneTheme[] = [
      'porsche-light',
      'concrete-courtyard',
      'pts-color',
      'dark-showroom',
    ];
    const next = order[(order.indexOf(sceneTheme) + 1) % order.length];
    setSceneTheme(next);
  };

  const toggleFav = (id: string) => {
    setFavourites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className={`app-shell ${activeTab === 'pts' ? 'mode-pts' : ''}`}>
      {/* === PORSCHE GLOBAL BLACK TOP NAVIGATION === */}
      <header className="porsche-topbar">
        <nav className="topbar-nav">
          <button
            type="button"
            className={`topbar-tab ${activeTab === 'pts' ? 'active' : ''}`}
            onClick={() => setActiveTab('pts')}
          >
            <Palette size={14} />
            Paint to Sample
          </button>
          <button
            type="button"
            className={`topbar-tab ${activeTab === 'configurator' ? 'active' : ''}`}
            onClick={() => setActiveTab('configurator')}
          >
            <Sliders size={14} />
            2D Configurator
          </button>
          <button
            type="button"
            className={`topbar-tab ${activeTab === 'rim-gallery' ? 'active' : ''}`}
            onClick={() => setActiveTab('rim-gallery')}
          >
            <Disc size={14} />
            RIM Collection ({downloadsFolderRims.length})
          </button>
        </nav>

        <div className="topbar-brand">
          PERODUA AXIA <span>2025 AV</span>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={handleLoadVideoReferenceSpec}
            title="Load DFD 8398 Video Aero & OEM Spec"
          >
            <RotateCcw size={13} />
            Video Spec (DFD 8398)
          </button>
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setShowSummaryModal(true)}
          >
            <Bookmark size={13} />
            Specs & Summary
          </button>
          <button type="button" className="topbar-icon-btn" onClick={handleDownloadPng}>
            <Download size={13} />
            Export HD
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#0e1014',
            color: '#ffffff',
            padding: '11px 18px',
            borderRadius: 9,
            border: '1px solid rgba(255,255,255,0.2)',
            fontSize: 13,
            fontWeight: 700,
            zIndex: 120,
            boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Check size={15} color="#10B981" />
          {toastMessage}
        </div>
      )}

      {/* =====================================================================
          VIEW 1: PORSCHE PAINT TO SAMPLE (PTS) SHOWCASE (Mintgruen Style!)
      ====================================================================== */}
      {activeTab === 'pts' && (
        <main className="pts-workspace">
          <section
            className="pts-stage-card"
            style={{
              background: `linear-gradient(180deg, ${customHex ? '#182028' : paint.deepHex} 0%, ${customHex || paint.hex} 55%, ${customHex ? '#182028' : paint.deepHex} 100%)`,
            }}
          >
            <button
              type="button"
              className="pts-arrow-btn left"
              onClick={() => stepPtsColor(-1)}
              aria-label="Previous colour"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="pts-svg-wrap">
              <AxiaSideStageSvg
                svgRef={stageSvgRef}
                config={currentConfig}
                cameraView="side"
                sceneTheme="pts-color"
                showPtsBackdropTitle={true}
              />
            </div>

            <button
              type="button"
              className="pts-arrow-btn right"
              onClick={() => stepPtsColor(1)}
              aria-label="Next colour"
            >
              <ChevronRight size={20} />
            </button>

            {/* Porsche Frosted Glass Colour Story Card */}
            <div className="pts-info-glass">
              <div className="pts-color-title">
                {customHex ? `Custom Finish (${customHex.toUpperCase()})` : `${paint.name} (${paint.code})`}
              </div>
              <div className="pts-color-sub">
                {paint.finishLabel} · {paint.category === 'wrap' ? 'Full-Body Vinyl Wrapping (贴膜)' : 'Automotive Spray Clearcoat (喷漆)'}
              </div>
              <p className="pts-story-text">{paint.story}</p>

              <div className="pts-card-actions">
                <button
                  type="button"
                  className="pts-outline-btn"
                  onClick={() => {
                    setActiveTab('configurator');
                    setCameraView('front-wheel');
                  }}
                >
                  Inspect Rim & Brake Macro
                </button>
                <button
                  type="button"
                  className={`pts-fav-btn ${favourites.includes(paint.id) ? 'is-fav' : ''}`}
                  onClick={() => toggleFav(paint.id)}
                  title="Favourite colour"
                >
                  <Heart size={16} fill={favourites.includes(paint.id) ? '#dc2626' : 'none'} />
                </button>
                <button
                  type="button"
                  className="pts-solid-btn"
                  onClick={() => setActiveTab('configurator')}
                >
                  Build your own
                </button>
              </div>

              <div className="pts-meta-strip">
                <span>Perodua Official 3,760 × 1,665 × 1,505 mm (WB 2,525 mm)</span>
                <span>
                  Equipped: {rim.name} ({rimInch}&quot;×{widthJ.toFixed(1)}J ET{offsetEt})
                </span>
              </div>
            </div>
          </section>

          {/* Right 4-Column Porsche PTS Curved Swatch Wall */}
          <aside className="pts-sidebar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 800 }}>Paint to Sample & Wrapping</div>
                <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.6)' }}>
                  {PAINT_OPTIONS.length} Curated Finishes + Custom Picker
                </div>
              </div>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'rgba(255,255,255,0.09)',
                  padding: '5px 10px',
                  borderRadius: 6,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Sparkles size={13} />
                Custom
                <input
                  type="color"
                  value={customHex || paint.hex}
                  onChange={(e) => setCustomHex(e.target.value)}
                  style={{ width: 18, height: 18, border: 'none', background: 'none', cursor: 'pointer' }}
                />
              </label>
            </div>

            <div className="pts-filter-pills">
              {[
                { id: 'all', label: 'All' },
                { id: 'pts', label: 'Porsche PTS (喷漆)' },
                { id: 'oem', label: 'Perodua OEM' },
                { id: 'wrap', label: 'Vinyl Wrap (贴膜)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`pts-filter-pill ${ptsFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setPtsFilter(tab.id as 'all' | PaintCategory)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pts-swatch-grid">
              {filteredPtsPaints.map((item) => {
                const selected = !customHex && paint.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`pts-swatch-tile ${selected ? 'selected' : ''}`}
                    style={{ background: getPtsTileBackground(item) }}
                    onClick={() => {
                      setCustomHex(null);
                      setPaint(item);
                    }}
                    title={`${item.name} (${item.code}) — ${item.finishLabel}`}
                  >
                    {item.isNew && <span className="pts-tile-badge">NEW</span>}
                    {!item.isNew && item.category === 'wrap' && (
                      <span className="pts-tile-badge wrap-badge">WRAP</span>
                    )}
                    {item.id === 'oem-ivory-white' && (
                      <span className="pts-tile-badge">VIDEO</span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </main>
      )}

      {/* =====================================================================
          VIEW 2: PORSCHE 2D STUDIO CONFIGURATOR (Full Side + Macro Rim/Brake!)
      ====================================================================== */}
      {activeTab === 'configurator' && (
        <>
          {/* Porsche Secondary White Action Bar */}
          <div className="cfg-subheader">
            <div className="cfg-sub-left">
              <button
                type="button"
                className="cfg-text-action"
                onClick={() => setActiveTab('pts')}
              >
                <ArrowLeft size={15} />
                Paint to Sample Showcase
              </button>
              <button
                type="button"
                className="cfg-text-action"
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  triggerToast('Configuration Summary Ready');
                  setShowSummaryModal(true);
                }}
              >
                <Bookmark size={15} />
                Save Configuration
              </button>
              <button
                type="button"
                className="cfg-text-action"
                onClick={handleLoadVideoReferenceSpec}
              >
                <RotateCcw size={15} />
                Reset to Video Spec
              </button>
            </div>

            <div className="cfg-sub-right">
              <div className="cfg-price-box">
                <div className="cfg-price-main">MYR {totalPriceMyr.toLocaleString()}</div>
                <div className="cfg-price-note">incl. Axia 2025 AV base + custom upgrades</div>
              </div>
              <button
                type="button"
                className="cfg-btn-secondary"
                onClick={() => setShowSummaryModal(true)}
              >
                Summary
              </button>
              <button
                type="button"
                className="cfg-btn-primary"
                onClick={handleDownloadPng}
              >
                <Download size={15} />
                Download 2D Render
              </button>
            </div>
          </div>

          <main className="cfg-body">
            {/* LEFT STICKY INTERACTIVE 2D STAGE & CAMERA STRIP */}
            <div className="cfg-left-column">
              <div className="cfg-stage-frame">
                {/* Top-Left Live Active Build Pill */}
                <div className="cfg-stage-spec-chip">
                  <span
                    className="spec-dot"
                    style={{ background: customHex || paint.hex }}
                  />
                  <span>
                    {customHex ? 'Custom Paint' : paint.name} ({paint.category === 'wrap' ? 'Wrap' : 'Paint'})
                  </span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span>
                    {rim.name} · {rimInch}&quot;×{widthJ.toFixed(1)}J ET{offsetEt} ({pcd})
                  </span>
                  <span style={{ opacity: 0.4 }}>|</span>
                  <span style={{ color: '#FCA5A5' }}>
                    {activeCaliper.brand} ({activeRotor.name.split(' ')[0]})
                  </span>
                </div>

                {/* Before/After Interactive Split Slider Control */}
                {beforeAfterPct !== null && (
                  <div className="before-after-slider-overlay">
                    <span>OEM Stock</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={beforeAfterPct}
                      onChange={(e) => setBeforeAfterPct(Number(e.target.value))}
                      style={{ width: 120, accentColor: '#ffffff' }}
                    />
                    <span>Modified</span>
                  </div>
                )}

                {/* High-Precision 1:1 Millimeter 2D SVG Stage */}
                <AxiaSideStageSvg
                  svgRef={stageSvgRef}
                  config={currentConfig}
                  stockConfig={stockOemConfig}
                  beforeAfterSplitPct={beforeAfterPct}
                  cameraView={cameraView}
                  sceneTheme={sceneTheme}
                  showPtsBackdropTitle={sceneTheme === 'pts-color'}
                />

                {/* Porsche Floating Bottom-Left Overlay Controls */}
                <div className="cfg-stage-overlay-bar">
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={cycleSceneTheme}
                    title="Switch studio backdrop lighting"
                  >
                    <Layers size={14} />
                    Adjust scene
                  </button>
                  <div className="stage-divider" />
                  <button
                    type="button"
                    className={`stage-pill-btn ${beforeAfterPct !== null ? 'active' : ''}`}
                    onClick={() =>
                      setBeforeAfterPct((prev) => (prev === null ? 50 : null))
                    }
                  >
                    <SplitSquareHorizontal size={14} />
                    Before/After View
                  </button>
                  <div className="stage-divider" />
                  <button
                    type="button"
                    className={`stage-pill-btn ${cameraView === 'blueprint' ? 'active' : ''}`}
                    onClick={() =>
                      setCameraView((prev) => (prev === 'blueprint' ? 'side' : 'blueprint'))
                    }
                  >
                    <Ruler size={14} />
                    1:1 Perodua Specs
                  </button>
                  <div className="stage-divider" />
                  <button
                    type="button"
                    className="stage-pill-btn"
                    onClick={handleDownloadPng}
                    title="Export 2400px PNG"
                  >
                    <Maximize2 size={14} />
                  </button>
                </div>
              </div>

              {/* Porsche Bottom View Switcher Thumbnail Bar */}
              <div className="cfg-camera-strip">
                <button
                  type="button"
                  className={`camera-thumb-btn ${cameraView === 'side' ? 'active' : ''}`}
                  onClick={() => setCameraView('side')}
                >
                  <div className="camera-thumb-icon">
                    <Camera size={17} />
                  </div>
                  <div>
                    <div className="camera-thumb-label">Full Side Profile</div>
                    <div className="camera-thumb-sub">Axia 2025 AV Studio</div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`camera-thumb-btn ${cameraView === 'front-wheel' ? 'active' : ''}`}
                  onClick={() => setCameraView('front-wheel')}
                >
                  <div className="camera-thumb-icon">
                    <ZoomIn size={17} />
                  </div>
                  <div>
                    <div className="camera-thumb-label">Front Rim & Brake</div>
                    <div className="camera-thumb-sub">400% Caliper & Rotor Macro</div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`camera-thumb-btn ${cameraView === 'rear-wheel' ? 'active' : ''}`}
                  onClick={() => setCameraView('rear-wheel')}
                >
                  <div className="camera-thumb-icon">
                    <Disc size={17} />
                  </div>
                  <div>
                    <div className="camera-thumb-label">Rear Quarter & Aero</div>
                    <div className="camera-thumb-sub">Fuel Cap, GT Wing & Rear Brake</div>
                  </div>
                </button>

                <button
                  type="button"
                  className={`camera-thumb-btn ${cameraView === 'blueprint' ? 'active' : ''}`}
                  onClick={() => setCameraView('blueprint')}
                >
                  <div className="camera-thumb-icon">
                    <Ruler size={17} />
                  </div>
                  <div>
                    <div className="camera-thumb-label">Official Proportions</div>
                    <div className="camera-thumb-sub">3,760 × 1,505 mm Blueprint</div>
                  </div>
                </button>
              </div>
            </div>

            {/* RIGHT CONFIGURATOR OPTIONS SIDEBAR */}
            <aside className="cfg-sidebar">
              {/* 1. EXTERIOR COLOURS: SPRAY PAINT & VINYL WRAPPING */}
              <section className="cfg-card">
                <div className="cfg-card-header">
                  <div>
                    <h2 className="cfg-card-title">Exterior Colours (喷漆 / Wrapping)</h2>
                    <div className="cfg-card-subtitle">
                      {customHex ? `Custom (${customHex})` : `${paint.name} · ${paint.finishLabel}`}
                    </div>
                  </div>
                  <span className="cfg-price-tag">
                    {(customHex ? 4800 : paint.priceMyr) === 0
                      ? 'MYR 0'
                      : `+ MYR ${(customHex ? 4800 : paint.priceMyr).toLocaleString()}`}
                  </span>
                </div>

                <div className="cfg-seg-tabs">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'oem', label: 'Perodua OEM' },
                    { id: 'pts', label: 'Porsche PTS 喷漆' },
                    { id: 'wrap', label: 'Vinyl Wrapping 贴膜' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`cfg-seg-tab ${cfgPaintFilter === t.id ? 'active' : ''}`}
                      onClick={() => setCfgPaintFilter(t.id as 'all' | PaintCategory)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="cfg-paint-grid">
                  {filteredCfgPaints.map((p) => {
                    const isSel = !customHex && paint.id === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`cfg-paint-swatch ${isSel ? 'selected' : ''}`}
                        style={{ background: getPtsTileBackground(p) }}
                        onClick={() => {
                          setCustomHex(null);
                          setPaint(p);
                        }}
                        title={`${p.name} (${p.finishLabel})`}
                      >
                        {p.category === 'wrap' && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 3,
                              right: 3,
                              background: 'rgba(0,0,0,0.72)',
                              color: '#38bdf8',
                              fontSize: 8,
                              fontWeight: 800,
                              padding: '1px 4px',
                              borderRadius: 3,
                            }}
                          >
                            WRAP
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    paddingTop: 10,
                    borderTop: '1px solid #eef1f6',
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#475569' }}>
                    Custom Paint-to-Sample Hex Picker
                  </span>
                  <input
                    type="color"
                    value={customHex || paint.hex}
                    onChange={(e) => setCustomHex(e.target.value)}
                    style={{ width: 34, height: 26, border: 'none', cursor: 'pointer' }}
                  />
                </div>
              </section>

              {/* 2. WHEELS / RIMS (14-17 INCH, ET, J, PCD + ALL DOWNLOADS\RIM PHOTOS) */}
              <section className="cfg-card">
                <div className="cfg-card-header">
                  <div>
                    <h2 className="cfg-card-title">Wheels & Fitment (14&quot;–17&quot; · ET · J · PCD)</h2>
                    <div className="cfg-card-subtitle">
                      {rim.name} · {rim.specBadge}
                    </div>
                  </div>
                  <span className="cfg-price-tag">
                    {rim.priceMyr === 0 ? 'OEM' : `+ MYR ${rim.priceMyr.toLocaleString()}`}
                  </span>
                </div>

                {/* Rim Size 14 - 17 inch selector */}
                <div className="inch-selector-row">
                  {([14, 15, 16, 17] as const).map((inchVal) => {
                    const previewFit = computeTyreAndFitment(inchVal, widthJ, offsetEt);
                    return (
                      <button
                        key={inchVal}
                        type="button"
                        className={`inch-btn ${rimInch === inchVal ? 'active' : ''}`}
                        onClick={() => setRimInch(inchVal)}
                      >
                        <span className="inch-num">{inchVal}-inch</span>
                        <span className="inch-tyre">{previewFit.tyreSpec}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Rim Brand / Folder Filter Tabs */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <div className="cfg-seg-tabs" style={{ marginBottom: 0 }}>
                    {[
                      { id: 'all', label: `All (${RIM_CATALOG.length})` },
                      { id: 'downloads-rim', label: `RIM Folder (${downloadsFolderRims.length})` },
                      { id: 'raxer', label: 'Raxer' },
                      { id: 'jdm', label: 'TE37 / JDM' },
                      { id: 'oem', label: 'OEM' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`cfg-seg-tab ${rimCategory === cat.id ? 'active' : ''}`}
                        onClick={() => setRimCategory(cat.id as RimCategory)}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowRealRimPhotoInGrid((v) => !v)}
                    style={{
                      background: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      borderRadius: 6,
                      padding: '4px 8px',
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: '#334155',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                    title="Toggle between original RIM photograph and 2D vector preview"
                  >
                    <ImageIcon size={12} />
                    {showRealRimPhotoInGrid ? 'Real Photo' : '2D Vector'}
                  </button>
                </div>

                {/* Porsche 3-Column Wheel Thumbnail Grid */}
                <div className="rim-grid">
                  {filteredRims.map((item) => {
                    const selected = rim.id === item.id;
                    const photoUrl = item.photoSlug
                      ? `${import.meta.env.BASE_URL}${item.photoSlug}`
                      : null;

                    return (
                      <div
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        className={`rim-tile ${selected ? 'selected' : ''}`}
                        onClick={() => handleSelectRim(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleSelectRim(item);
                        }}
                      >
                        {item.photoSlug && <span className="rim-folder-tag">RIM 图库</span>}
                        {photoUrl && (
                          <button
                            type="button"
                            className="rim-photo-zoom-btn"
                            title="Inspect original RIM photo"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectedRimPhoto(item);
                            }}
                          >
                            <Eye size={12} />
                          </button>
                        )}

                        {photoUrl && showRealRimPhotoInGrid ? (
                          <img
                            src={photoUrl}
                            alt={item.name}
                            className="rim-tile-photo"
                            loading="lazy"
                          />
                        ) : (
                          <StandaloneWheelPreview
                            sizePx={78}
                            rim={item}
                            rimInch={item.defaultInch}
                            widthJ={item.defaultWidthJ}
                            offsetEt={item.defaultEt}
                            pcd={item.defaultPcd}
                            wheelFinishId="default"
                            lugColorHex={activeLug.hex}
                            caliper={activeCaliper}
                            caliperColorHex={resolvedCaliperColors.body}
                            caliperLogoHex={resolvedCaliperColors.text}
                            rotor={activeRotor}
                            rotorSizeMm={rotorSizeMm}
                            showTyre={false}
                          />
                        )}

                        <div className="rim-tile-name">{item.name}</div>
                        <div className="rim-tile-spec">
                          {item.defaultInch}&quot;×{item.defaultWidthJ}J ET{item.defaultEt}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Width J, Offset ET, Wheel Spin & PCD Engineering Controls */}
                <div
                  style={{
                    marginTop: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 11.5,
                    background: '#f8fafc',
                    padding: '6px 10px',
                    borderRadius: 7,
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#334155' }}>
                    Lock Current Inch / ET / J / PCD When Switching Rims
                  </span>
                  <input
                    type="checkbox"
                    checked={lockFitmentOnRimChange}
                    onChange={(e) => setLockFitmentOnRimChange(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: '#0e1014' }}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Rim Width (轮毂宽度 J值)</span>
                    <span className="control-val-badge">{widthJ.toFixed(1)}JJ</span>
                  </div>
                  <input
                    type="range"
                    className="porsche-range"
                    min={5.0}
                    max={8.5}
                    step={0.5}
                    value={widthJ}
                    onChange={(e) => setWidthJ(Number(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Wheel Offset (偏距 ET值 · 越小越深凹齐边)</span>
                    <span className="control-val-badge">ET +{offsetEt} mm</span>
                  </div>
                  <input
                    type="range"
                    className="porsche-range"
                    min={18}
                    max={48}
                    step={1}
                    value={offsetEt}
                    onChange={(e) => setOffsetEt(Number(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Wheel Spoke Rotation (旋转轮毂角度 · 避开辐条遮挡卡钳)</span>
                    <span className="control-val-badge">{wheelSpinDeg}°</span>
                  </div>
                  <input
                    type="range"
                    className="porsche-range"
                    min={0}
                    max={90}
                    step={1}
                    value={wheelSpinDeg}
                    onChange={(e) => setWheelSpinDeg(Number(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Bolt Pattern (孔距 PCD · 实时改变轮毂螺丝孔)</span>
                    <span className="control-val-badge">{pcd}</span>
                  </div>
                  <div className="pcd-pills">
                    {(['4x100', '4x114.3', '8H100/114.3', '5x100', '5x114.3'] as PcdPattern[]).map(
                      (pat) => (
                        <button
                          key={pat}
                          type="button"
                          className={`pcd-pill ${pcd === pat ? 'active' : ''}`}
                          onClick={() => setPcd(pat)}
                        >
                          {pat}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Live Fender-to-Rim Axial Cross-Section Visualizer */}
                <FitmentCrossSectionSvg
                  rimInch={rimInch}
                  widthJ={widthJ}
                  offsetEt={offsetEt}
                  spokeHex={rim.spokeColor}
                  caliperHex={resolvedCaliperColors.body}
                />

                {/* Wheel Finish Override & Forged Lug Nut Colours */}
                <div className="control-group">
                  <div className="control-label-row">
                    <span>Wheel Colours (轮毂表面涂装)</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>
                      {WHEEL_FINISH_OVERRIDES.find((f) => f.id === wheelFinishId)?.name}
                    </span>
                  </div>
                  <div className="mini-color-dots">
                    {WHEEL_FINISH_OVERRIDES.map((fin) => (
                      <button
                        key={fin.id}
                        type="button"
                        className={`color-dot-btn ${wheelFinishId === fin.id ? 'active' : ''}`}
                        style={{
                          background: fin.hex
                            ? `linear-gradient(135deg, ${fin.highlight}, ${fin.hex}, ${fin.shadow})`
                            : 'conic-gradient(#64748b, #e2e8f0, #1e293b, #64748b)',
                        }}
                        onClick={() => setWheelFinishId(fin.id)}
                        title={fin.name}
                      />
                    ))}
                  </div>
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Forged Racing Lug Nuts (锻造螺丝颜色)</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>{activeLug.name}</span>
                  </div>
                  <div className="mini-color-dots">
                    {LUG_NUT_OPTIONS.map((lg) => (
                      <button
                        key={lg.id}
                        type="button"
                        className={`color-dot-btn ${lugId === lg.id ? 'active' : ''}`}
                        style={{ background: lg.hex }}
                        onClick={() => setLugId(lg.id)}
                        title={lg.name}
                      />
                    ))}
                  </div>
                </div>
              </section>

              {/* 3. HIGH-PRECISION BRAKE SYSTEM (CALIPERS + ROTOR PATTERNS) */}
              <section className="cfg-card">
                <div className="cfg-card-header">
                  <div>
                    <h2 className="cfg-card-title">Brake System (高精度卡钳 & 刹车盘花纹)</h2>
                    <div className="cfg-card-subtitle">
                      {activeCaliper.name} · {activeRotor.name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCameraView((v) => (v === 'front-wheel' ? 'side' : 'front-wheel'))
                    }
                    style={{
                      background: cameraView === 'front-wheel' ? '#d5001c' : '#0e1014',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: 6,
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <ZoomIn size={13} />
                    {cameraView === 'front-wheel' ? 'Full Car' : 'Macro Zoom'}
                  </button>
                </div>

                {/* Caliper Architecture List */}
                <div className="control-label-row" style={{ marginTop: 4 }}>
                  <span>Caliper Architecture (多活塞卡钳型号)</span>
                </div>
                <div className="option-list">
                  {BRAKE_CALIPERS.map((cal) => (
                    <button
                      key={cal.id}
                      type="button"
                      className={`option-row-btn ${caliperId === cal.id ? 'selected' : ''}`}
                      onClick={() => {
                        setCaliperId(cal.id);
                        if (cal.id === 'brembo-gt-4pot' || cal.id === 'brembo-gts-6pot') {
                          setCaliperColorId('brembo-red');
                        } else {
                          setCaliperColorId('signature');
                        }
                      }}
                    >
                      <div>
                        <div className="option-row-title">{cal.name}</div>
                        <div className="option-row-desc">{cal.pistons}</div>
                      </div>
                      <span className="cfg-price-tag">
                        {cal.priceMyr === 0 ? 'OEM' : `+${cal.priceMyr.toLocaleString()}`}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Caliper Colour Swatches */}
                <div className="control-group">
                  <div className="control-label-row">
                    <span>Caliper Finish (卡钳烤漆颜色)</span>
                    <span style={{ fontSize: 11, color: '#64748b' }}>
                      {CALIPER_COLORS.find((c) => c.id === caliperColorId)?.name}
                    </span>
                  </div>
                  <div className="mini-color-dots">
                    {CALIPER_COLORS.map((sw) => (
                      <button
                        key={sw.id}
                        type="button"
                        className={`color-dot-btn ${caliperColorId === sw.id ? 'active' : ''}`}
                        style={{
                          background:
                            sw.hex === 'default' ? activeCaliper.defaultColor : sw.hex,
                        }}
                        onClick={() => setCaliperColorId(sw.id)}
                        title={sw.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Rotor Disc Surface Pattern (打孔 / 划线 / 打孔划线 / J钩 / 碳陶) */}
                <div className="control-group">
                  <div className="control-label-row">
                    <span>Rotor Disc Pattern (刹车盘内部花纹)</span>
                  </div>
                  <div className="option-list">
                    {BRAKE_ROTORS.map((rot) => (
                      <button
                        key={rot.id}
                        type="button"
                        className={`option-row-btn ${rotorId === rot.id ? 'selected' : ''}`}
                        onClick={() => setRotorId(rot.id)}
                      >
                        <div>
                          <div className="option-row-title">{rot.name}</div>
                          <div className="option-row-desc">{rot.description}</div>
                        </div>
                        <span className="cfg-price-tag">
                          {rot.priceMyr === 0 ? 'OEM' : `+${rot.priceMyr.toLocaleString()}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Rotor Diameter Selector */}
                <div className="control-group">
                  <div className="control-label-row">
                    <span>Rotor Diameter (刹车盘尺寸 mm)</span>
                    <span className="control-val-badge">Ø {rotorSizeMm} mm</span>
                  </div>
                  <div className="inch-selector-row" style={{ marginBottom: 0 }}>
                    {ROTOR_SIZES_MM.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`inch-btn ${rotorSizeMm === sz ? 'active' : ''}`}
                        onClick={() => setRotorSizeMm(sz)}
                      >
                        <span className="inch-num">{sz}mm</span>
                        <span className="inch-tyre">{sz === 234 ? 'OEM' : 'BBK'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* 4. STANCE & DFD 8398 VIDEO AERO PACKAGE */}
              <section className="cfg-card">
                <div className="cfg-card-header">
                  <div>
                    <h2 className="cfg-card-title">Aero Kit & Stance (视频套件与避震高度)</h2>
                    <div className="cfg-card-subtitle">
                      Modeled from Axia 2025 AV walkaround video (DFD 8398)
                    </div>
                  </div>
                </div>

                <div className="control-group" style={{ marginTop: 0 }}>
                  <div className="control-label-row">
                    <span>Coilover Ride Height Drop (避震降低高度)</span>
                    <span className="control-val-badge">
                      {rideDropMm === 0 ? 'OEM 150mm Clearance' : `-${rideDropMm} mm Drop`}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="porsche-range"
                    min={0}
                    max={45}
                    step={1}
                    value={rideDropMm}
                    onChange={(e) => setRideDropMm(Number(e.target.value))}
                  />
                </div>

                <div className="control-group">
                  <div className="control-label-row">
                    <span>Window Tint Darkness (隔热膜透光深浅)</span>
                    <span className="control-val-badge">{windowTintPct}% Dark</span>
                  </div>
                  <input
                    type="range"
                    className="porsche-range"
                    min={20}
                    max={85}
                    step={1}
                    value={windowTintPct}
                    onChange={(e) => setWindowTintPct(Number(e.target.value))}
                  />
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="toggle-row">
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700 }}>
                        DFD 8398 Video Aero & Carbon Package
                      </div>
                      <div style={{ fontSize: 10.5, color: '#64748b' }}>
                        3× Canards, Front Lip, Side Skirts, GT Wing, Carbon Mirrors/Handles/Fuel Cap
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={aeroKitEnabled}
                      onChange={(e) => setAeroKitEnabled(e.target.checked)}
                      style={{ width: 18, height: 18, accentColor: '#0e1014' }}
                    />
                  </div>

                  <div className="toggle-row">
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 700 }}>
                        Contrast Gloss-Black Roof Wrap
                      </div>
                      <div style={{ fontSize: 10.5, color: '#64748b' }}>
                        Two-tone black roof vinyl wrap (+MYR 450)
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={blackRoofWrap}
                      onChange={(e) => setBlackRoofWrap(e.target.checked)}
                      style={{ width: 18, height: 18, accentColor: '#0e1014' }}
                    />
                  </div>
                </div>
              </section>
            </aside>
          </main>
        </>
      )}

      {/* =====================================================================
          VIEW 3: FULL DOWNLOADS\RIM COLLECTION SHOWCASE GALLERY (ALL 8 PHOTOS)
      ====================================================================== */}
      {activeTab === 'rim-gallery' && (
        <main className="rim-gallery-page">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  color: '#d5001c',
                  textTransform: 'uppercase',
                }}
              >
                Imported Local Collection · C:\Users\MY ACER\Downloads\RIM
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
                Complete RIM Photo Catalog ({downloadsFolderRims.length} Models) + Raxer & JDM Lineup
              </h1>
              <p style={{ fontSize: 13.5, color: '#64748b', marginTop: 4 }}>
                Every wheel photograph from your local RIM folder is listed below alongside its traced open-spoke 2D vector model so brake calipers & rotor patterns stay crystal clear on the Axia 2025 AV.
              </p>
            </div>

            <button
              type="button"
              className="cfg-btn-primary"
              onClick={() => setActiveTab('configurator')}
            >
              <ArrowLeft size={15} />
              Back to 2D Configurator
            </button>
          </div>

          <div className="rim-gallery-grid">
            {downloadsFolderRims.map((item) => {
              const isEquipped = rim.id === item.id;
              const imgSrc = `${import.meta.env.BASE_URL}${item.photoSlug}`;
              return (
                <article
                  key={item.id}
                  className={`rim-gallery-card ${isEquipped ? 'equipped' : ''}`}
                >
                  <div className="rim-gallery-img-wrap">
                    <img src={imgSrc} alt={item.name} />
                    <div className="rim-gallery-vector-inset" title="2D Vector + Brake Overlay">
                      <StandaloneWheelPreview
                        sizePx={68}
                        rim={item}
                        rimInch={item.defaultInch}
                        widthJ={item.defaultWidthJ}
                        offsetEt={item.defaultEt}
                        pcd={item.defaultPcd}
                        wheelFinishId="default"
                        lugColorHex={activeLug.hex}
                        caliper={activeCaliper}
                        caliperColorHex={resolvedCaliperColors.body}
                        caliperLogoHex={resolvedCaliperColors.text}
                        rotor={activeRotor}
                        rotorSizeMm={rotorSizeMm}
                        showTyre={false}
                      />
                    </div>
                  </div>

                  <div className="rim-gallery-body">
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>
                      {item.brand} · {item.series}
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 800 }}>{item.name}</h3>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: '#1e293b',
                        background: '#f1f5f9',
                        padding: '5px 9px',
                        borderRadius: 6,
                      }}
                    >
                      {item.specBadge}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: '#64748b',
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: 2,
                      }}
                    >
                      <span>Configurable: 14&quot;–17&quot;</span>
                      <span>Weight: ~{item.weightKg} kg</span>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                      <button
                        type="button"
                        className="cfg-btn-primary"
                        style={{
                          width: '100%',
                          justifyContent: 'center',
                          background: isEquipped ? '#10B981' : '#0e1014',
                        }}
                        onClick={() => {
                          handleSelectRim(item);
                          setActiveTab('configurator');
                          setCameraView('front-wheel');
                          triggerToast(`Equipped ${item.name} (${item.defaultInch}"×${item.defaultWidthJ}J ET${item.defaultEt})`);
                        }}
                      >
                        {isEquipped ? 'Currently Equipped · View Macro' : 'Equip on Axia 2025 AV'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      )}

      {/* === MODAL 1: ORIGINAL RIM PHOTO LIGHTBOX === */}
      {inspectedRimPhoto && inspectedRimPhoto.photoSlug && (
        <div
          className="modal-backdrop"
          onClick={() => setInspectedRimPhoto(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800 }}>{inspectedRimPhoto.name}</h3>
                <div style={{ fontSize: 12.5, color: '#64748b' }}>{inspectedRimPhoto.specBadge}</div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedRimPhoto(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 8 }}
              >
                <X size={18} />
              </button>
            </div>

            <img
              src={`${import.meta.env.BASE_URL}${inspectedRimPhoto.photoSlug}`}
              alt={inspectedRimPhoto.name}
              style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', borderRadius: 12, background: '#0b0e14' }}
            />

            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="cfg-btn-secondary"
                onClick={() => setInspectedRimPhoto(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="cfg-btn-primary"
                onClick={() => {
                  handleSelectRim(inspectedRimPhoto);
                  setInspectedRimPhoto(null);
                  setCameraView('front-wheel');
                }}
              >
                Equip & Zoom to Wheel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 2: PORSCHE CONFIGURATION SUMMARY & OFFICIAL PERODUA SPECS === */}
      {showSummaryModal && (
        <div className="modal-backdrop" onClick={() => setShowSummaryModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#d5001c', letterSpacing: 1.4 }}>
                  PORSCHE-STYLE BUILD SHEET
                </div>
                <h3 style={{ fontSize: 21, fontWeight: 800 }}>
                  {AXIA_OFFICIAL_SPECS.modelName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSummaryModal(false)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: 8 }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 10,
                background: '#f8fafc',
                padding: 14,
                borderRadius: 12,
                border: '1px solid #e2e8f0',
                fontSize: 12.5,
              }}
            >
              <div>
                <strong>Official Length:</strong> {AXIA_OFFICIAL_SPECS.lengthMm.toLocaleString()} mm
              </div>
              <div>
                <strong>Official Wheelbase:</strong> {AXIA_OFFICIAL_SPECS.wheelbaseMm.toLocaleString()} mm
              </div>
              <div>
                <strong>Official Width:</strong> {AXIA_OFFICIAL_SPECS.widthMm.toLocaleString()} mm
              </div>
              <div>
                <strong>Official Height:</strong> {AXIA_OFFICIAL_SPECS.heightMm.toLocaleString()} mm (Live:{' '}
                {AXIA_OFFICIAL_SPECS.heightMm - rideDropMm} mm)
              </div>
              <div>
                <strong>Ground Clearance:</strong> {AXIA_OFFICIAL_SPECS.groundClearanceMm} mm OEM (Live:{' '}
                {AXIA_OFFICIAL_SPECS.groundClearanceMm - rideDropMm} mm)
              </div>
              <div>
                <strong>Powertrain:</strong> {AXIA_OFFICIAL_SPECS.engine}
              </div>
            </div>

            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Exterior Finish ({paint.category === 'wrap' ? 'Wrapping' : 'Spray Paint'})</span>
                <strong>{customHex ? `Custom (${customHex})` : `${paint.name} (${paint.code})`}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Wheel Model & Fitment</span>
                <strong>
                  {rim.name} · {rimInch}&quot;×{widthJ.toFixed(1)}J ET{offsetEt} ({pcd})
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Calculated Tyre & Stance</span>
                <strong>
                  {fitment.tyreSpec} · {fitment.stanceLabel}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Front / Rear Brake Caliper</span>
                <strong>
                  {activeCaliper.name} ({CALIPER_COLORS.find((c) => c.id === caliperColorId)?.name})
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Brake Rotor Disc Pattern</span>
                <strong>
                  {activeRotor.name} (Ø {rotorSizeMm} mm)
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid #eef1f6' }}>
                <span>Aero & Suspension</span>
                <strong>
                  {aeroKitEnabled ? 'DFD 8398 Full Aero + Carbon' : 'Factory Clean AV'} · Drop -{rideDropMm}mm
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, paddingTop: 6 }}>
                <strong>Total Configured Estimate</strong>
                <strong>MYR {totalPriceMyr.toLocaleString()}</strong>
              </div>
            </div>

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="cfg-btn-secondary"
                onClick={() => setShowSummaryModal(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="cfg-btn-primary"
                onClick={() => {
                  setShowSummaryModal(false);
                  handleDownloadPng();
                }}
              >
                <Download size={15} />
                Download 2D Render PNG
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
