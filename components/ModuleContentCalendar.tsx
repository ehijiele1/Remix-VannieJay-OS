'use client';

import React, { useState, useEffect } from 'react';
import { PropertyListing, ScheduledPost, TargetPlatform } from '@/lib/types';
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Share2,
  CheckCircle,
  Clock,
  Sparkles,
  Download,
  Filter,
  Building,
  Tag
} from 'lucide-react';

interface ModuleContentCalendarProps {
  listing: PropertyListing;
  onOpenPublisherModal: () => void;
}

const STORAGE_KEY = 'vanniejay_scheduled_posts';

export const ModuleContentCalendar: React.FC<ModuleContentCalendarProps> = ({
  listing,
  onOpenPublisherModal,
}) => {
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>(() => {
    try {
      if (typeof window === 'undefined') return [];
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      } else {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        const in3Days = new Date(today);
        in3Days.setDate(today.getDate() + 3);

        const initial: ScheduledPost[] = [
          {
            id: 'sample-01',
            propertyTitle: listing.headline || listing.title,
            headline: listing.headline || listing.title,
            itemCode: listing.itemCode,
            scheduledDate: today.toISOString().split('T')[0],
            scheduledTime: '09:00',
            platform: 'LinkedIn',
            status: 'Published',
            captionExcerpt: listing.description.substring(0, 90) + '...'
          },
          {
            id: 'sample-02',
            propertyTitle: listing.headline || listing.title,
            headline: listing.headline || listing.title,
            itemCode: listing.itemCode,
            scheduledDate: tomorrow.toISOString().split('T')[0],
            scheduledTime: '12:30',
            platform: 'Instagram',
            status: 'Scheduled',
            captionExcerpt: 'Luxury 3-Bed Duplex in Prime Secured Corridor. Swipe left for details!'
          },
          {
            id: 'sample-03',
            propertyTitle: listing.headline || listing.title,
            headline: listing.headline || listing.title,
            itemCode: listing.itemCode,
            scheduledDate: in3Days.toISOString().split('T')[0],
            scheduledTime: '17:00',
            platform: 'WhatsApp Status',
            status: 'Scheduled',
            captionExcerpt: 'Distress sale opportunity! DM now for instant inspection booking.'
          }
        ];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
    } catch (e) {
      console.warn('Could not read scheduled posts:', e);
      return [];
    }
  });

  const [platformFilter, setPlatformFilter] = useState<TargetPlatform | 'All'>('All');
  const [newPostDate, setNewPostDate] = useState<string>(() => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    return tmr.toISOString().split('T')[0];
  });
  const [newPostTime, setNewPostTime] = useState<string>('10:00');
  const [newPostPlatform, setNewPostPlatform] = useState<TargetPlatform>('LinkedIn');
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  const savePostsToStorage = (posts: ScheduledPost[]) => {
    setScheduledPosts(posts);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (e) {
      console.warn('Could not save scheduled posts:', e);
    }
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostDate) return;

    const newPost: ScheduledPost = {
      id: 'post-' + Date.now(),
      propertyTitle: listing.title,
      headline: listing.headline || listing.title,
      itemCode: listing.itemCode,
      scheduledDate: newPostDate,
      scheduledTime: newPostTime,
      platform: newPostPlatform,
      status: 'Scheduled',
      captionExcerpt: listing.description.substring(0, 100) + '...'
    };

    const updated = [newPost, ...scheduledPosts];
    savePostsToStorage(updated);
    setShowScheduleForm(false);
  };

  const handleDeletePost = (id: string) => {
    const updated = scheduledPosts.filter((p) => p.id !== id);
    savePostsToStorage(updated);
  };

  const handleToggleStatus = (id: string) => {
    const updated = scheduledPosts.map((p) => {
      if (p.id === id) {
        const nextStatus: 'Scheduled' | 'Published' | 'Draft' =
          p.status === 'Scheduled' ? 'Published' : p.status === 'Published' ? 'Draft' : 'Scheduled';
        return { ...p, status: nextStatus };
      }
      return p;
    });
    savePostsToStorage(updated);
  };

  const filteredPosts = scheduledPosts.filter((post) => {
    if (platformFilter === 'All') return true;
    return post.platform === platformFilter;
  });

  const handleExportCSV = () => {
    const headers = 'ID,Date,Time,Platform,Headline,ItemCode,Status\n';
    const rows = scheduledPosts
      .map((p) => `"${p.id}","${p.scheduledDate}","${p.scheduledTime}","${p.platform}","${p.headline}","${p.itemCode || ''}","${p.status}"`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VannieJay_Content_Calendar_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:p-8 rounded-3xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold mb-3">
            <CalendarIcon className="w-3.5 h-3.5" />
            Social Marketing Campaign Schedule
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            Property Content Calendar & Timeline
            <Sparkles className="w-5 h-5 text-amber-500" />
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            Plan, organize, and track scheduled social media broadcasts across LinkedIn, Instagram, Facebook, and WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 border border-slate-300 dark:border-slate-700"
          >
            <Download className="w-4 h-4 text-indigo-500" />
            Export CSV
          </button>

          <button
            onClick={onOpenPublisherModal}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            Auto-Publish Webhook
          </button>

          <button
            onClick={() => setShowScheduleForm(!showScheduleForm)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Schedule New Post
          </button>
        </div>
      </div>

      {/* Schedule Form Modal / Drawer */}
      {showScheduleForm && (
        <form
          onSubmit={handleAddPost}
          className="bg-indigo-950/40 border border-indigo-500/30 p-6 rounded-3xl shadow-xl text-white space-y-4 animate-in slide-in-from-top-2 duration-200"
        >
          <h3 className="text-sm font-extrabold flex items-center gap-2 text-indigo-300 uppercase tracking-wider">
            <CalendarIcon className="w-4 h-4" /> Schedule Broadcast Event
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Target Date</label>
              <input
                type="date"
                value={newPostDate}
                onChange={(e) => setNewPostDate(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Target Time</label>
              <input
                type="time"
                value={newPostTime}
                onChange={(e) => setNewPostTime(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Platform Channel</label>
              <select
                value={newPostPlatform}
                onChange={(e) => setNewPostPlatform(e.target.value as TargetPlatform)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="WhatsApp Status">WhatsApp Status</option>
                <option value="All Platforms">All Platforms</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowScheduleForm(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold rounded-xl text-white shadow-md"
            >
              Confirm Schedule
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-2 shrink-0">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {(['All', 'LinkedIn', 'Instagram', 'Facebook', 'WhatsApp Status'] as const).map((pf) => (
            <button
              key={pf}
              onClick={() => setPlatformFilter(pf)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                platformFilter === pf
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {pf}
            </button>
          ))}
        </div>

        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
          Showing {filteredPosts.length} post{filteredPosts.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Timeline Scheduled Cards */}
      {filteredPosts.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
          <CalendarIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No scheduled posts found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Click &ldquo;Schedule New Post&rdquo; to add a campaign publish slot.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${
                      post.platform === 'LinkedIn'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                        : post.platform === 'Instagram'
                        ? 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20'
                        : post.platform === 'Facebook'
                        ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    }`}
                  >
                    {post.platform}
                  </span>

                  <button
                    onClick={() => handleToggleStatus(post.id)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 ${
                      post.status === 'Published'
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        : post.status === 'Scheduled'
                        ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {post.status === 'Published' ? (
                      <CheckCircle className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {post.status}
                  </button>
                </div>

                <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 line-clamp-1 mb-1">
                  {post.headline}
                </h4>

                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                  {post.captionExcerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <CalendarIcon className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{post.scheduledDate}</span>
                  <span>@ {post.scheduledTime}</span>
                </div>

                <div className="flex items-center gap-1">
                  {post.itemCode && (
                    <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-mono rounded text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" /> {post.itemCode}
                    </span>
                  )}
                  <button
                    onClick={() => handleDeletePost(post.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
