import React, { useEffect, useState } from 'react';
import clientsService from '../Services/clients';
import '../styles/dashboard.css'; // Assuming you have styles for the stat cards
import { Users, CheckCircle2, Ban, Phone } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    clientsService.getDashboardStats()
      .then(setStats)
      .catch(console.error);
  }, []);

  if (!stats) return <div className="main-content"><p>Loading...</p></div>;

  return (
    <div className="main-content">
      <h2>Welcome to Dashboard</h2>

      <div className="stats-container">
        <StatCard
          icon={<Users size={28} color="#fff" />}
          label="Total Clients"
          value={stats.total_clients}
          bgColor="#7e57c2"
        />
        <StatCard
          icon={<CheckCircle2 size={28} color="#fff" />}
          label="Approved Clients"
          value={stats.approved_clients}
          bgColor="#42a5f5"
        />
        <StatCard
          icon={<Ban size={28} color="#fff" />}
          label="Not Approved"
          value={stats.not_approved_clients}
          bgColor="#ec407a"
        />
        <StatCard
          icon={<Phone size={28} color="#fff" />}
          label="Total Calls"
          value={stats.total_calls}
          bgColor="#26c6da"
        />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, bgColor }) {
  return (
    <div className="stat-card">
      <div className="icon" style={{ backgroundColor: bgColor }}>{icon}</div>
      <div className="stat-details">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
