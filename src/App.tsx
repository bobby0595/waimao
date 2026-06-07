/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Globe, 
  TrendingUp, 
  Users, 
  Mail, 
  FileText, 
  BarChart3, 
  ChevronRight, 
  Loader2,
  ExternalLink,
  ShieldCheck,
  Plus,
  Zap,
  Clock,
  Trash2,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { searchTradeData, generateOutreachEmail } from './services/tradeService';
import { Buyer, SearchResult, Lead, SearchHistoryItem } from './types';

const translations = {
  zh: {
    search: "智能搜索",
    leads: "我的线索",
    reports: "市场分析",
    expertTip: "专家建议",
    hsCodeTip: "使用 HS Code 搜索能获得更精准的提单匹配结果。",
    searchHeader: "全球买家智搜",
    leadsHeader: "潜在客户管理",
    reportsHeader: "全球市场趋势",
    historyHeader: "搜索历史记录",
    history: "历史记录",
    restore: "一键回溯",
    targetCountry: "目标国家 (可选)",
    placeholderCountry: "例如: USA, Germany...",
    industry: "所属行业",
    sources: "数据来源",
    viewSource: "查看原文",
    aiReady: "AI 2026 实时数据已就绪",
    productKeyword: "产品关键词",
    hsCode: "HS Code (可选)",
    placeholderKeyword: "例如: Solar Panels, LED Lights...",
    searchBtn: "立即提取全球买家数据",
    searchingBtn: "正在检索全球海关数据库...",
    marketInsight: "市场洞察",
    topCountries: "主要进口国分布",
    buyersFound: "提取到的潜在买家",
    dataSource: "数据来源: AI 实时聚合分析",
    companyName: "公司名称",
    country: "国家/地区",
    lastShipment: "最后采购日期",
    annualVolume: "年采购规模",
    reliability: "可靠度",
    actions: "操作",
    noResults: "输入关键词开始检索全球贸易数据",
    noLeads: "暂无保存的线索，请先去搜索并添加。",
    status: "状态",
    addedTime: "添加时间",
    new: "新线索",
    importProfile: "采购画像",
    mainProducts: "主要进口产品",
    lastActive: "最后活跃",
    addLead: "加入开发线索",
    aiEmailAdvice: "AI 开发信建议",
    generateEmail: "立即生成",
    regenerateEmail: "重新生成",
    copyEmail: "复制开发信",
    copied: "已复制到剪贴板",
    emailPlaceholder: "点击上方按钮，AI 将根据该买家的采购习惯定制开发信",
    demandTrend: "全球需求热度趋势",
    competitorAnalysis: "主要竞争对手分析",
    trendPlaceholder: "搜索特定产品后即可生成实时趋势图表",
    marketShare: "市场份额",
    verifiedImporter: "已验证进口商",
    filterBuyers: "筛选买家...",
    noHistory: "暂无搜索历史",
    clearHistory: "清空历史",
    downloadCSV: "下载客户表格"
  },
  en: {
    search: "Smart Search",
    leads: "My Leads",
    reports: "Market Analysis",
    expertTip: "Expert Tip",
    hsCodeTip: "Using HS Code search provides more accurate bill of lading matches.",
    searchHeader: "Global Buyer Search",
    leadsHeader: "Lead Management",
    reportsHeader: "Global Market Trends",
    historyHeader: "Search History",
    history: "History",
    restore: "Restore Search",
    targetCountry: "Target Country (Optional)",
    placeholderCountry: "e.g., USA, Germany...",
    industry: "Industry",
    sources: "Data Sources",
    viewSource: "View Source",
    aiReady: "AI 2026 Real-time Data Ready",
    productKeyword: "Product Keyword",
    hsCode: "HS Code (Optional)",
    placeholderKeyword: "e.g., Solar Panels, LED Lights...",
    searchBtn: "Extract Global Buyer Data",
    searchingBtn: "Searching Global Customs Databases...",
    marketInsight: "Market Insight",
    topCountries: "Top Importing Countries",
    buyersFound: "Potential Buyers Extracted",
    dataSource: "Source: AI Real-time Aggregation",
    companyName: "Company Name",
    country: "Country/Region",
    lastShipment: "Last Shipment",
    annualVolume: "Annual Volume",
    reliability: "Reliability",
    actions: "Actions",
    noResults: "Enter keywords to start searching global trade data",
    noLeads: "No leads saved yet. Please search and add some.",
    status: "Status",
    addedTime: "Added At",
    new: "New",
    importProfile: "Import Profile",
    mainProducts: "Main Products",
    lastActive: "Last Active",
    addLead: "Add to Leads",
    aiEmailAdvice: "AI Outreach Advice",
    generateEmail: "Generate Now",
    regenerateEmail: "Regenerate",
    copyEmail: "Copy Email",
    copied: "Copied to clipboard",
    emailPlaceholder: "Click the button above, AI will customize an email based on the buyer's habits",
    demandTrend: "Global Demand Trend",
    competitorAnalysis: "Main Competitor Analysis",
    trendPlaceholder: "Search for a product to generate real-time trends",
    marketShare: "Market Share",
    verifiedImporter: "Verified Importer",
    filterBuyers: "Filter buyers...",
    noHistory: "No search history",
    clearHistory: "Clear History",
    downloadCSV: "Download CSV"
  }
};

