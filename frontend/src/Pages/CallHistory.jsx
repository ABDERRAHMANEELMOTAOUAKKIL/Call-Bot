import React, { useEffect, useState } from 'react';
import clientsService from '../Services/clients';
import { Loader2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';

export default function CallHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchCallHistory = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await clientsService.getCallHistory(user.id);
        setHistory(response);
      } catch (error) {
        console.error('Error fetching call history:', error);
        setError(error.message || 'Failed to load call history');
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchCallHistory();
    }
  }, [user?.id]);// Dependency array ensures this runs when user.id changes

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return { background: '#dcfce7', color: '#15803d' };
      case 'queued':
        return { background: '#fef3c7', color: '#d97706' };
      case 'failed':
        return { background: '#fee2e2', color: '#b91c1c' };
      default:
        return { background: '#f3f4f6', color: '#374151' };
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds || seconds === null) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "200px" }}>
        <Loader2 size={48} className="animate-spin" color="#028466" />
      </div>
    );
  }  

  return (
    <div>
      <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem", fontWeight: "600" }}>Call History</h2>
      {history.length === 0 ? (
        <div style={{ 
          textAlign: "center", 
          padding: "2rem", 
          background: "#f9fafb", 
          borderRadius: "8px",
          color: "#6b7280"
        }}>
          No calls found.
        </div>
      ) : (
        <div style={{ 
          overflowX: "auto",
          maxHeight: "500px", // Set maximum height for the table container
          overflowY: "auto",  // Enable vertical scrolling
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"

           }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#fff",
            // borderRadius: "12px",
            // overflow: "hidden",
            // boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
          }}>
            <thead style={{ background: "#f8fafc",  
             position: "sticky", // Make header sticky when scrolling
              top: "0",
              zIndex: "10" }}>
              <tr>
                <th style={{ 
                  padding: "16px 12px", 
                  borderBottom: "2px solid #e5e7eb", 
                  textAlign: "left",
                  fontWeight: "600",
                  color: "#374151"
                }}>Date & Time</th>
                <th style={{ 
                  padding: "16px 12px", 
                  borderBottom: "2px solid #e5e7eb", 
                  textAlign: "left",
                  fontWeight: "600",
                  color: "#374151"
                }}>Phone Number</th>
                <th style={{ 
                  padding: "16px 12px", 
                  borderBottom: "2px solid #e5e7eb", 
                  textAlign: "left",
                  fontWeight: "600",
                  color: "#374151"
                }}>Duration</th>
                <th style={{ 
                  padding: "16px 12px", 
                  borderBottom: "2px solid #e5e7eb", 
                  textAlign: "left",
                  fontWeight: "600",
                  color: "#374151"
                }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((call, index) => (
                <tr 
                  key={call.id} 
                  style={{ 
                    borderBottom: index === history.length - 1 ? "none" : "1px solid #f1f5f9",
                    transition: "background-color 0.2s ease"
                  }}
                  onMouseOver={e => e.currentTarget.style.backgroundColor = "#f8fafc"}
                  onMouseOut={e => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <td style={{ 
                    padding: "12px", 
                    color: "#374151",
                    fontSize: "0.875rem"
                  }}>
                    {new Date(call.start_time).toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td style={{ 
                    padding: "12px", 
                    color: "#374151",
                    fontFamily: "monospace",
                    fontSize: "0.875rem"
                  }}>
                    {call.phone_number_called}
                  </td>
                  <td style={{ 
                    padding: "12px", 
                    color: "#6b7280",
                    fontSize: "0.875rem"
                  }}>
                    {formatDuration(call.duration_seconds)}
                  </td>
                  <td style={{ padding: "12px" }}>
                    <span style={{
                      padding: "6px 12px",
                      borderRadius: "20px",
                      fontWeight: "500",
                      fontSize: "0.75rem",
                      textTransform: "capitalize",
                      ...getStatusColor(call.call_status)
                    }}>
                      {call.call_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {history.length > 0 && (
        <div style={{ 
          marginTop: "1rem", 
          textAlign: "center", 
          color: "#6b7280", 
          fontSize: "0.875rem" 
        }}>
          Total calls: {history.length}
        </div>
      )}
    </div>
  );
}