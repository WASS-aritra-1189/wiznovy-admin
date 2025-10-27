import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { toast } from 'react-toastify';

// Async thunks
export const fetchSemesters = createAsyncThunk(
  'semesters/fetchSemesters',
  async ({ limit, offset, status, keyword = '' }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/semester/list`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit, offset, status, keyword }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch semesters');
    }
  }
);

export const createSemester = createAsyncThunk(
  'semesters/createSemester',
  async (name, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/semester`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Semester created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create semester');
      return rejectWithValue(error.response?.data?.message || 'Failed to create semester');
    }
  }
);

export const updateSemester = createAsyncThunk(
  'semesters/updateSemester',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_BASE_URL}/semester/${id}`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Semester updated successfully');
      return { id, name };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update semester');
      return rejectWithValue(error.response?.data?.message || 'Failed to update semester');
    }
  }
);

export const updateSemesterStatus = createAsyncThunk(
  'semesters/updateSemesterStatus',
  async ({ id, currentStatus }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = currentStatus === 'ACTIVE' ? 'DEACTIVE' : 'ACTIVE';
      await axios.put(
        `${API_BASE_URL}/semester/status/${id}`,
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

// Initial state
const initialState = {
  semesters: [],
  loading: false,
  error: null,
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
    status: 'ACTIVE'
  }
};

// Slice
const semesterSlice = createSlice({
  name: 'semesters',
  initialState,
  reducers: {
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
    resetForm: (state) => {
      // Reset form-related state if needed
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch semesters
      .addCase(fetchSemesters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSemesters.fulfilled, (state, action) => {
        state.loading = false;
        state.semesters = action.payload.result || [];
        state.pagination.total = action.payload.total || 0;
      })
      .addCase(fetchSemesters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create semester
      .addCase(createSemester.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createSemester.fulfilled, (state, action) => {
        state.loading = false;
        state.semesters.unshift(action.payload);
      })
      .addCase(createSemester.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update semester
      .addCase(updateSemester.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateSemester.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.semesters.findIndex(semester => semester.id === action.payload.id);
        if (index !== -1) {
          state.semesters[index].name = action.payload.name;
        }
      })
      .addCase(updateSemester.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update semester status
      .addCase(updateSemesterStatus.fulfilled, (state, action) => {
        const index = state.semesters.findIndex(semester => semester.id === action.payload.id);
        if (index !== -1) {
          state.semesters[index].status = action.payload.status;
        }
      });
  }
});

export const {
  setPagination,
  clearError,
  resetForm
} = semesterSlice.actions;

export default semesterSlice.reducer;