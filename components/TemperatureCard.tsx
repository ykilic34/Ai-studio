import React from 'react';
import { TemperatureData } from '../types';
import { ThermometerSun, ThermometerSnowflake, MapPin, ExternalLink } from 'lucide-react';

interface TemperatureCardProps {
  title: string;
  data: TemperatureData;
  type: 'hot' | 'cold';
}

export const TemperatureCard: React.FC<TemperatureCardProps> = ({ title, data, type }) => {
  const isHot = type === 'hot';
  const bgColor = isHot ? 'bg-orange-500/10 border-orange-500/30' : 'bg-cyan-500/10 border-cyan-500/30';
  const iconColor = isHot ? 'text-orange-500' : 'text-cyan-400';
  const Icon = isHot ? ThermometerSun : ThermometerSnowflake;

  return (
    <div className={`rounded-xl border ${bgColor} p-4 backdrop-blur-sm transition-all hover:scale-[1.02]`}>
      <div className="flex items-start justify-between mb-2">
        <h3 className={`text-sm font-bold uppercase tracking-wider ${iconColor}`}>{title}</h3>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-3xl font-bold text-white">{data.tempC}°C</span>
        <span className="text-sm text-slate-400">({data.tempF}°F)</span>
      </div>
      
      <div className="mb-3">
        <div className="flex items-center gap-1 text-slate-200 font-medium">
          <MapPin className="w-4 h-4" />
          <span>{data.location}</span>
        </div>
        <div className="text-sm text-slate-400 ml-5">{data.country}</div>
      </div>

      {data.condition && (
        <div className="text-sm text-slate-300 italic mb-3">
          "{data.condition}"
        </div>
      )}

      {data.sourceUrls && data.sourceUrls.length > 0 && (
        <div className="pt-3 border-t border-slate-700/50">
          <p className="text-xs text-slate-500 mb-1">Source:</p>
          <a 
            href={data.sourceUrls[0]} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 truncate max-w-full"
          >
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">Google Search</span>
          </a>
        </div>
      )}
    </div>
  );
};
