import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import AdminInlineTranslator from '../shared/AdminInlineTranslator';
import AdminConfirmModal from '../shared/AdminConfirmModal';
import AdminPopupModal from '../shared/AdminPopupModal';
import AdminCourseCategoriesModal from './AdminCourseCategoriesModal';
import { uploadAdminImage } from '../services/adminApi';
import { formatCourseDeadline, generateDeadlineTranslations, calculateOccupancy } from '../../utils/courseHelpers';
import { getCourseDetail } from '../../data/courseDetailsData';

const serializeModulesToText = (mods) => {
  if (typeof mods === 'string') return mods;
  if (!Array.isArray(mods)) return '';
  return mods.map(m => `${m.title || ''}${m.desc ? ` :: ${m.desc}` : ''}`).filter(Boolean).join('\n');
};

const serializeListToText = (arr) => {
  if (typeof arr === 'string') return arr;
  if (!Array.isArray(arr)) return '';
  return arr.filter(Boolean).join('\n');
};

const ITEMS_PER_PAGE = 8;

export default function AdminCoursesTab() {
  const {
    coursesList = [],
    addCourse,
    updateCourse,
    deleteCourse,
    categoriesList = [],
    applicationsList = [],
    usersList = [],
    coachesList = [],
    csrfToken,
    showToast
  } = useApp();

  // Search, Filters & Pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);

  // Category Manager Modal State
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [categoryModalTarget, setCategoryModalTarget] = useState(null); // 'edit' | 'create' | null

  // Add Course State
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseImage, setNewCourseImage] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSavingCourse, setIsSavingCourse] = useState(false);
  const [newCourseInstructor, setNewCourseInstructor] = useState('');
  const [newCoursePrice, setNewCoursePrice] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('psychology');
  const [newCourseDeadline, setNewCourseDeadline] = useState('');
  const [newCourseDuration, setNewCourseDuration] = useState('');
  const [newCourseMaxParticipants, setNewCourseMaxParticipants] = useState('');
  const [newCourseDisableCapacity, setNewCourseDisableCapacity] = useState(false);
  const [newCourseBadge, setNewCourseBadge] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseFormatLabel, setNewCourseFormatLabel] = useState('');
  const [newCourseDetailedDesc, setNewCourseDetailedDesc] = useState('');
  const [newCourseMethodology, setNewCourseMethodology] = useState('');
  const [newCourseDetailModules, setNewCourseDetailModules] = useState('');
  const [newCourseWhoFor, setNewCourseWhoFor] = useState('');
  const [newCourseOutcomes, setNewCourseOutcomes] = useState('');
  const [newCourseDetailOpen, setNewCourseDetailOpen] = useState(false);
  const [newCourseTranslations, setNewCourseTranslations] = useState({});
  const [newCourseTransOpen, setNewCourseTransOpen] = useState(false);
  const [newCourseTransLang, setNewCourseTransLang] = useState('en');

  // Edit Course State
  const [editingCourse, setEditingCourse] = useState(null);
  const [editCourseDetailOpen, setEditCourseDetailOpen] = useState(true);
  const [editCourseTransLang, setEditCourseTransLang] = useState('en');
  const [editCourseTransOpen, setEditCourseTransOpen] = useState(false);

  // Delete Confirmation State
  const [courseToDelete, setCourseToDelete] = useState(null);

  // Users & Coaches Options for Instructor Selection
  const userOptions = useMemo(() => {
    const list = [];
    const seen = new Set();

    // 1. Users from usersList (coaches first, then others)
    const coaches = (usersList || []).filter(u => u.role === 'Kouç');
    const others = (usersList || []).filter(u => u.role !== 'Kouç');

    [...coaches, ...others].forEach(u => {
      const name = (u.name || `${u.firstName || ''} ${u.lastName || ''}`).trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push({
          id: u.id || name,
          name,
          role: u.role || 'İstifadəçi',
          email: u.email || ''
        });
      }
    });

    // 2. Coaches from coachesList
    (coachesList || []).forEach(c => {
      const name = (c.name || '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push({
          id: c.id || name,
          name,
          role: c.title || 'Kouç',
          email: c.email || ''
        });
      }
    });

    // 3. Fallback: instructors from existing courses
    (coursesList || []).forEach(c => {
      const name = (c.instructor || '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push({
          id: `inst-${name}`,
          name,
          role: 'Kouç',
          email: ''
        });
      }
    });

    return list;
  }, [usersList, coachesList, coursesList]);

  // Helper: Count active applications for a given course
  const getCourseApplicationsCount = (course) => {
    if (!course) return 0;
    return (applicationsList || []).filter(a =>
      (a.targetId === course.id || a.targetTitle === course.title) &&
      !a.archived &&
      a.status !== 'İmtina'
    ).length;
  };

  // Helper: Get effective total applicants (initial baseline + real-time applications)
  const getCourseEffectiveApplicants = (course) => {
    if (!course) return 0;
    const realApps = getCourseApplicationsCount(course);
    const maxP = course.maxParticipants || 30;
    const baseline = course.initialParticipants !== undefined
      ? course.initialParticipants
      : (course.occupancy ? Math.round(((course.occupancy || 0) * maxP) / 100) : 0);
    return baseline + realApps;
  };

  // Helper: Compute real-time occupancy percentage
  const getCourseComputedOccupancy = (course) => {
    if (!course) return 0;
    const maxP = Math.max(1, course.maxParticipants || 30);
    const totalApps = getCourseEffectiveApplicants(course);
    return Math.min(100, Math.round((totalApps / maxP) * 100));
  };

  // Filtered courses
  const filteredCourses = useMemo(() => {
    return coursesList.filter(c => {
      const matchSearch = (c.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.instructor || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = categoryFilter === 'all' || c.category === categoryFilter;
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [coursesList, searchTerm, categoryFilter, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredCourses.length / ITEMS_PER_PAGE) || 1;
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCourses.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCourses, currentPage]);

  // Helper: File to Data URL / Upload handler
  const handleFileToDataUrl = async (file, callback) => {
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const url = await uploadAdminImage(file, {
        prefix: 'course',
        compressMaxDim: 1200,
        csrfToken,
        showToast,
        successMessage: 'Şəkil serverə yükləndi!'
      });
      if (url) callback(url);
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Handle deadline change for New Course
  const handleNewCourseDeadlineChange = (val) => {
    setNewCourseDeadline(val);
    if (val) {
      const azDuration = formatCourseDeadline(val, 'az');
      setNewCourseDuration(azDuration);
      const autoTrans = generateDeadlineTranslations(val);
      setNewCourseTranslations(prev => ({
        ...prev,
        az: { ...(prev.az || {}), duration: autoTrans.az.duration },
        en: { ...(prev.en || {}), duration: autoTrans.en.duration },
        tr: { ...(prev.tr || {}), duration: autoTrans.tr.duration },
        ru: { ...(prev.ru || {}), duration: autoTrans.ru.duration }
      }));
    }
  };

  // Handle deadline change for Editing Course
  const handleEditCourseDeadlineChange = (val) => {
    if (!editingCourse) return;
    const azDuration = val ? formatCourseDeadline(val, 'az') : editingCourse.duration;
    const autoTrans = val ? generateDeadlineTranslations(val) : {};
    
    setEditingCourse(prev => {
      const curTrans = prev.translations || {};
      return {
        ...prev,
        deadline: val,
        duration: azDuration,
        translations: {
          ...curTrans,
          az: { ...(curTrans.az || {}), duration: autoTrans.az?.duration || curTrans.az?.duration || azDuration },
          en: { ...(curTrans.en || {}), duration: autoTrans.en?.duration || curTrans.en?.duration },
          tr: { ...(curTrans.tr || {}), duration: autoTrans.tr?.duration || curTrans.tr?.duration },
          ru: { ...(curTrans.ru || {}), duration: autoTrans.ru?.duration || curTrans.ru?.duration }
        }
      };
    });
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (isUploadingImage || isSavingCourse) return;
    if (!newCourseTitle.trim()) {
      showToast('Zəhmət olmasa kursun başlığını daxil edin', 'warning');
      return;
    }

    const maxP = (!newCourseDisableCapacity && newCourseMaxParticipants !== '' && !isNaN(Number(newCourseMaxParticipants)))
      ? Math.max(1, Number(newCourseMaxParticipants))
      : null;
    const durationText = newCourseDeadline ? formatCourseDeadline(newCourseDeadline, 'az') : (newCourseDuration || '');
    const autoTrans = newCourseDeadline ? generateDeadlineTranslations(newCourseDeadline) : {};

    const mergedTranslations = {
      ...newCourseTranslations,
      az: {
        ...(newCourseTranslations.az || {}),
        title: newCourseTitle.trim(),
        description: newCourseDesc.trim(),
        badge: newCourseBadge.trim(),
        status: 'Qrup qəbulu aktivdir',
        duration: autoTrans.az?.duration || durationText,
        formatLabel: newCourseFormatLabel.trim(),
        detailedDesc: newCourseDetailedDesc.trim(),
        methodology: newCourseMethodology.trim(),
        detailModules: newCourseDetailModules.trim(),
        whoFor: newCourseWhoFor.trim(),
        outcomes: newCourseOutcomes.trim()
      },
      en: { ...(newCourseTranslations.en || {}), duration: autoTrans.en?.duration || newCourseTranslations.en?.duration || '' },
      tr: { ...(newCourseTranslations.tr || {}), duration: autoTrans.tr?.duration || newCourseTranslations.tr?.duration || '' },
      ru: { ...(newCourseTranslations.ru || {}), duration: autoTrans.ru?.duration || newCourseTranslations.ru?.duration || '' }
    };

    setIsSavingCourse(true);
    try {
      const result = await addCourse({
        title: newCourseTitle.trim(),
        instructor: newCourseInstructor.trim(),
        price: newCoursePrice.trim(),
        image: (newCourseImage || '').trim(),
        category: newCourseCategory,
        deadline: newCourseDeadline || null,
        duration: durationText,
        maxParticipants: maxP,
        initialParticipants: 0,
        occupancy: 0,
        badge: newCourseBadge.trim(),
        status: 'Qrup qəbulu aktivdir',
        description: newCourseDesc.trim(),
        formatLabel: newCourseFormatLabel.trim(),
        detailedDesc: newCourseDetailedDesc.trim(),
        methodology: newCourseMethodology.trim(),
        detailModules: newCourseDetailModules.trim(),
        whoFor: newCourseWhoFor.trim(),
        outcomes: newCourseOutcomes.trim(),
        translations: mergedTranslations
      });

      if (result?.ok) {
        setNewCourseTitle('');
        setNewCourseImage('');
        setNewCoursePrice('');
        setNewCourseInstructor('');
        setNewCourseCategory('psychology');
        setNewCourseDuration('');
        setNewCourseMaxParticipants('');
        setNewCourseDisableCapacity(false);
        setNewCourseBadge('');
        setNewCourseDesc('');
        setNewCourseFormatLabel('');
        setNewCourseDetailedDesc('');
        setNewCourseMethodology('');
        setNewCourseDetailModules('');
        setNewCourseWhoFor('');
        setNewCourseOutcomes('');
        setNewCourseDetailOpen(false);
        setNewCourseDeadline('');
        setNewCourseTranslations({});
        setNewCourseTransOpen(false);
        setShowAddForm(false);
      }
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleSaveEditCourse = async (e) => {
    e.preventDefault();
    if (!editingCourse || isUploadingImage || isSavingCourse) return;

    const computedOcc = getCourseComputedOccupancy(editingCourse);
    const maxP = editingCourse.maxParticipants ? Math.max(1, Number(editingCourse.maxParticipants)) : null;

    setIsSavingCourse(true);
    try {
      const result = await updateCourse(editingCourse.id, {
        title: editingCourse.title,
        instructor: editingCourse.instructor,
        price: editingCourse.price,
        image: (editingCourse.image || '').trim(),
        category: editingCourse.category,
        deadline: editingCourse.deadline || null,
        duration: editingCourse.duration,
        maxParticipants: maxP,
        initialParticipants: editingCourse.initialParticipants,
        occupancy: computedOcc,
        badge: editingCourse.badge,
        status: editingCourse.status,
        description: editingCourse.description,
        formatLabel: editingCourse.formatLabel || '',
        detailedDesc: editingCourse.detailedDesc || '',
        methodology: editingCourse.methodology || '',
        detailModules: editingCourse.detailModules || '',
        whoFor: editingCourse.whoFor || '',
        outcomes: editingCourse.outcomes || '',
        translations: {
          ...(editingCourse.translations || {}),
          az: {
            ...(editingCourse.translations?.az || {}),
            title: editingCourse.title,
            description: editingCourse.description,
            badge: editingCourse.badge,
            status: editingCourse.status,
            duration: editingCourse.duration,
            formatLabel: editingCourse.formatLabel || '',
            detailedDesc: editingCourse.detailedDesc || '',
            methodology: editingCourse.methodology || '',
            detailModules: editingCourse.detailModules || '',
            whoFor: editingCourse.whoFor || '',
            outcomes: editingCourse.outcomes || ''
          }
        }
      });
      if (result?.ok) {
        setEditingCourse(null);
      }
    } finally {
      setIsSavingCourse(false);
    }
  };

  const confirmDelete = () => {
    if (courseToDelete) {
      deleteCourse(courseToDelete.id);
      setCourseToDelete(null);
    }
  };

  const courseCategories = (categoriesList || []).filter(c => c.type === 'course' || c.type === 'all');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Category Manager Modal */}
      <AdminCourseCategoriesModal
        isOpen={categoriesModalOpen}
        onClose={() => {
          setCategoriesModalOpen(false);
          setCategoryModalTarget(null);
        }}
        onSelectCategory={(selectedCatKey) => {
          if (categoryModalTarget === 'edit' && editingCourse) {
            setEditingCourse(prev => ({ ...prev, category: selectedCatKey }));
          } else if (categoryModalTarget === 'create') {
            setNewCourseCategory(selectedCatKey);
          }
          setCategoriesModalOpen(false);
          setCategoryModalTarget(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="Kursu Sil"
        message="Bu kursu və ona aid məlumatları silmək istədiyinizə əminsiniz?"
        itemName={courseToDelete ? courseToDelete.title : ''}
        confirmText="Bəli, Kursu Sil"
        onConfirm={confirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h4 className="admin-section-title">Akademiya və Kursların İdarəedilməsi</h4>
          <p className="admin-section-subtitle">Yeni kurslar yaradın, redaktə edin, qiymətləri, müəllimləri və tədris planını tənzimləyin</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              setCategoryModalTarget(null);
              setCategoriesModalOpen(true);
            }}
            className="admin-btn-secondary"
            style={{ fontSize: '11px', padding: '7px 12px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#b45309' }}>category</span>
            <span>Kateqoriyaları İdarə Et</span>
          </button>
          <span className="admin-count-badge">Cəmi: {coursesList.length} kurs</span>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="admin-btn-primary"
            style={{ fontSize: '11px', padding: '7px 14px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add_circle</span>
            <span>Yeni Kurs</span>
          </button>
        </div>
      </div>

      {/* Edit Course Popup Modal */}
      <AdminPopupModal
        isOpen={Boolean(editingCourse)}
        title={editingCourse ? `Kursu Redaktə Et: "${editingCourse.title}"` : 'Kursu Redaktə Et'}
        icon="edit_note"
        onClose={() => setEditingCourse(null)}
      >
        {editingCourse && (() => {
          const courseAppsCount = getCourseApplicationsCount(editingCourse);
          const totalApps = getCourseEffectiveApplicants(editingCourse);
          const maxP = Math.max(1, Number(editingCourse.maxParticipants) || 30);
          const computedOcc = Math.min(100, Math.round((totalApps / maxP) * 100));

          return (
            <form onSubmit={handleSaveEditCourse} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label className="admin-label">Kursun Başlığı *</label>
                  <input
                    type="text"
                    required
                    value={editingCourse.title}
                    onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Qiymət</label>
                  <input
                    type="text"
                    value={editingCourse.price}
                    onChange={(e) => setEditingCourse({ ...editingCourse, price: e.target.value })}
                    className="admin-input"
                    style={{ fontWeight: 700, color: '#c5a059', fontFamily: "'Playfair Display',serif" }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                {/* Centralized Category with quick modal trigger */}
                <div>
                  <label className="admin-label">Kateqoriya (Mərkəzləşdirilmiş)</label>
                  <select
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                    className="admin-select"
                  >
                    {courseCategories.map(cat => (
                      <option key={cat.key} value={cat.key}>
                        {cat.name} ({cat.key})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="admin-label">Aparıcı Kouç</label>
                  <select
                    value={editingCourse.instructor || ''}
                    onChange={(e) => setEditingCourse({ ...editingCourse, instructor: e.target.value })}
                    className="admin-select"
                  >
                    <option value="">-- İstifadəçi / Kouç Seçin --</option>
                    {editingCourse.instructor && !userOptions.some(u => u.name === editingCourse.instructor) && (
                      <option value={editingCourse.instructor}>
                        {editingCourse.instructor} (Mövcud)
                      </option>
                    )}
                    {userOptions.map(u => (
                      <option key={u.id} value={u.name}>
                        {u.name} {u.role ? `(${u.role})` : ''} {u.email ? `— ${u.email}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Müddət / Son Tarix via DateTime picker */}
                <div>
                  <label className="admin-label">Son Tarix & Saat (Müddət Formatı)</label>
                  <input
                    type="datetime-local"
                    value={editingCourse.deadline || ''}
                    onChange={(e) => handleEditCourseDeadlineChange(e.target.value)}
                    className="admin-input"
                  />
                  {editingCourse.deadline ? (
                    <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ fontSize: '11px', color: '#0f172a', fontWeight: 600 }}>
                        {formatCourseDeadline(editingCourse.deadline, 'az')}
                      </div>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '9px', background: '#ecfdf5', color: '#059669', padding: '1px 5px', borderRadius: '4px' }}>
                          ✓ AZ: {formatCourseDeadline(editingCourse.deadline, 'az')}
                        </span>
                        <span style={{ fontSize: '9px', background: '#ecfdf5', color: '#059669', padding: '1px 5px', borderRadius: '4px' }}>
                          ✓ EN: {formatCourseDeadline(editingCourse.deadline, 'en')}
                        </span>
                        <span style={{ fontSize: '9px', background: '#ecfdf5', color: '#059669', padding: '1px 5px', borderRadius: '4px' }}>
                          ✓ TR: {formatCourseDeadline(editingCourse.deadline, 'tr')}
                        </span>
                        <span style={{ fontSize: '9px', background: '#ecfdf5', color: '#059669', padding: '1px 5px', borderRadius: '4px' }}>
                          ✓ RU: {formatCourseDeadline(editingCourse.deadline, 'ru')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
                      Cari müddət: <strong>{editingCourse.duration}</strong>
                    </div>
                  )}
                </div>

                <div>
                  <label className="admin-label">Nişan (Badge)</label>
                  <input
                    type="text"
                    value={editingCourse.badge}
                    onChange={(e) => setEditingCourse({ ...editingCourse, badge: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              {/* Course Cover Image URL & File Upload */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="admin-label">Kursun Şəkli (Cover Image - URL və ya Şəkil Yüklə)</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={editingCourse.image || ''}
                    onChange={(e) => setEditingCourse({ ...editingCourse, image: e.target.value })}
                    placeholder="https://... və ya aşağıdakı düymə ilə kompüterdən seçin"
                    className="admin-input"
                    style={{ flex: 1 }}
                  />
                  <label className="admin-btn-secondary" style={{
                    margin: 0,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    whiteSpace: 'nowrap'
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>upload_file</span>
                    <span>{isUploadingImage ? 'Yüklənir...' : 'Şəkil Seç'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingImage}
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) {
                          handleFileToDataUrl(file, (url) => {
                            setEditingCourse(prev => prev ? { ...prev, image: url } : prev);
                          });
                        }
                      }}
                    />
                  </label>
                </div>
                {editingCourse.image && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    marginTop: '4px'
                  }}>
                    <img
                      src={editingCourse.image}
                      alt="Preview"
                      style={{
                        width: '80px',
                        height: '50px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const errSpan = e.target.parentElement.querySelector('.img-error');
                        if (errSpan) errSpan.style.display = 'inline-flex';
                      }}
                    />
                    <div className="img-error" style={{ display: 'none', alignItems: 'center', gap: '4px', color: '#ef4444', fontSize: '12px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>broken_image</span>
                      <span>Format xətası</span>
                    </div>
                    <span style={{ fontSize: '11px', color: '#64748b', flex: 1, wordBreak: 'break-all' }}>
                      {editingCourse.image.startsWith('data:') ? 'Lokal yüklənmiş şəkil' : editingCourse.image}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingCourse({ ...editingCourse, image: '' })}
                      className="admin-btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '11px', color: '#dc2626' }}
                    >
                      Sil
                    </button>
                  </div>
                )}
              </div>

              {/* Status and Automatic Occupancy based on Max Participants & Applications */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <label className="admin-label">Status</label>
                  <select
                    value={editingCourse.status}
                    onChange={(e) => setEditingCourse({ ...editingCourse, status: e.target.value })}
                    className="admin-select"
                  >
                    <option value="Qrup qəbulu aktivdir">Qrup qəbulu aktivdir</option>
                    <option value="Tezliklə">Tezliklə</option>
                    <option value="Tam Dolub">Tam Dolub</option>
                    <option value="Bağlanıb">Bağlanıb</option>
                  </select>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <label className="admin-label" style={{ margin: 0 }}>Maksimum İştirakçı Tutumu</label>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748b', cursor: 'pointer', userSelect: 'none' }}>
                      <input
                        type="checkbox"
                        checked={!editingCourse.maxParticipants || editingCourse.maxParticipants === 0}
                        onChange={(e) => setEditingCourse({
                          ...editingCourse,
                          maxParticipants: e.target.checked ? null : 30
                        })}
                        style={{ accentColor: '#c5a059', cursor: 'pointer' }}
                      />
                      <span style={{ fontWeight: (!editingCourse.maxParticipants) ? 600 : 400, color: (!editingCourse.maxParticipants) ? '#b45309' : '#64748b' }}>
                        Deaktiv et (Limitsiz)
                      </span>
                    </label>
                  </div>
                  <input
                    type="number"
                    min="1"
                    disabled={!editingCourse.maxParticipants || editingCourse.maxParticipants === 0}
                    placeholder={(!editingCourse.maxParticipants) ? "Tutum deaktiv edilib (Limitsiz)" : "Məs: 30"}
                    value={editingCourse.maxParticipants || ''}
                    onChange={(e) => setEditingCourse({
                      ...editingCourse,
                      maxParticipants: e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value) || 1)
                    })}
                    className="admin-input"
                    style={{
                      backgroundColor: (!editingCourse.maxParticipants) ? '#f1f5f9' : '#ffffff',
                      color: (!editingCourse.maxParticipants) ? '#94a3b8' : 'inherit',
                      cursor: (!editingCourse.maxParticipants) ? 'not-allowed' : 'text'
                    }}
                  />
                </div>

                {/* Automatic Occupancy Readout Card */}
                {editingCourse.maxParticipants ? (
                  <div style={{
                    gridColumn: 'span 2',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#b45309' }}>analytics</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                          Avtomatik Doluluq Hesabatı (Manual Deyil)
                        </span>
                      </div>
                      <strong style={{ fontSize: '13px', color: computedOcc >= 100 ? '#ef4444' : '#b45309' }}>
                        %{computedOcc} Doluluq ({totalApps} / {maxP} nəfər)
                      </strong>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ height: '7px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min(100, computedOcc)}%`,
                        background: computedOcc >= 100 ? '#ef4444' : 'linear-gradient(90deg, #b45309, #d4af37)',
                        borderRadius: '10px',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#64748b' }}>
                      <span>Sistemdəki aktiv müraciətlər: <strong>{courseAppsCount} nəfər</strong></span>
                      <span>Qalan boş yer: <strong>{Math.max(0, maxP - totalApps)} nəfər</strong></span>
                    </div>
                  </div>
                ) : (
                  <div style={{
                    gridColumn: 'span 2',
                    background: '#f8fafc',
                    border: '1px dashed #cbd5e1',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    fontSize: '11px',
                    color: '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: '#10b981' }}>all_inclusive</span>
                    <span>İştirakçı tutumu deaktivdir (Limitsiz). Bu kursa limitsiz müraciət qəbul edilir.</span>
                  </div>
                )}
              </div>

              <div>
                <label className="admin-label">Təsvir (Kart Qısa Mətni)</label>
                <textarea
                  rows="3"
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="admin-input"
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Dedicated Course Detail Page Editor */}
              <div style={{ border: '1px solid #e2d9c8', borderRadius: '10px', overflow: 'hidden', background: '#fbf9f5' }}>
                <button
                  type="button"
                  onClick={() => setEditCourseDetailOpen(!editCourseDetailOpen)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: editCourseDetailOpen ? '#fef3c7' : '#faf8f5',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#775a19'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '17px', color: '#b45309' }}>description</span>
                    <span>Ətraflı Səhifə Məlumatları (Detal Səhifəsi)</span>
                  </span>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                    {editCourseDetailOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {editCourseDetailOpen && (
                  <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid #e2d9c8', background: '#ffffff' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                      <div>
                        <label className="admin-label">Format Etiketi (Alt Başlıq)</label>
                        <input
                          type="text"
                          value={editingCourse.formatLabel || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, formatLabel: e.target.value })}
                          placeholder="Məs: Uşaq Psixologiyası Proqramı"
                          className="admin-input"
                        />
                      </div>
                      <div>
                        <label className="admin-label">Tədris Metodologiyası</label>
                        <input
                          type="text"
                          value={editingCourse.methodology || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, methodology: e.target.value })}
                          placeholder="Məs: İnkişaf Psixologiyası, CBT, Keys Analizi..."
                          className="admin-input"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="admin-label">Geniş Məzmun (Detal Səhifəsi Mətni)</label>
                      <textarea
                        rows="4"
                        value={editingCourse.detailedDesc || ''}
                        onChange={(e) => setEditingCourse({ ...editingCourse, detailedDesc: e.target.value })}
                        placeholder="Kursun geniş akademik məzmununu yazın (abzasları boş sətir ilə ayırın)..."
                        className="admin-input"
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <div>
                      <label className="admin-label">Proqram Modulları (Hər sətir: Modul Başlığı :: Qısa Açıqlama)</label>
                      <textarea
                        rows="4"
                        value={editingCourse.detailModules || ''}
                        onChange={(e) => setEditingCourse({ ...editingCourse, detailModules: e.target.value })}
                        placeholder={'Modul Adı 1 :: Bu modulda öyrənilən mövzular\nModul Adı 2 :: Praktiki alətlər'}
                        className="admin-input"
                        style={{ resize: 'vertical', fontFamily: 'inherit' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                      <div>
                        <label className="admin-label">Kimlər Üçün Uyğundur? (Hər sətir 1 bənd)</label>
                        <textarea
                          rows="4"
                          value={editingCourse.whoFor || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, whoFor: e.target.value })}
                          placeholder={'Valideynlər\nPedaqoqlar'}
                          className="admin-input"
                          style={{ resize: 'vertical' }}
                        />
                      </div>
                      <div>
                        <label className="admin-label">Əldə Ediləcək Nəticələr (Hər sətir 1 bənd)</label>
                        <textarea
                          rows="4"
                          value={editingCourse.outcomes || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, outcomes: e.target.value })}
                          placeholder={'Praktik ünsiyyət bacarığı\nDavamlı nəticə'}
                          className="admin-input"
                          style={{ resize: 'vertical' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Translations Panel - Course */}
              <AdminInlineTranslator
                item={editingCourse}
                fields={[
                  { key: 'title', label: 'Kurs Başlığı' },
                  { key: 'description', label: 'Qısa Təsvir (Kart)', type: 'textarea', rows: 2 },
                  { key: 'badge', label: 'Nişan (Badge)' },
                  { key: 'status', label: 'Status' },
                  { key: 'formatLabel', label: 'Format Etiketi' },
                  { key: 'detailedDesc', label: 'Geniş Məzmun (Detal Səhifəsi)', type: 'textarea', rows: 4 },
                  { key: 'methodology', label: 'Metodologiya' },
                  { key: 'detailModules', label: 'Modullar (Başlıq :: Açıqlama)', type: 'textarea', rows: 4 },
                  { key: 'whoFor', label: 'Kimlər Üçün (Hər sətir 1 bənd)', type: 'textarea', rows: 3 },
                  { key: 'outcomes', label: 'Nəticələr (Hər sətir 1 bənd)', type: 'textarea', rows: 3 }
                ]}
                activeLang={editCourseTransLang}
                setActiveLang={setEditCourseTransLang}
                onUpdate={(updates) => setEditingCourse({ ...editingCourse, ...updates })}
                isOpen={editCourseTransOpen}
                setIsOpen={setEditCourseTransOpen}
              />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="admin-btn-secondary"
                >
                  Ləğv Et
                </button>
                <button type="submit" disabled={isUploadingImage || isSavingCourse} className="admin-btn-primary" style={{ opacity: (isUploadingImage || isSavingCourse) ? 0.6 : 1 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>check</span>
                  <span>{isUploadingImage ? 'Şəkil yüklənir...' : (isSavingCourse ? 'Yadda saxlanılır...' : 'Dəyişiklikləri Yadda Saxla')}</span>
                </button>
              </div>
            </form>
          );
        })()}
      </AdminPopupModal>

      {/* Add Course Popup Modal */}
      <AdminPopupModal
        isOpen={showAddForm}
        title="Yeni Kurs Əlavə Et"
        icon="add_circle"
        onClose={() => setShowAddForm(false)}
      >
        <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div style={{ gridColumn: 'span 2' }}>
              <label className="admin-label">Kursun Başlığı *</label>
              <input
                type="text"
                required
                placeholder="Məs: Emosional Zəka və Stress İdarəetməsi"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                className="admin-input"
              />
            </div>
            <div>
              <label className="admin-label">Qiymət</label>
              <input
                type="text"
                placeholder="Məs: ₼ 450 (boş buraxıla bilər)"
                value={newCoursePrice}
                onChange={(e) => setNewCoursePrice(e.target.value)}
                className="admin-input"
                style={{ fontWeight: 700, color: '#c5a059', fontFamily: "'Playfair Display',serif" }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div>
              <label className="admin-label">Kateqoriya (Mərkəzləşdirilmiş)</label>
              <select
                value={newCourseCategory}
                onChange={(e) => setNewCourseCategory(e.target.value)}
                className="admin-select"
              >
                {courseCategories.map(cat => (
                  <option key={cat.key} value={cat.key}>
                    {cat.name} ({cat.key})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Aparıcı Kouç</label>
              <select
                value={newCourseInstructor}
                onChange={(e) => setNewCourseInstructor(e.target.value)}
                className="admin-select"
              >
                <option value="">-- İstifadəçi / Kouç Seçin --</option>
                {userOptions.map(u => (
                  <option key={u.id} value={u.name}>
                    {u.name} {u.role ? `(${u.role})` : ''} {u.email ? `— ${u.email}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="admin-label">Son Qeydiyyat Tarixi & Saatı (Müddət)</label>
              <input
                type="datetime-local"
                value={newCourseDeadline}
                onChange={(e) => handleNewCourseDeadlineChange(e.target.value)}
                className="admin-input"
              />
              {newCourseDeadline && (
                <div style={{ fontSize: '10px', color: '#059669', marginTop: '4px' }}>
                  ✓ Tərcümələr avtomatik generasiya olundu: {formatCourseDeadline(newCourseDeadline, 'az')}
                </div>
              )}
            </div>
            <div>
              <label className="admin-label">Nişan (Badge)</label>
              <input
                type="text"
                value={newCourseBadge}
                onChange={(e) => setNewCourseBadge(e.target.value)}
                placeholder="AKREDİTASİYALI"
                className="admin-input"
              />
            </div>
          </div>

          {/* New Course Cover Image URL & File Upload */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="admin-label">Kursun Şəkli (Cover Image - URL və ya Şəkil Yüklə)</label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                value={newCourseImage}
                onChange={(e) => setNewCourseImage(e.target.value)}
                placeholder="https://... və ya aşağıdakı düymə ilə kompüterdən seçin"
                className="admin-input"
                style={{ flex: 1 }}
              />
              <label className="admin-btn-secondary" style={{
                margin: 0,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                whiteSpace: 'nowrap'
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>upload_file</span>
                <span>{isUploadingImage ? 'Yüklənir...' : 'Şəkil Seç'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUploadingImage}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      handleFileToDataUrl(file, (url) => {
                        setNewCourseImage(url);
                      });
                    }
                  }}
                />
              </label>
            </div>
            {newCourseImage && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                marginTop: '4px'
              }}>
                <img
                  src={newCourseImage}
                  alt="Preview"
                  style={{
                    width: '80px',
                    height: '50px',
                    objectFit: 'cover',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const errSpan = e.target.parentElement.querySelector('.img-error');
                    if (errSpan) errSpan.style.display = 'inline-flex';
                  }}
                />
                <div className="img-error" style={{ display: 'none', alignItems: 'center', gap: '4px', color: '#ef4444', fontSize: '12px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>broken_image</span>
                  <span>Format xətası</span>
                </div>
                <span style={{ fontSize: '11px', color: '#64748b', flex: 1, wordBreak: 'break-all' }}>
                  {newCourseImage.startsWith('data:') ? 'Lokal yüklənmiş şəkil' : newCourseImage}
                </span>
                <button
                  type="button"
                  onClick={() => setNewCourseImage('')}
                  className="admin-btn-secondary"
                  style={{ padding: '4px 8px', fontSize: '11px', color: '#dc2626' }}
                >
                  Sil
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <label className="admin-label" style={{ margin: 0 }}>Maksimum İştirakçı Tutumu</label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748b', cursor: 'pointer', userSelect: 'none' }}>
                  <input
                    type="checkbox"
                    checked={newCourseDisableCapacity}
                    onChange={(e) => {
                      setNewCourseDisableCapacity(e.target.checked);
                      if (e.target.checked) setNewCourseMaxParticipants('');
                    }}
                    style={{ accentColor: '#c5a059', cursor: 'pointer' }}
                  />
                  <span style={{ fontWeight: newCourseDisableCapacity ? 600 : 400, color: newCourseDisableCapacity ? '#b45309' : '#64748b' }}>
                    Deaktiv et (Limitsiz)
                  </span>
                </label>
              </div>
              <input
                type="number"
                min="1"
                disabled={newCourseDisableCapacity}
                placeholder={newCourseDisableCapacity ? "Tutum deaktiv edilib (Limitsiz qəbul)" : "Məs: 30 (boş buraxıla bilər)"}
                value={newCourseDisableCapacity ? '' : newCourseMaxParticipants}
                onChange={(e) => setNewCourseMaxParticipants(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value) || 1))}
                className="admin-input"
                style={{
                  backgroundColor: newCourseDisableCapacity ? '#f1f5f9' : '#ffffff',
                  color: newCourseDisableCapacity ? '#94a3b8' : 'inherit',
                  cursor: newCourseDisableCapacity ? 'not-allowed' : 'text'
                }}
              />
              <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginTop: '4px' }}>
                {newCourseDisableCapacity
                  ? "✓ Bu kurs üçün yer limiti tətbiq olunmayacaq."
                  : "Doluluq faizi daxil olan müraciətlərə görə avtomatik hesablanacaq."}
              </span>
            </div>
          </div>

          <div>
            <label className="admin-label">Təsvir (Kart Qısa Mətni)</label>
            <textarea
              rows="2"
              value={newCourseDesc}
              onChange={(e) => setNewCourseDesc(e.target.value)}
              placeholder="Kursun məqsədi və qazanılacaq nəticələr..."
              className="admin-input"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Dedicated Course Detail Page Editor - New Course */}
          <div style={{ border: '1px solid #e2d9c8', borderRadius: '10px', overflow: 'hidden', background: '#fbf9f5' }}>
            <button
              type="button"
              onClick={() => setNewCourseDetailOpen(!newCourseDetailOpen)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: newCourseDetailOpen ? '#fef3c7' : '#faf8f5',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 700,
                color: '#775a19'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '17px', color: '#b45309' }}>description</span>
                <span>Ətraflı Səhifə Məlumatları (Detal Səhifəsi - İstəyə Bağlı)</span>
              </span>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                {newCourseDetailOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {newCourseDetailOpen && (
              <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid #e2d9c8', background: '#ffffff' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                  <div>
                    <label className="admin-label">Format Etiketi</label>
                    <input
                      type="text"
                      value={newCourseFormatLabel}
                      onChange={(e) => setNewCourseFormatLabel(e.target.value)}
                      placeholder="Məs: Sertifikatlı Tədris Proqramı"
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Tədris Metodologiyası</label>
                    <input
                      type="text"
                      value={newCourseMethodology}
                      onChange={(e) => setNewCourseMethodology(e.target.value)}
                      placeholder="Məs: CBT, ICF Kouçinq, Praktik Keys..."
                      className="admin-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label">Geniş Məzmun (Detal Səhifəsi Mətni)</label>
                  <textarea
                    rows="3"
                    value={newCourseDetailedDesc}
                    onChange={(e) => setNewCourseDetailedDesc(e.target.value)}
                    placeholder="Proqramın ətraflı məzmunu (boş qalarsa avtomatik şablon göstərilir)..."
                    className="admin-input"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label className="admin-label">Proqram Modulları (Hər sətir: Başlıq :: Açıqlama)</label>
                  <textarea
                    rows="3"
                    value={newCourseDetailModules}
                    onChange={(e) => setNewCourseDetailModules(e.target.value)}
                    placeholder={'Modul 1 :: Giriş və diaqnostika\nModul 2 :: Praktiki texnikalar'}
                    className="admin-input"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                  <div>
                    <label className="admin-label">Kimlər Üçün Uyğundur? (Hər sətir 1 bənd)</label>
                    <textarea
                      rows="3"
                      value={newCourseWhoFor}
                      onChange={(e) => setNewCourseWhoFor(e.target.value)}
                      placeholder={'Mütəxəssislər\nŞəxsi inkişaf həvəskarları'}
                      className="admin-input"
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  <div>
                    <label className="admin-label">Əldə Ediləcək Nəticələr (Hər sətir 1 bənd)</label>
                    <textarea
                      rows="3"
                      value={newCourseOutcomes}
                      onChange={(e) => setNewCourseOutcomes(e.target.value)}
                      placeholder={'Elmi biliklər\nPraktik bacarıqlar'}
                      className="admin-input"
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Inline Translations Panel - New Course */}
          <AdminInlineTranslator
            item={{
              title: newCourseTitle,
              description: newCourseDesc,
              instructor: newCourseInstructor,
              duration: newCourseDeadline ? formatCourseDeadline(newCourseDeadline, 'az') : newCourseDuration,
              category: newCourseCategory,
              price: newCoursePrice,
              badge: newCourseBadge,
              status: 'Qrup qəbulu aktivdir',
              formatLabel: newCourseFormatLabel,
              detailedDesc: newCourseDetailedDesc,
              methodology: newCourseMethodology,
              detailModules: newCourseDetailModules,
              whoFor: newCourseWhoFor,
              outcomes: newCourseOutcomes,
              translations: newCourseTranslations
            }}
            fields={[
              { key: 'title', label: 'Kurs Başlığı' },
              { key: 'description', label: 'Qısa Təsvir (Kart)', type: 'textarea', rows: 2 },
              { key: 'badge', label: 'Nişan (Badge)' },
              { key: 'formatLabel', label: 'Format Etiketi' },
              { key: 'detailedDesc', label: 'Geniş Məzmun (Detal Səhifəsi)', type: 'textarea', rows: 4 },
              { key: 'methodology', label: 'Metodologiya' },
              { key: 'detailModules', label: 'Modullar (Başlıq :: Açıqlama)', type: 'textarea', rows: 4 },
              { key: 'whoFor', label: 'Kimlər Üçün (Hər sətir 1 bənd)', type: 'textarea', rows: 3 },
              { key: 'outcomes', label: 'Nəticələr (Hər sətir 1 bənd)', type: 'textarea', rows: 3 }
            ]}
            activeLang={newCourseTransLang}
            setActiveLang={setNewCourseTransLang}
            onUpdate={(updates) => {
              if (updates.translations) {
                setNewCourseTranslations(updates.translations);
              }
            }}
            isOpen={newCourseTransOpen}
            setIsOpen={setNewCourseTransOpen}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="admin-btn-secondary"
            >
              Ləğv Et
            </button>
            <button type="submit" disabled={isUploadingImage || isSavingCourse} className="admin-btn-primary" style={{ opacity: (isUploadingImage || isSavingCourse) ? 0.6 : 1 }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>add</span>
              <span>{isUploadingImage ? 'Şəkil yüklənir...' : (isSavingCourse ? 'Yadda saxlanılır...' : 'Kursu Əlavə Et')}</span>
            </button>
          </div>
        </form>
      </AdminPopupModal>

      {/* Filter & Search Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', minWidth: '220px', maxWidth: '380px' }}>
          <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', color: '#94a3b8' }}>search</span>
          <input
            type="text"
            placeholder="Kurs adı və ya kouç ilə axtar..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="admin-input"
            style={{ paddingLeft: '34px', width: '100%' }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>close</span>
            </button>
          )}
        </div>

        <select
          value={categoryFilter}
          onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
          className="admin-select"
          style={{ width: 'auto', minWidth: '170px', flexShrink: 0 }}
        >
          <option value="all">Bütün Kateqoriyalar</option>
          {courseCategories.map(cat => (
            <option key={cat.key} value={cat.key}>{cat.name}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          className="admin-select"
          style={{ width: 'auto', minWidth: '150px', flexShrink: 0 }}
        >
          <option value="all">Bütün Statuslar</option>
          <option value="Qrup qəbulu aktivdir">Qrup qəbulu aktivdir</option>
          <option value="Tezliklə">Tezliklə</option>
          <option value="Tam Dolub">Tam Dolub</option>
        </select>
      </div>

      {/* Courses List */}
      {filteredCourses.length === 0 ? (
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '48px 20px', textAlign: 'center', color: '#64748b' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '40px', color: '#cbd5e1', marginBottom: '8px' }}>school</span>
          <h5 style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a', margin: '4px 0' }}>Uyğun kurs tapılmadı</h5>
          <p style={{ fontSize: '12px', margin: 0 }}>Axtarış sorğusunu dəyişin və ya yeni kurs əlavə edin.</p>
          {(searchTerm || categoryFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => { setSearchTerm(''); setCategoryFilter('all'); setStatusFilter('all'); }}
              className="admin-btn-secondary"
              style={{ marginTop: '12px', fontSize: '11px' }}
            >
              Filtrləri Sıfırla
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {paginatedCourses.map(c => {
            const courseApps = getCourseApplicationsCount(c);
            const totalApps = getCourseEffectiveApplicants(c);
            const maxP = c.maxParticipants || 30;
            const occupancy = getCourseComputedOccupancy(c);

            return (
              <div key={c.id} className="admin-list-item" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                {/* Course Cover Thumbnail */}
                <div style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {c.image ? (
                    <img src={c.image} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span className="material-symbols-outlined" style={{ fontSize: '30px', color: '#94a3b8' }}>
                      school
                    </span>
                  )}
                </div>

                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    {c.badge && <span className="admin-badge-gold">{c.badge}</span>}
                    {c.duration && <span style={{ fontSize: '11px', color: '#64748b' }}>{c.duration}</span>}
                    {c.status && (
                      <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>
                        {c.status}
                      </span>
                    )}
                  </div>
                  <h5 style={{ fontSize: '15px', fontWeight: 700, fontFamily: "'Playfair Display',serif", color: '#0f172a', margin: '0 0 4px 0' }}>
                    {c.title}
                  </h5>
                  {c.description && (
                    <p style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.5, margin: '0 0 10px 0', maxWidth: '700px' }}>
                      {c.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '11px', color: '#64748b', flexWrap: 'wrap' }}>
                    {c.instructor && (
                      <>
                        <span>Kouç: <strong style={{ color: '#0f172a' }}>{c.instructor}</strong></span>
                        {(c.maxParticipants || c.price) && <span>•</span>}
                      </>
                    )}
                    {c.maxParticipants ? (
                      <>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          Doluluq: <strong style={{ color: occupancy >= 100 ? '#ef4444' : '#b45309' }}>%{occupancy}</strong>
                          <span style={{ color: '#94a3b8', fontSize: '10px' }}>({totalApps}/{maxP})</span>
                          <span style={{ display: 'inline-block', width: '48px', height: '5px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                            <span style={{
                              display: 'block',
                              height: '100%',
                              width: `${Math.min(occupancy, 100)}%`,
                              background: occupancy >= 100 ? '#ef4444' : 'linear-gradient(90deg,#b45309,#d4af37)',
                              borderRadius: '10px'
                            }} />
                          </span>
                        </span>
                        {c.price && <span>•</span>}
                      </>
                    ) : null}
                    {c.price && (
                      <span>Qiymət: <strong style={{ color: '#b45309', fontFamily: "'Playfair Display',serif", fontSize: '13px' }}>{c.price}</strong></span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      const resolvedAz = getCourseDetail(c, 'az', 'az');
                      setEditingCourse({
                        ...c,
                        formatLabel: c.formatLabel || c.translations?.az?.formatLabel || resolvedAz.formatLabel || '',
                        detailedDesc: c.detailedDesc || c.translations?.az?.detailedDesc || (resolvedAz.overview || []).join('\n\n'),
                        methodology: c.methodology || c.translations?.az?.methodology || resolvedAz.methodology || '',
                        detailModules: serializeModulesToText(c.detailModules || c.translations?.az?.detailModules) || serializeModulesToText(resolvedAz.modules),
                        whoFor: serializeListToText(c.whoFor || c.translations?.az?.whoFor) || serializeListToText(resolvedAz.whoFor),
                        outcomes: serializeListToText(c.outcomes || c.translations?.az?.outcomes) || serializeListToText(resolvedAz.outcomes)
                      });
                    }}
                    className="admin-btn-edit"
                    title="Kursu redaktə et"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>edit</span>
                    <span>Redaktə</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCourseToDelete(c)}
                    className="admin-btn-danger"
                    title="Sil"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>delete</span>
                    <span>Sil</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid #f1f5f9', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            Səhifə {currentPage} / {totalPages} (Cəmi: {filteredCourses.length} kurs)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="admin-btn-secondary"
              style={{ padding: '5px 10px', fontSize: '11px', opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              ← Əvvəlki
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(page => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  border: currentPage === page ? '1px solid #b45309' : '1px solid #cbd5e1',
                  background: currentPage === page ? '#b45309' : '#ffffff',
                  color: currentPage === page ? '#ffffff' : '#475569',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              className="admin-btn-secondary"
              style={{ padding: '5px 10px', fontSize: '11px', opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              Növbəti →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
