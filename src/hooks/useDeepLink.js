import { useEffect, useRef } from 'react';

/**
 * Custom hook to synchronize URL query parameters with detail modals (deep linking).
 * Supports:
 * - ?post=<id>   -> opens blog/community post detail
 * - ?expert=<id> -> opens expert profile modal
 * - ?course=<id> -> opens course player or application
 * - ?event=<id>  -> opens event application modal
 */
export function useDeepLink({
  communityTopics = [],
  coachesList = [],
  coursesList = [],
  eventsList = [],
  openTopicDetail,
  openExpert,
  openPlayer,
  openApplication,
  showToast
}) {
  const processedRef = useRef({});

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleDeepLinks = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const postId = params.get('post') || params.get('topic');
        const expertId = params.get('expert') || params.get('coach');
        const courseId = params.get('course');
        const eventId = params.get('event');

        // 1. Post / Topic Deep Link
        if (postId && !processedRef.current[`post_${postId}`]) {
          if (communityTopics && communityTopics.length > 0) {
            const found = communityTopics.find(t => t && String(t.id) === String(postId));
            if (found && openTopicDetail) {
              processedRef.current[`post_${postId}`] = true;
              openTopicDetail(found);
            } else if (found === undefined && communityTopics.length > 3) {
              processedRef.current[`post_${postId}`] = true;
              if (showToast) showToast('Axtarılan məqalə tapılmadı və ya silinib', 'warning');
            }
          }
        }

        // 2. Expert / Coach Deep Link
        if (expertId && !processedRef.current[`expert_${expertId}`]) {
          if (coachesList && coachesList.length > 0) {
            const found = coachesList.find(c => c && (String(c.id) === String(expertId) || String(c.slug) === String(expertId)));
            if (found && openExpert) {
              processedRef.current[`expert_${expertId}`] = true;
              openExpert(found);
            } else if (found === undefined && coachesList.length > 0) {
              processedRef.current[`expert_${expertId}`] = true;
              if (showToast) showToast('Mütəxəssis profili tapılmadı', 'warning');
            }
          }
        }

        // 3. Course Deep Link
        if (courseId && !processedRef.current[`course_${courseId}`]) {
          if (coursesList && coursesList.length > 0) {
            const found = coursesList.find(c => c && String(c.id) === String(courseId));
            if (found) {
              processedRef.current[`course_${courseId}`] = true;
              if (openPlayer) openPlayer(found.id);
            } else if (found === undefined && coursesList.length > 0) {
              processedRef.current[`course_${courseId}`] = true;
              if (showToast) showToast('Axtarılan kurs tapılmadı', 'warning');
            }
          }
        }

        // 4. Event Deep Link
        if (eventId && !processedRef.current[`event_${eventId}`]) {
          if (eventsList && eventsList.length > 0) {
            const found = eventsList.find(e => e && String(e.id) === String(eventId));
            if (found && openApplication) {
              processedRef.current[`event_${eventId}`] = true;
              openApplication(found, 'event');
            } else if (found === undefined && eventsList.length > 0) {
              processedRef.current[`event_${eventId}`] = true;
              if (showToast) showToast('Axtarılan təlim tapılmadı', 'warning');
            }
          }
        }
      } catch (e) {}
    };

    handleDeepLinks();
    window.addEventListener('popstate', handleDeepLinks);
    return () => {
      window.removeEventListener('popstate', handleDeepLinks);
    };
  }, [communityTopics, coachesList, coursesList, eventsList, openTopicDetail, openExpert, openPlayer, openApplication, showToast]);
}
