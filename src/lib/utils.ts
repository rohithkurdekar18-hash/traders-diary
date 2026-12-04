import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isIndianMarket(market?: string): boolean {
  if (!market) return false;
  return (
    market === 'indian_stocks' ||
    market === 'indian_options' ||
    market === 'indian_futures' ||
    market === 'indian_commodities' ||
    market.startsWith('indian_')
  );
}

export function getMarketCurrency(market?: string): 'INR' | 'USD' {
  return isIndianMarket(market) ? 'INR' : 'USD';
}

export function getCurrencySymbol(currency: string = 'USD'): string {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    JPY: '¥',
    AUD: 'A$',
    CAD: 'C$',
  };
  return symbols[currency.toUpperCase()] || `${currency} `;
}

export function getTradeCurrency(trade?: { market?: string; market_metadata?: Record<string, any> } | null): string {
  if (!trade) return 'USD';
  if (trade.market_metadata?.currency) return String(trade.market_metadata.currency);
  return getMarketCurrency(trade.market);
}

export function getMarketLabel(market?: string): string {
  const labels: Record<string, string> = {
    indian_stocks: 'Indian Stocks (NSE/BSE)',
    indian_options: 'Indian Options (F&O)',
    indian_futures: 'Indian Futures',
    indian_commodities: 'MCX Commodities',
    crypto: 'Crypto',
    forex: 'Forex Pairs',
    stocks: 'Global Stocks',
    options: 'Global Options',
    futures: 'Global Futures',
    commodities: 'Global Commodities',
    investing: 'Long-Term Investing',
  };
  return (market && labels[market]) || (market ? market.toUpperCase() : 'STOCKS');
}

export function formatCurrency(amount: number | undefined | null, currency: string = 'USD'): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return `${getCurrencySymbol(currency)}0.00`;
  }
  const sym = getCurrencySymbol(currency);
  const isNegative = amount < 0;
  const locale = currency.toUpperCase() === 'INR' ? 'en-IN' : 'en-US';
  const absVal = Math.abs(amount).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return isNegative ? `-${sym}${absVal}` : `${sym}${absVal}`;
}

export function formatPrice(price: number | undefined | null, currency: string = 'USD', decimals?: number): string {
  if (price === undefined || price === null || isNaN(price)) return `${getCurrencySymbol(currency)}0.00`;
  const sym = getCurrencySymbol(currency);
  const d = decimals !== undefined ? decimals : price < 10 && currency === 'USD' ? 4 : 2;
  return `${sym}${price.toFixed(d)}`;
}

export function formatPercent(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) return '0.00%';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(2)}%`;
}

export function formatNumber(val: number | undefined | null, decimals: number = 2): string {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
