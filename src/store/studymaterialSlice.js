import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Async thunks
export const fetchSubjects = createAsyncThunk(
  'studyMaterial/fetchSubjects',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/subject/list', {
        params: { limit: 100, offset: 0, status: 'ACTIVE' }
      });
      return response.data?.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subjects');
    }
  }
);

export const fetchCourses = createAsyncThunk(
  'studyMaterial/fetchCourses',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/course/admin', {
        params: { limit: 100, offset: 0, status: 'ACTIVE' }
      });
      return response.data?.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch courses');
    }
  }
);

export const fetchUnits = createAsyncThunk(
  'studyMaterial/fetchUnits',
  async ({ id, activeTab }, { rejectWithValue }) => {
    try {
      const endpoint = activeTab === "subjects" 
        ? `/unit/list?subjectId=${id}&limit=100&offset=0`
        : `/unit/list?courseId=${id}&limit=100&offset=0`;
      
      const response = await api.get(endpoint);
      return response.data?.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch units');
    }
  }
);

export const fetchStudyMaterials = createAsyncThunk(
  'studyMaterial/fetchStudyMaterials',
  async ({ unitId, accessTypeFilter = "" }, { rejectWithValue }) => {
    try {
      const params = {};
      if (unitId) params.unitId = unitId;
      if (accessTypeFilter) params.accessTypes = accessTypeFilter;
      
      const response = await api.get('/study-material/list', { params });
      
      // Process materials with fixed URLs
      const materialsWithFixedUrls = (response.data?.result || []).map(material => ({
        ...material,
        fileUrl: fixFileUrl(material.fileUrl),
        thumbnailUrl: fixFileUrl(material.thumbnailUrl),
        fileName: material.filePath ? material.filePath.split('/').pop() : null,
        isSupported: material.filePath ? isSupportedFormat(material.filePath) : false
      }));
      
      return materialsWithFixedUrls;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch study materials');
    }
  }
);

