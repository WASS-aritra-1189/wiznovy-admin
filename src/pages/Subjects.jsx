// src/components/SubjectMaster.js
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSubjects,
  createSubject,
  updateSubject,
  updateSubjectStatus,
  uploadSubjectImage,
  setSearch,
  setStatusFilter,
  setCurrentPage,
  clearError,
} from '../store/subjects/subjectSlice';
import { API_BASE_URL } from '../config/api';

const SubjectMaster = () => {
  const dispatch = useDispatch();
  const {
    items: subjects,
    loading,
    error,
    currentPage,
    total,
    statusFilter,
    search,
  } = useSelector((state) => state.subjects);

  const [modalOpen, setModalOpen] = useState(false);
  const [currentSubject, setCurrentSubject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    status: 'ACTIVE',
    imageFile: null,
    imagePreview: '',
    existingImage: ''
  });

  // Get token from localStorage
  const getAuthToken = () => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.token;
      } catch (e) {
        console.error('Error parsing user data:', e);
        return null;
      }
    }
    return null;
  };

  // Fetch subjects when page, filter, or search changes
  useEffect(() => {
    dispatch(fetchSubjects({ page: currentPage, statusFilter, search }));
  }, [dispatch, currentPage, statusFilter, search]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 'ACTIVE' : 'PENDING') : value
    }));
  };

  // Handle image file selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
      dispatch(clearError());
      // You might want to set a specific error here
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      dispatch(clearError());
      // You might want to set a specific error here
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setFormData(prev => ({
      ...prev,
      imageFile: file,
      imagePreview: previewUrl,
      existingImage: ''
    }));
  };

  // Toggle subject status
  const handleStatusToggle = async (subjectId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'PENDING' : 'ACTIVE';
    dispatch(updateSubjectStatus({ id: subjectId, status: newStatus }));
  };

  // Handle search input
  const handleSearch = (e) => {
    dispatch(setSearch(e.target.value));
    dispatch(setCurrentPage(1));
  };

  // Edit subject
  const handleEdit = (subject) => {
    setCurrentSubject(subject);
    setFormData({
      name: subject.name,
      status: subject.status,
      imageFile: null,
      imagePreview: '',
      existingImage: subject.image || ''
    });
    setModalOpen(true);
  };

  // Delete subject
  const handleDelete = async () => {
    if (subjectToDelete) {
      dispatch(updateSubjectStatus({ id: subjectToDelete.id, status: 'DELETED' }));
      setDeleteConfirm(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      status: 'ACTIVE',
      imageFile: null,
      imagePreview: '',
      existingImage: ''
    });
    setCurrentSubject(null);
    setModalOpen(false);
    dispatch(clearError());
  };

  // Upload image only (separate API call)
  const uploadImage = async (imageFile, subjectId) => {
    try {
      setUploadingImage(true);
      await dispatch(uploadSubjectImage({ id: subjectId, imageFile })).unwrap();
    } catch (err) {
      throw err;
    } finally {
      setUploadingImage(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const subjectPayload = {
        name: formData.name,
        status: formData.status,
        image: formData.existingImage
      };

      if (currentSubject) {
        // Update existing subject
        await dispatch(updateSubject({ id: currentSubject.id, ...subjectPayload })).unwrap();
        
        // Upload new image if provided
        if (formData.imageFile) {
          await uploadImage(formData.imageFile, currentSubject.id);
        }
      } else {
        // Create new subject
        const newSubject = await dispatch(createSubject(subjectPayload)).unwrap();
        
        // Upload image if provided for new subject
        if (formData.imageFile && newSubject.id) {
          await uploadImage(formData.imageFile, newSubject.id);
        }
      }
      
      resetForm();
      // Refresh the list
      dispatch(fetchSubjects({ page: currentPage, statusFilter, search }));
    } catch (err) {
      // Error is already handled by the thunk
    }
  };

  // Remove image from form
  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      imageFile: null,
      imagePreview: '',
      existingImage: ''
    }));
  };

  // Check if user is authenticated
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      // You might want to redirect to login or handle this differently
    }
  }, []);

  return (
    // 
    <h1>Here The Subjets Will Come</h1>
  );
};

export default SubjectMaster;