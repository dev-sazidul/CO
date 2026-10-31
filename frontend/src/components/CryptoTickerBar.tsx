import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Cryptocurrency } from '../types';
import { CryptoIcon } from './CryptoIcon';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const CryptoTickerBar: React.FC = () => {
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);

  useEffect(() => {
    api.get('/cryptos/')
      .then((res) => setCryptos(res.data))
      .catch((err) => console.error(err));
  }, []);

  if (cryptos.length === 0) return null;

  return (
    <div className="bg-navy-900/90 border-b border-slate-800/80 overflow-x-auto py-2 px-4 scrollbar-none text-xs">
      <div className="max-w-7xl mx-auto flex items-center gap-6 whitespace-nowrap min-w-max">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          Live Markets:
        </span>
        {cryptos.map((coin) => {
          const isPos = parseFloat(coin.change_24h) >= 0;
          return (
            <Link
              key={coin.symbol}
              to={`/markets`}
              className="flex items-center gap-2 hover:bg-slate-800/60 px-2.5 py-1 rounded-lg transition-colors group"
            >
              <CryptoIcon symbol={coin.symbol} size={18} />
              <span className="font-semibold text-slate-200 group-hover:text-blue-400 transition-colors">
                {coin.symbol}
              </span>
              <span className="text-slate-300 font-mono">
                ${parseFloat(coin.price_usd).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: parseFloat(coin.price_usd) < 1 ? 4 : 2,
                })}
              </span>
              <span
                className={`flex items-center text-[11px] font-medium ${
                  isPos ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isPos ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {isPos ? '+' : ''}{coin.change_24h}%
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