export default function App() {
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'search' | 'leads' | 'reports' | 'history'>('search');
  const [keyword, setKeyword] = useState('');
  const [hsCode, setHsCode] = useState('');
  const [targetCountry, setTargetCountry] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [selectedBuyer, setSelectedBuyer] = useState<Buyer | null>(null);
  const [outreachEmail, setOutreachEmail] = useState('');
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [buyerFilter, setBuyerFilter] = useState('');

  // Load leads and history from local storage
  useEffect(() => {
    const savedLeads = localStorage.getItem('trade_leads');
    if (savedLeads) setLeads(JSON.parse(savedLeads));
    
    const savedHistory = localStorage.getItem('trade_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword) return;
    
    setIsSearching(true);
    try {
      const result = await searchTradeData(keyword, hsCode, targetCountry);
      setSearchResult(result);
      
      // Save to history
      const newHistoryItem: SearchHistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        keyword,
        hsCode,
        targetCountry,
        timestamp: new Date().toLocaleString(),
        result
      };
      const updatedHistory = [newHistoryItem, ...history].slice(0, 20); // Keep last 20
      setHistory(updatedHistory);
      localStorage.setItem('trade_history', JSON.stringify(updatedHistory));
    } catch (error) {
      alert("Search failed. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDownloadCSV = () => {
    if (!searchResult) return;
    
    const filteredBuyers = searchResult.buyers.filter(b => 
      b.name.toLowerCase().includes(buyerFilter.toLowerCase()) || 
      b.country.toLowerCase().includes(buyerFilter.toLowerCase()) ||
      b.productDescription.toLowerCase().includes(buyerFilter.toLowerCase())
    );

    const headers = [t.companyName, t.country, t.lastShipment, t.annualVolume, t.reliability, t.mainProducts];
    const rows = filteredBuyers.map(b => [
      b.name,
      b.country,
      b.lastShipment,
      b.estimatedAnnualVolume,
      `${b.reliabilityScore}%`,
      b.productDescription
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TradePro_Buyers_${keyword}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddLead = (buyer: Buyer) => {
    const newLead: Lead = {
      id: buyer.id || Math.random().toString(36).substr(2, 9),
      companyName: buyer.name,
      country: buyer.country,
      status: 'New',
      addedAt: new Date().toLocaleDateString()
    };
    const updatedLeads = [...leads, newLead];
    setLeads(updatedLeads);
    localStorage.setItem('trade_leads', JSON.stringify(updatedLeads));
  };

  const handleGenerateEmail = async (buyer: Buyer) => {
    setIsGeneratingEmail(true);
    try {
      const email = await generateOutreachEmail(buyer, keyword);
      setOutreachEmail(email);
    } finally {
      setIsGeneratingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex text-[#1A1A1A] font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col">
        <div className="p-6 border-bottom border-[#E5E7EB]">
          <div className="flex items-center gap-2 text-[#2563EB] font-bold text-xl">
            <Globe className="w-8 h-8" />
            <span>TradePro</span>
          </div>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Global Intelligence</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('search')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'search' ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-100' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Search className="w-5 h-5" />
            <span className="font-medium">{t.search}</span>
          </button>
          <button 
            onClick={() => setActiveTab('leads')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'leads' ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-100' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Users className="w-5 h-5" />
            <span className="font-medium">{t.leads}</span>
          </button>
          <button 
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'reports' ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-100' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">{t.reports}</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'history' ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-100' : 'hover:bg-gray-50 text-gray-600'}`}
          >
            <Clock className="w-5 h-5" />
            <span className="font-medium">{t.history}</span>
          </button>
        </nav>

        <div className="p-4 border-t border-[#E5E7EB] space-y-4">
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => setLang('zh')}
              className={`flex-1 text-[10px] font-bold py-1 rounded-md transition-all ${lang === 'zh' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
            >
              中文
            </button>
            <button 
              onClick={() => setLang('en')}
              className={`flex-1 text-[10px] font-bold py-1 rounded-md transition-all ${lang === 'en' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}
            >
              EN
            </button>
          </div>
          <div className="bg-blue-50 p-4 rounded-xl">
            <p className="text-xs font-semibold text-blue-600 mb-1 uppercase">{t.expertTip}</p>
            <p className="text-[11px] text-blue-800 leading-relaxed">
              {t.hsCodeTip}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-lg font-semibold">
            {activeTab === 'search' && t.searchHeader}
            {activeTab === 'leads' && t.leadsHeader}
            {activeTab === 'reports' && t.reportsHeader}
            {activeTab === 'history' && t.historyHeader}
          </h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('history')}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
              title={t.history}
            >
              <Clock className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-medium border border-green-100">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.aiReady}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-6xl mx-auto">
          {activeTab === 'search' && (
            <div className="space-y-8">
              {/* Search Section */}
              <section className="bg-white p-8 rounded-3xl shadow-sm border border-[#E5E7EB]">
                <form onSubmit={handleSearch} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.productKeyword}</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                          type="text" 
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                          placeholder={t.placeholderKeyword}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all text-lg"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.targetCountry}</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                          type="text" 
                          value={targetCountry}
                          onChange={(e) => setTargetCountry(e.target.value)}
                          placeholder={t.placeholderCountry}
                          className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all text-lg"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.hsCode}</label>
                      <input 
                        type="text" 
                        value={hsCode}
                        onChange={(e) => setHsCode(e.target.value)}
                        placeholder="854143"
                        className="w-full px-4 py-4 bg-gray-50 border border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all text-lg"
                      />
                    </div>
                  </div>
                  <button 
                    type="submit"
                    disabled={isSearching}
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        {t.searchingBtn}
                      </>
                    ) : (
                      <>
                        <Globe className="w-6 h-6" />
                        {t.searchBtn}
                      </>
                    )}
                  </button>
                </form>
              </section>

              {/* Results Section */}
              <AnimatePresence mode="wait">
                {searchResult ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-8"
                  >
                    {/* Industry Analysis Badge */}
                    <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                      <div className="p-2 bg-blue-600 rounded-lg text-white">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">{t.industry}</p>
                        <p className="text-sm font-bold text-blue-900">{searchResult.detectedIndustry}</p>
                      </div>
                    </div>

                    {/* Market Analysis Card */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-[#E5E7EB]">
                        <div className="flex items-center gap-2 mb-4">
                          <TrendingUp className="w-5 h-5 text-blue-600" />
                          <h2 className="font-bold text-xl">{t.marketInsight}</h2>
                        </div>
                        <p className="text-gray-600 leading-relaxed text-lg">
                          {searchResult.marketAnalysis}
                        </p>
                        
                        {searchResult.sources && searchResult.sources.length > 0 && (
                          <div className="mt-6 pt-6 border-t border-gray-100">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{t.sources}</p>
                            <div className="flex flex-wrap gap-2">
                              {searchResult.sources.map((source, idx) => (
                                <a 
                                  key={idx}
                                  href={source.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg text-xs transition-colors border border-gray-100"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span className="max-w-[150px] truncate">{source.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#E5E7EB]">
                        <h3 className="font-bold text-sm text-gray-400 uppercase mb-4">{t.topCountries}</h3>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={searchResult.topCountries} layout="vertical">
                              <XAxis type="number" hide />
                              <YAxis dataKey="name" type="category" width={80} axisLine={false} tickLine={false} fontSize={12} />
                              <Tooltip cursor={{fill: 'transparent'}} />
                              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                {searchResult.topCountries.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={['#2563EB', '#3B82F6', '#60A5FA'][index % 3]} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Buyers Table */}
                    <div className="bg-white rounded-3xl shadow-sm border border-[#E5E7EB] overflow-hidden">
                      <div className="p-6 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <h2 className="font-bold text-xl">{t.buyersFound} ({searchResult.buyers.length})</h2>
                          <span className="text-xs text-gray-400">{t.dataSource}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={handleDownloadCSV}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-sm"
                          >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">{t.downloadCSV}</span>
                          </button>
                          <div className="relative w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input 
                              type="text"
                              placeholder={t.filterBuyers}
                              value={buyerFilter}
                              onChange={(e) => setBuyerFilter(e.target.value)}
                              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="sticky top-0 z-10 bg-gray-50">
                            <tr className="text-[11px] text-gray-400 uppercase tracking-widest border-b border-[#E5E7EB]">
                              <th className="px-6 py-4 font-semibold">{t.companyName}</th>
                              <th className="px-6 py-4 font-semibold">{t.country}</th>
                              <th className="px-6 py-4 font-semibold">{t.lastShipment}</th>
                              <th className="px-6 py-4 font-semibold">{t.annualVolume}</th>
                              <th className="px-6 py-4 font-semibold">{t.reliability}</th>
                              <th className="px-6 py-4 font-semibold text-right">{t.actions}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E5E7EB]">
                            {searchResult.buyers
                              .filter(b => 
                                b.name.toLowerCase().includes(buyerFilter.toLowerCase()) || 
                                b.country.toLowerCase().includes(buyerFilter.toLowerCase()) ||
                                b.productDescription.toLowerCase().includes(buyerFilter.toLowerCase())
                              )
                              .map((buyer) => (
                              <tr key={buyer.id} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-6 py-5">
                                  <div className="font-bold text-[#1A1A1A]">{buyer.name}</div>
                                  <div className="text-xs text-gray-500 mt-1 line-clamp-1">{buyer.productDescription}</div>
                                </td>
                                <td className="px-6 py-5">
                                  <div className="flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-gray-400" />
                                    <span className="text-sm">{buyer.country}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-sm text-gray-600 italic">
                                  {buyer.lastShipment}
                                </td>
                                <td className="px-6 py-5">
                                  <span className="px-2 py-1 bg-gray-100 rounded text-[10px] font-bold text-gray-600">
                                    {buyer.estimatedAnnualVolume}
                                  </span>
                                </td>
                                <td className="px-6 py-5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-green-500" 
                                        style={{ width: `${buyer.reliabilityScore}%` }}
                                      />
                                    </div>
                                    <span className="text-xs font-medium text-green-600">{buyer.reliabilityScore}%</span>
                                  </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                  <button 
                                    onClick={() => setSelectedBuyer(buyer)}
                                    className="p-2 hover:bg-white hover:shadow-md rounded-lg transition-all text-blue-600"
                                  >
                                    <ChevronRight className="w-5 h-5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  !isSearching && (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                      <Globe className="w-16 h-16 mb-4 opacity-20" />
                      <p className="text-lg">{t.noResults}</p>
                    </div>
                  )
                )}
              </AnimatePresence>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-[#E5E7EB] overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 text-[11px] text-gray-400 uppercase tracking-widest">
                      <th className="px-6 py-4 font-semibold">{t.companyName}</th>
                      <th className="px-6 py-4 font-semibold">{t.country}</th>
                      <th className="px-6 py-4 font-semibold">{t.status}</th>
                      <th className="px-6 py-4 font-semibold">{t.addedTime}</th>
                      <th className="px-6 py-4 font-semibold text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {leads.length > 0 ? leads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-5 font-bold">{lead.companyName}</td>
                        <td className="px-6 py-5 text-sm">{lead.country}</td>
                        <td className="px-6 py-5">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                            lead.status === 'New' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
                          }`}>
                            {lead.status === 'New' ? t.new : lead.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-sm text-gray-500">{lead.addedAt}</td>
                        <td className="px-6 py-5 text-right">
                          <button className="text-gray-400 hover:text-red-500 transition-colors">
                            <FileText className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-20 text-center text-gray-400">
                          {t.noLeads}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#E5E7EB]">
                <h3 className="font-bold text-lg mb-6">{t.demandTrend}</h3>
                <div className="h-64 flex items-center justify-center text-gray-400 italic">
                  {t.trendPlaceholder}
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#E5E7EB]">
                <h3 className="font-bold text-lg mb-6">{t.competitorAnalysis}</h3>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-blue-600 shadow-sm">
                          {String.fromCharCode(64 + i)}
                        </div>
                        <div>
                          <p className="font-bold text-sm">Global Logistics {i}</p>
                          <p className="text-[10px] text-gray-400">{t.marketShare}: {15 - i}%</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">{t.historyHeader}</h2>
                {history.length > 0 && (
                  <button 
                    onClick={() => {
                      if (confirm(t.clearHistory + '?')) {
                        setHistory([]);
                        localStorage.removeItem('trade_history');
                      }
                    }}
                    className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.clearHistory}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4">
                {history.length > 0 ? (
                  history.map((item) => (
                    <div 
                      key={item.id}
                      className="bg-white p-6 rounded-3xl shadow-sm border border-[#E5E7EB] flex items-center justify-between hover:border-blue-300 transition-all cursor-pointer group"
                      onClick={() => {
                        setKeyword(item.keyword);
                        setHsCode(item.hsCode);
                        setTargetCountry(item.targetCountry);
                        setSearchResult(item.result);
                        setActiveTab('search');
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Search className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-bold text-lg flex items-center gap-2">
                            {item.keyword}
                            {item.targetCountry && (
                              <span className="px-2 py-0.5 bg-gray-100 rounded text-[10px] text-gray-500 uppercase">
                                {item.targetCountry}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                            <Clock className="w-3 h-3" />
                            {item.timestamp}
                            <span className="mx-1">•</span>
                            {item.result.buyers.length} {t.buyersFound}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setKeyword(item.keyword);
                            setHsCode(item.hsCode);
                            setTargetCountry(item.targetCountry);
                            setSearchResult(item.result);
                            setActiveTab('search');
                          }}
                          className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2"
                        >
                          <TrendingUp className="w-4 h-4" />
                          {t.restore}
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            // Temporarily set states to use handleDownloadCSV logic or just inline it
                            const headers = [t.companyName, t.country, t.lastShipment, t.annualVolume, t.reliability, t.mainProducts];
                            const rows = item.result.buyers.map(b => [
                              b.name,
                              b.country,
                              b.lastShipment,
                              b.estimatedAnnualVolume,
                              `${b.reliabilityScore}%`,
                              b.productDescription
                            ]);

                            const csvContent = [
                              headers.join(','),
                              ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
                            ].join('\n');

                            const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.setAttribute('href', url);
                            link.setAttribute('download', `TradePro_Buyers_${item.keyword}_${item.timestamp.split(' ')[0].replace(/\//g, '-')}.csv`);
                            link.style.visibility = 'hidden';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                          className="p-2 bg-gray-50 text-gray-400 hover:text-blue-600 rounded-xl transition-all"
                          title={t.downloadCSV}
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const updated = history.filter(h => h.id !== item.id);
                            setHistory(updated);
                            localStorage.setItem('trade_history', JSON.stringify(updated));
                          }}
                          className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Clock className="w-16 h-16 mb-4 opacity-20" />
                    <p className="text-lg">{t.noResults}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Buyer Detail Modal */}
      <AnimatePresence>
        {selectedBuyer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBuyer(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-[#E5E7EB] flex items-center justify-between bg-gray-50/50">
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">{selectedBuyer.name}</h2>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Globe className="w-4 h-4" />
                      {selectedBuyer.country}
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-green-600 font-medium">
                      <ShieldCheck className="w-4 h-4" />
                      {t.verifiedImporter}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedBuyer(null)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">{t.importProfile}</h3>
                      <div className="bg-gray-50 p-6 rounded-3xl space-y-4">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">{t.mainProducts}</p>
                          <p className="font-medium leading-relaxed">{selectedBuyer.productDescription}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">{t.annualVolume}</p>
                            <p className="font-bold text-blue-600">{selectedBuyer.estimatedAnnualVolume}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 mb-1">{t.lastActive}</p>
                            <p className="font-bold">{selectedBuyer.lastShipment}</p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="flex gap-4">
                      <button 
                        onClick={() => handleAddLead(selectedBuyer)}
                        className="flex-1 bg-white border-2 border-blue-600 text-blue-600 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                      >
                        <Plus className="w-5 h-5" />
                        {t.addLead}
                      </button>
                      <button className="p-4 bg-gray-100 rounded-2xl hover:bg-gray-200 transition-all">
                        <ExternalLink className="w-6 h-6 text-gray-600" />
                      </button>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.aiEmailAdvice}</h3>
                      <button 
                        onClick={() => handleGenerateEmail(selectedBuyer)}
                        disabled={isGeneratingEmail}
                        className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {isGeneratingEmail ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3" />}
                        {outreachEmail ? t.regenerateEmail : t.generateEmail}
                      </button>
                    </div>
                    
                    <div className="bg-[#1A1A1A] text-gray-300 p-6 rounded-3xl font-mono text-sm min-h-[300px] relative">
                      {isGeneratingEmail ? (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        </div>
                      ) : outreachEmail ? (
                        <div className="whitespace-pre-wrap leading-relaxed">
                          {outreachEmail}
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                          <Mail className="w-12 h-12 mb-4" />
                          <p>{t.emailPlaceholder}</p>
                        </div>
                      )}
                    </div>
                    {outreachEmail && (
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(outreachEmail);
                          alert(t.copied);
                        }}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-200"
                      >
                        {t.copyEmail}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
