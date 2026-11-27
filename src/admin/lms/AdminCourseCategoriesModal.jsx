import React from 'react';
import AdminCategoryManagerModal from '../shared/AdminCategoryManagerModal';

export default function AdminCourseCategoriesModal({ isOpen, onClose, onSelectCategory }) {
  return (
    <AdminCategoryManagerModal
      isOpen={isOpen}
      onClose={onClose}
      onSelectCategory={onSelectCategory}
      entityType="course"
      selectValueField="key"
      title="Kurs Kateqoriyaları və Tərcümələri"
      createTitle="Yeni Kurs Kateqoriyası Yarat"
      itemLabel="kurs"
      defaultIcon="psychology"
    />
  );
}
