import { useState } from 'react';
import AuthPatron from './pages/AuthPatron';
import CatalogueSerials from './pages/CatalogueSerials';
import CirculationFines from './pages/CirculationFines';
import ReservationsNotifications from './pages/ReservationsNotifications';
import AcquisitionsReports from './pages/AcquisitionsReports';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [tab, setTab] = useState('patrons');

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  if (!user) return <AuthPatron onLogin={(u) => { setUser(u); setTab('patrons'); }} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-700 text-white p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => setTab('patrons')} className="px-3 py-1 bg-blue-500 rounded">Patrons</button>
          <button onClick={() => setTab('catalogue')} className="px-3 py-1 bg-blue-500 rounded">Catalogue & Serials</button>
          <button onClick={() => setTab('circulation')} className="px-3 py-1 bg-blue-500 rounded">Circulation & Fines</button>
          <button onClick={() => setTab('reservations')} className="px-3 py-1 bg-blue-500 rounded">Reservations & Alerts</button>
          <button onClick={() => setTab('acquisitions')} className="px-3 py-1 bg-blue-500 rounded">Acquisitions & Reports</button>
        </div>
        <div>
          <span className="mr-3 text-sm">{user.fullName} ({user.role})</span>
          <button onClick={logout} className="bg-red-500 px-3 py-1 rounded">Logout</button>
        </div>
      </nav>
      <main className="p-6 max-w-6xl mx-auto">
        {tab === 'patrons' && <AuthPatron user={user} />}
        {tab === 'catalogue' && <CatalogueSerials user={user} />}
        {tab === 'circulation' && <CirculationFines user={user} />}
        {tab === 'reservations' && <ReservationsNotifications user={user} />}
        {tab === 'acquisitions' && <AcquisitionsReports user={user} />}
      </main>
    </div>
  );
}
