import YahooFinance from 'yahoo-finance2';
import type { StockAnalysis } from '@shared/schema';

const yahooFinance = new YahooFinance();

/* ================= INDICATORS (Ported from Script) ================= */

function EMA(p: number[], n: number): number {
  if (p.length < n) return 0;
  const k = 2 / (n + 1);
  let ema = p.slice(0, n).reduce((a, b) => a + b, 0) / n;
  for (let i = n; i < p.length; i++) {
    ema = p[i] * k + ema * (1 - k);
  }
  return ema;
}

function RSI(p: number[], n: number): number {
  if (p.length < n + 1) return 50;
  let g = 0, l = 0;
  for (let i = p.length - n - 1; i < p.length - 1; i++) {
    const d = p[i + 1] - p[i];
    d >= 0 ? (g += d) : (l -= d);
  }
  if (l === 0) return 100;
  const rs = g / l;
  return 100 - 100 / (1 + rs);
}

function MACD(p: number[]): { macd: number; signal: number } {
  const macd = EMA(p, 12) - EMA(p, 26);
  return { macd, signal: macd * 0.8 };
}

function ADX(p: number[], n: number): number {
  if (p.length < n + 1) return 0;
  let tr = 0;
  for (let i = p.length - n - 1; i < p.length - 1; i++) {
    tr += Math.abs(p[i + 1] - p[i]);
  }
  return tr / n;
}

function candleBias(prices: number[], lookback: number): number {
  if (prices.length < lookback + 1) return 0;
  let bull = 0, bear = 0;
  for (let i = prices.length - lookback - 1; i < prices.length - 1; i++) {
    if (prices[i + 1] > prices[i]) bull++;
    else if (prices[i + 1] < prices[i]) bear++;
  }
  return (bull - bear) / lookback;
}

function biasLabel(score: number): string {
  return score === 3 ? "Strong Bullish" :
         score === 2 ? "Bullish" :
         score === 1 ? "Mild Bullish" :
         score === 0 ? "Neutral" :
         score === -1 ? "Mild Bearish" :
         score === -2 ? "Bearish" :
         "Strong Bearish";
}

/* ================= RATING LOGIC ================= */

function rateShortTerm(prices: number[]): { rating: number; bias: string } {
  if (prices.length < 60) return { rating: 0, bias: "Neutral" };

  const ema20 = EMA(prices, 20);
  const ema50 = EMA(prices, 50);
  const rsi = RSI(prices, 14);
  const macd = MACD(prices);
  const adx = ADX(prices, 14);
  const cb = candleBias(prices, 5);

  let score = 0;
  if (ema20 > ema50) score += 1;
  else if (ema20 < ema50) score -= 1;

  if (rsi >= 60) score += 1;
  else if (rsi <= 40) score -= 1;

  if (macd.macd > macd.signal) score += 1;
  else if (macd.macd < macd.signal) score -= 1;

  if (adx >= 20) {
    if (cb >= 0.6) score += 1;
    else if (cb <= -0.6) score -= 1;
  }

  score = Math.max(-3, Math.min(3, score));
  return { rating: score, bias: biasLabel(score) };
}

function rateLongTerm(prices: number[]): { rating: number; bias: string } {
  if (prices.length < 24) return { rating: 0, bias: "Neutral" };

  const ema50 = EMA(prices, 50);
  const ema200 = EMA(prices, 200);
  const rsi = RSI(prices, 14);
  const macd = MACD(prices);
  const adx = ADX(prices, 14);
  const cb = candleBias(prices, 3);

  let score = 0;
  if (ema50 > ema200) score += 1;
  else if (ema50 < ema200) score -= 1;

  if (rsi >= 55) score += 1;
  else if (rsi <= 45) score -= 1;

  if (macd.macd > macd.signal) score += 1;
  else if (macd.macd < macd.signal) score -= 1;

  if (adx >= 20) {
    if (cb >= 0.66) score += 1;
    else if (cb <= -0.66) score -= 1;
  }

  score = Math.max(-3, Math.min(3, score));
  return { rating: score, bias: biasLabel(score) };
}

function compressTF(prices: number[], bars: number): number[] {
  let out: number[] = [];
  for (let i = 0; i < prices.length; i += bars) {
    out.push(prices[i]);
  }
  return out;
}

/* ================= MAIN EXPORT ================= */

export async function analyzeStock(symbol: string, id: number): Promise<StockAnalysis | null> {
  try {
    // Fetch historical data for technical analysis (3 years of daily data)
    const result = await yahooFinance.chart(symbol, {
      period1: new Date(new Date().setFullYear(new Date().getFullYear() - 3)),
      interval: '1d'
    });

    if (!result || !result.quotes) return null;

    const quotes = result.quotes.filter(q => q.close !== null && q.close !== undefined);
    const dailyPrices = quotes.map(q => q.close as number);

    if (dailyPrices.length < 250) return null;

    const weeklyPrices = compressTF(dailyPrices, 5);
    const monthlyPrices = compressTF(dailyPrices, 21);

    const d = rateShortTerm(dailyPrices);
    const w = rateShortTerm(weeklyPrices);
    const m = rateLongTerm(monthlyPrices);

    // Current quote data for header metrics
    const quote = await yahooFinance.quote(symbol);
    const price = quote.regularMarketPrice ?? dailyPrices[dailyPrices.length - 1];
    const changePct = quote.regularMarketChangePercent ?? 0;
    const high52 = quote.fiftyTwoWeekHigh ?? price;
    const low52 = quote.fiftyTwoWeekLow ?? price;

    // Get last 30 days of prices for sparkline
    const sparkline = dailyPrices.slice(-30);

    return {
      id,
      symbol: symbol.toUpperCase(),
      dailyRating: d.rating,
      weeklyRating: w.rating,
      monthlyRating: m.rating,
      dailyBias: d.bias,
      weeklyBias: w.bias,
      monthlyBias: m.bias,
      price,
      changePct,
      high52,
      low52,
      high52Upside: ((price - high52) / high52) * 100,
      low52Upside: ((price - low52) / low52) * 100,
      sparkline
    };
  } catch (error) {
    console.error(`Error analyzing ${symbol}:`, error);
    return null;
  }
}
