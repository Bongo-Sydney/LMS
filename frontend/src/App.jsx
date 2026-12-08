import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [status, setStatus] = useState('Connecting...');

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    
    axios.get(`${apiUrl}/health`)
      .then(response => setStatus(response.data.status))
      .catch(() => setStatus('Failed to connect to backend'));
  }, []);

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <h1 className="text-3xl font-bold text-blue-600">
        LMS Status: {status}
      </h1>
    </div>
  );
}

export default App;
