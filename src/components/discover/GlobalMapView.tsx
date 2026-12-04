import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas50m from 'world-atlas/countries-50m.json';
import {
  AlertCircle,
  CheckCircle2,
  Compass,
  Globe2,
  MapPin,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MSGI_DEPARTMENTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import {
  CityCluster,
  COUNTRY_FOCUS_VIEW,
  ISO_TO_DATASET_COUNTRY,
  REGION_PRESETS,
  RegionPreset,
  validateAlumniLocations,
} from '../../utils/alumniGeocoding';
import { deduplicateUsersByAlumniId, departmentsMatch, getUserBatchLabel, safeStr } from '../../utils/alumniFilter';
import { Avatar, EmptyState } from '../ui/Shared';

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 500;
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

interface HoverTooltip {
  title: string;
  subtitle: string;
}

function clampPan(tx: number, ty: number, zoom: number): { x: number; y: number } {
  const minX = MAP_WIDTH - MAP_WIDTH * zoom;
  const minY = MAP_HEIGHT - MAP_HEIGHT * zoom;
  return {
    x: Math.min(0, Math.max(minX, tx)),
    y: Math.min(0, Math.max(minY, ty)),
  };
}

function formatCoordLabel(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lng).toFixed(2)}°${lngDir}`;
}

export const GlobalMapView: React.FC = () => {
  const { users, setInspectedUserId } = useApp();

  // Filter states
  const [nameQuery, setNameQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [companyFilter, setCompanyFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');

  // Selection & map viewport states
  const [selectedCityKey, setSelectedCityKey] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeRegionId, setActiveRegionId] = useState<RegionPreset['id'] | null>('world');
  const [tooltip, setTooltip] = useState<HoverTooltip | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startClientX: number;
    startClientY: number;
    startPanX: number;
    startPanY: number;
  }>({
    active: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0,
  });

  // Deduplicated alumni from single source of truth
  const allAlumni = useMemo(
    () => deduplicateUsersByAlumniId(users).filter((u) => u.role === 'alumni'),
    [users]
  );

  // Strict location validation: never invent or guess coordinates
  const { validLocations, unresolvedRecords } = useMemo(
    () => validateAlumniLocations(allAlumni),
    [allAlumni]
  );

  // Build Natural Earth projection & precompute vector country paths once
  const { projection, countryFeatures, graticulePath, spherePath } = useMemo(() => {
    const topo = worldAtlas50m as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const fc = feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
    // Exclude Antarctica (ISO 010) for balanced populated-world framing
    const features = fc.features.filter((f) => String(f.id) !== '010');
    const filteredCollection: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features,
    };

    const proj = geoNaturalEarth1().fitExtent(
      [
        [16, 16],
        [MAP_WIDTH - 16, MAP_HEIGHT - 16],
      ],
      filteredCollection
    );
    const pathGen = geoPath(proj);

    const parsedCountries = features.map((f) => {
      const isoId = String(f.id || '').padStart(3, '0');
      const props = (f.properties || {}) as { name?: string };
      return {
        id: isoId,
        atlasName: props.name || 'Territory',
        datasetCountry: ISO_TO_DATASET_COUNTRY[isoId] || null,
        d: pathGen(f) || '',
      };
    });

    return {
      projection: proj,
      countryFeatures: parsedCountries,
      graticulePath: pathGen(geoGraticule10()) || '',
      spherePath: pathGen({ type: 'Sphere' }) || '',
    };
  }, []);

  // Helper: smoothly center the map on a [lng, lat] at a given zoom level
  const focusLngLat = (lng: number, lat: number, targetZoom: number) => {
    const projected = projection([lng, lat]);
    if (!projected) return;
    const clampedZ = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, targetZoom));
    const rawX = MAP_WIDTH / 2 - projected[0] * clampedZ;
    const rawY = MAP_HEIGHT / 2 - projected[1] * clampedZ;
    setZoom(clampedZ);
    setPan(clampPan(rawX, rawY, clampedZ));
  };

  const applyRegionPreset = (preset: RegionPreset) => {
    setActiveRegionId(preset.id);
    if (preset.zoom === 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else {
      focusLngLat(preset.centerLngLat[0], preset.centerLngLat[1], preset.zoom);
    }
  };

  // Dynamic dropdown option lists derived directly from valid dataset records
  const filterOptions = useMemo(() => {
    const countrySet = new Set<string>();
    const cityMap = new Map<string, { city: string; country: string }>();
    const batchMap = new Map<string, { label: string; passingYear: number }>();
    const companySet = new Set<string>();
    const industrySet = new Set<string>();

    for (const loc of validLocations) {
      countrySet.add(loc.country);
      if (countryFilter === 'All' || loc.country === countryFilter) {
        cityMap.set(`${loc.city}, ${loc.country}`, { city: loc.city, country: loc.country });
      }
      const batchLabel = getUserBatchLabel(loc.alumni);
      if (batchLabel) {
        batchMap.set(batchLabel, { label: batchLabel, passingYear: loc.alumni.batchYear });
      }
      if (loc.alumni.company) companySet.add(loc.alumni.company);
      if (loc.alumni.industry) industrySet.add(loc.alumni.industry);
    }

    return {
      countries: Array.from(countrySet).sort((a, b) => a.localeCompare(b)),
      cities: Array.from(cityMap.values()).sort((a, b) => a.city.localeCompare(b.city)),
      batches: Array.from(batchMap.values()).sort((a, b) => b.passingYear - a.passingYear),
      companies: Array.from(companySet).sort((a, b) => a.localeCompare(b)),
      industries: Array.from(industrySet).sort((a, b) => a.localeCompare(b)),
    };
  }, [validLocations, countryFilter]);

  // Reset city filter if country changes and selected city no longer belongs to that country
  useEffect(() => {
    if (cityFilter !== 'All' && countryFilter !== 'All') {
      const stillValid = filterOptions.cities.some((c) => c.city === cityFilter);
      if (!stillValid) setCityFilter('All');
    }
  }, [countryFilter, cityFilter, filterOptions.cities]);

  // Apply all active filters
  const filteredLocations = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    return validLocations.filter(({ alumni, city, country }) => {
      if (countryFilter !== 'All' && country !== countryFilter) return false;
      if (cityFilter !== 'All' && city !== cityFilter) return false;
      if (deptFilter !== 'All' && !departmentsMatch(alumni.department, deptFilter)) return false;
      if (batchFilter !== 'All') {
        const label = getUserBatchLabel(alumni);
        if (label !== batchFilter && String(alumni.batchYear) !== batchFilter) return false;
      }
      if (companyFilter !== 'All' && safeStr(alumni.company) !== companyFilter) return false;
      if (industryFilter !== 'All' && safeStr(alumni.industry) !== industryFilter) return false;
      if (q) {
        const haystack = `${alumni.fullName} ${alumni.alumniId || ''} ${alumni.jobRole || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    validLocations,
    nameQuery,
    countryFilter,
    cityFilter,
    deptFilter,
    batchFilter,
    companyFilter,
    industryFilter,
  ]);

  // Group filtered alumni into geographically accurate city clusters
  const cityClusters = useMemo<CityCluster[]>(() => {
    const map = new Map<string, CityCluster>();
    for (const loc of filteredLocations) {
      const key = `${loc.city}, ${loc.country}`;
      const existing = map.get(key);
      if (existing) {
        existing.alumni.push(loc.alumni);
      } else {
        map.set(key, {
          key,
          city: loc.city,
          country: loc.country,
          lat: loc.lat,
          lng: loc.lng,
          alumni: [loc.alumni],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.alumni.length - a.alumni.length);
  }, [filteredLocations]);

  // Dynamically compute country stats from filtered records
  const countryStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loc of filteredLocations) {
      counts.set(loc.country, (counts.get(loc.country) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredLocations]);

  // Baseline totals for full dataset context
  const baselineCounts = useMemo(() => {
    const countries = new Set(validLocations.map((l) => l.country));
    const cities = new Set(validLocations.map((l) => `${l.city}, ${l.country}`));
    return { countries: countries.size, cities: cities.size };
  }, [validLocations]);

  const activeCluster = useMemo(() => {
    if (cityClusters.length === 0) return null;
    if (selectedCityKey) {
      const found = cityClusters.find((c) => c.key === selectedCityKey);
      if (found) return found;
    }
    return cityClusters[0];
  }, [cityClusters, selectedCityKey]);

  const hasActiveFilters = Boolean(
    nameQuery.trim() ||
      countryFilter !== 'All' ||
      cityFilter !== 'All' ||
      deptFilter !== 'All' ||
      batchFilter !== 'All' ||
      companyFilter !== 'All' ||
      industryFilter !== 'All'
  );

  const clearAllFilters = () => {
    setNameQuery('');
    setCountryFilter('All');
    setCityFilter('All');
    setDeptFilter('All');
    setBatchFilter('All');
    setCompanyFilter('All');
    setIndustryFilter('All');
    setSelectedCityKey(null);
    applyRegionPreset(REGION_PRESETS[0]);
  };

  const handleSelectCountry = (country: string) => {
    setCountryFilter(country);
    setCityFilter('All');
    setSelectedCityKey(null);
    if (country === 'All') {
      applyRegionPreset(REGION_PRESETS[0]);
      return;
    }
    const focus = COUNTRY_FOCUS_VIEW[country];
    if (focus) {
      setActiveRegionId(null);
      focusLngLat(focus.centerLngLat[0], focus.centerLngLat[1], focus.zoom);
    }
  };

  const handleSelectCityCluster = (cluster: CityCluster, shouldZoom = false) => {
    setSelectedCityKey(cluster.key);
    if (shouldZoom) {
      setActiveRegionId(null);
      focusLngLat(cluster.lng, cluster.lat, Math.max(zoom, 4.2));
    }
  };

  // Zoom around map center or mouse cursor
  const zoomAroundSvgPoint = (nextZoom: number, svgX = MAP_WIDTH / 2, svgY = MAP_HEIGHT / 2) => {
    const clampedZ = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(nextZoom.toFixed(2))));
    if (clampedZ === 1) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setActiveRegionId('world');
      return;
    }
    const worldX = (svgX - pan.x) / zoom;
    const worldY = (svgY - pan.y) / zoom;
    const rawX = svgX - worldX * clampedZ;
    const rawY = svgY - worldY * clampedZ;
    setActiveRegionId(null);
    setZoom(clampedZ);
    setPan(clampPan(rawX, rawY, clampedZ));
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * MAP_WIDTH;
    const svgY = ((e.clientY - rect.top) / rect.height) * MAP_HEIGHT;
    const factor = e.deltaY < 0 ? 1.25 : 0.8;
    zoomAroundSvgPoint(zoom * factor, svgX, svgY);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      moved: false,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxScreen = e.clientX - dragRef.current.startClientX;
    const dyScreen = e.clientY - dragRef.current.startClientY;
    if (Math.abs(dxScreen) > 3 || Math.abs(dyScreen) > 3) {
      dragRef.current.moved = true;
    }

    const dxSvg = (dxScreen / rect.width) * MAP_WIDTH;
    const dySvg = (dyScreen / rect.height) * MAP_HEIGHT;
    setPan(clampPan(dragRef.current.startPanX + dxSvg, dragRef.current.startPanY + dySvg, zoom));
  };

  const endDrag = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const representedCountrySet = useMemo(
    () => new Set(countryStats.map((c) => c.country)),
    [countryStats]
  );

  const countryCountLookup = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of countryStats) map.set(c.country, c.count);
    return map;
  }, [countryStats]);

  const maxCountryCount = countryStats[0]?.count || 1;
  const maxCityCount = cityClusters[0]?.alumni.length || 1;
  const markerInvScale = 1 / Math.pow(zoom, 0.72);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-base sm:text-lg text-[#0B1F3A] flex items-center gap-2 text-balance">
            <Globe2 className="w-5 h-5 text-[#0D9488] shrink-0" />
            <span>MSGI ONE – GLOBAL ALUMNI NETWORK</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Explore Our Alumni Across the World
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 tabular-nums">
          <span>
            {validLocations.length} / {allAlumni.length} alumni geocoded
          </span>
          <span aria-hidden="true">·</span>
          <span className={unresolvedRecords.length > 0 ? 'text-amber-700 font-medium' : 'text-[#0D9488] font-medium'}>
            {unresolvedRecords.length} unresolved
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] font-medium rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Global Alumni Statistics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Total Alumni Records</p>
          <p className="font-display font-bold text-2xl text-[#0B1F3A] mt-1 tabular-nums">
            {allAlumni.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            Dataset Alumni sheet total
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Valid Location Data</p>
          <p className="font-display font-bold text-2xl text-[#0B1F3A] mt-1 tabular-nums">
            {filteredLocations.length}
          </p>
          <p className="text-[11px] text-[#0D9488] mt-0.5 tabular-nums">
            {hasActiveFilters
              ? `Matching filters (of ${validLocations.length} valid)`
              : `${unresolvedRecords.length} missing or unresolved`}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Represented Countries</p>
          <p className="font-display font-bold text-2xl text-[#0B1F3A] mt-1 tabular-nums">
            {countryStats.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {hasActiveFilters ? `of ${baselineCounts.countries} in dataset` : 'Across 3 global regions'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Represented Cities</p>
          <p className="font-display font-bold text-2xl text-[#0B1F3A] mt-1 tabular-nums">
            {cityClusters.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            {hasActiveFilters ? `of ${baselineCounts.cities} global hubs` : 'Verified city clusters'}
          </p>
        </div>
      </div>

      {/* Location & Professional Filtering Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Search alumni name or ID"
              value={nameQuery}
              onChange={(e) => setNameQuery(e.target.value)}
              placeholder="Search alumni name or ID..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <select
            aria-label="Filter by Country"
            value={countryFilter}
            onChange={(e) => handleSelectCountry(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All Countries ({filterOptions.countries.length})</option>
            {filterOptions.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by City"
            value={cityFilter}
            onChange={(e) => {
              const val = e.target.value;
              setCityFilter(val);
              if (val !== 'All') {
                const match = cityClusters.find((c) => c.city === val) ||
                  validLocations.find((l) => l.city === val);
                if (match) {
                  setSelectedCityKey(`${match.city}, ${match.country}`);
                  setActiveRegionId(null);
                  focusLngLat(match.lng, match.lat, Math.max(zoom, 4.2));
                }
              }
            }}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All Cities ({filterOptions.cities.length})</option>
            {filterOptions.cities.map((c) => (
              <option key={`${c.city}|${c.country}`} value={c.city}>
                {c.city} ({c.country})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All Departments ({MSGI_DEPARTMENTS.length})</option>
            {MSGI_DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.name}>
                {d.code} · {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Batch or Passing Year"
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white tabular-nums"
          >
            <option value="All">All Batches / Passing Years</option>
            {filterOptions.batches.map((b) => (
              <option key={b.label} value={b.label}>
                Batch {b.label} (Passing {b.passingYear})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Company"
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All Companies ({filterOptions.companies.length})</option>
            {filterOptions.companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Industry"
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="All">All Industries ({filterOptions.industries.length})</option>
            {filterOptions.industries.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!hasActiveFilters}
            onClick={clearAllFilters}
            className={`px-3 py-2 text-xs font-medium rounded-xl border inline-flex items-center justify-center gap-1.5 transition-colors ${
              hasActiveFilters
                ? 'border-slate-300 bg-slate-100 text-[#0B1F3A] hover:bg-slate-200'
                : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Main Split: Interactive GIS World Map + City Alumni Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <div className="lg:col-span-2 bg-[#0B1F3A] rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
          {/* Map Top Toolbar: Region Presets + Zoom Controls */}
          <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <Compass className="w-4 h-4 text-[#2DD4BF] shrink-0 mr-1" />
              {REGION_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyRegionPreset(preset)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    activeRegionId === preset.id
                      ? 'bg-[#2DD4BF] text-[#0B1F3A]'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => zoomAroundSvgPoint(zoom / 1.35)}
                disabled={zoom <= MIN_ZOOM}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono text-slate-200 w-11 text-center tabular-nums">
                {zoom.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={() => zoomAroundSvgPoint(zoom * 1.35)}
                disabled={zoom >= MAX_ZOOM}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => applyRegionPreset(REGION_PRESETS[0])}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
              >
                World
              </button>
            </div>
          </div>

          {/* Vector World Map Viewport */}
          <div className="relative bg-[#08182E] flex-1 min-h-[340px] sm:min-h-[430px] overflow-hidden select-none">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={() => {
                endDrag();
                setTooltip(null);
              }}
              className={`w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              role="img"
              aria-label="Interactive world map showing MSGI alumni locations"
            >
              <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                {/* Ocean Globe Sphere */}
                <path
                  d={spherePath}
                  fill="#091D36"
                  stroke="#1E3A5F"
                  strokeWidth={1 / zoom}
                />

                {/* Geographic Latitude / Longitude Graticule */}
                <path
                  d={graticulePath}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.11)"
                  strokeWidth={0.6 / zoom}
                />

                {/* Country Polygons (Natural Earth 50m) */}
                {countryFeatures.map((cf) => {
                  const isRepresented = cf.datasetCountry && representedCountrySet.has(cf.datasetCountry);
                  const isSelectedCountry =
                    cf.datasetCountry && countryFilter === cf.datasetCountry;
                  const alumniInCountry = cf.datasetCountry
                    ? countryCountLookup.get(cf.datasetCountry) || 0
                    : 0;

                  return (
                    <path
                      key={cf.id}
                      d={cf.d}
                      fill={
                        isSelectedCountry
                          ? '#1E5B70'
                          : isRepresented
                          ? '#1B4370'
                          : '#132A4A'
                      }
                      stroke={isSelectedCountry ? '#2DD4BF' : isRepresented ? '#3874A8' : '#1E3A5F'}
                      strokeWidth={(isSelectedCountry ? 1.4 : 0.65) / zoom}
                      className={cf.datasetCountry ? 'cursor-pointer transition-colors' : ''}
                      onMouseEnter={() => {
                        if (cf.datasetCountry) {
                          setTooltip({
                            title: cf.datasetCountry,
                            subtitle:
                              alumniInCountry > 0
                                ? `${alumniInCountry} alumni · Click to explore`
                                : 'No matching alumni in current filter',
                          });
                        }
                      }}
                      onMouseLeave={() => {
                        if (cf.datasetCountry) setTooltip(null);
                      }}
                      onClick={() => {
                        if (dragRef.current.moved) return;
                        if (cf.datasetCountry) {
                          handleSelectCountry(cf.datasetCountry);
                        }
                      }}
                    />
                  );
                })}

                {/* Geographically Projected City Cluster Markers */}
                {cityClusters.map((cluster) => {
                  const pt = projection([cluster.lng, cluster.lat]);
                  if (!pt) return null;
                  const [px, py] = pt;
                  const isSelected = activeCluster?.key === cluster.key;
                  const baseRadius = Math.min(18, 9 + Math.sqrt(cluster.alumni.length) * 1.9);
                  const showLabel = isSelected || zoom >= 2.1;

                  return (
                    <g
                      key={cluster.key}
                      transform={`translate(${px}, ${py}) scale(${markerInvScale})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragRef.current.moved) return;
                        handleSelectCityCluster(cluster, false);
                      }}
                      onMouseEnter={() =>
                        setTooltip({
                          title: `${cluster.city}, ${cluster.country}`,
                          subtitle: `${cluster.alumni.length} alumni · ${formatCoordLabel(cluster.lat, cluster.lng)}`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r={baseRadius + (isSelected ? 5 : 2.5)}
                        fill={
                          isSelected
                            ? 'rgba(45, 212, 191, 0.34)'
                            : 'rgba(13, 148, 136, 0.2)'
                        }
                      />
                      <circle
                        cx={0}
                        cy={0}
                        r={baseRadius}
                        fill={isSelected ? '#2DD4BF' : '#0D9488'}
                        stroke="#FFFFFF"
                        strokeWidth={1.8}
                      />
                      <text
                        x={0}
                        y={3.8}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fill={isSelected ? '#0B1F3A' : '#FFFFFF'}
                      >
                        {cluster.alumni.length}
                      </text>
                      {showLabel && (
                        <g transform={`translate(0, ${baseRadius + 12})`}>
                          <rect
                            x={-(cluster.city.length * 3.5 + 8)}
                            y={-9}
                            width={cluster.city.length * 7 + 16}
                            height={15}
                            rx={4}
                            fill="rgba(8, 21, 41, 0.88)"
                            stroke="rgba(45, 212, 191, 0.45)"
                            strokeWidth={0.8}
                          />
                          <text
                            x={0}
                            y={2}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fill="#F8FAFC"
                          >
                            {cluster.city}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Map Hover Tooltip */}
            {tooltip && (
              <div className="pointer-events-none absolute top-3 left-3 bg-[#081529]/95 border border-slate-700 text-white px-3 py-2 rounded-xl shadow-sm">
                <p className="text-xs font-semibold">{tooltip.title}</p>
                <p className="text-[11px] text-[#2DD4BF] tabular-nums">{tooltip.subtitle}</p>
              </div>
            )}

            {/* Empty Overlay inside map when filters match 0 alumni */}
            {filteredLocations.length === 0 && (
              <div className="absolute inset-0 bg-[#08182E]/80 flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl p-5 max-w-sm text-center">
                  <p className="font-display font-bold text-sm text-[#0B1F3A]">
                    No alumni locations match active filters
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Reset filters to restore all {validLocations.length} geocoded alumni markers.
                  </p>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="mt-3 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-xl"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-2.5 right-3 text-[11px] text-slate-400 hidden sm:block">
              Drag to pan · Scroll or use +/- to zoom · Click country or city pin
            </div>
          </div>

          {/* Country Quick-Explore Bar */}
          <div className="px-4 py-3 bg-[#081529] border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleSelectCountry('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 tabular-nums ${
                countryFilter === 'All'
                  ? 'bg-[#2DD4BF] text-[#0B1F3A]'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              All ({filteredLocations.length})
            </button>
            {countryStats.map((cs) => (
              <button
                key={cs.country}
                type="button"
                onClick={() => handleSelectCountry(cs.country)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 tabular-nums ${
                  countryFilter === cs.country
                    ? 'bg-[#2DD4BF] text-[#0B1F3A]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {cs.country} · {cs.count}
              </button>
            ))}
          </div>
        </div>

        {/* City Cluster & Individual Alumni Explorer Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col">
          {!activeCluster ? (
            <EmptyState
              icon={<MapPin className="w-6 h-6" />}
              title="No matching alumni locations"
              description="Clear or adjust your Country, City, Department, Batch, Company, or Industry filters."
              actionLabel="Clear All Filters"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className="pb-3 border-b border-slate-100 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#0B1F3A] truncate">
                    {activeCluster.city}, {activeCluster.country}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {activeCluster.alumni.length} alumni · {formatCoordLabel(activeCluster.lat, activeCluster.lng)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectCityCluster(activeCluster, true)}
                  className="px-2.5 py-1.5 text-[11px] font-medium text-[#0D9488] bg-[#0D9488]/10 hover:bg-[#0D9488]/20 rounded-lg shrink-0 whitespace-nowrap"
                >
                  Zoom to Hub
                </button>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[430px] divide-y divide-slate-100 mt-2">
                {activeCluster.alumni.map((alum) => (
                  <button
                    key={alum.id}
                    type="button"
                    onClick={() => setInspectedUserId(alum.id)}
                    className="w-full text-left py-3 flex items-start gap-3 hover:bg-slate-50 rounded-lg px-1.5 transition-colors"
                  >
                    <Avatar user={alum} size="md" showVerified />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                          {alum.fullName}
                        </p>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0 tabular-nums">
                          {alum.alumniId || alum.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 truncate">
                        {alum.jobRole} · {alum.company}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {alum.industry}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate tabular-nums">
                        {alum.department} · Batch {getUserBatchLabel(alum)} (Passing {alum.batchYear})
                      </p>
                      <p className="text-[11px] text-[#0D9488] truncate">
                        {alum.city}, {alum.country}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Top Countries & Top Cities Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Top Countries by Alumni Count
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {countryStats.length} countries
            </span>
          </div>
          {countryStats.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No countries match the current filters.</p>
          ) : (
            <div className="space-y-2.5">
              {countryStats.map((cs) => {
                const widthPct = Math.max(4, Math.round((cs.count / maxCountryCount) * 100));
                const sharePct = filteredLocations.length
                  ? Math.round((cs.count / filteredLocations.length) * 100)
                  : 0;
                const active = countryFilter === cs.country;
                return (
                  <button
                    key={cs.country}
                    type="button"
                    onClick={() => handleSelectCountry(active ? 'All' : cs.country)}
                    className={`w-full text-left p-2 rounded-xl transition-colors ${
                      active ? 'bg-[#0D9488]/10' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[#0B1F3A]">{cs.country}</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {cs.count} ({sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488] rounded-full"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Top Cities by Alumni Count
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              {cityClusters.length} cities
            </span>
          </div>
          {cityClusters.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No cities match the current filters.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {cityClusters.map((c) => {
                const isSelected = activeCluster?.key === c.key;
                const barPct = Math.max(8, Math.round((c.alumni.length / maxCityCount) * 100));
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => handleSelectCityCluster(c, true)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-[#0D9488] bg-[#0D9488]/5'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#0B1F3A] truncate">{c.city}</p>
                    <p className="text-[11px] text-slate-500 truncate">{c.country}</p>
                    <p className="text-sm font-display font-bold text-[#0D9488] mt-1 tabular-nums">
                      {c.alumni.length}
                    </p>
                    <div className="h-1 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-[#0B1F3A] rounded-full"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Location Data Quality & Excluded Records Report */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {unresolvedRecords.length === 0 ? (
              <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <h3 className="font-display font-bold text-sm text-[#0B1F3A]">
              Location Resolution Audit
            </h3>
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            {validLocations.length} valid coordinates · {unresolvedRecords.length} missing or unresolved records excluded
          </p>
        </div>

        {unresolvedRecords.length === 0 ? (
          <p className="text-xs text-slate-600 mt-2">
            All {allAlumni.length} Alumni sheet records resolved to verified Work City and Work Country coordinates with zero missing or guessed locations.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Alumni ID</th>
                  <th className="py-2 pr-3 font-medium">Full Name</th>
                  <th className="py-2 pr-3 font-medium">Work City</th>
                  <th className="py-2 pr-3 font-medium">Work Country</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {unresolvedRecords.map((rec) => (
                  <tr key={rec.alumni.id}>
                    <td className="py-2 pr-3 font-mono text-slate-700 tabular-nums">
                      {rec.alumni.alumniId || rec.alumni.id}
                    </td>
                    <td className="py-2 pr-3 font-medium text-[#0B1F3A]">{rec.alumni.fullName}</td>
                    <td className="py-2 pr-3 text-slate-600">{rec.rawCity || '—'}</td>
                    <td className="py-2 pr-3 text-slate-600">{rec.rawCountry || '—'}</td>
                    <td className="py-2 text-amber-700">{rec.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
