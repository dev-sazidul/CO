import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Cryptocurrency, PaymentSetting } from '../../types';
import { CryptoIcon } from '../../components/CryptoIcon';
import {
  CreditCard,
  UploadCloud,
  CheckCircle2,
  Copy,
  Clock,
  AlertTriangle,
  Info,
  ArrowRight,
  ShieldCheck,
  FileText
} from 'lucide-react';

export const BuyCrypto: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [cryptos, setCryptos] = useState<Cryptocurrency[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentSetting[]>([]);
  const [selectedCoinId, setSelectedCoinId] = useState<number | null>(null);
  const [selectedMethodId, setSelectedMethodId] = useState<string>('');
  const [usdAmount, setUsdAmount] = useState<string>('100');
  const [transactionId, setTransactionId] = useState<string>('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/cryptos/'),
      api.get('/settings/public-payment-methods/'),
    ])
      .then(([cRes, pRes]) => {
        setCryptos(cRes.data);
        setPaymentMethods(pRes.data);

        // Preselect coin from query param if available
        const queryCoin = searchParams.get('coin');
        if (queryCoin) {
          const match = cRes.data.find((c: Cryptocurrency) => c.symbol.toLowerCase() === queryCoin.toLowerCase());
          if (match) setSelectedCoinId(match.id);
        } else if (cRes.data.length > 0) {
          setSelectedCoinId(cRes.data[0].id);
        }

        if (pRes.data.length > 0) {
          setSelectedMethodId(pRes.data[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, [searchParams]);

  const selectedCoin = cryptos.find((c) => c.id === selectedCoinId) || cryptos[0];
  const selectedPayment = paymentMethods.find((p) => p.id === selectedMethodId) || paymentMethods[0];

  const price = selectedCoin ? parseFloat(selectedCoin.price_usd) : 0;
  const numUsd = parseFloat(usdAmount) || 0;
  const estimatedCrypto = price > 0 && numUsd >= 20 ? (numUsd / price).toFixed(8) : '0.00000000';

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setReceiptFile(file);
      setReceiptPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (numUsd < 20) {
      setError('Minimum purchase amount is $20.00 USD.');
      return;
    }
    if (!transactionId.trim()) {
      setError('Please enter your payment Transaction ID / Reference.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('crypto', String(selectedCoin.id));
      formData.append('usd_amount', usdAmount);
      formData.append('payment_method', selectedPayment ? selectedPayment.method_name : 'Payoneer Direct');
      formData.append('payment_account_id', selectedPayment ? selectedPayment.account_id : '');
      formData.append('transaction_id', transactionId.trim());

      if (receiptFile) {
        formData.append('receipt_image', receiptFile);
      }

      const res = await api.post('/purchases/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(res.data);
    } catch (err: any) {
      const resp = err.response?.data;
      if (typeof resp === 'object') {
        const firstKey = Object.keys(resp)[0];
        const msg = Array.isArray(resp[firstKey]) ? resp[firstKey][0] : resp[firstKey];
        setError(`${firstKey}: ${msg}`);
      } else {
        setError('Purchase request submission failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto py-10 space-y-6">
        <div className="bg-navy-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">Purchase Request Submitted!</h2>

          {/* The required SLA display notice */}
          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-xs sm:text-sm text-blue-200 font-medium">
            "Your payment will be manually verified. Once approved, your virtual asset balance will be credited within 24 hours."
          </div>

          <div className="bg-navy-950 p-4 rounded-xl border border-slate-800 text-left text-xs space-y-2 font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Order Reference:</span>
              <span className="text-white font-bold">{success.id.slice(0, 16)}...</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Virtual Asset:</span>
              <span className="text-white font-bold">{success.crypto_amount} {success.crypto_details?.symbol}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Amount Paid:</span>
              <span className="text-emerald-400 font-bold">${success.usd_amount} USD</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Transaction ID:</span>
              <span className="text-slate-300">{success.transaction_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-semibold text-[11px]">
                Pending Verification
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => navigate('/dashboard/purchases')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg transition-all"
            >
              Track in Purchase History
            </button>
            <button
              onClick={() => {
                setSuccess(null);
                setReceiptFile(null);
                setReceiptPreview(null);
                setTransactionId('');
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all"
            >
              Buy Another Virtual Coin
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Page Title */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-semibold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> Manual Verification Rail
        </div>
        <h1 className="text-3xl font-extrabold text-white">Buy Virtual Cryptocurrency</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Select an asset, enter USD amount ($20 min), make an external transfer, and submit receipt.
        </p>
      </div>

      {/* Mandatory Notice Display Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 to-navy-900 border border-blue-500/30 rounded-2xl p-4.5 flex items-start gap-3 shadow-lg">
        <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-blue-200">
          <span className="font-bold">Administrative Processing SLA: </span>
          "Your payment will be manually verified. Once approved, your virtual asset balance will be credited within 24 hours."
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Choose Cryptocurrency */}
        <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">1</span>
            <h3 className="text-base font-bold text-white">Select From 15 Virtual Cryptocurrencies</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {cryptos.map((coin) => (
              <button
                type="button"
                key={coin.id}
                onClick={() => setSelectedCoinId(coin.id)}
                className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                  selectedCoin?.id === coin.id
                    ? 'bg-blue-600/20 border-blue-500 shadow-md shadow-blue-500/10'
                    : 'bg-navy-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <CryptoIcon symbol={coin.symbol} size={28} />
                  <span className="text-[10px] font-mono text-slate-400">{coin.symbol}</span>
                </div>
                <div className="mt-3">
                  <p className="font-bold text-xs text-white truncate">{coin.name}</p>
                  <p className="text-[11px] font-mono text-slate-300 mt-0.5">
                    ${parseFloat(coin.price_usd).toLocaleString()}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: USD Amount & Live Calculation */}
        <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">2</span>
            <h3 className="text-base font-bold text-white">Specify USD Amount</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Amount in USD (Minimum: $20.00)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                <input
                  type="number"
                  min="20"
                  step="5"
                  required
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  placeholder="20.00"
                  className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 pl-8 pr-16 text-white font-mono text-base focus:outline-none focus:border-blue-500 transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  USD
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                {['20', '100', '500', '1000', '5000'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setUsdAmount(preset)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-mono transition-colors"
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-navy-950 border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400">Calculated Virtual Asset Quantity:</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold font-mono text-white">
                  {estimatedCrypto}
                </span>
                <span className="text-sm font-bold text-blue-400">{selectedCoin?.symbol}</span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">
                Rate Snapshot: 1 {selectedCoin?.symbol} = ${price.toLocaleString()} USD
              </p>
            </div>
          </div>
        </div>

        {/* Step 3: Payment Destination & Instructions */}
        <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">3</span>
            <h3 className="text-base font-bold text-white">Dynamic Administrator Payment Details</h3>
          </div>

          {/* Payment Method Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {paymentMethods.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setSelectedMethodId(m.id)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  selectedPayment?.id === m.id
                    ? 'bg-blue-600/20 border-blue-500 text-white'
                    : 'bg-navy-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <p className="font-bold text-xs truncate">{m.method_name}</p>
                <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">{m.account_id}</p>
              </button>
            ))}
          </div>

          {/* Active Payment Details Box */}
          {selectedPayment && (
            <div className="p-5 rounded-2xl bg-navy-950 border border-slate-800 space-y-3.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div>
                  <span className="text-slate-400 font-medium">Payment Account ID / Address:</span>
                  <p className="font-mono font-bold text-white text-sm sm:text-base mt-0.5 select-all">
                    {selectedPayment.account_id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedPayment.account_id)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all w-fit"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? 'Copied!' : 'Copy Account ID'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-300">
                <div>
                  <span className="text-slate-500">Beneficiary:</span>
                  <p className="font-semibold">{selectedPayment.account_name}</p>
                </div>
                <div>
                  <span className="text-slate-500">Bank / Provider:</span>
                  <p className="font-semibold">{selectedPayment.bank_name || 'Payoneer Operations'}</p>
                </div>
                <div>
                  <span className="text-slate-500">Routing / Swift:</span>
                  <p className="font-semibold font-mono">{selectedPayment.routing_number || 'N/A'}</p>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-semibold block mb-1">Transfer Instructions:</span>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 whitespace-pre-line leading-relaxed text-[11px]">
                  {selectedPayment.instructions}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 4: External Payment Proof & Submission */}
        <div className="bg-navy-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">4</span>
            <h3 className="text-base font-bold text-white">Payment Receipt & Transaction ID</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                External Transaction ID / Reference <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. PAY-9928174 or Bank Ref #881923"
                className="w-full bg-navy-950 border border-slate-700 rounded-xl py-3 px-4 text-white font-mono text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Enter the exact reference code from your payment confirmation.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Payment Receipt / Screenshot Upload
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="receipt-file-input"
                />
                <label
                  htmlFor="receipt-file-input"
                  className="w-full p-3 rounded-xl border border-dashed border-slate-700 hover:border-blue-500 bg-navy-950 flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs text-slate-400"
                >
                  <UploadCloud className="w-4 h-4 text-blue-400" />
                  <span>{receiptFile ? receiptFile.name : 'Choose receipt image or PDF'}</span>
                </label>
              </div>

              {receiptPreview && (
                <div className="mt-2 flex items-center gap-3 p-2 bg-navy-950 rounded-lg border border-slate-800">
                  <img src={receiptPreview} alt="Receipt preview" className="w-12 h-12 object-cover rounded" />
                  <span className="text-[11px] text-emerald-400 font-medium">Receipt attached ready for review</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Final Submission Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-bold text-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all"
          >
            {loading ? (
              'Submitting for Manual Verification...'
            ) : (
              <>
                Submit Virtual Purchase Request (${usdAmount} USD for {estimatedCrypto} {selectedCoin?.symbol})
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          <p className="text-[11px] text-center text-slate-500 mt-2">
            By clicking submit, you confirm external transfer was completed. Once verified by an administrator, your virtual asset balance is credited within 24 hours.
          </p>
        </div>
      </form>
    </div>
  );
};
