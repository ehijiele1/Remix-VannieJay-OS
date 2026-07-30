'use client';

import React from 'react';
import { X, Keyboard, Command, Sparkles } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Ctrl + G / Cmd + G', label: 'Trigger AI Marketing Asset Generation', category: 'Actions' },
    { key: 'Ctrl + S / Cmd + S', label: 'Save Active Workspace Property to Vault', category: 'Actions' },
    { key: 'Alt + 1 / Cmd + 1', label: 'Switch to Module 1: Property Input & eFlier Vault', category: 'Navigation' },
    { key: 'Alt + 2 / Cmd + 2', label: 'Switch to Module 2: Picture Overlay Studio', category: 'Navigation' },
    { key: 'Alt + 3 / Cmd + 3', label: 'Switch to Module 3: Video Reel Studio', category: 'Navigation' },
    { key: 'Alt + 4 / Cmd + 4', label: 'Switch to Module 4: Caption Suite & Hashtags', category: 'Navigation' },
    { key: 'Shift + ?', label: 'Toggle Keyboard Shortcuts Modal', category: 'Help' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D9D9D9] space-y-6">
        <div className="flex items-start justify-between border-b border-[#D9D9D9] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A2540] text-white flex items-center justify-center shadow-xs">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#111111]">
                Global Keyboard Shortcuts
              </h3>
              <p className="text-xs text-[#6B6B6B]">
                Accelerate workflow with studio hotkeys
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

        <div className="space-y-3">
          {shortcuts.map((sc, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-[#FAF9F5] border border-[#D9D9D9] rounded-xl text-xs"
            >
              <span className="font-medium text-[#111111] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#0A2540]" />
                {sc.label}
              </span>
              <kbd className="bg-white border border-[#D9D9D9] text-[#0A2540] font-mono font-bold text-[11px] px-2.5 py-1 rounded-lg shadow-2xs">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#D9D9D9] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#0A2540] text-white text-xs font-semibold hover:bg-[#071c30] transition-all cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
