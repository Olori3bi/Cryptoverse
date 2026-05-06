import React, { useState } from 'react';
import { Plus, Link2, ExternalLink, RefreshCw, MoreVertical, Shield, Eye, EyeOff, Copy, Check, AlertCircle, Lock, ShieldCheck, Fingerprint, X, QrCode, Smartphone, Usb } from 'lucide-react';
import { Platform } from '../types';
import { cn } from '../lib/utils';

interface WalletsManagerProps {
  platforms: Platform[];
}

export const WalletsManager: React.FC<WalletsManagerProps> = ({ platforms }) => {
  const [isLinking, setIsLinking] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [cexMethod, setCexMethod] = useState<'api' | 'wallet' | 'security_key' | 'wallet_connect' | null>(null);
  const [configStep, setConfigStep] = useState<'idle' | 'plugging' | 'touching' | 'scanning' | 'success'>('idle');
  const [isVerifying, setIsVerifying] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [apiKeyError, setApiKeyError] = useState('');
  const [apiSecretError, setApiSecretError] = useState('');
  const [walletAddress, setWalletAddress] = useState('');

  // Simulated WebAuthn Registration Flow
  React.useEffect(() => {
    if (cexMethod === 'security_key') {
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
  }, [cexMethod, configStep]);

  const [historicalData, setHistoricalData] = useState('');
  const [isReadOnly, setIsReadOnly] = useState(true);
  const [showSecret, setShowSecret] = useState(false);
  const [copiedField, setCopiedField] = useState<'key' | 'secret' | 'address' | 'uri' | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showApproval, setShowApproval] = useState(false);
  const [isBiometricVerifying, setIsBiometricVerifying] = useState(false);
  const [biometricSuccess, setBiometricSuccess] = useState(false);
  const [connectionPermissions, setConnectionPermissions] = useState<'read' | 'full'>('read');

  const MOCK_WC_URI = "wc:8a728526-y612-4c6e-8d8d-93cc63e5e4e8@1?bridge=https%3A%2F%2Fbridge.walletconnect.org&key=deadbeef";

  // Credential Management State
  const [managingPlatform, setManagingPlatform] = useState<Platform | null>(null);
  const [showCredentials, setShowCredentials] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [platformSecretVisible, setPlatformSecretVisible] = useState(false);

  const resetForm = () => {
    setIsLinking(false);
    setSelectedType(null);
    setCexMethod(null);
    setConfigStep('idle');
    setIsVerifying(false);
    setApiKey('');
    setApiSecret('');
    setApiKeyError('');
    setApiSecretError('');
    setWalletAddress('');
    setHistoricalData('');
    setIsReadOnly(true);
    setShowSecret(false);
    setCopiedField(null);
    setIsSuccess(false);
    setIsConnecting(false);
    setShowApproval(false);
    setIsBiometricVerifying(false);
    setBiometricSuccess(false);
    setConnectionPermissions('read');
  };

  const handleShowCredentials = (platform: Platform) => {
    setManagingPlatform(platform);
    setIsAuthenticating(false);
    setShowCredentials(false);
    setAuthError(false);
  };

  const handleStartAuth = () => {
    setIsAuthenticating(true);
    setAuthError(false);
    // Simulate biometric / re-auth challenge
    setTimeout(() => {
      // 90% success rate for simulation
      if (Math.random() > 0.1) {
        setShowCredentials(true);
        setIsAuthenticating(false);
      } else {
        setAuthError(true);
        setIsAuthenticating(false);
      }
    }, 1500);
  };

  const handleCloseManagement = () => {
    setManagingPlatform(null);
    setShowCredentials(false);
    setIsAuthenticating(false);
    setAuthError(false);
    setPlatformSecretVisible(false);
    setApiKey('');
    setApiSecret('');
  };

  const copyToClipboard = (text: string, field: 'key' | 'secret' | 'address' | 'uri') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleConnectWeb3 = () => {
    setIsConnecting(true);
    // Simulate WalletConnect trigger
    setTimeout(() => {
      setIsConnecting(false);
      
      // If it's a CEX connection via WalletConnect or WalletLink, require WebAuthn verification
      if (cexMethod === 'wallet' || cexMethod === 'wallet_connect') {
        setIsBiometricVerifying(true);
      } else {
        setShowApproval(true);
      }
    }, 1500);
  };

  const handleWebAuthnVerify = () => {
    setIsBiometricVerifying(true);
    // Simulate FaceID/TouchID challenge
    setTimeout(() => {
      setIsBiometricVerifying(false);
      setBiometricSuccess(true);
      
      setTimeout(() => {
        setBiometricSuccess(false);
        setShowApproval(true);
      }, 1000);
    }, 1500);
  };

  const handleApproveConnection = () => {
    setIsConnecting(true);
    // Simulate final handshake
    setTimeout(() => {
      setWalletAddress('0x71C765...d897');
      setIsConnecting(false);
      setShowApproval(false);
      setIsSuccess(true);
    }, 1500);
  };

  const handleImportColdNode = () => {
    if (!historicalData) return;
    setIsSuccess(true);
  };

  const handleApiKeyChange = (val: string) => {
    setApiKey(val);
    if (!val) {
      setApiKeyError('');
    } else if (val.length < 16) {
      setApiKeyError('Min 16 characters required');
    } else if (!/^[a-zA-Z0-9]+$/.test(val)) {
      setApiKeyError('Alphanumeric characters only');
    } else {
      setApiKeyError('');
    }
  };

  const handleApiSecretChange = (val: string) => {
    setApiSecret(val);
    if (!val) {
      setApiSecretError('');
    } else if (val.length < 32) {
      setApiSecretError('Min 32 characters required');
    } else if (!/^[a-zA-Z0-9]+$/.test(val)) {
      setApiSecretError('Alphanumeric characters only');
    } else {
      setApiSecretError('');
    }
  };

  const isCexApiValid = apiKey && apiSecret && !apiKeyError && !apiSecretError && apiKey.length >= 16 && apiSecret.length >= 32;

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center min-h-[64px] mb-8 bg-bg-main gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary uppercase">Connected Exchanges</h1>
          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest mt-1">Manage API & Web3 nodes</p>
        </div>
        <button 
          onClick={() => {
            if (isLinking) resetForm();
            else setIsLinking(true);
          }}
          className="bg-brand text-bg-main hover:opacity-90 px-6 py-3 md:py-2 rounded font-bold text-xs uppercase tracking-wider transition-all active:scale-95 w-full md:w-auto"
        >
          {isLinking ? 'Cancel' : 'Connect New'}
        </button>
      </header>

      {isLinking && (
        <div className="animate-in fade-in slide-in-from-top-4 mb-8">
          {!selectedType ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { id: 'cex-api', name: 'Exchange API', desc: 'Link via direct read-only API', icon: Link2 },
                { id: 'cex-wallet', name: 'Exchange WalletLink', desc: 'Secure auth via mobile app', icon: Lock },
                { id: 'web3', name: 'On-Chain Node', desc: 'Connect via WalletConnect', icon: Shield },
                { id: 'cold', name: 'Cold Node', desc: 'Manual storage tracking', icon: ExternalLink },
              ].map((type) => (
                <div 
                  key={type.id} 
                  onClick={() => {
                    if (type.id === 'cex-api') {
                      setSelectedType('cex');
                      setCexMethod('api');
                    } else if (type.id === 'cex-wallet') {
                      setSelectedType('cex');
                      setCexMethod('wallet');
                    } else {
                      setSelectedType(type.id);
                    }
                  }}
                  className="bg-bg-hover border border-border-main p-4 rounded-xl hover:border-brand/50 cursor-pointer transition-all group relative overflow-hidden"
                >
                   <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Plus className="w-3 h-3 text-brand" />
                   </div>
                   <type.icon className="w-5 h-5 text-brand mb-3 group-hover:scale-110 transition-transform" />
                   <h4 className="text-text-primary font-bold text-xs uppercase tracking-tight">{type.name}</h4>
                   <p className="text-text-secondary text-[10px] mt-1 line-clamp-2">{type.desc}</p>
                </div>
              ))}
            </div>
          ) : selectedType === 'web3' ? (
            <div className="bg-bg-surface border border-border-main p-6 rounded-xl max-w-xl mx-auto shadow-2xl relative overflow-hidden">
              {!isSuccess ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">On-Chain Integration</h3>
                    <button onClick={() => setSelectedType(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Back</button>
                  </div>
                  
                  <div className="bg-brand/5 border border-brand/20 p-6 rounded-xl text-center space-y-4">
                    {!showApproval ? (
                      <>
                        <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Shield className={cn("w-8 h-8 text-brand", isConnecting && "animate-pulse")} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">Connect via WalletConnect</h4>
                          <p className="text-[10px] text-text-secondary mt-1">Supports MetaMask, Trust Wallet, Ledger & more</p>
                        </div>
                        <button 
                          onClick={handleConnectWeb3}
                          disabled={isConnecting}
                          className="bg-brand text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50"
                        >
                          {isConnecting ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Connecting...
                            </>
                          ) : 'Connect Wallet'}
                        </button>
                      </>
                    ) : (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                        <div className="flex items-center gap-3 justify-center mb-2">
                           <div className="w-10 h-10 bg-bg-hover border border-border-main rounded-lg flex items-center justify-center">
                              <img src="https://relay.walletconnect.com/favicon.ico" className="w-6 h-6 grayscale" alt="WC" referrerPolicy="no-referrer" />
                           </div>
                           <div className="w-4 h-0.5 bg-border-main" />
                           <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-lg flex items-center justify-center">
                              <ShieldCheck className="w-6 h-6 text-brand" />
                           </div>
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">Permission Request</h4>
                          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight px-4">
                            Establish a secure link between your wallet and the indexing service
                          </p>
                        </div>

                        <div className="space-y-2 text-left">
                          <div 
                            onClick={() => setConnectionPermissions('read')}
                            className={cn(
                              "p-3 rounded border transition-all cursor-pointer flex items-center justify-between",
                              connectionPermissions === 'read' ? "bg-brand/10 border-brand/40" : "bg-bg-hover border-border-main hover:border-brand/20"
                            )}
                          >
                            <div>
                               <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Read-Only Access</div>
                               <div className="text-[8px] text-text-secondary uppercase">Balance & history tracking only</div>
                            </div>
                            {connectionPermissions === 'read' && <Check className="w-3.5 h-3.5 text-brand" />}
                          </div>

                          <div 
                            onClick={() => setConnectionPermissions('full')}
                            className={cn(
                              "p-3 rounded border transition-all cursor-pointer flex items-center justify-between",
                              connectionPermissions === 'full' ? "bg-danger/10 border-danger/40" : "bg-bg-hover border-border-main hover:border-danger/20"
                            )}
                          >
                            <div>
                               <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Full Control (Alpha)</div>
                               <div className="text-[8px] text-text-secondary uppercase">Allow transaction signing for transfers</div>
                            </div>
                            {connectionPermissions === 'full' && <Check className="w-3.5 h-3.5 text-danger" />}
                          </div>
                        </div>

                        <button 
                          onClick={handleApproveConnection}
                          disabled={isConnecting}
                          className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isConnecting ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Authorizing...
                            </>
                          ) : 'Authorize Connection'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-4 bg-bg-hover rounded border border-border-main">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-brand/10 rounded">
                        <Shield className="w-4 h-4 text-brand" />
                      </div>
                      <div>
                        <p className="text-[10px] text-text-primary font-bold uppercase tracking-tight mb-1">Security Guarantee</p>
                        <p className="text-[9px] text-text-secondary leading-relaxed">
                          We only request <strong>read-only access</strong> to view your balances and transaction history. We will NEVER ask for your private key or seed phrase.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 animate-in zoom-in-95">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest mb-2">Wallet Linked</h3>
                  <p className="text-[10px] text-text-secondary mb-6">Your on-chain assets are now being indexed for tracking.</p>
                  
                  <div className="bg-bg-hover rounded border border-border-main p-4 mb-6 text-left">
                    <div className="text-[9px] text-text-secondary uppercase font-bold mb-1">Connected Address</div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-text-primary">{walletAddress}</span>
                      <button onClick={() => copyToClipboard(walletAddress, 'address')} className="text-brand hover:opacity-80">
                        {copiedField === 'address' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  <button 
                    onClick={resetForm}
                    className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all"
                  >
                    Return to Dashboard
                  </button>
                </div>
              )}
            </div>
          ) : selectedType === 'cold' ? (
            <div className="bg-bg-surface border border-border-main p-6 rounded-xl max-w-xl mx-auto shadow-2xl relative overflow-hidden">
              {!isSuccess ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">Cold Node Configuration</h3>
                    <button onClick={() => setSelectedType(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Back</button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5">Asset Type</label>
                      <select className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-2 text-xs font-bold outline-none focus:border-brand/50">
                        <option>Bitcoin (BTC)</option>
                        <option>Ethereum (ETH)</option>
                        <option>Solana (SOL)</option>
                        <option>Custom Token</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5">Historical Snapshot (JSON / CSV)</label>
                      <textarea 
                        rows={4}
                        value={historicalData}
                        onChange={(e) => setHistoricalData(e.target.value)}
                        placeholder='{"date": "2024-01-01", "balance": 1.5}...'
                        className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-2 text-xs font-mono outline-none focus:border-brand/50 resize-none h-32"
                      />
                      <p className="text-[9px] text-text-secondary mt-2 uppercase font-medium">Paste historical node data for manual batch tracking</p>
                    </div>

                    <div className="flex gap-2">
                       <button className="flex-1 bg-bg-hover border border-border-main text-text-primary py-2 rounded font-bold text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all">
                         Upload File
                       </button>
                       <button 
                         onClick={handleImportColdNode}
                         disabled={!historicalData}
                         className="flex-[2] bg-brand text-bg-main py-2 rounded font-black text-[10px] uppercase tracking-widest hover:opacity-90 disabled:opacity-30 transition-all"
                       >
                         Import Historical Data
                       </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 animate-in zoom-in-95">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest mb-2">Import Successful</h3>
                  <p className="text-[10px] text-text-secondary mb-6">Historical data has been merged into your global portfolio tracking.</p>
                  
                  <div className="p-4 bg-bg-hover border border-border-main rounded-lg text-left">
                     <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] text-text-secondary uppercase font-bold tracking-tight">Status</span>
                        <span className="text-[9px] bg-success/20 text-success px-1.5 py-0.5 rounded font-black uppercase">Verified</span>
                     </div>
                     <p className="text-[10px] text-text-primary font-bold uppercase tracking-widest">Cold Node (Manual Tracking)</p>
                  </div>

                  <button 
                    onClick={resetForm}
                    className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest mt-6 hover:opacity-90 transition-all"
                  >
                    View Cold Portfolio
                  </button>
                </div>
              )}
            </div>
          ) : selectedType === 'cex' ? (
            <div className="bg-bg-surface border border-border-main p-6 rounded-xl max-w-xl mx-auto shadow-2xl relative overflow-hidden">
              {!cexMethod ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">Select CEX Connection Method</h3>
                    <button onClick={() => setSelectedType(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Back</button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div 
                      onClick={() => setCexMethod('api')}
                      className="bg-bg-hover border border-border-main p-4 rounded-xl text-center space-y-3 cursor-pointer hover:border-brand/50 transition-all group"
                    >
                      <Link2 className="w-6 h-6 text-brand mx-auto group-hover:scale-110 transition-transform" />
                      <div>
                        <h4 className="text-[10px] font-bold text-text-primary uppercase tracking-tight">API</h4>
                        <p className="text-[8px] text-text-secondary uppercase mt-1">Keys</p>
                      </div>
                    </div>
                    <div 
                      onClick={() => setCexMethod('wallet_connect')}
                      className="bg-bg-hover border border-border-main p-4 rounded-xl text-center space-y-3 cursor-pointer hover:border-brand/50 transition-all group"
                    >
                      <ShieldCheck className="w-6 h-6 text-brand mx-auto group-hover:scale-110 transition-transform" />
                      <div>
                        <h4 className="text-[10px] font-bold text-text-primary uppercase tracking-tight">WC</h4>
                        <p className="text-[8px] text-text-secondary uppercase mt-1">Connect</p>
                      </div>
                    </div>
                    <div 
                      onClick={() => setCexMethod('wallet')}
                      className="bg-bg-hover border border-border-main p-4 rounded-xl text-center space-y-3 cursor-pointer hover:border-brand/50 transition-all group"
                    >
                      <Smartphone className="w-6 h-6 text-brand mx-auto group-hover:scale-110 transition-transform" />
                      <div>
                        <h4 className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Link</h4>
                        <p className="text-[8px] text-text-secondary uppercase mt-1">Mobile</p>
                      </div>
                    </div>
                    <div 
                      onClick={() => setCexMethod('security_key')}
                      className="bg-bg-hover border border-border-main p-4 rounded-xl text-center space-y-3 cursor-pointer hover:border-brand/50 transition-all group"
                    >
                      <Usb className="w-6 h-6 text-brand mx-auto group-hover:scale-110 transition-transform" />
                      <div>
                        <h4 className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Key</h4>
                        <p className="text-[8px] text-text-secondary uppercase mt-1">Hardware</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : cexMethod === 'security_key' ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest text-brand">Register Security Key</h3>
                    <button onClick={() => setCexMethod(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Back</button>
                  </div>

                  <div className="flex flex-col items-center justify-center p-8 text-center space-y-6 bg-bg-hover/30 border border-border-main rounded-xl">
                    {configStep === 'idle' ? (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                        <div className="p-4 bg-brand/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                          <Usb className="w-10 h-10 text-brand" />
                        </div>
                        <div className="max-w-xs mx-auto">
                          <h5 className="text-xs font-bold text-text-primary uppercase tracking-widest mb-2">Initialize WebAuthn Device</h5>
                          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                            Establish a hardware-backed authentication handshake to secure your exchange indexing node.
                          </p>
                        </div>
                        <button 
                          onClick={() => setConfigStep('plugging')}
                          className="bg-brand text-bg-main px-8 py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all active:scale-95"
                        >
                          Begin Registration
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
                          <h5 className="text-xs font-bold text-brand uppercase tracking-widest mb-2">Step 1: Detection</h5>
                          <p className="text-[11px] text-text-primary uppercase font-bold tracking-widest leading-relaxed">
                            Insert your security key (e.g. YubiKey) into your terminal's interface port.
                          </p>
                        </div>
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="w-3 h-3 text-brand animate-spin" />
                          <span className="text-[9px] text-text-secondary uppercase font-bold tracking-widest text-brand">Awaiting Hardware...</span>
                        </div>
                      </div>
                    ) : configStep === 'touching' ? (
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
                          <h5 className="text-xs font-bold text-brand uppercase tracking-widest mb-2">Step 2: Sign-off</h5>
                          <p className="text-[11px] text-text-primary uppercase font-bold tracking-widest leading-relaxed">
                            {isVerifying ? "Generating cryptographic identity..." : "Touch the gold sensor or biometric scanner on your device."}
                          </p>
                        </div>
                        <div className="flex gap-3 justify-center">
                          <button 
                            onClick={() => setConfigStep('idle')}
                            className="flex items-center gap-2 border border-border-main text-text-secondary px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest hover:bg-bg-hover"
                          >
                            <X className="w-3 h-3" />
                            Discard
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6 animate-in zoom-in-95">
                        <div className="p-4 bg-success/10 rounded-full w-20 h-20 mx-auto flex items-center justify-center border-2 border-success/30">
                          <Check className="w-10 h-10 text-success" />
                        </div>
                        <div className="max-w-xs mx-auto">
                          <h5 className="text-xs font-bold text-success uppercase tracking-widest mb-2">WebAuthn Link Verified</h5>
                          <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight leading-relaxed">
                            Security key registered. Your CEX API access is now hardware-gated for maximum terminal protection.
                          </p>
                        </div>
                        <button 
                          onClick={() => {
                            setWalletAddress('passkey_node_0x...ef21');
                            setIsSuccess(true);
                          }}
                          className="bg-success text-bg-main px-8 py-4 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all w-full"
                        >
                          Complete Connection
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (cexMethod === 'wallet' || cexMethod === 'wallet_connect') ? (
                <div className="space-y-6">
                  {!isSuccess ? (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">Exchange WalletLink</h3>
                        <button onClick={() => setSelectedType(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Cancel</button>
                      </div>
                      
                      {!showApproval && !isConnecting && (
                        <div className="grid grid-cols-3 gap-3">
                          {['Binance', 'Coinbase', 'OKX'].map(ex => (
                            <button key={ex} className="p-3 rounded border border-border-main bg-bg-hover hover:border-brand/50 transition-all flex flex-col items-center gap-2 group">
                              <div className="w-8 h-8 rounded-full bg-bg-main flex items-center justify-center text-[8px] font-black italic text-brand group-hover:scale-110 transition-transform">
                                {ex[0]}
                              </div>
                              <span className="text-[9px] font-bold text-text-secondary uppercase">{ex}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="bg-brand/5 border border-brand/20 p-8 rounded-xl text-center space-y-6">
                        {isBiometricVerifying || biometricSuccess ? (
                          <div className="py-12 flex flex-col items-center gap-6 animate-in zoom-in-95 duration-500">
                             <div className="relative">
                               <div className={cn(
                                 "w-20 h-20 rounded-full border-2 flex items-center justify-center transition-all duration-500",
                                 biometricSuccess ? "bg-success/10 border-success border-[3px]" : "bg-brand/10 border-brand/50 animate-pulse border-dashed"
                               )}>
                                 {biometricSuccess ? (
                                   <Check className="w-10 h-10 text-success" />
                                 ) : (
                                   <Fingerprint className="w-10 h-10 text-brand" />
                                 )}
                               </div>
                               {biometricSuccess && (
                                 <div className="absolute inset-0 rounded-full bg-success/20 animate-ping" />
                               )}
                             </div>
                             
                             <div className="space-y-2">
                               <h4 className="text-sm font-bold text-text-primary uppercase tracking-widest">
                                 {biometricSuccess ? 'Identity Verified' : 'Biometric Challenge'}
                               </h4>
                               <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight px-8 leading-relaxed">
                                 {biometricSuccess 
                                   ? 'WebAuthn signature generated successfully' 
                                   : 'Awaiting FaceID or Fingerprint authorization on your mobile device'}
                               </p>
                             </div>
                          </div>
                        ) : !showApproval ? (
                          <>
                            <div className="flex flex-col items-center gap-6 mb-2">
                               <div className="p-6 bg-bg-main rounded-2xl border-2 border-border-main relative group/qr">
                                  <QrCode className={cn("w-48 h-48 text-text-secondary transition-all duration-500", isConnecting && "opacity-10 scale-95")} />
                                  {isConnecting && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                                      <RefreshCw className="w-10 h-10 text-brand animate-spin" />
                                      <span className="text-[8px] font-black text-brand uppercase tracking-widest animate-pulse">Pairing...</span>
                                    </div>
                                  )}
                                  
                                  <div className="absolute -bottom-3 inset-x-4">
                                     <button 
                                      onClick={() => copyToClipboard(MOCK_WC_URI, 'uri')}
                                      className="w-full bg-bg-surface border border-border-main hover:border-brand/40 text-[9px] font-bold text-text-secondary hover:text-brand px-3 py-1.5 rounded-full shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95"
                                     >
                                       {copiedField === 'uri' ? (
                                         <>
                                           <Check className="w-3 h-3 text-success" />
                                           <span className="uppercase tracking-tighter">URI Copied</span>
                                         </>
                                       ) : (
                                         <>
                                           <Copy className="w-3 h-3" />
                                           <span className="uppercase tracking-tighter">Copy Connection URI</span>
                                         </>
                                       )}
                                     </button>
                                  </div>
                               </div>

                               <div className="grid grid-cols-3 gap-6 max-w-sm w-full mx-auto">
                                  <div className="flex flex-col items-center gap-2 text-center">
                                     <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-[10px] font-black text-brand">1</div>
                                     <span className="text-[8px] font-bold text-text-secondary uppercase leading-tight">Open Exchange App</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-2 text-center">
                                     <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-[10px] font-black text-brand">2</div>
                                     <span className="text-[8px] font-bold text-text-secondary uppercase leading-tight">Scan Large QR Code</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-2 text-center">
                                     <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center text-[10px] font-black text-brand">3</div>
                                     <span className="text-[8px] font-bold text-text-secondary uppercase leading-tight">Confirm Read Link</span>
                                  </div>
                               </div>
                            </div>
                            
                            <div className="pt-2">
                              <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">ProLink™ Authorization</h4>
                              <p className="text-[10px] text-text-secondary mt-1 max-w-xs mx-auto">Pair your mobile exchange terminal with this interface for secure data indexing.</p>
                            </div>
                            
                            <button 
                              onClick={handleWebAuthnVerify}
                              disabled={isConnecting}
                              className="bg-brand text-bg-main px-10 py-3.5 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50 shadow-lg shadow-brand/20 active:scale-95"
                            >
                              {isConnecting ? 'Waiting for pairing...' : 'Authorize via WebAuthn'}
                              <Fingerprint className="w-3.5 h-3.5 ml-1" />
                            </button>
                          </>
                        ) : (
                          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                            <div className="flex items-center gap-3 justify-center mb-2">
                               <div className="w-10 h-10 bg-bg-hover border border-border-main rounded-lg flex items-center justify-center">
                                  <img src="https://relay.walletconnect.com/favicon.ico" className="w-6 h-6 grayscale" alt="WC" referrerPolicy="no-referrer" />
                               </div>
                               <div className="w-4 h-0.5 bg-border-main" />
                               <div className="w-10 h-10 bg-brand/10 border border-brand/20 rounded-lg flex items-center justify-center">
                                  <ShieldCheck className="w-6 h-6 text-brand" />
                               </div>
                            </div>
                            
                            <div className="space-y-2">
                              <h4 className="text-xs font-bold text-text-primary uppercase tracking-tight">Authorizing CEX Access</h4>
                              <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight px-4 leading-relaxed">
                                You are about to grant this portal permission to view and index exchange data via your WebAuthn wallet
                              </p>
                            </div>

                            <div className="space-y-2 text-left">
                              <div 
                                onClick={() => setConnectionPermissions('read')}
                                className={cn(
                                  "p-3 rounded border transition-all cursor-pointer flex items-center justify-between",
                                  connectionPermissions === 'read' ? "bg-brand/10 border-brand/40" : "bg-bg-hover border-border-main hover:border-brand/20"
                                )}
                              >
                                <div>
                                   <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Read-Only (Secure)</div>
                                   <div className="text-[8px] text-text-secondary uppercase">View balances and track trades only</div>
                                </div>
                                {connectionPermissions === 'read' && <Check className="w-3.5 h-3.5 text-brand" />}
                              </div>

                              <div 
                                onClick={() => setConnectionPermissions('full')}
                                className={cn(
                                  "p-3 rounded border transition-all cursor-pointer flex items-center justify-between",
                                  connectionPermissions === 'full' ? "bg-danger/10 border-danger/40" : "bg-bg-hover border-border-main hover:border-danger/20"
                                )}
                              >
                                <div>
                                   <div className="text-[10px] font-bold text-text-primary uppercase tracking-tight">Full Execution Access</div>
                                   <div className="text-[8px] text-text-secondary uppercase">Allow placing orders via optimized routes</div>
                                </div>
                                {connectionPermissions === 'full' && <Check className="w-3.5 h-3.5 text-danger" />}
                              </div>
                            </div>

                            <button 
                              onClick={handleApproveConnection}
                              disabled={isConnecting}
                              className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              {isConnecting ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Confirming Permissions...
                                </>
                              ) : 'Approve & Link'}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-4 bg-bg-hover rounded border border-border-main">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-brand/10 rounded">
                            <Lock className="w-4 h-4 text-brand" />
                          </div>
                          <div>
                            <p className="text-[10px] text-text-primary font-bold uppercase tracking-tight mb-1">Zero-Key Infrastructure</p>
                            <p className="text-[9px] text-text-secondary leading-relaxed">
                              WalletLink uses <strong>WebAuthn</strong> and <strong>WalletConnect</strong> to authorize data indexing without ever generating or storing persistent API secrets.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 animate-in zoom-in-95">
                      <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Shield className="w-6 h-6 text-success" />
                      </div>
                      <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest mb-2">Exchange Linked</h3>
                      <p className="text-[10px] text-text-secondary mb-6">Your exchange account has been securely linked via WalletConnect.</p>
                      
                      <div className="bg-bg-hover rounded border border-border-main p-4 mb-6 text-left">
                        <div className="text-[9px] text-text-secondary uppercase font-bold mb-1">Authenticated via Wallet</div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono text-text-primary">{walletAddress}</span>
                          <button onClick={() => copyToClipboard(walletAddress, 'address')} className="text-brand hover:opacity-80">
                            {copiedField === 'address' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>

                      <button 
                        onClick={resetForm}
                        className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all"
                      >
                        Finish Setup
                      </button>
                    </div>
                  )}
                </div>
              ) : !isSuccess ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">Connect CEX via API</h3>
                    <button onClick={() => setCexMethod(null)} className="text-[10px] text-text-secondary hover:text-white uppercase font-bold">Back</button>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5">Exchange Provider</label>
                      <select className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-2 text-xs font-bold outline-none focus:border-brand/50">
                        <option>Binance</option>
                        <option>Coinbase Pro</option>
                        <option>Kraken</option>
                        <option>Bybit</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5 flex justify-between">
                        <span>API Key</span>
                        {apiKeyError && <span className="text-danger flex items-center gap-1"><AlertCircle className="w-2.5 h-2.5" /> {apiKeyError}</span>}
                      </label>
                      <div className="relative group/input">
                        <input 
                          type="text" 
                          value={apiKey}
                          onChange={(e) => handleApiKeyChange(e.target.value)}
                          placeholder="Enter your read-only API key"
                          className={cn(
                            "w-full bg-bg-hover border text-text-primary rounded pl-4 pr-10 py-2 text-xs font-mono outline-none transition-colors",
                            apiKeyError ? "border-danger/50 focus:border-danger" : "border-border-main focus:border-brand/50"
                          )}
                        />
                        <button 
                          onClick={() => copyToClipboard(apiKey, 'key')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-text-secondary hover:text-brand transition-colors"
                          title="Copy API Key"
                        >
                          {copiedField === 'key' ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5 flex justify-between">
                        <span>API Secret</span>
                        {apiSecretError && <span className="text-danger flex items-center gap-1"><AlertCircle className="w-2.5 h-2.5" /> {apiSecretError}</span>}
                      </label>
                      <div className="relative group/input">
                        <input 
                          type={showSecret ? "text" : "password"} 
                          value={apiSecret}
                          onChange={(e) => handleApiSecretChange(e.target.value)}
                          placeholder="Enter your API secret"
                          className={cn(
                            "w-full bg-bg-hover border text-text-primary rounded pl-4 pr-20 py-2 text-xs font-mono outline-none transition-colors",
                            apiSecretError ? "border-danger/50 focus:border-danger" : "border-border-main focus:border-brand/50"
                          )}
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                          <button 
                            onClick={() => setShowSecret(!showSecret)}
                            className="p-1.5 text-text-secondary hover:text-white transition-colors"
                            title={showSecret ? "Hide Secret" : "Show Secret"}
                          >
                            {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button 
                            onClick={() => copyToClipboard(apiSecret, 'secret')}
                            className="p-1.5 text-text-secondary hover:text-brand transition-colors"
                            title="Copy API Secret"
                          >
                            {copiedField === 'secret' ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-bg-hover/30 border border-border-main rounded-lg group">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-4 rounded-full relative cursor-pointer transition-all px-1 flex items-center",
                          isReadOnly ? "bg-success" : "bg-bg-hover border border-border-main"
                        )} onClick={() => setIsReadOnly(!isReadOnly)}>
                          <div className={cn(
                            "w-2.5 h-2.5 bg-white rounded-full shadow-sm transition-all",
                            isReadOnly ? "translate-x-4" : "translate-x-0"
                          )} />
                        </div>
                        <div>
                          <p className="text-[10px] text-text-primary font-bold uppercase tracking-tight">Read-Only Permission</p>
                          <p className="text-[8px] text-text-secondary uppercase">Recommended for security</p>
                        </div>
                      </div>
                      <Shield className={cn("w-3.5 h-3.5 transition-colors", isReadOnly ? "text-success" : "text-text-secondary")} />
                    </div>
                    <div className="pt-2">
                      <button 
                        onClick={() => setIsSuccess(true)}
                        disabled={!isCexApiValid}
                        className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        Establish Connection
                      </button>
                      <p className="text-[9px] text-text-secondary mt-3 text-center">
                        Data is encrypted end-to-end. We recommend using <strong>Read-Only</strong> API keys for maximum security.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-4 animate-in zoom-in-95">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest mb-2">Connection Established</h3>
                  <p className="text-[10px] text-text-secondary mb-6">Your API credentials have been encrypted and stored securely.</p>
                  
                  <div className="bg-bg-hover rounded border border-border-main p-4 mb-6 text-left space-y-4">
                    <div>
                      <div className="text-[9px] text-text-secondary uppercase font-bold mb-1">Stored API Key</div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-text-primary">
                          ••••••••••••{apiKey.slice(-4)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => copyToClipboard(apiKey, 'key')}
                            className="p-1 text-text-secondary hover:text-brand transition-colors"
                            title="Copy API Key"
                          >
                            {copiedField === 'key' ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                          </button>
                          <span className="text-[8px] bg-success/20 text-success px-1.5 py-0.5 rounded font-black uppercase">Encrypted</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border-main/50">
                      <div className="text-[9px] text-text-secondary uppercase font-bold mb-1">Stored API Secret</div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-text-primary">••••••••••••••••</span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => copyToClipboard(apiSecret, 'secret')}
                            className="p-1 text-text-secondary hover:text-brand transition-colors"
                            title="Copy API Secret"
                          >
                            {copiedField === 'secret' ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                          </button>
                          <span className="text-[8px] bg-success/20 text-success px-1.5 py-0.5 rounded font-black uppercase">AES-256</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border-main/50">
                      <div className="text-[9px] text-text-secondary uppercase font-bold mb-1">Permission Level</div>
                      <div className="flex items-center gap-2">
                        <Shield className={cn("w-2.5 h-2.5", connectionPermissions === 'read' ? "text-success" : "text-danger")} />
                        <span className={cn("text-[10px] font-bold uppercase tracking-tighter", connectionPermissions === 'read' ? "text-success" : "text-danger")}>
                          {connectionPermissions === 'read' ? 'Read-Only Access' : 'Full Control Granted'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={resetForm}
                    className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all"
                  >
                    Finish Setup
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-bg-surface border border-border-main p-8 rounded-xl text-center">
              <p className="text-text-secondary text-xs uppercase font-bold tracking-widest mb-4">{selectedType} Connection Coming Soon</p>
              <button onClick={() => setSelectedType(null)} className="text-[10px] text-brand font-bold uppercase tracking-widest">Select Another Method</button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {platforms.map((platform) => (
          <div key={platform.id} className="bg-bg-surface border border-border-main rounded-xl p-6 group relative hover:border-brand/30 transition-colors">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-bg-hover rounded border border-border-main flex items-center justify-center font-bold text-brand italic">
                  {platform.name[0]}
                </div>
                <div>
                  <h3 className="text-text-primary font-bold leading-none mb-1 uppercase text-sm tracking-tight">{platform.name}</h3>
                  <div className="flex items-center space-x-2">
                    <span className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      platform.status === 'connected' ? "bg-success" : "bg-danger"
                    )}></span>
                    <span className="text-text-secondary text-[9px] font-bold uppercase tracking-widest">
                      {platform.type} • {platform.status}
                    </span>
                  </div>
                </div>
              </div>
              <button className="p-2 text-text-secondary hover:text-white transition-colors">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1 mb-6">
              <div className="text-text-secondary text-[10px] font-bold uppercase tracking-widest">Net Value</div>
              <div className="text-2xl font-bold text-text-primary tracking-tight font-mono">${platform.balance.toLocaleString()}</div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-border-main/50">
              <div className="text-text-secondary text-[9px] font-mono flex items-center uppercase tracking-tighter">
                <RefreshCw className="w-2.5 h-2.5 mr-1.5 animate-spin-slow text-brand" />
                Updated 2m ago
              </div>
              <div className="flex items-center gap-4">
                {platform.type === 'exchange' && (
                  <button 
                    onClick={() => handleShowCredentials(platform)}
                    className="text-text-secondary hover:text-brand text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-1"
                  >
                    <Lock className="w-3 h-3" />
                    Manage API
                  </button>
                )}
                <button className="text-brand text-[10px] font-bold uppercase tracking-widest hover:underline">Portfolio Detail</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Credential Management Modal */}
      {managingPlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-main/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-bg-surface border border-border-main w-full max-w-md rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-4 border-b border-border-main flex items-center justify-between bg-bg-hover/30">
               <div className="flex items-center gap-2">
                 <ShieldCheck className="w-4 h-4 text-brand" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">Vault Access: {managingPlatform.name}</span>
               </div>
               <button onClick={handleCloseManagement} className="text-text-secondary hover:text-white transition-colors">
                 <X className="w-4 h-4" />
               </button>
            </div>

            <div className="p-8">
              {!showCredentials ? (
                <div className="space-y-6 text-center">
                  <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mx-auto border border-brand/20">
                    <Fingerprint className={cn("w-8 h-8 text-brand", isAuthenticating && "animate-pulse")} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-text-primary uppercase tracking-widest">Identity Verification Required</h3>
                    <p className="text-[10px] text-text-secondary uppercase font-bold tracking-tight">
                      To view or modify API keys for {managingPlatform.name}, please re-authenticate using your security key or biometrics.
                    </p>
                  </div>

                  {authError && (
                    <div className="bg-danger/10 border border-danger/20 p-3 rounded flex items-center gap-2 text-danger animate-in shake-1">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-tight">Authentication Failed. Please try again.</span>
                    </div>
                  )}

                  <button 
                    onClick={handleStartAuth}
                    disabled={isAuthenticating}
                    className="w-full bg-brand text-bg-main py-4 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isAuthenticating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Authenticating...
                      </>
                    ) : 'Confirm Identity'}
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in">
                  <div className="bg-bg-hover border border-border-main rounded-xl p-4 space-y-4">
                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5">API Key</label>
                      <div className="flex items-center justify-between bg-bg-main border border-border-main p-2.5 rounded font-mono text-xs text-text-primary">
                        <span className="truncate mr-4">AK_LIV_5592837492019384</span>
                        <button 
                          onClick={() => copyToClipboard('AK_LIV_5592837492019384', 'key')}
                          className="p-1 hover:text-brand transition-colors"
                        >
                          {copiedField === 'key' ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-text-secondary font-bold uppercase tracking-widest mb-1.5">API Secret</label>
                      <div className="flex items-center justify-between bg-bg-main border border-border-main p-2.5 rounded font-mono text-xs text-text-primary">
                        <span className="truncate mr-4">{platformSecretVisible ? 'SEC_882910394857261549302918' : '••••••••••••••••••••••••'}</span>
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => setPlatformSecretVisible(!platformSecretVisible)}
                            className="p-1 hover:text-white transition-colors"
                          >
                            {platformSecretVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button 
                            onClick={() => copyToClipboard('SEC_882910394857261549302918', 'secret')}
                            className="p-1 hover:text-brand transition-colors"
                          >
                            {copiedField === 'secret' ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-brand/5 border border-brand/20 rounded-xl">
                    <div className="flex items-start gap-3">
                      <Shield className="w-4 h-4 text-brand mt-0.5" />
                      <div>
                        <p className="text-[10px] text-text-primary font-bold uppercase tracking-tight mb-1">Update Credentials</p>
                        <p className="text-[9px] text-text-secondary leading-relaxed">
                          To rotate your keys, enter the new values below. These will be encrypted and replace the current credentials instantly.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <input 
                      type="text" 
                      placeholder="New API Key"
                      className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-2 text-xs font-mono outline-none focus:border-brand/50"
                    />
                    <input 
                      type="password" 
                      placeholder="New API Secret"
                      className="w-full bg-bg-hover border border-border-main text-text-primary rounded px-4 py-2 text-xs font-mono outline-none focus:border-brand/50"
                    />
                    <button className="w-full bg-brand text-bg-main py-3 rounded font-black text-xs uppercase tracking-widest hover:opacity-90 shadow-xl transition-all">
                      Update Vault
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-bg-hover/50 border-t border-border-main text-center">
               <p className="text-[8px] text-text-secondary uppercase font-black tracking-widest">
                 Military-grade AES-256 Encryption • FIPS 140-2 Compliant
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
