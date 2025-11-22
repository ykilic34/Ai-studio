import React, { useEffect, useState, useRef } from 'react';
import WorldMap from './components/WorldMap';
import { TemperatureCard } from './components/TemperatureCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { getGlobalExtremes, getCountryExtremes } from './services/geminiService';
import { CountryExtremes, FetchStatus, GlobalExtremes } from './types';
import { Globe, Map, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  // Global State
  const [globalData, setGlobalData] = useState<GlobalExtremes | null>(null);
  const [globalStatus, setGlobalStatus] = useState<FetchStatus>(FetchStatus.IDLE);
  const globalFetchedRef = useRef(false);

  // Country State
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [countryData, setCountryData] = useState<CountryExtremes | null>(null);
  const [countryStatus, setCountryStatus] = useState<FetchStatus>(FetchStatus.IDLE);

  // Initial Load: Get Global Extremes
  useEffect(() => {
    if (globalFetchedRef.current) return;
    globalFetchedRef.current = true;

    const initGlobalData = async () => {
      setGlobalStatus(FetchStatus.LOADING);
      try {
        const data = await getGlobalExtremes();
        setGlobalData(data);
        setGlobalStatus(FetchStatus.SUCCESS);
      } catch (error) {
        console.error(error);
        setGlobalStatus(FetchStatus.ERROR);
      }
    };
    
    initGlobalData();
  }, []);

  // Handle Country Click
  const handleCountrySelect = async (countryName: string) => {
    if (countryName === selectedCountry) return; // Avoid re-fetching same country
    
    setSelectedCountry(countryName);
    setCountryStatus(FetchStatus.LOADING);
    setCountryData(null); // Clear previous data

    try {
      const data = await getCountryExtremes(countryName);
      setCountryData(data);
      setCountryStatus(FetchStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setCountryStatus(FetchStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center px-6 justify-between shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            ThermoGlobe
          </h1>
        </div>
        <div className="text-sm text-slate-500 hidden sm:block">
          Real-time Earth Temperature Extremes via Gemini
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden relative">
        
        {/* Left: Map Area */}
        <div className="lg:col-span-8 xl:col-span-9 h-[50vh] lg:h-auto bg-slate-900 relative p-4">
          <WorldMap 
            onCountrySelect={handleCountrySelect} 
            selectedCountryName={selectedCountry}
          />
        </div>

        {/* Right: Info Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 bg-slate-900/80 backdrop-blur border-l border-slate-800 h-full overflow-y-auto p-6 flex flex-col gap-8 shadow-2xl z-20">
          
          {/* Section 1: Global Extremes */}
          <section>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-700">
              <Globe className="w-5 h-5 text-blue-400" />
              <h2 className="font-semibold text-lg text-white">Global Extremes</h2>
            </div>

            {globalStatus === FetchStatus.LOADING && <LoadingSpinner />}
            
            {globalStatus === FetchStatus.ERROR && (
              <div className="p-4 rounded-lg bg-red-900/20 border border-red-800 text-red-200 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Failed to load global data.
              </div>
            )}

            {globalStatus === FetchStatus.SUCCESS && globalData && (
              <div className="space-y-4">
                <TemperatureCard 
                  title="Hottest on Earth" 
                  data={globalData.hottest} 
                  type="hot" 
                />
                <TemperatureCard 
                  title="Coldest on Earth" 
                  data={globalData.coldest} 
                  type="cold" 
                />
              </div>
            )}
          </section>

          {/* Section 2: Selected Country */}
          <section className="flex-1">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-700">
              <Map className="w-5 h-5 text-emerald-400" />
              <h2 className="font-semibold text-lg text-white">
                {selectedCountry ? selectedCountry : "Select a Country"}
              </h2>
            </div>

            {!selectedCountry && (
              <div className="text-slate-500 text-sm text-center py-10 bg-slate-800/30 rounded-xl border border-slate-800 border-dashed">
                Click on any country on the map to reveal its current temperature extremes.
              </div>
            )}

            {selectedCountry && countryStatus === FetchStatus.LOADING && (
              <div className="py-10">
                <LoadingSpinner />
                <p className="text-center text-xs text-slate-400 mt-2 animate-pulse">Consulting Gemini...</p>
              </div>
            )}

            {selectedCountry && countryStatus === FetchStatus.ERROR && (
              <div className="p-4 rounded-lg bg-red-900/20 border border-red-800 text-red-200 text-sm">
                Unable to retrieve data for {selectedCountry}. Please try again.
              </div>
            )}

            {selectedCountry && countryStatus === FetchStatus.SUCCESS && countryData && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <TemperatureCard 
                  title={`Highest in ${selectedCountry}`} 
                  data={countryData.highest} 
                  type="hot" 
                />
                <TemperatureCard 
                  title={`Lowest in ${selectedCountry}`} 
                  data={countryData.lowest} 
                  type="cold" 
                />
              </div>
            )}
          </section>

        </div>
      </main>
    </div>
  );
};

export default App;