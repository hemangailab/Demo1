import { db } from "./db";
import { stocks } from "@shared/schema";

const SYMBOLS = [
  "AA", "AAL", "AAOI", "AAP", "AAPL", "ABBV", "ABNB", "ABT", "ABVX", "ACI",
  "ACN", "ADBE", "ADI", "ADP", "ADSK", "AEM", "AEO", "AES", "AFL", "AFRM",
  "AG", "AGNC", "AGQ", "AI", "AIG", "ALAB", "ALB", "ALGN", "AMAT", "AMBA",
  "AMD", "AMDL", "AMGN", "AMZN", "ANET", "ANF", "APA", "APLD", "APO", "APP",
  "AR", "ARKG", "ARKK", "ARM", "ASAN", "ASHR", "ASML", "ASO", "ASTS", "AVAV",
  "AVGO", "AXP", "B", "BA", "BABA", "BAC", "BAX", "BBWI", "BBY", "BE",
  "BEKE", "BIDU", "BIIB", "BILI", "BILL", "BITO", "BITX", "BKKT", "BKNG", "BKSY",
  "BLK", "BLSH", "BMNR", "BMY", "BOIL", "BP", "BRK/B", "BROS", "BSX", "BTDR",
  "BTU", "BUD", "BURL", "BX", "C", "CAG", "CAH", "CAR", "CART", "CAT",
  "CAVA", "CBOE", "CC", "CCCX", "CCJ", "CCL", "CDE", "CDNS", "CEG", "CELH",
  "CF", "CHTR", "CHWY", "CI", "CIEN", "CIFR", "CL", "CLF", "CLS", "CLSK",
  "CMCSA", "CME", "CMG", "CNC", "CNQ", "COF", "COHR", "COIN", "CONL", "COP",
  "CORZ", "COST", "CPB", "CPNG", "CRCL", "CRDO", "CRH", "CRM", "CRML", "CROX",
  "CRSP", "CRWD", "CRWV", "CSCO", "CSIQ", "CSX", "CTAS", "CTRA", "CVNA", "CVS",
  "CVX", "CWAN", "CZR", "DAL", "DASH", "DBRG", "DBX", "DDOG", "DE", "DECK",
  "DELL", "DG", "DHI", "DHR", "DIA", "DIS", "DJT", "DKNG", "DLR", "DLTR",
  "DOCN", "DOCU", "DOW", "DPST", "DUOL", "DVN", "DXCM", "EA", "EBAY", "EEM",
  "EFA", "EH", "EL", "ELF", "EMA", "EMR", "ENPH", "EOG", "EOSE", "EPD",
  "EQT", "ET", "ETH", "ETHA", "ETHE", "ETHU", "ETN", "ETSY", "EWJ", "EWZ",
  "EXPE", "F", "FAS", "FBTC", "FCX", "FDX", "FHN", "FIG", "FIS", "FLY",
  "FSLR", "FSLY", "FTAI", "FTNT", "FUTU", "FXI", "GAP", "GBTC", "GD", "GDDY",
  "GDX", "GDXJ", "GE", "GEHC", "GEV", "GILD", "GLD", "GLW", "GLXY", "GM",
  "GME", "GNRC", "GOOG", "GOOGL", "GRRR", "GS", "GSK", "GTLB", "HAL", "HD",
  "HIMS", "HL", "HLF", "HLT", "HOG", "HON", "HOOD", "HPE", "HPQ", "HRL",
  "HSBC", "HSY", "HUM", "HUT", "HWM", "HYG", "IAU", "IBIT", "IBKR", "IBM",
  "ICLN", "IEF", "INOD", "INTC", "INTU", "IONQ", "IOT", "IP", "IREN", "IRM",
  "ISRG", "IVV", "IWM", "IYR", "JD", "JETS", "JMIA", "JNJ", "JOBY", "JPM",
  "KGC", "KHC", "KKR", "KMB", "KMI", "KO", "KOLD", "KR", "KRE", "KSS",
  "KTOS", "KVUE", "KWEB", "LABD", "LABU", "LCID", "LEN", "LEVI", "LHX", "LI",
  "LITE", "LLY", "LMND", "LMT", "LNG", "LOW", "LQD", "LQDA", "LRCX", "LULU",
  "LUNR", "LUV", "LVS", "LW", "LYFT", "M", "MA", "MAGS", "MANU", "MAR",
  "MARA", "MBLY", "MCD", "MCHP", "MCK", "MDB", "MDLZ", "MDT", "MELI", "META",
  "METU", "MGM", "MMM", "MO", "MP", "MRK", "MRNA", "MRVL", "MS", "MSFT",
  "MSTR", "MSTY", "MSTZ", "MT", "MU", "NAIL", "NBIS", "NCLH", "NEE", "NEM",
  "NET", "NFLX", "NKE", "NLY", "NN", "NNE", "NOW", "NRG", "NTAP", "NTR",
  "NU", "NUGT", "NVDA", "NVDL", "NVDX", "NVO", "NXPI", "OKLO", "OKTA", "ON",
  "ONDS", "ONON", "ORCL", "OSCR", "OUST", "OWL", "OXY", "PAA", "PAAS", "PANW",
  "PATH", "PBR", "PCG", "PCT", "PDD", "PEP", "PFE", "PG", "PGR", "PHM",
  "PINS", "PL", "PLTR", "PM", "PNC", "PONY", "PPG", "PSKY", "PSX", "PYPL",
  "QBTS", "QCOM", "QQQ", "QS", "QUBT", "QXO", "RBLX", "RBRK", "RCAT", "RCL",
  "RDDT", "RDW", "REGN", "RGTI", "RH", "RIOT", "RIVN", "RKLB", "RKT", "RNG",
  "ROKU", "ROST", "RSP", "RTX", "RUN", "S", "SAP", "SATS", "SBUX", "SCCO",
  "SCHD", "SCHW", "SE", "SEDG", "SERV", "SHAK", "SHEL", "SHOP", "SIG", "SILJ",
  "SIRI", "SKYT", "SLB", "SLV", "SMCI", "SMH", "SMMT", "SMR", "SNDK", "SNOW",
  "SNPS", "SO", "SOC", "SOFI", "SONY", "SOXL", "SOXX", "SPGI", "SPOT", "SPXL",
  "SPXS", "SPXU", "SPY", "SQQQ", "SRPT", "SSO", "STUB", "STX", "STZ", "SU",
  "SVIX", "SYM", "T", "TEAM", "TECK", "TEM", "TER", "TEVA", "TGT", "TJX",
  "TLN", "TLT", "TMF", "TMO", "TMUS", "TNA"
];

async function seed() {
  console.log("Seeding symbols from CSV list...");
  for (const symbol of SYMBOLS) {
    try {
      await db.insert(stocks).values({ symbol }).onConflictDoNothing();
      console.log(`Added ${symbol}`);
    } catch (e) {
      console.error(`Error adding ${symbol}`);
    }
  }
  console.log("Seeding complete!");
}

seed().catch(console.error);