export const addStudyMaterial = createAsyncThunk(
  'studyMaterial/addStudyMaterial',
  async ({ payload, activeTab }, { rejectWithValue }) => {
    try {
      const finalPayload = {
        ...payload,
        price: payload.accessTypes === "PAID" ? parseFloat(payload.price) : 0,
        validityDays: payload.validityDays || 0
      };
      
      const response = await api.post("/study-material", finalPayload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add study material');
    }
  }
);

export const updateStudyMaterial = createAsyncThunk(
  'studyMaterial/updateStudyMaterial',
  async ({ materialId, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/study-material/${materialId}`, {
        ...data,
        price: data.accessTypes === "PAID" ? parseFloat(data.price) : 0,
        validityDays: data.validityDays || 0
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update study material');
    }
  }
);

export const uploadFile = createAsyncThunk(
  'studyMaterial/uploadFile',
  async ({ file, materialId, type }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const endpoint = type === 'thumbnail' 
        ? `/study-material/thumbnail/${materialId}`
        : `/study-material/pdf/${materialId}`;
      
      const response = await api.put(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return { materialId, type, data: response.data };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload file');
    }
  }
);

// Helper functions
const supportedFormats = ['.pdf', '.doc', '.docx', '.txt', '.ppt', '.pptx'];

const isSupportedFormat = (filename) => {
  if (!filename) return false;
  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  return supportedFormats.includes(extension);
};

const fixFileUrl = (url) => {
  if (!url) return null;
  
  let fixedUrl = url.replace(/\\/g, '/');
  
  if (fixedUrl.includes('localhost') && !API_BASE_URL.includes('localhost')) {
    const urlPath = fixedUrl.split('/').slice(3).join('/');
    fixedUrl = `${API_BASE_URL}/${urlPath}`;
  }
  
  return fixedUrl;
};

const initialState = {
  activeTab: "subjects",
  
  // Subjects state
  subjects: [],
  subjectUnits: [],
  filteredSubjects: [],
  selectedSubject: "",
  selectedSubjectUnit: "",
  subjectStudyMaterials: [],
  
  // Courses state
  courses: [],
  courseUnits: [],
  filteredCourses: [],
  selectedCourse: "",
  selectedCourseUnit: "",
  courseStudyMaterials: [],
  
  // Common states
  loading: false,
  message: "",
  shouldRefetchMaterials: false,
  
  // Form states
  title: "",
  description: "",
  price: 0,
  accessTypes: "FREE",
  validityDays: 0,
  editingMaterial: null,
  selectedFile: null,
  
  // Filter states
  filters: {
    board: "",
    grade: "",
    stream: "",
    semester: "",
    degree: "",
    university: "",
    name: "",
    accessTypes: ""
  },
  
  // Filter options
  filterOptions: {
    boards: [],
    grades: [],
    streams: [],
    semesters: [],
    degrees: [],
    universities: [],
    names: []
  }
};

const studyMaterialSlice = createSlice({
  name: 'studyMaterial',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    
    setSelectedSubject: (state, action) => {
      state.selectedSubject = action.payload;
      state.selectedSubjectUnit = "";
      state.subjectStudyMaterials = [];
    },
    
    setSelectedCourse: (state, action) => {
      state.selectedCourse = action.payload;
      state.selectedCourseUnit = "";
      state.courseStudyMaterials = [];
    },
    
    setSelectedSubjectUnit: (state, action) => {
      state.selectedSubjectUnit = action.payload;
    },
    
    setSelectedCourseUnit: (state, action) => {
      state.selectedCourseUnit = action.payload;
    },
    
    setFormData: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    
    setEditingMaterial: (state, action) => {
      state.editingMaterial = action.payload;
      if (action.payload) {
        state.title = action.payload.title;
        state.description = action.payload.description || "";
        state.accessTypes = action.payload.accessTypes;
        state.price = action.payload.price || 0;
        state.validityDays = action.payload.validityDays || 0;
      }
    },
    
    resetForm: (state) => {
      state.title = "";
      state.description = "";
      state.accessTypes = "FREE";
      state.price = 0;
      state.validityDays = 0;
      state.selectedFile = null;
      state.editingMaterial = null;
    },
    
    setFilter: (state, action) => {
      const { filterType, value } = action.payload;
      state.filters[filterType] = value;
    },
    
    clearFilters: (state) => {
      state.filters = {
        board: "",
        grade: "",
        stream: "",
        semester: "",
        degree: "",
        university: "",
        name: "",
        accessTypes: ""
      };
    },
    
    setMessage: (state, action) => {
      state.message = action.payload;
    },
    
    clearMessage: (state) => {
      state.message = "";
    },
    
    clearRefetchFlag: (state) => {
      state.shouldRefetchMaterials = false;
    },
    
    // Filter subjects and courses based on filters
    applyFilters: (state) => {
      const { filters } = state;
      
      if (state.activeTab === "subjects") {
        let filtered = [...state.subjects];
        
        if (filters.board) {
          filtered = filtered.filter(item => item.board?.name === filters.board);
        }
        if (filters.grade) {
          filtered = filtered.filter(item => item.grade?.name === filters.grade);
        }
        if (filters.stream) {
          filtered = filtered.filter(item => item.stream?.name === filters.stream);
        }
        if (filters.semester) {
          filtered = filtered.filter(item => item.semester?.name === filters.semester);
        }
        if (filters.degree) {
          filtered = filtered.filter(item => item.degree?.name === filters.degree);
        }
        if (filters.university) {
          filtered = filtered.filter(item => item.university?.name === filters.university);
        }
        if (filters.name) {
          filtered = filtered.filter(item => item.subMaster?.name === filters.name);
        }
        
        state.filteredSubjects = filtered;
      } else {
        let filtered = [...state.courses];
        
        if (filters.grade) {
          filtered = filtered.filter(item => item.grade?.name === filters.grade);
        }
        if (filters.stream) {
          filtered = filtered.filter(item => item.stream?.name === filters.stream);
        }
        if (filters.semester) {
          filtered = filtered.filter(item => item.semester?.name === filters.semester);
        }
        if (filters.degree) {
          filtered = filtered.filter(item => item.degree?.name === filters.degree);
        }
        if (filters.university) {
          filtered = filtered.filter(item => item.university?.name === filters.university);
        }
        if (filters.name) {
          filtered = filtered.filter(item => item.name === filters.name);
        }
        
        state.filteredCourses = filtered;
      }
    },
    
    // Extract filter options from data
    extractFilterOptions: (state) => {
      const allItems = [...state.subjects, ...state.courses];
      const boards = [...new Set(allItems.map(item => item.board?.name).filter(Boolean))];
      const grades = [...new Set(allItems.map(item => item.grade?.name).filter(Boolean))];
      const streams = [...new Set(allItems.map(item => item.stream?.name).filter(Boolean))];
      const semesters = [...new Set(allItems.map(item => item.semester?.name).filter(Boolean))];
      const degrees = [...new Set(allItems.map(item => item.degree?.name).filter(Boolean))];
      const universities = [...new Set(allItems.map(item => item.university?.name).filter(Boolean))];
      const names = [...new Set(allItems.map(item => 
        item.subMaster?.name || item.name
      ).filter(Boolean))];
      
      state.filterOptions = {
        boards,
        grades,
        streams,
        semesters,
        degrees,
        universities,
        names
      };
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Subjects
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.subjects = action.payload;
        state.filteredSubjects = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      
      // Fetch Courses
      .addCase(fetchCourses.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload;
        state.filteredCourses = action.payload;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      
      // Fetch Units
      .addCase(fetchUnits.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUnits.fulfilled, (state, action) => {
        state.loading = false;
        if (state.activeTab === "subjects") {
          state.subjectUnits = action.payload;
        } else {
          state.courseUnits = action.payload;
        }
      })
      .addCase(fetchUnits.rejected, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      
      // Fetch Study Materials
      .addCase(fetchStudyMaterials.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStudyMaterials.fulfilled, (state, action) => {
        state.loading = false;
        if (state.activeTab === "subjects") {
          state.subjectStudyMaterials = action.payload;
        } else {
          state.courseStudyMaterials = action.payload;
        }
      })
      .addCase(fetchStudyMaterials.rejected, (state, action) => {
        state.loading = false;
        state.message = action.payload;
      })
      
      // Add Study Material
      .addCase(addStudyMaterial.pending, (state) => {
        state.loading = true;
      })
      .addCase(addStudyMaterial.fulfilled, (state) => {
        state.loading = false;
        state.message = "✅ Study material added successfully!";
        state.editingMaterial = null;
        state.title = "";
        state.description = "";
        state.accessTypes = "FREE";
        state.price = 0;
        state.validityDays = 0;
        state.shouldRefetchMaterials = true;
      })
      .addCase(addStudyMaterial.rejected, (state, action) => {
        state.loading = false;
        state.message = `❌ ${action.payload}`;
      })
      
      // Update Study Material
      .addCase(updateStudyMaterial.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateStudyMaterial.fulfilled, (state) => {
        state.loading = false;
        state.message = "✅ Study material updated successfully!";
        state.editingMaterial = null;
        state.title = "";
        state.description = "";
        state.accessTypes = "FREE";
        state.price = 0;
        state.validityDays = 0;
        state.shouldRefetchMaterials = true;
      })
      .addCase(updateStudyMaterial.rejected, (state, action) => {
        state.loading = false;
        state.message = `❌ ${action.payload}`;
      })
      
      // Upload File
      .addCase(uploadFile.pending, (state) => {
        state.message = "⏳ Uploading file...";
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.message = "✅ File uploaded successfully!";
        // Set flag to trigger refetch
        state.shouldRefetchMaterials = true;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.message = `❌ ${action.payload}`;
      });
  }
});

export const {
  setActiveTab,
  setSelectedSubject,
  setSelectedCourse,
  setSelectedSubjectUnit,
  setSelectedCourseUnit,
  setFormData,
  setEditingMaterial,
  resetForm,
  setFilter,
  clearFilters,
  setMessage,
  clearMessage,
  clearRefetchFlag,
  applyFilters,
  extractFilterOptions
} = studyMaterialSlice.actions;

export default studyMaterialSlice.reducer;