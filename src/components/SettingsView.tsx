import React from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Settings, User, Building, Shield, Globe, 
  Sun, Moon, ShieldCheck, CreditCard, Sparkles, HelpCircle
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { 
    language, setLanguage, 
    theme, setTheme, 
    currentRole, setCurrentRole, 
    user, t 
  } = useApp();

  const handleToggleLang = () => {
    setLanguage(language === 'so' ? 'en' : 'so');
  };

  const handleToggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6 text-left">
      
      {/* Header section */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="h-5.5 w-5.5 text-emerald-600" />
          <span>{t('settings')}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {language === 'so' ? 'Kala seeto luuqadda, doorka maamulaha, iyo sharraxaadda nidaamka guud.' : 'Configure language settings, primary landlord controls, and system demo preferences.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile Card & Role simulation panel */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-xs">
            <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-emerald-600" />
              <span>{language === 'so' ? 'Profile-ka isticmaalaha' : 'Active Account Profile'}</span>
            </h3>

            <div className="flex items-center gap-4 p-3 bg-slate-55 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-850">
              <div className="h-12 w-12 bg-emerald-100 dark:bg-emerald-990 dark:bg-emerald-950/30 text-emerald-700 rounded-full flex items-center justify-center font-black text-lg">
                {user?.name ? user.name.charAt(0) : 'U'}
              </div>
              <div className="text-left">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{user?.name || 'Suleiman Omar'}</h4>
                <p className="text-xs text-slate-400 font-bold">{user?.email || 'suleiman@rentsom.so'}</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs font-semibold">
              <div className="flex justify-between items-center text-slate-505">
                <span>{language === 'so' ? 'Doorka hadda' : 'Assigned Role Permissions'}</span>
                <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 rounded-full font-bold uppercase text-[10px]/normal block">{currentRole}</span>
              </div>
              <div className="flex justify-between items-center text-slate-505">
                <span>{language === 'so' ? 'Xafiiska guud' : 'Primary Regional Office'}</span>
                <span className="text-slate-805 dark:text-slate-200">Mogadishu, Somalia 🇸🇴</span>
              </div>
            </div>
          </div>

          {/* Quick Lang and Theme controls */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-xs">
            <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-2">
              <Globe className="h-4.5 w-4.5 text-emerald-600" />
              <span>{language === 'so' ? 'Luuqadda iyo Nuurka' : 'Localization Preferences'}</span>
            </h3>

            <div className="space-y-3">
              <button
                onClick={handleToggleLang}
                id="toggle-lang-settings"
                className="w-full flex items-center justify-between p-3 border border-slate-20o border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/65 cursor-pointer text-xs font-bold"
              >
                <span className="text-slate-600 dark:text-slate-400">System Language / Luuqadda</span>
                <span className="text-emerald-600 font-extrabold">{language === 'so' ? 'Eng' : 'Som'}</span>
              </button>

              <button
                onClick={handleToggleTheme}
                className="w-full flex items-center justify-between p-3 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850/65 cursor-pointer text-xs font-bold"
              >
                <span className="text-slate-600 dark:text-slate-400">System Theme / Habka aragga</span>
                <span className="text-emerald-600 font-extrabold uppercase truncate">{theme === 'light' ? 'Madow (Dark)' : 'Cad (Light)'}</span>
              </button>
            </div>
          </div>

        </div>

        {/* Developer Guide / Real-estate settings */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-xs">
            <h3 className="text-sm font-extrabold uppercase text-slate-800 dark:text-white tracking-wider flex items-center gap-2">
              <Building className="h-4.5 w-4.5 text-emerald-600" />
              <span>{language === 'so' ? 'Shirkadda Maamulka' : 'Management Enterprise Settings'}</span>
            </h3>

            <div className="space-y-3.5 text-xs text-slate-505 font-medium leading-relaxed text-left">
              <p>
                {language === 'so'
                  ? 'Fadlan ku qor faahfaahinta dhismaha iyo rasiidhada si ay ugu soo baxdo warqada marka la daabacayo.'
                  : 'Adjust variables to paint customized billing labels on top of printable statements issued in Hodan or Bakaaro districts.'}
              </p>

              <div className="space-y-1.5">
                <label className="block text-slate-400 uppercase text-[9px] font-bold">Tax Reg Number / Lambarka cashuurta</label>
                <input
                  type="text"
                  readOnly
                  value="MOG-TAX-382928-REG"
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-slate-55 bg-slate-50 dark:bg-slate-950 font-mono text-[11px]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-400 uppercase text-[9px] font-bold">Default Mobile Money Codes / Lambarada dhibcaha</label>
                <input
                  type="text"
                  readOnly
                  value="EVC Plus Merchant Code: *712*...#"
                  className="w-full px-3 py-2 border border-slate-205 dark:border-slate-800 rounded-xl bg-slate-55 bg-slate-50 dark:bg-slate-950 text-[11px]"
                />
              </div>
            </div>
          </div>

          {/* Secure Environment vars explanation */}
          <div className="bg-indigo-50/20 dark:bg-indigo-950/10 p-5 rounded-2xl border border-indigo-100/50 dark:border-indigo-950/25 space-y-3.5">
            <h4 className="text-xs font-bold text-indigo-805 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Secrets Key Storage</span>
            </h4>
            <p className="text-[11px]/relaxed text-slate-500 dark:text-slate-400 font-semibold leading-normal text-left">
              RentSom implements cloud API operations. To safely interact with external services, define variables in your `.env` workspace. Your credentials remain hidden from client-side bundle inspectors.
            </p>
            <div className="bg-slate-900 border border-slate-950 p-2.5 rounded-xl font-mono text-[10px] text-emerald-400 select-all leading-normal text-left">
              GEMINI_API_KEY="AI_STUDIO_KEY"<br />
              PORT=3000<br />
              NODE_ENV=production
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
