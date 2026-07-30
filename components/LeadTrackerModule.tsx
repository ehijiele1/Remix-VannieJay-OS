'use client';

import React, { useState, useEffect } from 'react';
import {
  CampaignLead,
  LeadStatus,
  DEFAULT_PRESET_LEADS,
  PropertyListing
} from '@/lib/types';
import { HubSpotSyncModal } from '@/components/HubSpotSyncModal';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Eye,
  TrendingUp,
  Phone,
  Mail,
  Trash2,
  Download,
  Plus,
  MessageSquare,
  Building2,
  DollarSign,
  Tag,
  X,
  Sparkles,
  ArrowRight,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const LEADS_STORAGE_KEY = 'vanniejay_campaign_leads';

interface LeadTrackerModuleProps {
  listing: PropertyListing;
}

export const LeadTrackerModule: React.FC<LeadTrackerModuleProps> = ({ listing }) => {
  const [leads, setLeads] = useState<CampaignLead[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_PRESET_LEADS;
    try {
      const saved = localStorage.getItem(LEADS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse leads from storage:', e);
    }
    return DEFAULT_PRESET_LEADS;
  });

  const [activeTab, setActiveTab] = useState<LeadStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHubSpotOpen, setIsHubSpotOpen] = useState(false);

  // New Lead Form State
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadPhone, setNewLeadPhone] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadSource, setNewLeadSource] = useState('WhatsApp Status');
  const [newLeadStatus, setNewLeadStatus] = useState<LeadStatus>('Inquiry');
  const [newLeadValue, setNewLeadValue] = useState(listing.price || '');
  const [newLeadNotes, setNewLeadNotes] = useState('');

  // Save leads to localStorage whenever state changes
  const saveLeadsToStorage = (updatedLeads: CampaignLead[]) => {
    setLeads(updatedLeads);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(updatedLeads));
      } catch (e) {
        console.warn('Failed to save leads to storage:', e);
      }
    }
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim() || !newLeadPhone.trim()) return;

    const newLead: CampaignLead = {
      id: `lead-${Date.now()}`,
      campaignId: listing.id,
      listingTitle: listing.headline || listing.title,
      itemCode: listing.itemCode || null,
      clientName: newLeadName.trim(),
      clientPhone: newLeadPhone.trim(),
      clientEmail: newLeadEmail.trim() || undefined,
      sourcePlatform: newLeadSource,
      status: newLeadStatus,
      estimatedValue: newLeadValue.trim() || listing.price || '₦0',
      notes: newLeadNotes.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    saveLeadsToStorage([newLead, ...leads]);

    // Reset Form
    setNewLeadName('');
    setNewLeadPhone('');
    setNewLeadEmail('');
    setNewLeadNotes('');
    setIsAddModalOpen(false);
  };

  const handleUpdateStatus = (leadId: string, newStatus: LeadStatus) => {
    const updated = leads.map((lead) =>
      lead.id === leadId ? { ...lead, status: newStatus } : lead
    );
    saveLeadsToStorage(updated);
  };

  const handleDeleteLead = (leadId: string) => {
    if (confirm('Are you sure you want to remove this lead record?')) {
      const updated = leads.filter((lead) => lead.id !== leadId);
      saveLeadsToStorage(updated);
    }
  };

  const handleExportCSV = () => {
    if (leads.length === 0) return;
    const headers = ['Client Name', 'Phone', 'Email', 'Source Platform', 'Status', 'Estimated Value', 'Listing Title', 'Notes', 'Created At'];
    const rows = leads.map((l) => [
      `"${l.clientName}"`,
      `"${l.clientPhone}"`,
      `"${l.clientEmail || ''}"`,
      `"${l.sourcePlatform}"`,
      `"${l.status}"`,
      `"${l.estimatedValue || ''}"`,
      `"${l.listingTitle}"`,
      `"${l.notes || ''}"`,
      `"${new Date(l.createdAt).toLocaleDateString()}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Campaign_Leads_${listing.itemCode || 'Export'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Leads Calculation
  const filteredLeads = leads.filter((lead) => {
    const matchesTab = activeTab === 'All' || lead.status === activeTab;
    const matchesSearch =
      searchQuery.trim() === '' ||
      lead.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.clientPhone.includes(searchQuery) ||
      (lead.notes && lead.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (lead.itemCode && lead.itemCode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  // Metrics Count
  const totalCount = leads.length;
  const inquiryCount = leads.filter((l) => l.status === 'Inquiry').length;
  const viewingCount = leads.filter((l) => l.status === 'Viewing').length;
  const negotiationCount = leads.filter((l) => l.status === 'Negotiation').length;
  const closedCount = leads.filter((l) => l.status === 'Closed').length;

  const getStatusBadgeStyle = (status: LeadStatus) => {
    switch (status) {
      case 'Inquiry':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'Viewing':
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30';
      case 'Negotiation':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'Closed':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'Lost':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-bold mb-2 border border-emerald-500/20">
            <Users className="w-3.5 h-3.5" />
            <span>Campaign Lead Tracker & CRM Pipeline</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            Buyer Lead Conversion Pipeline
            <Sparkles className="w-4 h-4 text-amber-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manually log, update, and track buyer inquiries, scheduled site inspections, and closed deals for &ldquo;{listing.headline || listing.title}&rdquo;.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsHubSpotOpen(true)}
            className="px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-bold text-xs rounded-xl border border-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>HubSpot Sync</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Buyer Lead</span>
          </button>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
            Total Leads
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1 block">
            {totalCount}
          </span>
        </div>

        <div className="p-4 bg-amber-500/5 dark:bg-amber-500/10 rounded-2xl border border-amber-500/20">
          <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase tracking-wider block flex items-center gap-1">
            <Clock className="w-3 h-3" /> Inquiry
          </span>
          <span className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1 block">
            {inquiryCount}
          </span>
        </div>

        <div className="p-4 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
          <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block flex items-center gap-1">
            <Eye className="w-3 h-3" /> Viewing Scheduled
          </span>
          <span className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mt-1 block">
            {viewingCount}
          </span>
        </div>

        <div className="p-4 bg-purple-500/5 dark:bg-purple-500/10 rounded-2xl border border-purple-500/20">
          <span className="text-[10px] font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider block flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Negotiation
          </span>
          <span className="text-2xl font-black text-purple-700 dark:text-purple-300 mt-1 block">
            {negotiationCount}
          </span>
        </div>

        <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-2xl border border-emerald-500/20 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Deals Closed
          </span>
          <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-1 block">
            {closedCount}
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl overflow-x-auto">
          {(['All', 'Inquiry', 'Viewing', 'Negotiation', 'Closed', 'Lost'] as const).map((status) => {
            const count = status === 'All' ? totalCount : leads.filter((l) => l.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setActiveTab(status)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  activeTab === status
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span>{status}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                  activeTab === status ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search leads by name or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl p-8 bg-slate-50/50 dark:bg-slate-950/20">
          <UserPlus className="w-10 h-10 text-slate-400 mx-auto mb-3 opacity-60" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No Campaign Leads Found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery ? 'No leads matched your search query.' : 'Log inquiries received from WhatsApp, Instagram DMs, or phone calls to start tracking conversions.'}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Log New Lead
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
            >
              {/* Lead Info */}
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {lead.clientName}
                  </h4>

                  {/* Status Indicator Badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${getStatusBadgeStyle(
                      lead.status
                    )}`}
                  >
                    ● {lead.status}
                  </span>

                  {/* Source Platform Badge */}
                  <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[10px] font-bold">
                    {lead.sourcePlatform}
                  </span>

                  {lead.itemCode && (
                    <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-extrabold">
                      [{lead.itemCode}]
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-mono font-medium">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {lead.clientPhone}
                  </span>
                  {lead.clientEmail && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400" />
                      {lead.clientEmail}
                    </span>
                  )}
                  {lead.estimatedValue && (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                      <DollarSign className="w-3 h-3" />
                      Valuation: {lead.estimatedValue}
                    </span>
                  )}
                </div>

                {lead.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 italic mt-1">
                    &ldquo;{lead.notes}&rdquo;
                  </p>
                )}
              </div>

              {/* Status Indicator Changer & Quick Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {/* Status Quick-Change Selector */}
                <select
                  value={lead.status}
                  onChange={(e) => handleUpdateStatus(lead.id, e.target.value as LeadStatus)}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="Inquiry">Status: Inquiry</option>
                  <option value="Viewing">Status: Viewing</option>
                  <option value="Negotiation">Status: Negotiation</option>
                  <option value="Closed">Status: Closed</option>
                  <option value="Lost">Status: Lost</option>
                </select>

                {/* WhatsApp Chat Button */}
                <a
                  href={`https://wa.me/${lead.clientPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
                    lead.clientName
                  )},%20thank%20you%20for%20your%20interest%20in%20${encodeURIComponent(lead.listingTitle)}.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 rounded-xl transition-colors"
                  title="Direct WhatsApp Message"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>

                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteLead(lead.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                  title="Delete Lead"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Lead Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                      Log New Campaign Lead
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Record a new buyer inquiry or inspection request.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleAddLead} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Client Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    placeholder="e.g. Chief Adebayo Ogundele"
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Client Phone / WhatsApp *
                    </label>
                    <input
                      type="text"
                      required
                      value={newLeadPhone}
                      onChange={(e) => setNewLeadPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={newLeadEmail}
                      onChange={(e) => setNewLeadEmail(e.target.value)}
                      placeholder="client@gmail.com"
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Source Channel
                    </label>
                    <select
                      value={newLeadSource}
                      onChange={(e) => setNewLeadSource(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                    >
                      <option value="WhatsApp Status">WhatsApp Status</option>
                      <option value="Instagram DM">Instagram DM</option>
                      <option value="LinkedIn Direct">LinkedIn Direct</option>
                      <option value="Facebook Direct">Facebook Direct</option>
                      <option value="Phone Call / Walk-in">Phone Call / Walk-in</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Initial Status Indicator
                    </label>
                    <select
                      value={newLeadStatus}
                      onChange={(e) => setNewLeadStatus(e.target.value as LeadStatus)}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                    >
                      <option value="Inquiry">Inquiry</option>
                      <option value="Viewing">Viewing</option>
                      <option value="Negotiation">Negotiation</option>
                      <option value="Closed">Closed</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Estimated Deal Value
                  </label>
                  <input
                    type="text"
                    value={newLeadValue}
                    onChange={(e) => setNewLeadValue(e.target.value)}
                    placeholder="e.g. ₦45,000,000"
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Notes / Next Action Cues
                  </label>
                  <textarea
                    rows={2}
                    value={newLeadNotes}
                    onChange={(e) => setNewLeadNotes(e.target.value)}
                    placeholder="e.g. Client requested site inspection on Saturday 11am..."
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    Save Buyer Lead
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HubSpot CRM Direct Integration Modal */}
      <HubSpotSyncModal
        isOpen={isHubSpotOpen}
        onClose={() => setIsHubSpotOpen(false)}
        leads={leads}
      />
    </div>
  );
};
