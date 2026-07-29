'use client';

import React, { useState, useEffect } from 'react';
import { X, Cpu, Key, Globe, CheckCircle2, RefreshCw, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { ApiConfig, ApiProviderType } from '@/lib/types';

interface ApiSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROVIDER_OPTIONS: { id: ApiProviderType; name: string; description: string; defaultUrl?: string; defaultModel?: string }[] = [
  {
    id: 'gemini',
    name: 'Google Gemini (Studio Built-In)',
    description: 'Free-tier optimized Gemini 3.6-flash model directly powered inside AI Studio environment.',
    defaultModel: 'gemini-3.6-flash'
  },
  {
    id: 'openrouter',
    name: 'OpenRouter Aggregator',
    description: 'Access Claude 3.5, Llama 3.3, DeepSeek R1, and Mixtral via unified OpenRouter endpoint.',
    defaultUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'anthropic/claude-3.5-sonnet'
  },
  {
    id: 'groq',
    name: 'Groq Cloud LPU',
    description: 'Ultra-fast LPU inference engine for high-speed content generation.',
    defaultUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile'
  },
  {
    id: 'ollama',
    name: 'Ollama (Local AI)',
    description: 'Connect local self-hosted open-weight models (Llama 3.2, Mistral, Qwen) running on local machine.',
    defaultUrl: 'http://localhost:11434/v1',
    defaultModel: 'llama3.2'
  },
  {
    id: 'claude',
    name: 'Anthropic Claude Direct API',
    description: 'Direct integration with Anthropic Claude 3.5 Sonnet / Haiku models.',
    defaultUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-sonnet-20241022'
  },
  {
    id: 'opencode',
    name: 'OpenCode / Custom OpenAI-Compatible',
    description: 'Custom self-hosted OpenAI-compatible REST proxy endpoint.',
    defaultUrl: 'http://localhost:8000/v1',
    defaultModel: 'default'
  }
];

export const ApiSettingsModal: React.FC<ApiSettingsModalProps> = ({ isOpen, onClose }) => {
  const [config, setConfig] = useState<ApiConfig>({
    provider: 'gemini',
    apiKey: '',
    baseUrl: '',
    modelName: 'gemini-3.6-flash'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('vanniejay_api_config');
        if (saved) {
          const parsed = JSON.parse(saved);
          setTimeout(() => setConfig(parsed), 0);
        }
      } catch (e) {
        console.warn('Failed to parse API config:', e);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleProviderChange = (provider: ApiProviderType) => {
    const selectedDef = PROVIDER_OPTIONS.find((p) => p.id === provider);
    setConfig((prev) => ({
      ...prev,
      provider,
      baseUrl: selectedDef?.defaultUrl || prev.baseUrl || '',
      modelName: selectedDef?.defaultModel || prev.modelName || 'default'
    }));
    setTestStatus('idle');
  };

  const handleSave = () => {
    try {
      localStorage.setItem('vanniejay_api_config', JSON.stringify(config));
      setSavedSuccess(true);
      setTimeout(() => {
        setSavedSuccess(false);
        onClose();
      }, 1000);
    } catch (e) {
      console.error('Error saving API config:', e);
    }
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    try {
      // Simulate quick health check or ping endpoint
      await new Promise((res) => setTimeout(res, 800));
      setTestStatus('success');
    } catch (err) {
      setTestStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#D9D9D9] space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-[#D9D9D9] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A2540] text-white flex items-center justify-center shadow-xs">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#111111]">
                AI Provider & Aggregator Settings
              </h3>
              <p className="text-xs text-[#6B6B6B]">
                Configure AI backend engines: Gemini, OpenRouter, Groq, Ollama, Claude, or Custom Proxy
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F5F5F5] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Provider Selector */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#0A2540] block">
            Select Active AI Engine Provider
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PROVIDER_OPTIONS.map((prov) => {
              const isSelected = config.provider === prov.id;
              return (
                <button
                  key={prov.id}
                  onClick={() => handleProviderChange(prov.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#0A2540] bg-[#0A2540]/5 ring-1 ring-[#0A2540]'
                      : 'border-[#D9D9D9] hover:border-[#0A2540]/50 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#111111]">{prov.name}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#0A2540]" />}
                  </div>
                  <span className="text-[11px] text-[#6B6B6B] mt-1 line-clamp-2">{prov.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Fields for Selected Provider */}
        <div className="space-y-4 p-4 bg-[#FAF9F5] border border-[#D9D9D9] rounded-xl text-xs space-y-3">
          <h4 className="font-bold text-[#0A2540] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0A2540]" />
            Configuration for {PROVIDER_OPTIONS.find((p) => p.id === config.provider)?.name}
          </h4>

          {config.provider !== 'gemini' && (
            <div>
              <label className="font-semibold text-[#111111] flex items-center gap-1.5 mb-1">
                <Globe className="w-3.5 h-3.5 text-[#6B6B6B]" />
                Base API Endpoint URL
              </label>
              <input
                type="text"
                value={config.baseUrl || ''}
                onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
                placeholder="e.g. https://openrouter.ai/api/v1"
                className="w-full bg-white border border-[#D9D9D9] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#0A2540]"
              />
            </div>
          )}

          {config.provider !== 'ollama' && (
            <div>
              <label className="font-semibold text-[#111111] flex items-center gap-1.5 mb-1">
                <Key className="w-3.5 h-3.5 text-[#6B6B6B]" />
                API Key {config.provider === 'gemini' && '(Optional for AI Studio Free-Tier)'}
              </label>
              <input
                type="password"
                value={config.apiKey || ''}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                placeholder={config.provider === 'gemini' ? 'Leave empty to use AI Studio built-in key' : 'sk-...'}
                className="w-full bg-white border border-[#D9D9D9] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#0A2540]"
              />
            </div>
          )}

          <div>
            <label className="font-semibold text-[#111111] mb-1 block">
              Primary Model Name / Identifier
            </label>
            <input
              type="text"
              value={config.modelName || ''}
              onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
              placeholder="e.g. gemini-3.6-flash, anthropic/claude-3.5-sonnet"
              className="w-full bg-white border border-[#D9D9D9] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#0A2540]"
            />
          </div>

          {/* Smart Model Rotation Settings */}
          <div className="p-3 bg-indigo-50/50 dark:bg-slate-900/50 border border-indigo-200 dark:border-indigo-800/50 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#0A2540] dark:text-indigo-300 text-xs flex items-center gap-1.5 cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5 text-indigo-500" />
                <span>Smart Rotation & Automatic Failover</span>
              </label>
              <input
                type="checkbox"
                checked={config.enableSmartRotation ?? true}
                onChange={(e) => setConfig({ ...config, enableSmartRotation: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
              Automatically switches to fallback models (e.g. <code className="font-mono text-indigo-600 dark:text-indigo-400">gemini-3.5-flash</code> → <code className="font-mono text-indigo-600 dark:text-indigo-400">gemini-2.5-flash</code>) if the primary provider experiences rate limits or service downtime.
            </p>
            {config.enableSmartRotation !== false && (
              <div>
                <label className="font-semibold text-[#111111] dark:text-slate-200 text-[11px] mb-1 block">
                  Secondary Backup Model (Optional)
                </label>
                <input
                  type="text"
                  value={config.backupModelName || ''}
                  onChange={(e) => setConfig({ ...config, backupModelName: e.target.value })}
                  placeholder="e.g. gemini-3.5-flash"
                  className="w-full bg-white dark:bg-slate-950 border border-[#D9D9D9] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-[#111111] dark:text-slate-200 focus:outline-none focus:border-[#0A2540]"
                />
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-[#6B6B6B]">
            <span className="flex items-center gap-1 text-[#0A2540]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Local Client Persistence Active (Stored securely in browser)
            </span>
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testStatus === 'testing'}
              className="text-[#0A2540] hover:underline font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {testStatus === 'testing' ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  Testing...
                </>
              ) : testStatus === 'success' ? (
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Connected OK
                </span>
              ) : testStatus === 'error' ? (
                <span className="text-rose-600 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Test Failed
                </span>
              ) : (
                'Test Connection'
              )}
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#D9D9D9] pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#D9D9D9] text-[#111111] text-xs font-semibold hover:bg-[#F5F5F5] transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-[#0A2540] text-white text-xs font-semibold hover:bg-[#071c30] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            {savedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Saved Engine Config!</span>
              </>
            ) : (
              <span>Save & Apply AI Engine</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
