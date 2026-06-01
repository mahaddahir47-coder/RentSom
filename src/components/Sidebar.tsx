import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  LayoutDashboard, Home, Users, Coins, FileText, 
  Wrench, BarChart3, Settings, LogOut, Globe, Sun, Moon, Shield, Menu, X,
  MessageSquare, ClipboardCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onLogout }) => {
  const { 
    language, setLanguage, 
    theme, setTheme, 
    currentRole, setCurrentRole, 
    user, t 
  } = useApp();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'properties', label: t('properties'), icon: Home },
    { id: 'tenants', label: t('tenants'), icon: Users },
    { id: 'payments', label: t('payments'), icon: Coins },
    { id: 'receipts', label: t('receipts'), icon: FileText },
    { id: 'maintenance', label: t('maintenance'), icon: Wrench },
    { id: 'inquiries', label: language === 'so' ? 'Weydiimaha' : 'Inquiries', icon: MessageSquare },
    { id: 'applications', label: language === 'so' ? 'Codsiyada' : 'Applications', icon: ClipboardCheck },
    { id: 'reports', label: t('reports'), icon: BarChart3 },
    { id: 'settings', label: t('settings'), icon: Settings }
  ];

  const handleToggleLang = () => {
    setLanguage(language === 'so' ? 'en' : 'so');
  };

  const handleToggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const allRoles = ['Owner', 'Manager', 'Agent', 'Cashier', 'Supervisor'] as const;

  const getRoleLabel = (role: string) => {
    if (language === 'so') {
      switch(role) {
        case 'Owner': return 'Mulkiile (Owner)';
        case 'Manager': return 'Maamule (Manager)';
        case 'Agent': return 'Wakiil (Agent)';
        case 'Cashier': return 'Khasaji (Cashier)';
        case 'Supervisor': return 'Supervisor (Kormeer)';
        default: return role;
      }
    }
    return role;
  };

  return (
    <>
      {/* Mobile Top navbar */}
      <div id="mobile-header" className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sticky top-0 z-45 flex items-center justify-between animate-fade-in">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold font-serif text-slate-900 dark:text-white">
            SomRent<span className="text-emerald-500"> Admin</span>
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleToggleLang}
            className="p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold"
          >
            {language === 'so' ? 'EN' : 'SO'}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside id="desktop-sidebar" className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0 overflow-y-auto">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
          <div className="bg-emerald-600 p-2 rounded-lg text-white font-black font-mono">
            SR
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white font-serif leading-none">
              SomRent<span className="text-emerald-600 dark:text-emerald-450 block text-[10px] mt-1 font-sans uppercase tracking-wider">Admin Portal</span>
            </h1>
          </div>
        </div>

        {/* Global toggles bar */}
        <div className="px-4 py-2 bg-slate-55 dark:bg-slate-950/20 flex items-center justify-around border-b border-slate-100 dark:border-slate-800/65">
          <button
            onClick={handleToggleLang}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-650 dark:text-slate-400 hover:text-emerald-600 transition cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-605 text-emerald-600" />
            <span>{language === 'so' ? 'Eng' : 'Som'}</span>
          </button>
          
          <div className="w-px h-4 bg-slate-200 dark:bg-slate-800" />

          <button
            onClick={handleToggleTheme}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-650 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-500" />
                <span>Madow</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Cadho</span>
              </>
            )}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-650/15'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Role switch dropdown & User Info */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-805 dark:hover:bg-slate-800 transition truncate"
            >
              <div className="flex items-center gap-2 max-w-[85%]">
                <div id="user-avatar" className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-800 dark:text-emerald-300 font-bold shrink-0">
                  {user?.name ? user.name.charAt(0) : 'U'}
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 truncate">{user?.name || 'Administrator'}</h4>
                  <div className="flex items-center gap-1">
                    <Shield className="h-2.5 w-2.5 text-emerald-600" />
                    <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">{currentRole}</span>
                  </div>
                </div>
              </div>
              <Settings className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {roleDropdownOpen && (
              <div className="absolute bottom-12 left-0 right-0 z-55 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-xl shadow-lg p-1 space-y-0.5">
                <span className="block px-2.5 py-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-101 dark:border-slate-800 mb-1">
                  {language === 'so' ? 'DOORKA MAAMULE' : 'SIMULATE ACCESS ROLE'}
                </span>
                {allRoles.map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      setCurrentRole(role);
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition ${
                      currentRole === role 
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400' 
                        : 'text-slate-655 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                    }`}
                  >
                    <span>{getRoleLabel(role)}</span>
                    {currentRole === role && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-650 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/15 border border-transparent hover:border-red-100 dark:hover:border-red-950 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Slide-Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-black/50" />
          
          <div className="relative flex flex-col w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full p-4 shadow-xl z-50">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-lg font-bold font-serif dark:text-white">
                SomRent<span className="text-emerald-500"> Admin</span>
              </span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Role switch in mobile drawer */}
            <div className="mb-4 bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-101 dark:border-slate-800">
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{t('role')}</span>
              <div className="grid grid-cols-2 gap-1">
                {allRoles.map(role => (
                  <button
                    key={role}
                    onClick={() => {
                      setCurrentRole(role);
                      setMobileMenuOpen(false);
                    }}
                    className={`py-1.5 px-0.5 rounded text-[10px] font-bold text-center border transition ${
                      currentRole === role 
                        ? 'border-emerald-500 bg-emerald-55 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400' 
                        : 'border-slate-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    {role === 'Owner' ? 'Mulkiile' : role === 'Agent' ? 'Wakiil' : role === 'Manager' ? 'Maamule' : role === 'Cashier' ? 'Khasaji' : 'Supervisor'}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu options */}
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                      isActive 
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between mb-4">
              <button
                onClick={handleToggleTheme}
                className="p-2 rounded-lg bg-slate-101 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1 text-[11px] font-bold animate-fade-in"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                <span>{theme === 'light' ? 'Madow' : 'Cadho'}</span>
              </button>

              <button
                onClick={onLogout}
                className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-650 flex items-center justify-center gap-1 text-[11px] font-bold"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('logout')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Tab bar at Bottom for direct 4-prime navigation! */}
      <div id="mobile-bottom-tabs" className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-205 dark:border-slate-800/80 flex justify-around py-1.5 px-2 z-40 shadow-xl box-border">
        {[
          { id: 'dashboard', label: language === 'so' ? 'Hordhac' : 'Dashboard', icon: LayoutDashboard },
          { id: 'properties', label: language === 'so' ? 'Guryaha' : 'Properties', icon: Home },
          { id: 'tenants', label: language === 'so' ? 'Dadka' : 'Tenants', icon: Users },
          { id: 'payments', label: language === 'so' ? 'Bixin' : 'Payments', icon: Coins },
          { id: 'maintenance', label: language === 'so' ? 'Cilad' : 'Repair', icon: Wrench }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-all ${
                isActive 
                  ? 'text-emerald-600 scale-105 font-bold' 
                  : 'text-slate-450 dark:text-slate-500 text-slate-500'
              }`}
              style={{ minWidth: '60px', minHeight: '44px' }}
            >
              <Icon className="h-4.5 w-4.5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};
