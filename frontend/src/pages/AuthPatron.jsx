import { useState, useEffect } from 'react';
import api from '../api';

export default function AuthPatron({ user, onLogin }) {
  const [username, setUsername] = useState('student1');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [patrons, setPatrons] = useState([]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  useEffect(() => {
    if (user && ['LIBRARIAN', 'ADMIN', 'ASSISTANT'].includes(user.role)) {
      api.get('/patrons').then(r => setPatrons(r.data)).catch(() => {});
    }
  }, [user]);

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96 space-y-4">
          <h2 className="text-2xl font-bold text-blue-700">LMS Login</h2>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <input className="w-full border p-2 rounded" value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" />
          <input className="w-full border p-2 rounded" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" />
          <button className="w-full bg-blue-600 text-white p-2 rounded">Login</button>
          <p className="text-xs text-gray-500">Demo: student1 / librarian / admin (password123)</p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Patron Management</h2>
      {patrons.length === 0 ? <p>No patrons loaded (requires staff role).</p> : (
        <table className="w-full bg-white shadow rounded">
          <thead className="bg-gray-200"><tr><th className="p-2">Name</th><th>Type</th><th>Status</th><th>Loans</th><th>Action</th></tr></thead>
          <tbody>
            {patrons.map(p => (
              <tr key={p.id} className="border-t text-center">
                <td className="p-2">{p.user.fullName}</td>
                <td>{p.membershipType}</td>
                <td>{p.status}</td>
                <td>{p.loans.length}</td>
                <td>
                  <button
                    onClick={() => api.put(`/patrons/${p.id}/status`, { status: p.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }).then(() => window.location.reload())}
                    className="text-blue-600 underline text-sm"
                  >Toggle Status</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
