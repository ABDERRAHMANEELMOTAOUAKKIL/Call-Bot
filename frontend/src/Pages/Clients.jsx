import React, { useEffect, useState } from 'react';
import clientsService from '../Services/clients';
import '../styles/ClientPage.css'; 

export default function ClientPage() {
  const [clients, setClients] = useState([]);
  const [error, setError] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const data = await clientsService.getClients();
        setClients(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch clients');
      }
    };

    fetchClients();
  }, []);

  const handleRowClick = (client) => {
  setSelectedClient(client);
  setIsModalOpen(true);
};


  return (
    <div className="main-content">
      <h2>Clients</h2>
      {error && <p className="error">{error}</p>}

      <table className="client-table">
        <thead>
          <tr>
            <th>Full Name</th>
            <th>Email</th>
            <th>Phone Number</th>
            <th>Role</th>
            <th>Status</th>
            <th>Registered On</th>
          </tr>
        </thead>
        <tbody>
          {clients.length === 0 ? (
            <tr>
              <td colSpan="6">No clients found.</td>
            </tr>
          ) : (
            clients.map(client => (
              <tr key={client.id} onClick={() => handleRowClick(client)} className='clickable-row'>
                <td data-label="Full Name">{client.full_name}</td>
                <td data-label="Email">{client.email}</td>
                <td data-label="Phone Number">{client.phone_number}</td>
                <td data-label="Role">{client.role}</td>
                <td>
                <select
                  value={client.is_approved ? 'approved' : 'not_approved'}
                  onClick={(e) => e.stopPropagation()}
                  onChange={async (e) => {
                    const newStatus = e.target.value === 'approved';
                    try {
                      const updatedClient = await clientsService.approveClient(client.id, newStatus);
                      setClients((prev) =>
                        prev.map((c) => (c.id === client.id ? updatedClient : c))
                      );
                      if (selectedClient?.id === client.id) {
                        setSelectedClient(updatedClient);
                      }
                    } catch (error) {
                      setError(error.message || 'Failed to update approval status');
                    }
                  }}
                >
                  <option value="approved">Approved</option>
                  <option value="not_approved">Not Approved</option>
                </select>
              </td>
              <td data-label="Registered On">{new Date(client.created_at).toLocaleDateString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

    {isModalOpen && selectedClient && (
      <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <button className="close-button" onClick={() => setIsModalOpen(false)}>×</button>
          <h3>Client Details</h3>
          <p><strong>Full Name:</strong> {selectedClient.full_name}</p>
          <p><strong>Email:</strong> {selectedClient.email}</p>
          <p><strong>Phone:</strong> {selectedClient.phone_number}</p>
          <p><strong>Role:</strong> {selectedClient.role}</p>
          <p><strong>Status:</strong> {selectedClient.is_approved ? 'Approved' : 'Not Approved'}</p>
          <p><strong>Created At:</strong> {new Date(selectedClient.created_at).toLocaleString()}</p>
        </div>
      </div>
    )}

    </div>
  );
}
