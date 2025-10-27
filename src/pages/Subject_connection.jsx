import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSubjects,
  fetchRelatedEntities,
  createSubject,
  updateSubject,
  deleteSubject,
  toggleSubjectStatus,
  setPage,
  setRowsPerPage,
  setFilters,
  setSearchKeyword,
  setFormData,
  setOpenDialog,
  setIsEditMode,
  setCurrentSubjectId,
  closeSnackbar,
  resetFormData,
  clearRefetchFlag
} from '../store/subjectmanagementSlice';

const SubjectManagement = () => {
  const dispatch = useDispatch();
  const subjectState = useSelector(state => state.subject) || {};
  
  const {
    subjects = [],
    loading = false,
    error = null,
    snackbar = { open: false, message: '', severity: 'info' },
    boards = [],
    grades = [],
    streams = [],
    semesters = [],
    degrees = [],
    universities = [],
    subjectMasters = [],
    exams = [],
    loadingBoards = false,
    loadingGrades = false,
    loadingStreams = false,
    loadingSemesters = false,
    loadingDegrees = false,
    loadingUniversities = false,
    loadingSubjectMasters = false,
    loadingExams = false,
    page = 0,
    rowsPerPage = 10,
    totalCount = 0,
    filters = {},
    searchKeyword = '',
    formData = {},
    openDialog = false,
    isEditMode = false,
    currentSubjectId = null,
    shouldRefetch = false
  } = subjectState;

  // Check authentication on component mount
  useEffect(() => {
    const token = localStorage.getItem('token') || JSON.parse(localStorage.getItem('user'))?.token;
    if (!token) {
      window.location.href = '/login';
      return;
    }
    dispatch(fetchRelatedEntities());
    dispatch(fetchSubjects({ filters, page, rowsPerPage, searchKeyword }));
  }, [dispatch]);

  // Fetch subjects when filters/pagination changes
  useEffect(() => {
    dispatch(fetchSubjects({ filters, page, rowsPerPage, searchKeyword }));
  }, [dispatch, filters, page, rowsPerPage]);

  // Auto-refetch subjects after create/update operations
  useEffect(() => {
    if (shouldRefetch) {
      dispatch(fetchSubjects({ filters, page, rowsPerPage, searchKeyword }));
      dispatch(clearRefetchFlag());
    }
  }, [shouldRefetch, dispatch, filters, page, rowsPerPage, searchKeyword]);

  // Handle page change
  const handleChangePage = (event, newPage) => {
    dispatch(setPage(newPage));
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    dispatch(setRowsPerPage(parseInt(event.target.value, 10)));
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    dispatch(setFilters({
      ...filters,
      [name]: value
    }));
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    dispatch(setSearchKeyword(e.target.value));
  };

  // Handle search submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(fetchSubjects({ filters, page: 0, rowsPerPage, searchKeyword }));
    dispatch(setPage(0));
  };

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    dispatch(setFormData({
      ...formData,
      [name]: value
    }));
  };

  // Open create dialog
  const handleOpenCreateDialog = () => {
    dispatch(setIsEditMode(false));
    dispatch(resetFormData());
    dispatch(setOpenDialog(true));
  };

  // Open edit dialog
  const handleOpenEditDialog = (subject) => {
    dispatch(setIsEditMode(true));
    dispatch(setCurrentSubjectId(subject.id));
    dispatch(setFormData({
      subMasterId: subject.subMasterId || '',
      boardId: subject.boardId || '',
      gradeId: subject.gradeId || '',
      streamId: subject.streamId || '',
      semesterId: subject.semesterId || '',
      degreeId: subject.degreeId || '',
      universityId: subject.universityId || '',
      examId: subject.examId || '',
      status: subject.status || 'ACTIVE'
    }));
    dispatch(setOpenDialog(true));
  };

  // Close dialog
  const handleCloseDialog = () => {
    dispatch(setOpenDialog(false));
  };

  // Submit form
  const handleSubmit = async () => {
    if (isEditMode) {
      dispatch(updateSubject({ id: currentSubjectId, formData }));
    } else {
      dispatch(createSubject(formData));
    }
  };

  // Delete subject
  const handleDelete = async (id) => {
    dispatch(deleteSubject(id));
  };

  // Toggle subject status
  const handleToggleStatus = async (id, currentStatus) => {
    dispatch(toggleSubjectStatus({ id, currentStatus }));
  };

  // Close snackbar
  const handleCloseSnackbar = () => {
    dispatch(closeSnackbar());
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Subject Management</h1>
        
        {/* Search Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="flex-grow">
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search by subject name, code, etc."
                value={searchKeyword}
                onChange={handleSearchChange}
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition duration-200"
            >
              Search
            </button>
          </form>
        </div>
        
        {/* Filter Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Board</label>
              <select
                name="boardId"
                value={filters.boardId}
                onChange={handleFilterChange}
                disabled={loadingBoards}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Boards</option>
                {boards.map(board => (
                  <option key={board.id} value={board.id}>
                    {board.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
              <select
                name="gradeId"
                value={filters.gradeId}
                onChange={handleFilterChange}
                disabled={loadingGrades}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Grades</option>
                {grades.map(grade => (
                  <option key={grade.id} value={grade.id}>
                    {grade.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stream</label>
              <select
                name="streamId"
                value={filters.streamId}
                onChange={handleFilterChange}
                disabled={loadingStreams}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Streams</option>
                {streams.map(stream => (
                  <option key={stream.id} value={stream.id}>
                    {stream.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
              <select
                name="semesterId"
                value={filters.semesterId}
                onChange={handleFilterChange}
                disabled={loadingSemesters}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Semesters</option>
                {semesters.map(semester => (
                  <option key={semester.id} value={semester.id}>
                    {semester.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
              <select
                name="degreeId"
                value={filters.degreeId}
                onChange={handleFilterChange}
                disabled={loadingDegrees}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Degrees</option>
                {degrees.map(degree => (
                  <option key={degree.id} value={degree.id}>
                    {degree.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">University</label>
              <select
                name="universityId"
                value={filters.universityId}
                onChange={handleFilterChange}
                disabled={loadingUniversities}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Universities</option>
                {universities.map(university => (
                  <option key={university.id} value={university.id}>
                    {university.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
              <select
                name="examId"
                value={filters.examId}
                onChange={handleFilterChange}
                disabled={loadingExams}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Exams</option>
                {exams.map(exam => (
                  <option key={exam.id} value={exam.id}>
                    {exam.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="">All Statuses</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={handleOpenCreateDialog}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition duration-200"
          >
            Add New Subject-connection
          </button>
          <div className="text-gray-700 font-medium">
            Total Subjects: {totalCount}
          </div>
        </div>
        
        {/* Subjects Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject Master</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Board</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stream</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Semester</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Degree</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                      </div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-4 text-center text-red-500">
                      {error}
                    </td>
                  </tr>
                ) : subjects.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                      No subjects found
                    </td>
                  </tr>
                ) : (
                  subjects.map((subject) => (
                    <tr key={subject.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.subMaster?.name|| 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.board?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.grade?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.stream?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.semester?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.degree?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.university?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{subject.exam?.name || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleOpenEditDialog(subject)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Edit
                        </button>
                        
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{page * rowsPerPage + 1}</span> to{' '}
                  <span className="font-medium">{Math.min((page + 1) * rowsPerPage, totalCount)}</span> of{' '}
                  <span className="font-medium">{totalCount}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <select
                    value={rowsPerPage}
                    onChange={handleChangeRowsPerPage}
                    className="mr-4 px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    {[5, 10, 25].map((size) => (
                      <option key={size} value={size}>
                        Show {size}
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={() => dispatch(setPage(Math.max(page - 1, 0)))}
                    disabled={page === 0}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    &larr;
                  </button>
                  
                  {Array.from({ length: Math.ceil(totalCount / rowsPerPage) }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => dispatch(setPage(i))}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        page === i
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  
                  <button
                    onClick={() => dispatch(setPage(Math.min(page + 1, Math.ceil(totalCount / rowsPerPage) - 1)))}
                    disabled={page >= Math.ceil(totalCount / rowsPerPage) - 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    &rarr;
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
        
        {/* Create/Edit Dialog */}
        {openDialog && (
          <div className="fixed inset-0 bg-blue bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                  {isEditMode ? 'Edit Subject Connection' : 'Create New Subject Connection'}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Board</label>
                    <select
                      name="boardId"
                      value={formData.boardId}
                      onChange={handleInputChange}
                      disabled={loadingBoards}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Board (Optional)</option>
                      {boards.map(board => (
                        <option key={board.id} value={board.id}>
                          {board.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject Master</label>
                    <select
                      name="subMasterId"
                      value={formData.subMasterId}
                      onChange={handleInputChange}
                      disabled={loadingSubjectMasters}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Subject Master</option>
                      {subjectMasters.map(subjectMaster => (
                        <option key={subjectMaster.id} value={subjectMaster.id}>
                          {subjectMaster.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                    <select
                      name="gradeId"
                      value={formData.gradeId}
                      onChange={handleInputChange}
                      disabled={loadingGrades}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Grade</option>
                      {grades.map(grade => (
                        <option key={grade.id} value={grade.id}>
                          {grade.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stream</label>
                    <select
                      name="streamId"
                      value={formData.streamId}
                      onChange={handleInputChange}
                      disabled={loadingStreams}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Stream (Optional)</option>
                      {streams.map(stream => (
                        <option key={stream.id} value={stream.id}>
                          {stream.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                    <select
                      name="semesterId"
                      value={formData.semesterId}
                      onChange={handleInputChange}
                      disabled={loadingSemesters}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Semester (Optional)</option>
                      {semesters.map(semester => (
                        <option key={semester.id} value={semester.id}>
                          {semester.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                    <select
                      name="degreeId"
                      value={formData.degreeId}
                      onChange={handleInputChange}
                      disabled={loadingDegrees}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Degree (Optional)</option>
                      {degrees.map(degree => (
                        <option key={degree.id} value={degree.id}>
                          {degree.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">University</label>
                    <select
                      name="universityId"
                      value={formData.universityId}
                      onChange={handleInputChange}
                      disabled={loadingUniversities}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select University (Optional)</option>
                      {universities.map(university => (
                        <option key={university.id} value={university.id}>
                          {university.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Exam</label>
                    <select
                      name="examId"
                      value={formData.examId}
                      onChange={handleInputChange}
                      disabled={loadingExams}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Exam (Optional)</option>
                      {exams.map(exam => (
                        <option key={exam.id} value={exam.id}>
                          {exam.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={handleCloseDialog}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!formData.subMasterId || !(formData.gradeId || formData.semesterId || formData.examId || formData.degreeId || formData.streamId || formData.universityId)}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isEditMode ? 'Update' : 'Create'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Snackbar for notifications */}
        {snackbar.open && (
          <div className={`fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${
            snackbar.severity === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {snackbar.severity === 'success' ? (
                  <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium">{snackbar.message}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={handleCloseSnackbar}
                  className="inline-flex rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubjectManagement;