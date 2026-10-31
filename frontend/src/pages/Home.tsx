import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Cryptocurrency } from '../types';
import { CryptoIcon } from '../components/CryptoIcon';
import {
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  CreditCard,
  Clock,
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowUpRight,
  HelpCircle
} from 'lucide-react';

export const Home: React.FC = () => {
  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);
  const [selectedCrypto, setSelectedCrypto] = useState<string>('BTC');
  const [usdAmount, setUsdAmount] = useState<string>('500');
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/cryptos/')
      .then((res) => {
        setCryptos(res.data);
        if (res.data.length > 0) {
          setSelectedCrypto(res.data[0].symbol);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const currentCoin = cryptos.find((c) => c.symbol === selectedCrypto) || cryptos[0];
  const price = currentCoin ? parseFloat(currentCoin.price_usd) : 90000;
  const numUsd = parseFloat(usdAmount) || 0;
  const estimatedCrypto = price > 0 ? (numUsd / price).toFixed(6) : '0.000000';

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 overflow-hidden">
        {/* Ambient glow backgrounds */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/15 via-indigo-600/15 to-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading and Pitch */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Premier Virtual Cryptocurrency Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
                Manage & Acquire <br />
                <span className="gradient-text">Virtual Cryptocurrency</span> Assets
              </h1>

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Experience institutional-grade portfolio tracking across 15 virtual assets. Manual USD payment verification, zero gas fee overhead, and permanent transaction audit logging.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/dashboard/buy"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xl shadow-blue-600/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <CreditCard className="w-4 h-4" />
                  Buy Virtual Crypto
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/markets"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 flex items-center justify-center gap-2 transition-all"
                >
                  View 15 Markets
                </Link>
              </div>

              {/* Trust highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-800/80 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-white">15</p>
                  <p className="text-xs text-slate-400">Supported Virtual Assets</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-emerald-400">24 Hours</p>
                  <p className="text-xs text-slate-400">Manual Verification SLA</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-purple-400">100%</p>
                  <p className="text-xs text-slate-400">Audit Ledger Recorded</p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Interactive Swap Calculator */}
            <div className="lg:col-span-5">
              <div className="bg-navy-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white">Instant Virtual Calculator</h3>
                    <p className="text-xs text-slate-400">Admin-controlled live rates</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Live Rate
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Select Coin */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Select Virtual Asset
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 max-h-36 overflow-y-auto p-1 bg-navy-950 rounded-xl border border-slate-800">
                      {cryptos.map((coin) => (
                        <button
                          key={coin.symbol}
                          type="button"
                          onClick={() => setSelectedCrypto(coin.symbol)}
                          className={`flex flex-col items-center p-2 rounded-lg text-xs font-medium transition-all ${
                            selectedCrypto === coin.symbol
                              ? 'bg-blue-600 text-white shadow-md'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                          }`}
                        >
                          <CryptoIcon symbol={coin.symbol} size={20} />
                          <span className="mt-1 font-bold text-[11px]">{coin.symbol}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* USD Input */}
                  <div>
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
                      <span>USD Amount (Min: $20.00)</span>
                      <span className="text-slate-400 font-mono">1 {currentCoin?.symbol} = ${price.toLocaleString()}</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                      <input
                        type="number"
                        min="20"
                        step="10"
                        value={usdAmount}
                        onChange={(e) => setUsdAmount(e.target.value)}
                        className="w-full bg-navy-950 border border-slate-700/80 rounded-xl py-3 pl-8 pr-16 text-white font-mono text-base focus:outline-none focus:border-blue-500 transition-colors"
                        placeholder="20.00"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        USD
                      </span>
                    </div>
                  </div>

                  {/* Estimated Virtual Output */}
                  <div className="p-4 rounded-xl bg-navy-950 border border-slate-800/80 space-y-1">
                    <p className="text-xs text-slate-400">Estimated Virtual Quantity:</p>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold font-mono text-white">
                        {estimatedCrypto}
                      </span>
                      <span className="text-sm font-bold text-blue-400">{currentCoin?.symbol}</span>
                    </div>
                  </div>

                  {/* Purchase CTA */}
                  <button
                    onClick={() => navigate('/dashboard/buy')}
                    className="w-full py-3.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    Proceed with {currentCoin?.symbol} Purchase
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-center text-slate-400">
                    * Simulates virtual asset credit upon administrator receipt verification.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 15 Crypto Markets Overview Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Supported Virtual Assets</h2>
            <p className="text-xs text-slate-400">Platform supports strictly these 15 cryptocurrencies</p>
          </div>
          <Link
            to="/markets"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            Explore Full Market Data <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-navy-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-navy-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                <tr>
                  <th className="py-3.5 px-4">#</th>
                  <th className="py-3.5 px-4">Asset</th>
                  <th className="py-3.5 px-4">Price (USD)</th>
                  <th className="py-3.5 px-4">24h Change</th>
                  <th className="py-3.5 px-4">24h Volume</th>
                  <th className="py-3.5 px-4">Market Cap</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
                {cryptos.map((coin, index) => {
                  const isPos = parseFloat(coin.change_24h) >= 0;
                  return (
                    <tr key={coin.symbol} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400">{index + 1}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <CryptoIcon symbol={coin.symbol} size={28} />
                          <div>
                            <span className="font-bold text-white">{coin.name}</span>
                            <span className="text-slate-400 text-[11px] ml-1.5 uppercase font-mono">
                              {coin.symbol}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        ${parseFloat(coin.price_usd).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: parseFloat(coin.price_usd) < 1 ? 4 : 2,
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isPos ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                          {isPos ? '+' : ''}{coin.change_24h}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{coin.volume_24h}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{coin.market_cap}</td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/dashboard/buy?coin=${coin.symbol}`}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-semibold transition-all inline-block"
                        >
                          Buy Virtual
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Step-by-Step Workflow</span>
          <h2 className="text-3xl font-extrabold text-white mt-2">How Virtual Purchases Work</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            A transparent 5-step process connecting manual fiat payments to verified virtual portfolio holdings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            {
              step: '01',
              title: 'Select Asset',
              desc: 'Choose from 15 supported virtual assets (BTC, ETH, SOL, etc.) and enter your USD amount ($20 min).',
              icon: Layers,
            },
            {
              step: '02',
              title: 'View Details',
              desc: 'Receive dynamic administrator Payoneer ID, ACH Routing, or settlement instructions.',
              icon: CreditCard,
            },
            {
              step: '03',
              title: 'Transfer & Submit',
              desc: 'Transfer payment externally, upload receipt confirmation, and enter your transaction ID.',
              icon: ArrowUpRight,
            },
            {
              step: '04',
              title: 'Admin Verification',
              desc: 'Authorized operators manually inspect the ledger and verify payment within 24 hours.',
              icon: Clock,
            },
            {
              step: '05',
              title: 'Portfolio Credited',
              desc: 'Approved virtual quantity is permanently credited to your audited virtual balance.',
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-navy-900 border border-slate-800 p-6 rounded-2xl relative group hover:border-slate-700 transition-all"
              >
                <div className="text-3xl font-extrabold text-slate-800 group-hover:text-blue-500/20 transition-colors mb-3">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature & Security Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-navy-900 to-navy-950 border border-slate-800 rounded-3xl p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-blue-600/10 text-blue-400 w-fit">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Immutable Ledger Audit</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every balance credit, debit, and purchase approval is permanently written to an administrative transaction ledger with timestamp and operator notes.
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-purple-600/10 text-purple-400 w-fit">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Zero Blockchain Risk</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                No private-key exposure, on-chain hacks, or lost seeds. Assets are securely tracked in a high-integrity simulation environment.
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-emerald-600/10 text-emerald-400 w-fit">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Duplicate Protection</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated idempotent database transactions guarantee no purchase is double-credited, preserving total asset balance integrity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Teaser */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Frequently Asked Questions</h2>
        <p className="text-xs sm:text-sm text-slate-400">
          Understand the virtual nature of the platform and our verification procedures.
        </p>
        <div className="pt-2">
          <Link
            to="/faq"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
          >
            <HelpCircle className="w-4 h-4 text-blue-400" /> Read Complete FAQ & Guidelines
          </Link>
        </div>
      </section>
    </div>
  );
};
