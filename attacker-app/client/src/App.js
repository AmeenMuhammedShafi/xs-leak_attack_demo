import React, { useState, useEffect } from 'react';
import './App.css';
import ProfilingEngine from './components/ProfilingEngine';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Timing Side-Channel Attack</h1>
        <p>Cross-origin user profiling via response time analysis</p>
      </header>
      <ProfilingEngine />
    </div>
  );
}

export default App;
