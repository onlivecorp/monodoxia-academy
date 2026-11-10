import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalized, getLocalizedArray, translateStatus, translateTitle, translatePrice } from '../i18n/localize';
import { useApp } from '../context/AppContext';

export default function Community() {
  const { t, currentLang, defaultLang } = useLanguage();
  const {
    communityTopics,
    likeTopic,
    isTopicLiked,
    openTopicDetail,
    setNewTopicModalOpen,
    homeContent,
    currentUser,
    setAuthModalOpen,
    setAuthModalTab,
    showToast,
    openApplication,
    applicationsList,
    canPostBlog
  } = useApp();
  const community = homeContent?.community || {};

  const userCommunityApp = currentUser
    ? applicationsList.find(a => a.userId === currentUser.id && (a.targetType === 'community' || a.targetType === 'forum') && !a.archived)
    : null;

  const handleOpenNewTopic = () => {
    if (!currentUser) {
      setAuthModalTab('login');
      setAuthModalOpen(true);
      showToast(t('blog_login_required') || 'Bloqda məqalə yazmaq üçün daxil olun.', 'warning');
      return;
    }
    if (!canPostBlog(currentUser)) {
      showToast('Yalnız Super Admin, Moderator və Məzmun Redaktorları bloqda post paylaşa bilər.', 'warning');
      return;
    }
    setNewTopicModalOpen(true);
  };

  // İcma Səhifəsinin Üst Bəndləri (Hero Badges) & Bullets
  const heroBadge1Text = getLocalized(community, 'heroBadge1Text', currentLang, defaultLang) || community.heroBadge1Text;
  const heroBadge2Text = getLocalized(community, 'heroBadge2Text', currentLang, defaultLang) || community.heroBadge2Text;
  const heroBadge3Text = getLocalized(community, 'heroBadge3Text', currentLang, defaultLang) || community.heroBadge3Text;

  const rawBullets = getLocalizedArray(community, 'bullets', currentLang, defaultLang) || community.bullets || [];
  const cleanBullets = (Array.isArray(rawBullets) ? rawBullets : [])
    .map(b => (typeof b === 'string' ? b.trim() : (b?.text || '').trim()))
    .filter(Boolean);

  const heroBadges = [
    {
      icon: community.heroBadge1Icon || 'verified_user',
      text: heroBadge1Text || cleanBullets[0] || 'Təhlükəsiz Məkan'
    },
    {
      icon: community.heroBadge2Icon || 'psychology',
      text: heroBadge2Text || cleanBullets[1] || 'Fəlsəfi Dialoq'
    },
    {
      icon: community.heroBadge3Icon || 'forum',
      text: heroBadge3Text || cleanBullets[2] || 'Aktiv Müzakirələr'
    }
  ].filter(b => b.text && String(b.text).trim() !== '');

  const badgeText = getLocalized(community, 'badge', currentLang, defaultLang) || (community.badge !== undefined && community.badge !== null && String(community.badge).trim() !== '' ? community.badge : t('community_badge'));
  const titleText = getLocalized(community, 'title', currentLang, defaultLang) || (community.title !== undefined && community.title !== null && String(community.title).trim() !== '' ? community.title : t('community_title'));
  const descText = getLocalized(community, 'desc', currentLang, defaultLang) || (community.desc !== undefined && community.desc !== null && String(community.desc).trim() !== '' ? community.desc : t('community_desc'));

  const topicsList = communityTopics || [];

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-[#fbf9f5] border-b border-[#e2d9c8]/70" id="icma">
      {/* AMBIENT BACKGROUND GLOW */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div className="absolute top-1/2 -right-32 w-[38rem] h-[38rem] rounded-full bg-gradient-to-bl from-[#c5a059]/10 via-[#c5a059]/5 to-transparent blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-[#0a192f]/5 via-[#c5a059]/5 to-transparent blur-3xl" />
        <div 
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #070f1e 1px, transparent 0)`,
            backgroundSize: '36px 36px'
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* LEFT CONTENT */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#c5a059]/40 bg-white/70 backdrop-blur-md shadow-sm anim-badge">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9e782f]"></span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#775a19] tracking-[0.2em] uppercase font-sans">
                {badgeText}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] text-[#070f1e] font-serif font-medium tracking-tight leading-[1.2] anim-community-title">
              {titleText}
            </h2>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal anim-subtext">
              {descText}
            </p>

            {/* İCMA SƏHİFƏSİNİN ÜST BƏNDLƏRİ (HERO BADGES) */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              {heroBadges.map((badge, idx) => (
                <div
                  key={idx}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-sm border border-[#c5a059]/35 text-xs text-[#071326] font-medium shadow-sm hover:border-[#c5a059]/60 hover:bg-white transition-all"
                >
                  <span className="material-symbols-outlined text-[#775a19] text-[18px]">
                    {badge.icon}
                  </span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>

            {/* ƏLAVƏ XÜSUSİ BƏNDLƏR (ƏGƏR DAXİL EDİLİBSƏ) */}
            {cleanBullets.filter(b => !heroBadges.some(hb => hb.text.toLowerCase() === b.toLowerCase())).length > 0 && (
              <div className="space-y-2.5 pt-1">
                {cleanBullets
                  .filter(b => !heroBadges.some(hb => hb.text.toLowerCase() === b.toLowerCase()))
                  .map((b, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                      <div className="w-5 h-5 rounded-full bg-[#c5a059]/15 border border-[#c5a059]/35 text-[#775a19] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[13px]">check</span>
                      </div>
                      <span>{b}</span>
                    </div>
                  ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-3">
              <button
                onClick={handleOpenNewTopic}
                className="group relative inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#070f1e] hover:bg-[#112240] text-white text-xs font-semibold uppercase tracking-[0.16em] border border-[#c5a059]/40 shadow-lg shadow-[#070f1e]/20 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                <span>{getLocalized(community, 'newTopicBtnText', currentLang, defaultLang) || t('community_new_topic')}</span>
                <span className="material-symbols-outlined text-[16px] text-[#c5a059]">edit_note</span>
              </button>

              <button
                onClick={() => openApplication({
                  id: 'forum-vip',
                  title: t('community_vip_group_title') || 'VIP İntellektual Dialoq Qrupu',
                  price: t('common_free') || 'Pulsuz',
                  translations: {
                    az: { title: 'VIP İntellektual Dialoq Qrupu', price: 'Pulsuz' },
                    en: { title: 'VIP Intellectual Dialogue Group', price: 'Free' },
                    tr: { title: 'VIP Entelektüel Diyalog Grubu', price: 'Ücretsiz' },
                    ru: { title: 'VIP Группа интеллектуального диалога', price: 'Бесплатно' }
                  }
                }, 'community')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/70 hover:bg-[#c5a059]/10 text-[#070f1e] hover:text-[#775a19] text-xs font-semibold uppercase tracking-wider border border-[#c5a059]/60 hover:border-[#c5a059] shadow-sm backdrop-blur-sm hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#775a19]">group_add</span>
                <span>{userCommunityApp ? `${t('community_status_label') || 'İcma Statusu'}: ${translateStatus(userCommunityApp.status, currentLang)}` : (t('community_apply_btn') || 'İcmaya Müraciət Et')}</span>
              </button>
            </div>
          </div>

          {/* RIGHT TOPICS LIST */}
          <div className="lg:col-span-7 space-y-4">
            {topicsList.length > 0 ? (
              [...topicsList].sort((a, b) => {
                const aWeekly = Boolean(a.isWeekly || (typeof a.badge === 'string' && a.badge.includes('Həftənin Mövzusu')));
                const bWeekly = Boolean(b.isWeekly || (typeof b.badge === 'string' && b.badge.includes('Həftənin Mövzusu')));
                if (aWeekly !== bWeekly) return aWeekly ? -1 : 1;
                const aPin = Boolean(a.pinned || (typeof a.badge === 'string' && a.badge.includes('📌')));
                const bPin = Boolean(b.pinned || (typeof b.badge === 'string' && b.badge.includes('📌')));
                if (aPin === bPin) return 0;
                return aPin ? -1 : 1;
              }).map(topic => {
                const isWeekly = Boolean(topic.isWeekly || (typeof topic.badge === 'string' && topic.badge.includes('Həftənin Mövzusu')));
                const isLiked = isTopicLiked(topic.id);
                const commentsCount = (Array.isArray(topic.comments) ? topic.comments.length : 0) || topic.repliesCount || 0;
                return (
                  <div
                    key={topic.id}
                    onClick={() => openTopicDetail(topic)}
                    className={`group relative p-6 sm:p-7 rounded-2xl border transition-all duration-300 hover:-translate-y-1 overflow-hidden cursor-pointer ${
                      isWeekly
                        ? 'bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 border-[#c5a059] shadow-md shadow-[#c5a059]/10 hover:shadow-2xl hover:shadow-[#c5a059]/20'
                        : 'bg-white/85 hover:bg-white border-[#e2d9c8]/75 hover:border-[#c5a059]/70 shadow-sm hover:shadow-2xl hover:shadow-[#c5a059]/12'
                    }`}
                  >
                    {/* Top Ambient Shimmer */}
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c5a059] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2.5 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        {isWeekly && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#070f1e] text-[#e5c57d] border border-[#c5a059] flex items-center gap-1 shadow-sm">
                            <span className="material-symbols-outlined text-[13px] text-[#e5c57d]">star</span>
                            <span>{t('community_weekly_topic') || 'Həftənin Mövzusu'}</span>
                          </span>
                        )}
                        {topic.pinned && !isWeekly && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 border border-amber-300/40 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">push_pin</span>
                            <span>{t('community_pinned') || 'Sabit'}</span>
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#c5a059]/15 text-[#775a19] border border-[#c5a059]/30">
                          {getLocalized(topic, 'badge', currentLang, defaultLang) || topic.badge || (t('community_discussion') || 'İcma Müzakirəsi')}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{topic.time || topic.time_ago || (t('community_just_now') || 'İndicə')}</span>
                    </div>

                    <h4 className="font-serif text-xl sm:text-[1.3rem] font-semibold text-[#070f1e] group-hover:text-[#775a19] transition-colors leading-snug my-2.5">
                      "{getLocalized(topic, 'title', currentLang, defaultLang) || topic.title}"
                    </h4>

                    <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed font-normal mb-4">
                      {getLocalized(topic, 'snippet', currentLang, defaultLang) || getLocalized(topic, 'desc', currentLang, defaultLang) || topic.snippet || topic.desc || topic.content}
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-[#e2d9c8]/50 text-xs">
                      <span className="text-slate-500 font-medium flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-[#c5a059]">person</span>
                        <span>{t('community_author_label') || 'Müəllif:'} <strong className="text-[#070f1e] font-semibold">{topic.author}</strong></span>
                      </span>

                      <div className="flex items-center gap-3 text-slate-500">
                        {/* 1 Like / Unlike Per User Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            likeTopic(topic.id);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                            isLiked
                              ? 'bg-rose-50 text-rose-600 font-bold'
                              : 'hover:text-rose-600 hover:bg-slate-50'
                          }`}
                          title={isLiked ? (t('community_unlike_btn') || 'Bəyənməni geri götür') : (t('community_like_btn') || 'Bəyən')}
                        >
                          <span className={`material-symbols-outlined text-[17px] ${isLiked ? 'text-rose-600 fill-current scale-110' : 'text-slate-400'}`}>
                            {isLiked ? 'favorite' : 'favorite_border'}
                          </span>
                          <span className={`text-xs ${isLiked ? 'text-rose-600 font-bold' : 'text-slate-700 font-semibold'}`}>{topic.likes || 0}</span>
                        </button>

                        {/* Comment Button (opens popup) */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openTopicDetail(topic);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:text-[#070f1e] hover:bg-slate-50 transition-colors cursor-pointer"
                          title={t('community_read_comments_title') || 'Şərhləri oxu və rəy bildir'}
                        >
                          <span className="material-symbols-outlined text-[17px] text-[#c5a059]">chat_bubble</span>
                          <span className="font-semibold text-slate-700 text-xs">{commentsCount}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="relative overflow-hidden p-10 sm:p-12 rounded-2xl bg-white/85 backdrop-blur-md border border-[#e2d9c8]/80 shadow-xl text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#fbf9f5] to-[#f5f0e6] border border-[#c5a059]/35 text-[#8a6a1f] flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <span className="material-symbols-outlined text-[32px]">forum</span>
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#c5a059]/15 text-[#775a19] text-[10px] font-semibold tracking-widest uppercase mb-3">
                  {t('community_dialogue_space') || 'Dialoq Məkanı'}
                </span>
                <h4 className="font-serif text-2xl font-bold text-[#070f1e] mb-2">
                  {t('community_weekly_topic_prep') || 'Həftənin Mövzusu Hazırlanır'}
                </h4>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6 font-normal">
                  {t('community_weekly_topic_prep_desc') || 'Akademiya və klub üzvləri üçün yeni fəlsəfi müzakirə mövzusu tezliklə təqdim olunacaqdır. İlk mövzunu siz başlada bilərsiniz.'}
                </p>
                <button
                  onClick={handleOpenNewTopic}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#070f1e] text-white text-xs font-semibold tracking-wide shadow-md hover:bg-[#112240] transition-colors"
                >
                  <span>{t('community_start_topic_btn') || 'Mövzu Başlat'}</span>
                  <span className="material-symbols-outlined text-[16px] text-[#c5a059]">edit_note</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
