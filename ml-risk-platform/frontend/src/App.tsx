import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import CreditDetail from './components/CreditDetail';
import UploadBatch from './components/UploadBatch';
import AddApplication from './components/AddApplication';
import BatchHistory from './components/BatchHistory';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/loan/:id" element={<CreditDetail />} />
          <Route path="/upload" element={<UploadBatch />} />
          <Route path="/add-application" element={<AddApplication />} />
          <Route path="/history" element={<BatchHistory />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
