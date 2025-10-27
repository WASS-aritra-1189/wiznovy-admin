import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { toast } from 'react-toastify';

// Async thunks
export const fetchUniversities = createAsyncThunk(
  'universities/fetchUniversities',
  async ({ limit, offset, status, keyword = '' }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/university/list`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit, offset, status, keyword }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch universities');
    }
  }
);

export const createUniversity = createAsyncThunk(
  'universities/createUniversity',
  async (name, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/university`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('University created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create university');
      return rejectWithValue(error.response?.data?.message || 'Failed to create university');
    }
  }
);

export const updateUniversity = createAsyncThunk(
  'universities/updateUniversity',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_BASE_URL}/university/${id}`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('University updated successfully');
      return { id, name };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update university');
      return rejectWithValue(error.response?.data?.message || 'Failed to update university');
    }
  }
);

export const updateUniversityStatus = createAsyncThunk(
  'universities/updateUniversityStatus',
  async ({ id, currentStatus }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = currentStatus === 'ACTIVE' ? 'DEACTIVE' : 'ACTIVE';
      await axios.put(
        `${API_BASE_URL}/university/status/${id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Status updated to ${newStatus}`);
      return { id, status: newStatus };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const updateUniversityIcon = createAsyncThunk(
  'universities/updateUniversityIcon',
  async ({ id, imageFile }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', imageFile);

      await axios.put(`${API_BASE_URL}/university/icon/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success('Icon updated successfully');
      return { id };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update icon');
      return rejectWithValue(error.response?.data?.message || 'Failed to update icon');
    }
  }
);

export const fetchAllSemesters = createAsyncThunk(
  'universities/fetchAllSemesters',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/semester/list`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { status: 'ACTIVE', limit: 100, offset: 0, keyword: '' }
      });
      return response.data.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch semesters');
    }
  }
);

export const fetchConnectedSemesters = createAsyncThunk(
  'universities/fetchConnectedSemesters',
  async (universityId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/uni-sem/${universityId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch semester connections');
    }
  }
);

export const connectSemestersToUniversity = createAsyncThunk(
  'universities/connectSemestersToUniversity',
  async ({ universityId, semesterIds }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const promises = semesterIds.map(semesterId => 
        axios.post(`${API_BASE_URL}/uni-sem`, {
          universityId,
          semesterId
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      
      await Promise.all(promises);
      toast.success('Semesters connected successfully');
      return { universityId, semesterIds };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to connect semesters');
      return rejectWithValue(error.response?.data?.message || 'Failed to connect semesters');
    }
  }
);

export const removeSemesterConnection = createAsyncThunk(
  'universities/removeSemesterConnection',
  async ({ connectionId, universityId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/uni-sem/remove/${connectionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Connection removed successfully');
      return { connectionId, universityId };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove connection');
      return rejectWithValue(error.response?.data?.message || 'Failed to remove connection');
    }
  }
);

// Initial state
const initialState = {
  universities: [],
  loading: false,
  error: null,
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
    status: 'ACTIVE'
  },
  selectedUniversity: null,
  semesters: [],
  connectedSemesters: [],
  showSemesterModal: false,
  selectedSemesters: [],
  loadingSemesters: false,
  loadingConnections: false,
  imageFile: null,
  imagePreview: null
};

// Slice
const universitySlice = createSlice({
  name: 'universities',
  initialState,
  reducers: {
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setSelectedSemesters: (state, action) => {
      state.selectedSemesters = action.payload;
    },
    setShowSemesterModal: (state, action) => {
      state.showSemesterModal = action.payload;
    },
    setSelectedUniversity: (state, action) => {
      state.selectedUniversity = action.payload;
    },
    setImageFile: (state, action) => {
      state.imageFile = action.payload;
    },
    setImagePreview: (state, action) => {
      state.imagePreview = action.payload;
    },
    clearForm: (state) => {
      state.selectedSemesters = [];
      state.selectedUniversity = null;
      state.imageFile = null;
      state.imagePreview = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch universities
      .addCase(fetchUniversities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUniversities.fulfilled, (state, action) => {
        state.loading = false;
        state.universities = action.payload.result || [];
        state.pagination.total = action.payload.total || 0;
      })
      .addCase(fetchUniversities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create university
      .addCase(createUniversity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUniversity.fulfilled, (state, action) => {
        state.loading = false;
        state.universities.unshift(action.payload);
      })
      .addCase(createUniversity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update university
      .addCase(updateUniversity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUniversity.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.universities.findIndex(university => university.id === action.payload.id);
        if (index !== -1) {
          state.universities[index].name = action.payload.name;
        }
      })
      .addCase(updateUniversity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update university status
      .addCase(updateUniversityStatus.fulfilled, (state, action) => {
        const index = state.universities.findIndex(university => university.id === action.payload.id);
        if (index !== -1) {
          state.universities[index].status = action.payload.status;
        }
      })
      // Update university icon
      .addCase(updateUniversityIcon.fulfilled, (state) => {
        // Icon update is handled by refetching the universities list
      })
      // Fetch all semesters
      .addCase(fetchAllSemesters.pending, (state) => {
        state.loadingSemesters = true;
      })
      .addCase(fetchAllSemesters.fulfilled, (state, action) => {
        state.loadingSemesters = false;
        state.semesters = action.payload;
      })
      .addCase(fetchAllSemesters.rejected, (state, action) => {
        state.loadingSemesters = false;
        state.error = action.payload;
      })
      // Fetch connected semesters
      .addCase(fetchConnectedSemesters.pending, (state) => {
        state.loadingConnections = true;
      })
      .addCase(fetchConnectedSemesters.fulfilled, (state, action) => {
        state.loadingConnections = false;
        state.connectedSemesters = action.payload;
      })
      .addCase(fetchConnectedSemesters.rejected, (state, action) => {
        state.loadingConnections = false;
        state.error = action.payload;
      })
      // Connect semesters to university
      .addCase(connectSemestersToUniversity.fulfilled, (state, action) => {
        state.selectedSemesters = [];
      })
      // Remove semester connection
      .addCase(removeSemesterConnection.fulfilled, (state, action) => {
        state.connectedSemesters = state.connectedSemesters.filter(
          connection => connection.id !== action.payload.connectionId
        );
      });
  }
});

export const {
  setPagination,
  setSelectedSemesters,
  setShowSemesterModal,
  setSelectedUniversity,
  setImageFile,
  setImagePreview,
  clearForm,
  clearError
} = universitySlice.actions;

export default universitySlice.reducer;