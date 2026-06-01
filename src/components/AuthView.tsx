import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Shield, Key, User, Globe, Activity } from 'lucide-react';

interface AuthViewProps {
  onLoginSuccess: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onLoginSuccess }) => {
  const { language, setLanguage, currentRole, setCurrentRole, users, setUser, t } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password');
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpName, setSignUpName] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handlePresetSelect = (role: 'Owner' | 'Agent' | 'Manager') => {
    setCurrentRole(role);
    const matched = users.find(u => u.role === role);
    if (matched) {
      setEmail(matched.email);
      setEmail(matched.email);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      if (!signUpName || !email || !signUpPhone) {
        setErrorMessage(language === 'so' ? 'Fadlan buuxi dhammaan meelaha banaan' : 'Please fill all required fields');
        return;
      }
      // Demo signup
      const newUser = {
        id: `user-${Date.now()}`,
        name: signUpName,
        email,
        phone: signUpPhone,
        role: currentRole
      };
      setUser(newUser);
      onLoginSuccess();
    } else {
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (found) {
        setUser(found);
        setCurrentRole(found.role);
        onLoginSuccess();
      } else {
        // Fallback for custom emails
        const demoUser = {
          id: 'user-demo',
          name: email.split('@')[0].toUpperCase(),
          email,
          phone: '+252 61 555 9999',
          role: currentRole
        };
        setUser(demoUser);
        onLoginSuccess();
      }
    }
  };

  return (
    <div id="auth-portal" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-200">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          onClick={() => setLanguage(language === 'so' ? 'en' : 'so')}
          id="toggle-lang-auth"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full shadow-xs text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          <Globe className="h-3.5 w-3.5 text-emerald-600" />
          <span>{language === 'so' ? 'English (EN)' : 'Somali (SO)'}</span>
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-2 mb-2">
          <div className="bg-emerald-600 p-2.5 rounded-xl shadow-md text-white">
            <Activity className="h-7 w-7 text-white" />
          </div>
          <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-serif">
            Rent<span className="text-emerald-600">Som</span>
          </span>
        </div>
        <h2 className="text-center text-sm font-semibold tracking-wide text-emerald-600 dark:text-emerald-400 uppercase">
          {t('appTagline')}
        </h2>
        <h3 className="mt-6 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isSignUp 
            ? (language === 'so' ? 'Abuur Koonto Cusub' : 'Create Landlord Account')
            : t('login')}
        </h3>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-slate-900 py-8 px-4 border border-slate-100 dark:border-slate-800/80 shadow-xl rounded-2xl sm:px-10">
          
          {/* Quick Preset Accounts */}
          {!isSignUp && (
            <div className="mb-6">
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 text-center">
                {language === 'so' ? 'U DOOQ SHAQAALE DIGDEH (DEMO)' : 'QUICK LOG IN MATCHES (DEMO)'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handlePresetSelect('Owner')}
                  className={`py-2 px-1 text-center rounded-lg border text-xs font-medium transition duration-150 ${
                    currentRole === 'Owner' && email === 'ahmed@rentsom.com'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-800 text-slate-705 dark:text-slate-300'
                  }`}
                >
                  <p className="font-semibold">{language === 'so' ? 'Mulkiile' : 'Owner'}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Ahmed</p>
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('Agent')}
                  className={`py-2 px-1 text-center rounded-lg border text-xs font-medium transition duration-150 ${
                    currentRole === 'Agent' && email === 'fartuun@rentsom.com'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-800 text-slate-705 dark:text-slate-300'
                  }`}
                >
                  <p className="font-semibold">{language === 'so' ? 'Wakiil' : 'Agent'}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Fartuun</p>
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('Manager')}
                  className={`py-2 px-1 text-center rounded-lg border text-xs font-medium transition duration-150 ${
                    currentRole === 'Manager' && email === 'suleiman@rentsom.com'
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 font-bold'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-55 dark:hover:bg-slate-800 text-slate-705 dark:text-slate-300'
                  }`}
                >
                  <p className="font-semibold">{language === 'so' ? 'Maamule' : 'Manager'}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Suleiman</p>
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mb-4 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 p-2.5 rounded-lg text-xs font-medium">
              {errorMessage}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {isSignUp && (
              <>
                <div>
                  <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-tight">
                    {language === 'so' ? 'Magacaaga' : 'Your Full Name'}*
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-350 dark:border-slate-800 rounded-lg shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 dark:bg-slate-950 dark:text-white text-sm"
                      placeholder="e.g. Maxamed Jaamac Cali"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-tight">
                    {language === 'so' ? 'Lambarka Taleefanka' : 'Phone Number'}*
                  </label>
                  <div className="mt-1">
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      value={signUpPhone}
                      onChange={(e) => setSignUpPhone(e.target.value)}
                      className="block w-full px-3 py-2 border border-slate-350 dark:border-slate-800 rounded-lg shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-555 dark:bg-slate-950 dark:text-white text-sm"
                      placeholder="e.g. +252 61 512 3456"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="role" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-tight">
                    {t('role')}
                  </label>
                  <select
                    id="reg-role"
                    value={currentRole}
                    onChange={(e) => setCurrentRole(e.target.value as any)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-350 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950 dark:text-white text-sm"
                  >
                    <option value="Owner">{language === 'so' ? 'Mulkiile (Owner)' : 'Property Owner'}</option>
                    <option value="Agent">{language === 'so' ? 'Wakiil (Agent)' : 'Rental Agent'}</option>
                    <option value="Manager">{language === 'so' ? 'Maamule (Manager)' : 'Property Manager'}</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-tight">
                {language === 'so' ? 'Cinwaanka Imeelka' : 'Email Address'}*
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-800 rounded-lg shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-550 dark:bg-slate-950 dark:text-white text-sm"
                  placeholder="name@rentsom.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-705 dark:text-slate-300 uppercase tracking-tight">
                {language === 'so' ? 'Furaha Sirta ah' : 'Password'}*
              </label>
              <div className="mt-1 relative rounded-md shadow-xs">
                <input
                  id="password"
                  type="password"
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-800 rounded-lg shadow-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-555 dark:bg-slate-950 dark:text-white text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                id="submit-auth"
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 cursor-pointer transition uppercase"
              >
                {isSignUp 
                  ? (language === 'so' ? 'Is-diiwaangeli & Fur' : 'Register & Enter')
                  : (language === 'so' ? 'Gal nidaamka' : 'Sign In Now')
                }
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-205 dark:border-slate-800 pt-4 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMessage('');
              }}
              className="text-xs text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 underline font-medium cursor-pointer"
            >
              {isSignUp 
                ? (language === 'so' ? 'Meeleeyo Koonto Jira? Gal halkan' : 'Already have an account? Sign in')
                : (language === 'so' ? 'Miyaadan lahayn Koonto? Is-diiwaangeli' : 'New landlord? Create an account')
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
