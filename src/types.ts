export interface Asset {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  price: number;
  value: number;
  change24h: number;
  platform: string; // e.g., 'Binance', 'Coinbase', 'MetaMask'
}

export interface Platform {
  id: string;
  name: string;
  type: 'exchange' | 'wallet';
  status: 'connected' | 'error' | 'disconnected';
  balance: number;
}

export interface TransferRoute {
  source: string;
  destination: string;
  asset: string;
  network: string;
  fee: number;
  feeInUsd: number;
  estimatedTime: string;
}

export interface Transaction {
  id: string;
  assetSymbol: string;
  type: 'buy' | 'sell' | 'transfer' | 'deposit' | 'withdrawal';
  amount: number;
  valueUsd: number;
  date: string;
  platform: string;
  status: 'completed' | 'pending' | 'failed';
}
