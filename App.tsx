
import React, { useState, useCallback } from 'react';
import { User, ClimateData, DisasterAlert } from './types';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import { WeatherCard } from './components/Dashboard/WeatherCard';
import { DisasterAlertCard } from './components/Dashboard/DisasterAlert';
import { SOSSection } from './components/Dashboard/SOSSection';
import { getDisasterAlerts, getWeather } from './services/geminiService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'dashboard'>('login');
  const [weatherData, setWeatherData] = useState<ClimateData | null>(null);
  const [disasterAlert, setDisasterAlert] = useState<DisasterAlert | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchLocationData = useCallback(async (location: string) => {
    setLoading(true);
    try {
      const [weather, alert] = await Promise.all([
        getWeather(location),
        getDisasterAlerts(location)
      ]);
      setWeatherData(weather);
      setDisasterAlert(alert);
    } catch (error) {
      console.error("Failed to load dashboard data", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogin = (emailOrPhone: string) => {
    const mockUser: User = { 
      name: "User", 
      email: emailOrPhone, 
      phone: emailOrPhone, 
      location: "Current Location" 
    };
    setCurrentUser(mockUser);
    setView('dashboard');
    // Attempt to get browser location if possible
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchLocationData(`${pos.coords.latitude}, ${pos.coords.longitude}`),
      () => fetchLocationData("Global")
    );
  };

  const handleRegister = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
    fetchLocationData(user.location);
  };

  const logout = () => {
    setCurrentUser(null);
    setView('login');
    setWeatherData(null);
    setDisasterAlert(null);
  };

  if (view === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 overflow-hidden relative">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 -right-4 w-72 h-72 bg-emerald-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-700"></div>
        <Login onLogin={handleLogin} onSwitchToRegister={() => setView('register')} />
      </div>
    );
  }

  if (view === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900 overflow-hidden relative">
        <div className="absolute top-0 -right-4 w-72 h-72 bg-rose-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <Register onRegister={handleRegister} onSwitchToLogin={() => setView('login')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <nav className="glass border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <i className="fas fa-shield-heart"></i>
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">ClimateGuardian</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-slate-800">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-tighter">{currentUser?.location}</p>
            </div>
            <button 
              onClick={logout}
              className="w-10 h-10 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-all shadow-sm"
            >
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 space-y-6">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-6">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-100 rounded-full"></div>
              <div className="absolute top-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <p className="text-slate-800 font-bold text-lg">Scanning Global Disaster Feeds</p>
              <p className="text-slate-500 text-sm">Verifying safety for {currentUser?.location}...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {disasterAlert && <DisasterAlertCard alert={disasterAlert} />}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {weatherData && (
                  <WeatherCard data={weatherData} location={currentUser?.location || "Unknown"} />
                )}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-center">
                   <h3 className="text-slate-400 text-xs font-bold uppercase mb-2">Climate Insight</h3>
                   <p className="text-slate-700 text-sm leading-relaxed">
                     Climate in this region is characterized by seasonal shifts. {disasterAlert?.isRisky ? "Currently experiencing anomalies." : "Conditions are within normal historical ranges."}
                   </p>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-3">Community Safety Network</h3>
                  <p className="opacity-80 max-w-lg mb-6 text-sm">
                    Real-time data aggregated from USGS, NOAA, and GDACS. Stay informed, stay safe.
                  </p>
                  <div className="flex gap-3">
                    <button className="bg-white text-blue-600 text-sm font-bold py-2 px-5 rounded-lg hover:bg-blue-50 transition-colors">
                      View Local Map
                    </button>
                    <button className="bg-white/20 text-white text-sm font-bold py-2 px-5 rounded-lg hover:bg-white/30 transition-colors backdrop-blur-sm">
                      Share Status
                    </button>
                  </div>
                </div>
                <i className="fas fa-satellite-dish absolute -bottom-10 -right-10 text-[180px] opacity-10 rotate-12"></i>
              </div>
            </div>

            <div className="space-y-6">
              {disasterAlert?.sosNumbers && (
                <SOSSection contacts={disasterAlert.sosNumbers} />
              )}
              
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-slate-800 font-bold mb-4 flex items-center gap-2">
                  <i className="fas fa-list-check text-blue-500"></i>
                  Safety Checklist
                </h3>
                <div className="space-y-4">
                  {[
                    { text: "Emergency Kit Ready", icon: "fa-kit-medical" },
                    { text: "Power Bank Charged", icon: "fa-battery-full" },
                    { text: "Water Stored (3 Days)", icon: "fa-bottle-water" },
                    { text: "Document Folder Zip", icon: "fa-folder-closed" }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition-colors group">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-500 transition-colors">
                        <i className={`fas ${item.icon} text-xs`}></i>
                      </div>
                      <span className="text-sm text-slate-600 font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-60">
            <div className="w-5 h-5 bg-slate-800 rounded flex items-center justify-center text-white text-[10px]">
              <i className="fas fa-shield-heart"></i>
            </div>
            <span className="text-sm font-bold text-slate-800 uppercase tracking-widest">Guardian</span>
          </div>
          <p className="text-xs text-slate-400">
            Secure climate monitoring. Accuracy depends on available grounding data.
          </p>
          <div className="flex gap-4 text-slate-400">
            <a href="#" className="hover:text-blue-500"><i className="fab fa-twitter"></i></a>
            <a href="#" className="hover:text-blue-500"><i className="fab fa-github"></i></a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
