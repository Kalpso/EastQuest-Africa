import React, { useState, useEffect } from 'react';
import { Gift, Heart, MessageCircle, Flag } from 'lucide-react';
import { useApp, LeaderboardRow } from '../context/AppContext.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { LEVEL_THRESHOLDS } from '../shared/utils.ts';

export const LeaderboardPage: React.FC = () => {
  const { data, apiFetch } = useApp();
  const [scope, setScope] = useState<'global' | 'country' | 'monthly' | 'friends'>('global');
  const [country, setCountry] = useState<string>('KE');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);

  useEffect(() => {
    apiFetch(`/api/leaderboard?scope=${scope}&country=${country}`)
      .then((res) => setRows(res.rows || []))
      .catch(() => {});
  }, [scope, country, apiFetch, data?.leaderboard]);

  if (!data) return null;
  const displayRows = rows.length > 0 ? rows : data.leaderboard;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-stamp text-xs text-[#D4A33A]">
            VERIFIED STAMPS ONLY · ANTI-GAMING AUDITED
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1 text-[#F3EFE4]">
            Explorer Leaderboards
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-1 rounded-xl bg-[#1E211B] border border-white/10">
            {(['global', 'country', 'monthly', 'friends'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition ${
                  scope === s ? 'bg-[#2A2E26] text-[#F3EFE4] shadow-sm' : 'text-[#B4B0A4] hover:text-[#F3EFE4]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          {scope === 'country' && (
            <select
              aria-label="Filter leaderboard by country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="px-3 py-2 rounded-lg border border-white/15 text-xs font-stamp bg-[#1B1E18] text-[#F3EFE4]"
            >
              {['KE', 'TZ', 'UG', 'RW', 'BI', 'SS'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs font-stamp text-[#B4B0A4]">
              <th className="py-3.5 px-4">Rank</th>
              <th className="py-3.5 px-4">Explorer</th>
              <th className="py-3.5 px-4">Rank Tier</th>
              <th className="py-3.5 px-4">Countries</th>
              <th className="py-3.5 px-4">Parks</th>
              <th className="py-3.5 px-4">Wildlife</th>
              <th className="py-3.5 px-4">Community</th>
              <th className="py-3.5 px-4 text-right">Verified XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {displayRows.map((row) => (
              <tr
                key={row.userId}
                className={row.userId === data.currentUser.id ? 'bg-[#23261F] font-semibold' : ''}
              >
                <td className="py-3.5 px-4 font-stamp tabular-nums text-[#F3EFE4]">#{row.rank}</td>
                <td className="py-3.5 px-4">
                  <div className="text-[#F3EFE4]">{row.name}</div>
                  <div className="text-xs text-[#9A968A]">@{row.handle}</div>
                </td>
                <td className="py-3.5 px-4 text-xs font-stamp text-[#D4A33A]">{row.level}</td>
                <td className="py-3.5 px-4 font-stamp tabular-nums text-[#C8C5BA]">{row.countriesVisited}</td>
                <td className="py-3.5 px-4 font-stamp tabular-nums text-[#C8C5BA]">{row.parksExplored}</td>
                <td className="py-3.5 px-4 font-stamp tabular-nums text-[#C8C5BA]">{row.wildlifeSpotted}</td>
                <td className="py-3.5 px-4 font-stamp tabular-nums text-[#C8C5BA]">{row.communityDone}</td>
                <td className="py-3.5 px-4 font-stamp tabular-nums text-right text-[#D4A33A]">
                  {row.xp.toLocaleString()} XP
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const RewardsPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast } = useApp();
  if (!data) return null;

  const passport = data.passport;
  const userTierIdx = LEVEL_THRESHOLDS.findIndex((l) => l.name === (passport?.level || 'Explorer'));

  const handleRedeem = async (rewardId: string) => {
    try {
      const res = await apiFetch('/api/rewards/redeem', {
        method: 'POST',
        body: JSON.stringify({ rewardId }),
      });
      await refresh();
      showToast(`Coupon created: ${res.coupon.code}`);
    } catch (err: any) {
      showToast(err.message);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          LEVEL PERKS & PARTNER COUPONS · {passport?.level} ({passport?.xp} XP)
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1 text-[#F3EFE4]">
          Explorer Rewards
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.rewards.map((rw) => {
          const reqIdx = LEVEL_THRESHOLDS.findIndex((l) => l.name === rw.requiredLevel);
          const unlocked = userTierIdx >= reqIdx && (passport?.xp ?? 0) >= rw.xpCost;
          return (
            <div
              key={rw.id}
              className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between text-xs font-stamp text-[#D4A33A]">
                  <span>{rw.requiredLevel}+ · {rw.xpCost} XP THRESHOLD</span>
                  <span>{rw.discountText}</span>
                </div>
                <h2 className="font-editorial text-xl font-bold mt-2 text-[#F3EFE4]">{rw.title}</h2>
                <p className="text-xs text-[#B4B0A4] mt-1.5">{rw.description}</p>
                <p className="text-xs font-medium mt-2 text-[#C8C5BA]">Partner: {rw.partner}</p>
              </div>
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => handleRedeem(rw.id)}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {unlocked ? 'Redeem Partner Coupon' : `Requires ${rw.requiredLevel} (${rw.xpCost} XP)`}
              </button>
            </div>
          );
        })}
      </div>

      {data.coupons.length > 0 && (
        <section className="rounded-2xl bg-[#181A15] border border-[#D4A33A]/40 p-6 space-y-3">
          <h2 className="font-editorial text-xl font-bold inline-flex items-center gap-2 text-[#F3EFE4]">
            <Gift className="w-5 h-5 text-[#D4A33A]" /> Your Active Partner Coupons
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.coupons.map((c) => {
              const rw = data.rewards.find((r) => r.id === c.rewardId);
              return (
                <div key={c.id} className="p-4 rounded-xl bg-[#1B1E18] border border-white/10">
                  <div className="font-stamp text-lg font-bold text-[#D4A33A]">{c.code}</div>
                  <div className="text-xs font-semibold mt-1 text-[#F3EFE4]">{rw?.title}</div>
                  <div className="text-[11px] font-stamp text-[#9A968A] mt-1">
                    Partner Approved · Expires {new Date(c.expiresAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export const JournalPage: React.FC = () => {
  const { data, apiFetch, refresh, showToast } = useApp();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [countryCode, setCountryCode] = useState<'KE' | 'TZ' | 'UG' | 'RW' | 'BI' | 'SS'>('KE');
  const [destinationName, setDestinationName] = useState('Maasai Mara');
  const [type, setType] = useState<'JOURNAL' | 'SPOTTED'>('JOURNAL');
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  if (!data) return null;

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/social/posts', {
        method: 'POST',
        body: JSON.stringify({ title, body, countryCode, destinationName, type }),
      });
      setTitle('');
      setBody('');
      await refresh();
      showToast('Field journal published');
    } catch (err: any) {
      showToast(err.message);
    }
  };

  const handleLike = async (id: string) => {
    await apiFetch(`/api/social/posts/${id}/like`, { method: 'POST' });
    await refresh();
  };

  const handleComment = async (id: string) => {
    const text = commentText[id]?.trim();
    if (!text) return;
    await apiFetch(`/api/social/posts/${id}/comment`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    setCommentText((prev) => ({ ...prev, [id]: '' }));
    await refresh();
  };

  const handleFlag = async (id: string) => {
    await apiFetch(`/api/social/posts/${id}/flag`, { method: 'POST' });
    showToast('Post flagged for steward moderation');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="font-stamp text-xs text-[#D4A33A]">
          FIELD JOURNALS & SPOTTED BY TRAVELERS
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold mt-1 text-[#F3EFE4]">
          Traveler Journals
        </h1>
      </div>

      <form onSubmit={handleCreatePost} className="rounded-2xl bg-[#1B1E18] border border-white/10 p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            aria-label="Journal entry type"
            value={type}
            onChange={(e) => setType(e.target.value as any)}
            className="px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
          >
            <option value="JOURNAL">Trip Journal</option>
            <option value="SPOTTED">Spotted by Travelers</option>
          </select>
          <select
            aria-label="Journal country"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value as any)}
            className="px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
          >
            <option value="KE">Kenya</option>
            <option value="TZ">Tanzania</option>
            <option value="UG">Uganda</option>
            <option value="RW">Rwanda</option>
            <option value="BI">Burundi</option>
            <option value="SS">South Sudan</option>
          </select>
          <input
            type="text"
            required
            value={destinationName}
            onChange={(e) => setDestinationName(e.target.value)}
            placeholder="Destination"
            className="px-3 py-2 rounded-lg border border-white/15 text-xs bg-[#1E211B] text-[#F3EFE4]"
          />
        </div>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Entry headline..."
          className="w-full px-3 py-2 rounded-lg border border-white/15 text-sm bg-[#1E211B] text-[#F3EFE4]"
        />
        <textarea
          required
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Share trail notes, wildlife ethics reflections, or camp tips..."
          className="w-full px-3 py-2 rounded-lg border border-white/15 text-sm bg-[#1E211B] text-[#F3EFE4]"
        />
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-semibold cursor-pointer">
          Publish Journal Entry
        </button>
      </form>

      <div className="space-y-5">
        {data.posts.map((post) => (
          <article key={post.id} className="rounded-2xl bg-[#1B1E18] border border-white/10 overflow-hidden">
            {post.imageUrl && (
              <div className="relative h-56 overflow-hidden">
                <ResilientImage
                  src={post.imageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1B1E18] via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-xs font-stamp text-[#D4A33A]">
                  <span>{post.destinationName} · {post.countryCode}</span>
                  <span>{post.type}</span>
                </div>
              </div>
            )}

            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#B4B0A4]">
                <span>
                  <strong className="text-[#F3EFE4]">{post.userName}</strong> (@{post.userHandle})
                  <span aria-hidden="true"> · </span>
                  {post.type}
                  <span aria-hidden="true"> · </span>
                  {post.destinationName} ({post.countryCode})
                </span>
                <button type="button" onClick={() => handleFlag(post.id)} className="text-xs inline-flex items-center gap-1 hover:text-[#E06D53] cursor-pointer">
                  <Flag className="w-3 h-3" /> Report
                </button>
              </div>
              <h2 className="font-editorial text-2xl font-bold text-[#F3EFE4]">{post.title}</h2>
              <p className="text-sm text-[#B4B0A4] leading-relaxed">{post.body}</p>

              <div className="pt-2 flex items-center gap-4 text-xs text-[#C8C5BA]">
                <button type="button" onClick={() => handleLike(post.id)} className="inline-flex items-center gap-1.5 font-medium cursor-pointer hover:text-[#F3EFE4]">
                  <Heart className="w-4 h-4 text-[#E06D53]" /> <span className="tabular-nums">{post.likes}</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-[#B4B0A4]">
                  <MessageCircle className="w-4 h-4" /> <span className="tabular-nums">{post.comments.length}</span> comments
                </span>
              </div>

              {post.comments.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-xs text-[#C8C5BA]">
                      <strong className="text-[#F3EFE4]">{c.userName}:</strong> {c.text}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={commentText[post.id] || ''}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-white/15 text-xs bg-[#151713] text-[#F3EFE4]"
                />
                <button
                  type="button"
                  onClick={() => handleComment(post.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#245943] text-white text-xs font-medium cursor-pointer"
                >
                  Reply
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
