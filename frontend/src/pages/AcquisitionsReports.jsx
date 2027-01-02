import { useState, useEffect } from 'react';
import api from '../api';

const emptyForm = { title: '', author: '', quantity: 1, estimatedCost: 1500, supplier: '' };
const nextStatus = { REQUESTED: 'APPROVED', APPROVED: 'ORDERED', ORDERED: 'RECEIVED' };

export default function AcquisitionsReports() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const showError = (err) => setError(err.response?.data?.error || err.message);

  const load = async () => {
    try {
      const [o, d] = await Promise.all([api.get('/acquisitions'), api.get('/reports/dashboard')]);
      setOrders(o.data);
      setStats(d.data);
      setError('');
    } catch (err) {
      showError(err);
    }
  };

  useEffect(() => { load(); }, []);

  const createOrder = async (e) => {
    e.preventDefault();
    try {
      await api.post('/acquisitions', form);
      setForm(emptyForm);
      load();
    } catch (err) {
      showError(err);
    }
  };

  const advanceStatus = async (order) => {
    try {
      await api.put(`/acquisitions/${order.id}/status`, { status: nextStatus[order.status] });
      load();
    } catch (err) {
      showError(err);
    }
  };

  // A plain link would not send the login token, so fetch the file through api
  const downloadCsv = async () => {
    try {
      const res = await api.get('/reports/export/loans.csv', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'loans.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.status === 403 ? 'Only librarians and admins can export loans' : err.message);
    }
  };

  const input = (key, placeholder, type = 'text', required = true) => (
    <input className="border p-2" type={type} placeholder={placeholder} value={form[key]}
      onChange={e => setForm({ ...form, [key]: e.target.value })} required={required} />
  );

  const card = (label, value) => (
    <div className="bg-white p-4 shadow rounded">
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Acquisitions (Purchase Orders)</h2>
      {error && <p className="text-red-600">{error}</p>}
      <form onSubmit={createOrder} className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-white p-4 rounded shadow">
        {input('title', 'Title')}
        {input('author', 'Author')}
        {input('quantity', 'Qty', 'number')}
        {input('estimatedCost', 'Cost', 'number')}
        {input('supplier', 'Supplier', 'text', false)}
        <button className="bg-indigo-600 text-white p-2 rounded">Create Order</button>
      </form>
      <table className="w-full bg-white shadow rounded text-sm">
        <thead className="bg-gray-200">
          <tr><th className="p-2">ID</th><th>Title</th><th>Qty</th><th>Cost</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id} className="border-t text-center">
              <td className="p-2">{o.id}</td>
              <td>{o.title}</td>
              <td>{o.quantity}</td>
              <td>Ksh {o.estimatedCost}</td>
              <td>{o.status}</td>
              <td>
                {nextStatus[o.status] && (
                  <button onClick={() => advanceStatus(o)} className="text-blue-600 underline">Advance</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="text-xl font-bold">Dashboard & Reports</h2>
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {card('Total Titles', stats.totalTitles)}
          {card('Total Copies', stats.totalCopies)}
          {card('Active Loans', stats.activeLoans)}
          {card('Unpaid Fines (Ksh)', stats.unpaidFinesTotal)}
          {card('Acquisitions Spend (Ksh)', stats.acquisitionsSpend)}
          <div className="bg-white p-4 shadow rounded flex items-center justify-center">
            <button onClick={downloadCsv} className="bg-gray-800 text-white px-3 py-2 rounded text-sm">Download Loans CSV</button>
          </div>
        </div>
      )}
    </div>
  );
}
