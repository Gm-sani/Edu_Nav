// App.jsx
import React from 'react';
import { Routes, Route, Navigate } from "react-router-dom"; // Remove Router import
import { AuthProvider } from './Component/AuthContext';
import ProtectedRoute from './Component/ProtectedRoute';
import Navbar from './Component/Navbar';
import Login from './Component/Login';
import SignUp from './Component/SignUp';
import Profile from './Component/Profile';
import ApplicationForm from './Component/ApplicationForm';

function App() {
  return (
    // Remove <Router> wrapper
    <AuthProvider>
      <div className='bg-slate-50'>
        <Navbar />
        <Routes>
          <Route path='/' element={<Navigate to="/application" />} />
          <Route path='/login' element={<Login />} />
          <Route path='/signup' element={<SignUp />} />
          <Route path='/profile' element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path='/application' element={
            <ProtectedRoute>
              <ApplicationForm />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;