export interface Buyer {
  id: string;
  name: string;
  country: string;
  lastShipment: string;
  productDescription: string;
  estimatedAnnualVolume: string;
  reliabilityScore: number;
  website?: string;
  contactPerson?: string;
}

export interface SearchResult {
  buyers: Buyer[];
  marketAnalysis: string;
  topCountries: { name: string; value: number }[];
  detectedIndustry: string;
  sources?: { title: string; uri: string }[];
}

export interface SearchHistoryItem {
  id: string;
  keyword: string;
  hsCode: string;
  targetCountry: string;
  timestamp: string;
  result: SearchResult;
}

export interface Lead {
  id: string;
  companyName: string;
  country: string;
  status: 'New' | 'Contacted' | 'Replied' | 'Closed';
  addedAt: string;
}
