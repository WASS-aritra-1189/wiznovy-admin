// src/store/store.js
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import subjectReducer from './subjects/subjectSlice';
import audioLectureReducer from './AudioLectureslice';
import mcqTestReducer from './McqTestSlice'
import questionsReducer from './QuestionSlice'
import courseReducer from './courseSlice'
import boardReducer from './Boardsslice';
import gradeReducer from './gradeslice';
import levelReducer from './levelSlice';
import degreeReducer from './degreeSlice';
import videoLectureReducer from './videoSlice';
import streamReducer from './streamSlice';
import universityReducer from './universitySlice';
import semesterReducer from './semesterSlice';
import subjectmasterReducer from './subjectmanagementSlice';
import studyMaterialReducer from './studymaterialSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    subjects: subjectReducer,
    audioLectures: audioLectureReducer,
    mcqTest:mcqTestReducer,
    questions:questionsReducer,
    courses:courseReducer,
    boards:boardReducer,
    grades:gradeReducer,
    levels:levelReducer,
    degree:degreeReducer,
    videos:videoLectureReducer,
    streams:streamReducer,
    universities:universityReducer,
    semesters:semesterReducer,
    subject:subjectmasterReducer,
    studyMaterial: studyMaterialReducer,


  }
});