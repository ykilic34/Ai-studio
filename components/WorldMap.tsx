import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as topojson from 'topojson-client';
import { geoMercator, geoPath, GeoProjection } from 'd3-geo';

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface WorldMapProps {
  onCountrySelect: (countryName: string) => void;
  selectedCountryName: string | null;
}

const WorldMap: React.FC<WorldMapProps> = ({ onCountrySelect, selectedCountryName }) => {
  const [geographies, setGeographies] = useState<any[]>([]);
  const [tooltipContent, setTooltipContent] = useState<string>("");
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  // Fetch map data
  useEffect(() => {
    fetch(GEO_URL)
      .then(response => response.json())
      .then(worldData => {
        if (worldData.objects && worldData.objects.countries) {
          // @ts-ignore: topojson types mismatch with basic object check
          const feature = topojson.feature(worldData, worldData.objects.countries);
          // @ts-ignore
          setGeographies(feature.features);
        }
      })
      .catch(err => console.error("Failed to load map data", err));
  }, []);

  // Responsive resize
  useEffect(() => {
    if (!containerRef.current) return;
    
    const handleResize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);
    handleResize(); // Initial size

    return () => resizeObserver.disconnect();
  }, []);

  // Calculate projection based on dimensions
  const projection = useMemo(() => {
    // Responsive scale
    const scale = dimensions.width / 6.5; 
    
    return geoMercator()
      .scale(scale)
      .translate([dimensions.width / 2, dimensions.height / 1.6]);
  }, [dimensions]);

  const pathGenerator = useMemo(() => {
    return geoPath().projection(projection);
  }, [projection]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full relative bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl"
      onMouseMove={handleMouseMove}
    >
      {/* Map Title Overlay */}
      <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur text-white px-3 py-1 rounded-lg border border-slate-700 z-10 pointer-events-none">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-400">Interactive Map</h2>
        <p className="text-sm">Click a country to view extremes</p>
      </div>

      {/* Hover Tooltip Overlay */}
      {tooltipContent && (
        <div 
          className="absolute pointer-events-none bg-slate-800/90 backdrop-blur text-white text-xs font-medium px-3 py-1.5 rounded shadow-lg z-20 border border-slate-600 whitespace-nowrap transform -translate-y-full -translate-x-1/2"
          style={{ 
            left: tooltipPos.x, 
            top: tooltipPos.y - 10
          }}
        >
          {tooltipContent}
        </div>
      )}

      <svg 
        width="100%" 
        height="100%" 
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        className="block"
      >
        <g>
          {geographies.map((geo, i) => {
            const countryName = geo.properties.name;
            const isSelected = selectedCountryName === countryName;
            const d = pathGenerator(geo);
            
            if (!d) return null;

            return (
              <path
                key={`geo-${i}`}
                d={d}
                fill={isSelected ? "#3b82f6" : "#1e293b"}
                stroke="#334155"
                strokeWidth={0.75}
                className="transition-colors duration-300 ease-in-out cursor-pointer hover:fill-slate-600"
                onClick={() => onCountrySelect(countryName)}
                onMouseEnter={() => setTooltipContent(countryName)}
                onMouseLeave={() => setTooltipContent("")}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default React.memo(WorldMap);
