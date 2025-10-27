import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { toast } from 'react-toastify';

// Async thunks
export const fetchStreams = createAsyncThunk(
  'streams/fetchStreams',
  async ({ limit, offset, status, keyword = '' }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/stream/list`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit, offset, status, keyword }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch streams');
    }
  }
);

export const createStream = createAsyncThunk(
  'streams/createStream',
  async (name, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/stream`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Stream created successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create stream');
      return rejectWithValue(error.response?.data?.message || 'Failed to create stream');
    }
  }
);

export const updateStream = createAsyncThunk(
  'streams/updateStream',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${API_BASE_URL}/stream/${id}`,
        { name },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Stream updated successfully');
      return { id, name };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update stream');
      return rejectWithValue(error.response?.data?.message || 'Failed to update stream');
    }
  }
);

export const updateStreamStatus = createAsyncThunk(
  'streams/updateStreamStatus',
  async ({ id, currentStatus }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = currentStatus === 'ACTIVE' ? 'DEACTIVE' : 'ACTIVE';
      await axios.put(
        `${API_BASE_URL}/stream/status/${id}`,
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

export const fetchAllSemesters = createAsyncThunk(
  'streams/fetchAllSemesters',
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
  'streams/fetchConnectedSemesters',
  async (streamId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/stream-sem/${streamId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data.result || [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch semester connections');
    }
  }
);

export const connectSemestersToStream = createAsyncThunk(
  'streams/connectSemestersToStream',
  async ({ streamId, semesterIds }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      const promises = semesterIds.map(semesterId => 
        axios.post(`${API_BASE_URL}/stream-sem`, {
          streamId,
          semesterId
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      
      await Promise.all(promises);
      toast.success('Semesters connected successfully');
      return { streamId, semesterIds };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to connect semesters');
      return rejectWithValue(error.response?.data?.message || 'Failed to connect semesters');
    }
  }
);

export const removeSemesterConnection = createAsyncThunk(
  'streams/removeSemesterConnection',
  async ({ connectionId, streamId }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/stream-sem/remove/${connectionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Connection removed successfully');
      return { connectionId, streamId };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove connection');
      return rejectWithValue(error.response?.data?.message || 'Failed to remove connection');
    }
  }
);

// Initial state
const initialState = {
  streams: [],
  loading: false,
  error: null,
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
    status: 'ACTIVE'
  },
  selectedStream: null,
  semesters: [],
  connectedSemesters: [],
  showSemesterModal: false,
  selectedSemesters: [],
  loadingSemesters: false,
  loadingConnections: false
};

// Slice
const streamSlice = createSlice({
  name: 'streams',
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
    setSelectedStream: (state, action) => {
      state.selectedStream = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    resetForm: (state) => {
      state.selectedSemesters = [];
      state.selectedStream = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch streams
      .addCase(fetchStreams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStreams.fulfilled, (state, action) => {
        state.loading = false;
        state.streams = action.payload.result || [];
        state.pagination.total = action.payload.total || 0;
      })
      .addCase(fetchStreams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create stream
      .addCase(createStream.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createStream.fulfilled, (state, action) => {
        state.loading = false;
        state.streams.unshift(action.payload);
      })
      .addCase(createStream.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update stream
      .addCase(updateStream.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStream.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.streams.findIndex(stream => stream.id === action.payload.id);
        if (index !== -1) {
          state.streams[index].name = action.payload.name;
        }
      })
      .addCase(updateStream.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update stream status
      .addCase(updateStreamStatus.fulfilled, (state, action) => {
        const index = state.streams.findIndex(stream => stream.id === action.payload.id);
        if (index !== -1) {
          state.streams[index].status = action.payload.status;
        }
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
      // Connect semesters to stream
      .addCase(connectSemestersToStream.fulfilled, (state, action) => {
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
  setSelectedStream,
  clearError,
  resetForm
} = streamSlice.actions;

export default streamSlice.reducer;