import React, { useState, useEffect } from 'react';
import { Shield, Smartphone, Key, Lock, CheckCircle2, ChevronRight, QrCode, Fingerprint, AlertTriangle, Moon, Sun, Monitor, Usb, RefreshCw, X } from 'lucide-react';
import { cn } from '../lib/utils';

export const Settings: React.FC = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [isBiometricsEnrolled, setIsBiometricsEnrolled] = useState(false);
  const [activeMethod, setActiveMethod] = useState<'none' | 'app' | 'sms' | 'webauthn' | 'biometric_2fa'>('none');
  const [configStep, setConfigStep] = useState<'idle' | 'plugging' | 'touching' | 'scanning' | 'success'>('idle');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [isVerifying, setIsVerifying] = useState(false);

  // Simulated WebAuthn Success Flow
  useEffect(() => {
    if (activeMethod === 'webauthn' || activeMethod === 'biometric_2fa') {
      if (configStep === 'plugging') {
        const timer = setTimeout(() => {
          setConfigStep('touching');
        }, 1800);
        return () => clearTimeout(timer);
      } else if (configStep === 'touching' || configStep === 'scanning') {
        const timer = setTimeout(() => {
          setIsVerifying(true);
          setTimeout(() => {
            setIsVerifying(false);
            setConfigStep('success');
          }, 1200);
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [activeMethod, configStep]);
  const [showConfirm, setShowConfirm] = useState<{
    type: '2fa' | 'biometrics' | 'method';
    value: boolean | string;
    label: string;
  } | null>(null);

  const handleConfirmAction = () => {
    if (!showConfirm) return;

    if (showConfirm.type === '2fa') {
      setTwoFactorEnabled(showConfirm.value as boolean);
    } else if (showConfirm.type === 'biometrics') {
      const enabling = showConfirm.value as boolean;
      setBiometricsEnabled(enabling);
      if (enabling && !isBiometricsEnrolled) {
        // Automatically trigger enrollment flow if enabling for the first time
        setActiveMethod('biometric_2fa');
        setConfigStep('scanning');
      }
    } else if (showConfirm.type === 'method') {
      setActiveMethod(showConfirm.value as any);
      setConfigStep('idle');
    }
    setShowConfirm(null);
  };

  // Simple theme toggle effect
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
  }, [theme]);

  return (
    <div className="space-y-6 pb-20">
      <header className="min-h-[64px] flex flex-col md:flex-row items-start md:items-center justify-between bg-bg-main mb-8 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary uppercase">Settings & Security</h1>
          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest mt-1">Manage your terminal configuration</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Theme Section */}
          <div className="bg-bg-surface border border-border-main rounded-xl overflow-hidden animate-in fade-in slide-in-from-left-4">
            <div className="p-6 border-b border-border-main bg-bg-hover/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand/10 rounded">
                  <Monitor className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Interface & Personalization</h3>
                  <p className="text-[10px] text-text-secondary uppercase tracking-widest mt-1">Configure your terminal aesthetics</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                onClick={() => setTheme('dark')}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer group",
                  theme === 'dark' ? "bg-brand/5 border-brand/40" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-2 rounded transition-colors",
                    theme === 'dark' ? "bg-brand text-bg-main" : "bg-bg-main text-text-secondary group-hover:text-white"
                  )}>
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary uppercase tracking-tight">High Density (Dark)</div>
                    <div className="text-[10px] text-text-secondary mt-1">Classic low-light terminal interface.</div>
                  </div>
                </div>
                {theme === 'dark' && <CheckCircle2 className="w-4 h-4 text-success" />}
              </div>

              <div 
                onClick={() => setTheme('light')}
                className={cn(
                  "flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer group",
                  theme === 'light' ? "bg-brand/5 border-brand/40 shadow-[0_0_20px_-5px_rgba(243,186,47,0.2)]" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "p-2 rounded transition-colors",
                    theme === 'light' ? "bg-brand text-bg-main" : "bg-bg-main text-text-secondary group-hover:text-white"
                  )}>
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-text-primary uppercase tracking-tight">Solarized (Light)</div>
                    <div className="text-[10px] text-text-secondary mt-1">High contrast daylight optimized.</div>
                  </div>
                </div>
                {theme === 'light' && <CheckCircle2 className="w-4 h-4 text-success" />}
              </div>
            </div>
          </div>

          {/* Security & Access Section */}
          <div className="bg-bg-surface border border-border-main rounded-xl overflow-hidden">
            <div className="p-6 border-b border-border-main bg-bg-hover/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand/10 rounded">
                  <Shield className="w-5 h-5 text-brand" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-tight">Security & Access Control</h3>
                  <p className="text-[10px] text-text-secondary uppercase tracking-widest mt-1">Manage multi-factor authentication and biometric entry</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* 2FA Toggle Row */}
              <div className="flex items-center justify-between pb-6 border-b border-border-main/50">
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-text-secondary" />
                  <div>
                    <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">Two-Factor Authentication (2FA)</h4>
                    <p className="text-[9px] text-text-secondary uppercase tracking-widest mt-0.5">Secure your account with secondary verification</p>
                  </div>
                </div>
                <div 
                  onClick={() => setShowConfirm({ 
                    type: '2fa', 
                    value: !twoFactorEnabled, 
                    label: !twoFactorEnabled ? 'Enable Two-Factor Authentication' : 'Disable Two-Factor Authentication'
                  })}
                  className={cn(
                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors px-1 flex items-center",
                    twoFactorEnabled ? "bg-success" : "bg-bg-hover border border-border-main"
                  )}
                >
                  <div className={cn(
                    "w-3 h-3 bg-white rounded-full transition-transform",
                    twoFactorEnabled ? "translate-x-5" : "translate-x-0"
                  )} />
                </div>
              </div>

              {/* 2FA Methods (Indented/Gated) */}
              <div className={cn("space-y-3 pl-4 border-l-2 border-brand/20 ml-2 transition-all", !twoFactorEnabled && "opacity-40 cursor-not-allowed")}>
                {/* Authenticator App */}
                <div 
                  onClick={() => twoFactorEnabled && setShowConfirm({
                    type: 'method',
                    value: activeMethod === 'app' ? 'none' : 'app',
                    label: activeMethod === 'app' ? 'Remove Authenticator App' : 'Set Authenticator App as Primary 2FA'
                  })}
                  className={cn(
                    "flex items-center justify-between p-3 rounded border transition-all cursor-pointer",
                    activeMethod === 'app' ? "bg-brand/5 border-brand/40" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Key className="w-4 h-4 text-text-secondary" />
                    <div>
                      <div className="text-[11px] font-bold text-text-primary uppercase tracking-tight">Authenticator App</div>
                    </div>
                  </div>
                  {activeMethod === 'app' ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <ChevronRight className="w-3.5 h-3.5 text-text-secondary" />}
                </div>

                {/* SMS Verification */}
                <div 
                  onClick={() => twoFactorEnabled && setShowConfirm({
                    type: 'method',
                    value: activeMethod === 'sms' ? 'none' : 'sms',
                    label: activeMethod === 'sms' ? 'Remove SMS Verification' : 'Set SMS as Primary 2FA'
                  })}
                  className={cn(
                    "flex items-center justify-between p-3 rounded border transition-all cursor-pointer",
                    activeMethod === 'sms' ? "bg-brand/5 border-brand/40" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-text-secondary" />
                    <div>
                      <div className="text-[11px] font-bold text-text-primary uppercase tracking-tight">SMS Verification</div>
                    </div>
                  </div>
                  {activeMethod === 'sms' ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <ChevronRight className="w-3.5 h-3.5 text-text-secondary" />}
                </div>

                {/* WebAuthn / Security Key */}
                <div 
                  onClick={() => twoFactorEnabled && setShowConfirm({
                    type: 'method',
                    value: activeMethod === 'webauthn' ? 'none' : 'webauthn',
                    label: activeMethod === 'webauthn' ? 'Remove Security Key' : 'Register Hardware Security Key'
                  })}
                  className={cn(
                    "flex items-center justify-between p-3 rounded border transition-all cursor-pointer",
                    activeMethod === 'webauthn' ? "bg-brand/5 border-brand/40" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Usb className="w-4 h-4 text-text-secondary" />
                    <div>
                      <div className="text-[11px] font-bold text-text-primary uppercase tracking-tight">Security Key (WebAuthn)</div>
                    </div>
                  </div>
                  {activeMethod === 'webauthn' ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <ChevronRight className="w-3.5 h-3.5 text-text-secondary" />}
                </div>

                {/* Biometric Passkey */}
                <div 
                  onClick={() => twoFactorEnabled && setShowConfirm({
                    type: 'method',
                    value: activeMethod === 'biometric_2fa' ? 'none' : 'biometric_2fa',
                    label: activeMethod === 'biometric_2fa' ? 'Remove Biometric Passkey' : 'Register Face ID / Touch ID Passkey'
                  })}
                  className={cn(
                    "flex items-center justify-between p-3 rounded border transition-all cursor-pointer",
                    activeMethod === 'biometric_2fa' ? "bg-brand/5 border-brand/40" : "bg-bg-hover/50 border-border-main hover:border-brand/20"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Fingerprint className="w-4 h-4 text-text-secondary" />
                    <div>
                      <div className="text-[11px] font-bold text-text-primary uppercase tracking-tight">Biometric Passkey (ID)</div>
                    </div>
                  </div>
                  {activeMethod === 'biometric_2fa' ? <CheckCircle2 className="w-3.5 h-3.5 text-success" /> : <ChevronRight className="w-3.5 h-3.5 text-text-secondary" />}
                </div>
              </div>

              {/* Biometric Login & Entry Row */}
              <div className="flex items-center justify-between pt-6 border-t border-border-main/50">
                <div className="flex items-center gap-3">
                  <Fingerprint className="w-4 h-4 text-brand" />
                  <div>
                    <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">Biometric Login & Entry</h4>
                    <p className="text-[9px] text-text-secondary uppercase tracking-widest mt-0.5">Use Face ID or Fingerprint as an optional primary login method</p>
                  </div>
                </div>
                <div 
                  onClick={() => setShowConfirm({
                    type: 'biometrics',
                    value: !biometricsEnabled,
                    label: !biometricsEnabled ? 'Enable Biometric Authentication' : 'Disable Biometric Authentication'
                  })}
                  className={cn(
                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors px-1 flex items-center",
                    biometricsEnabled ? "bg-success" : "bg-bg-hover border border-border-main"
                  )}
                >
                  <div className={cn(
                    "w-3 h-3 bg-white rounded-full transition-transform",
                    biometricsEnabled ? "translate-x-5" : "translate-x-0"
                  )} />
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Modal (Inline) */}
          {activeMethod !== 'none' && twoFactorEnabled && (
            <div className="bg-bg-surface border-2 border-brand/20 p-8 rounded-xl animate-in zoom-in-95">
              <h4 className="text-sm font-bold text-text-primary uppercase tracking-widest mb-6 flex items-center">
                <Lock className="w-4 h-4 mr-2 text-brand" />
                Configure {activeMethod === 'app' ? 'Authenticator App' : activeMethod === 'sms' ? 'SMS Verification' : 'Security Key'}
              </h4>
              
              {activeMethod === 'app' ? (
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="bg-white p-2 rounded w-32 h-32 flex items-center justify-center">
                    <QrCode className="w-24 h-24 text-bg-main" />
                  </div>
                  <div className="flex-1 space-y-4">
                    <p className="text-[11px] text-text-secondary leading-relaxed uppercase font-bold tracking-wider">
                      1. Scan this QR code with your app.<br/>
                      2. Enter the 6-digit code below to verify.
                    </p>
                    <div className="flex gap-2">
                      {[1,2,3,4,5,6].map(i => (
                        <input 
                          key={i} 
                          type="text" 
                          maxLength={1} 
                          className="w-10 h-12 bg-bg-hover border border-border-main rounded text-center text-lg font-mono text-brand outline-none focus:border-brand" 
                        />
                      ))}
                    </div>
                    <button className="bg-brand text-bg-main px-6 py-2 rounded text-xs font-black uppercase tracking-wider">Verify & Enable</button>
                  </div>
                </div>
              ) : activeMethod === 'sms' ? (
                <div className="space-y-6 max-w-sm">
                  {configStep === 'idle' ? (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                      <div>
                        <label className="block text-[10px] text-text-secondary uppercase font-bold mb-2 tracking-widest">Connect Phone Number</label>
                        <div className="flex gap-2">
                           <select 
                             value={countryCode}
                             onChange={(e) => setCountryCode(e.target.value)}
                             className="bg-bg-hover border border-border-main text-text-primary rounded px-3 text-xs outline-none focus:border-brand/50 h-10 cursor-pointer"
                           >
                             <option value="+1">USA (+1)</option>
                             <option value="+44">UK (+44)</option>
                             <option value="+49">GER (+49)</option>
                             <option value="+33">FRA (+33)</option>
                             <option value="+81">JPN (+81)</option>
                             <option value="+91">IND (+91)</option>
                             <option value="+61">AUS (+61)</option>
                             <option value="+86">CHN (+86)</option>
                             <option value="+55">BRA (+55)</option>
                             <option value="+971">UAE (+971)</option>
                             <option value="+65">SGP (+65)</option>
                           </select>
                           <input 
                            type="tel" 
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="(555) 000-0000"
                            className="flex-1 bg-bg-hover border border-border-main text-text-primary rounded px-4 h-10 text-xs outline-none focus:border-brand/50 placeholder:text-text-secondary/30 font-mono" 
                          />
                        </div>
                      </div>
                      <p className="text-[9px] text-text-secondary leading-tight uppercase font-medium tracking-tight">
                        A verification code will be sent to this number. Standard messaging rates apply.
                      </p>
                      <button 
                        onClick={() => setConfigStep('configuring')}
                        className="bg-brand text-bg-main px-6 py-3 rounded text-xs font-black uppercase tracking-wider w-full hover:shadow-[0_0_20px_-5px_rgba(243,186,47,0.4)] transition-all active:scale-95"
                      >
                        Send Verification SMS
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="flex items-center gap-3 p-3 bg-success/10 border border-success/20 rounded">
                        <CheckCircle2 className="w-4 h-4 text-success" />
                        <span className="text-[10px] text-success font-bold uppercase tracking-widest">SMS Sent To (***) ***-****</span>
                      </div>
                      <div className="space-y-4">
                        <p className="text-[11px] text-text-secondary leading-relaxed uppercase font-bold tracking-wider">
                          Enter the 6-digit code received via SMS.
                        </p>
                        <div className="flex gap-2 justify-between">
                          {[1,2,3,4,5,6].map(i => (
                            <input 
                              key={i} 
                              type="text" 
                              maxLength={1} 
                              className="w-full h-12 bg-bg-hover border border-border-main rounded text-center text-lg font-mono text-brand outline-none focus:border-brand" 
                            />
                          ))}
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => setConfigStep('idle')}
                            className="flex-1 border border-border-main text-text-secondary px-6 py-2 rounded text-xs font-black uppercase tracking-wider hover:bg-bg-hover"
                          >
                            Back
                          </button>
                          <button className="flex-[2] bg-brand text-bg-main px-6 py-2 rounded text-xs font-black uppercase tracking-wider">
                            Verify & Enable
                          </button>
                        </div>
                        <button className="w-full text-[9px] text-text-secondary uppercase font-black tracking-widest hover:text-brand">
                          Resend Code in 0:59
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : activeMethod === 'biometric_2fa' ? (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
                  {configStep === 'idle' ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="p-4 bg-brand/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                        <Fingerprint className="w-10 h-10 text-brand" />
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-2">Setup Biometric Identity</h5>
                        <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                          Link your local biometric hardware (Face ID, Fingerprint, or Windows Hello) to your encrypted vault.
                        </p>
                      </div>
                      <button 
                        onClick={() => setConfigStep('scanning')}
                        className="bg-brand text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all active:scale-95"
                      >
                        Enroll Biometrics
                      </button>
                    </div>
                  ) : configStep === 'scanning' ? (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="relative">
                        <div className="p-4 bg-brand/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center relative z-10 border-2 border-brand/20 overflow-hidden">
                          <Fingerprint className={cn("w-12 h-12 text-brand", !isVerifying && "animate-pulse")} />
                          {!isVerifying && (
                            <div className="absolute inset-0 bg-brand/10 h-1 animate-scan" />
                          )}
                        </div>
                        {!isVerifying && <div className="absolute inset-x-0 top-0 bottom-0 bg-brand/5 rounded-full animate-ping scale-125 opacity-20"></div>}
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-brand uppercase tracking-widest mb-2">
                          {isVerifying ? "ID Registered" : "Scanning Sensor..."}
                        </h5>
                        <p className="text-[11px] text-text-primary uppercase font-bold tracking-widest leading-relaxed">
                          {isVerifying ? "Finalizing encrypted passkey storage..." : "Please look at the camera or touch the fingerprint scanner."}
                        </p>
                      </div>
                      <div className="flex gap-3 justify-center">
                        <button 
                          onClick={() => setConfigStep('idle')}
                          className="flex items-center gap-2 border border-border-main text-text-secondary px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest hover:bg-bg-hover"
                        >
                          <X className="w-3 h-3" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="p-4 bg-success/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center border-2 border-success/30">
                        <CheckCircle2 className="w-10 h-10 text-success" />
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-success uppercase tracking-widest mb-2">Passkey Enrollment Success</h5>
                        <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                          Your biometric identity is now a valid multi-factor authentication method for this terminal.
                        </p>
                      </div>
                      <button 
                        onClick={() => {
                          setIsBiometricsEnrolled(true);
                          setConfigStep('idle');
                        }}
                        className="bg-success text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all"
                      >
                        Return to Vault
                      </button>
                    </div>
                  )}
                </div>
              ) : activeMethod === 'webauthn' ? (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
                  {configStep === 'idle' ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                      <div className="p-4 bg-brand/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                        <Usb className="w-10 h-10 text-brand" />
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-2">Register Security Key</h5>
                        <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                          Secure your assets with hardware-backed WebAuthn credentials.
                        </p>
                      </div>
                      <button 
                        onClick={() => setConfigStep('plugging')}
                        className="bg-brand text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all active:scale-95"
                      >
                        Initialize WebAuthn
                      </button>
                    </div>
                  ) : configStep === 'plugging' ? (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="relative">
                        <div className="p-4 bg-brand/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center relative z-10 border-2 border-brand/20">
                          <Usb className="w-12 h-12 text-brand animate-bounce" />
                        </div>
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-brand uppercase tracking-widest mb-2">Step 1: Device Detection</h5>
                        <p className="text-[11px] text-text-primary uppercase font-bold tracking-widest leading-relaxed">
                          Please plug in your security key (YubiKey, Titan, etc.) to your USB or lightning port.
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="w-3 h-3 text-brand animate-spin" />
                        <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest">Waiting for hardware...</span>
                      </div>
                    </div>
                  ) : configStep === 'touching' ? (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="relative">
                        <div className="p-4 bg-brand/10 rounded-full w-24 h-24 mx-auto flex items-center justify-center relative z-10 border-2 border-brand/20">
                          <Fingerprint className={cn("w-12 h-12 text-brand", !isVerifying && "animate-pulse")} />
                        </div>
                        {!isVerifying && <div className="absolute inset-x-0 top-0 bottom-0 bg-brand/5 rounded-full animate-ping scale-125 opacity-20"></div>}
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-brand uppercase tracking-widest mb-2">Step 2: Authenticate</h5>
                        <p className="text-[11px] text-text-primary uppercase font-bold tracking-widest leading-relaxed">
                          {isVerifying ? "Verifying cryptographic signature..." : "Please touch the gold sensor on your security key now."}
                        </p>
                      </div>
                      <div className="flex gap-3 justify-center">
                        <button 
                          onClick={() => setConfigStep('idle')}
                          className="flex items-center gap-2 border border-border-main text-text-secondary px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest hover:bg-bg-hover"
                        >
                          <X className="w-3 h-3" />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in zoom-in-95">
                      <div className="p-4 bg-success/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center border-2 border-success/30">
                        <CheckCircle2 className="w-10 h-10 text-success" />
                      </div>
                      <div className="max-w-xs mx-auto">
                        <h5 className="text-xs font-bold text-success uppercase tracking-widest mb-2">Registration Confirmed</h5>
                        <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                          SUCCESS: Your security key has been linked to your account. You can now use it for secure, phishing-resistant logins.
                        </p>
                      </div>
                      <button 
                        onClick={() => setConfigStep('idle')}
                        className="bg-success text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all"
                      >
                        Return to Dashboard
                      </button>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}

        </div>

        {/* Side Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-bg-surface border border-border-main p-6 rounded-xl">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-4">Device Management</h3>
            <div className="space-y-4">
              {[
                { name: 'MacBook Pro 16"', location: 'London, UK', active: true },
                { name: 'iPhone 15 Pro', location: 'London, UK', active: false },
              ].map((device, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-bg-hover/30 rounded border border-border-main/50">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-4 h-4 text-text-secondary" />
                    <div>
                      <div className="text-[11px] font-bold text-text-primary">{device.name}</div>
                      <div className="text-[9px] text-text-secondary uppercase">{device.location}</div>
                    </div>
                  </div>
                  {device.active && <div className="text-[8px] font-black bg-success/10 text-success px-1.5 py-0.5 rounded tracking-tighter">CURRENT</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-danger/10 border-2 border-danger/30 p-6 rounded-xl relative overflow-hidden group">
             <div className="absolute -top-2 -right-2 opacity-5 group-hover:opacity-10 transition-opacity">
                <Shield className="w-20 h-20 text-danger" />
             </div>
             <h3 className="text-xs font-bold text-danger uppercase tracking-widest mb-3 flex items-center">
               <AlertTriangle className="w-4 h-4 mr-2 animate-pulse" />
               Security Advisory
             </h3>
             <div className="space-y-3 relative z-10">
               <p className="text-[10px] text-text-secondary leading-relaxed font-bold uppercase tracking-tight">
                 Critical Asset Protection Protocol
               </p>
               <p className="text-[11px] text-text-secondary leading-relaxed">
                 Modifying 2FA, Biometric, or API credentials triggers an automatic <span className="text-danger font-black">24-HOUR WITHDRAWAL LOCK</span> on all external transfers.
               </p>
               <div className="bg-danger/20 rounded p-3">
                 <ul className="space-y-2">
                   <li className="flex items-start gap-2 text-[9px] text-danger font-bold uppercase tracking-widest">
                     <div className="w-1 h-1 rounded-full bg-danger mt-1" />
                     Prevents session hijacking drains
                   </li>
                   <li className="flex items-start gap-2 text-[9px] text-danger font-bold uppercase tracking-widest">
                     <div className="w-1 h-1 rounded-full bg-danger mt-1" />
                     Global cooldown on new addresses
                   </li>
                 </ul>
               </div>
               <p className="text-[9px] text-text-secondary italic leading-tight">
                 Internal swaps and CEX-to-CEX transfers between verified linked nodes remain operational.
               </p>
             </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-bg-surface border border-border-main w-full max-w-sm rounded-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-border-main flex items-center justify-between">
              <h4 className="text-xs font-black text-text-primary uppercase tracking-widest">Confirm Security Change</h4>
              <button onClick={() => setShowConfirm(null)} className="text-text-secondary hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 text-brand">
                <Shield className="w-8 h-8" />
                <div className="text-sm font-bold uppercase tracking-tight text-white leading-tight">
                  {showConfirm.label}?
                </div>
              </div>
              <p className="text-[11px] text-text-secondary uppercase font-bold tracking-wider leading-relaxed">
                This action modifies your account security state. You may be required to re-authenticate from all active devices.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => setShowConfirm(null)}
                  className="px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest border border-border-main text-text-secondary hover:bg-bg-hover transition-all"
                >
                  Discard
                </button>
                <button 
                  onClick={handleConfirmAction}
                  className="px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest bg-brand text-bg-main hover:opacity-90 shadow-lg shadow-brand/20 transition-all active:scale-95"
                >
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
