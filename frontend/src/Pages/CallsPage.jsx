import React, { useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import callAPI from '../services/callApi'; // Adjust path as needed
import { Phone } from 'lucide-react'; // Ajoute ceci en haut avec les imports


export default function CallsPage() {
  const { user } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isEditable, setIsEditable] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [callStatus, setCallStatus] = useState('');
  const [currentCallSession, setCurrentCallSession] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Initialize phone number when user data is available
  useEffect(() => {
    if (user?.phone_number) {
      setPhoneNumber(user.phone_number);
      setIsEditable(false);
    }
  }, [user]);

  // Load call history when user is available
  useEffect(() => {
    if (user?.id) {
      loadCallHistory();
    }
  }, [user]);

  // Only accept digits
  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    setPhoneNumber(value);
  };

  // Format phone number for display
  const formatPhoneForDisplay = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  // Initiate call through Twilio backend
  const handleCallInitiate = async () => {
    if (!phoneNumber || !user?.id) return;

    setIsLoading(true);
    setCallStatus('Initiating call...');

    try {
      // Add country code if not present
      let formattedPhone = phoneNumber;
      if (!phoneNumber.startsWith('+')) {
        formattedPhone = `+1${phoneNumber}`; // Default to US country code
      }

      const result = await callAPI.initiateCall(user.id, formattedPhone);
      
      if (result.success) {
        setCurrentCallSession({
          id: result.callSessionId,
          twilioCallSid: result.twilioCallSid,
          status: result.status
        });
        setCallStatus(`Call initiated successfully! Status: ${result.status}`);
        
        // Poll for call status updates
        pollCallStatus(result.callSessionId);
      } else {
        setCallStatus(`Failed to initiate call: ${result.error}`);
      }
    } catch (error) {
      setCallStatus(`Error: ${error.message}`);
      console.error('Call initiation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll call status for updates
  const pollCallStatus = async (sessionId) => {
    const maxPolls = 30; // Poll for up to 5 minutes (30 * 10 seconds)
    let pollCount = 0;

    const poll = async () => {
      try {
        const result = await callAPI.getCallSession(sessionId);
        const twilioStatus = await callAPI.getTwilioCallStatus(result.data.twilio_call_sid);
        if (result.success) {
          const session = result.data;
          setCurrentCallSession(prev => ({ ...prev, ...session }));
          setCallStatus(`Call status: ${session.call_status}`);

          // Stop polling if call is in final state
          const finalStates = ['completed', 'failed', 'busy', 'no-answer', 'canceled'];
          if (finalStates.includes(session.call_status)) {
            loadCallHistory(); // Refresh history
            return;
          }
        }

        pollCount++;
        if (pollCount < maxPolls) {
          setTimeout(poll, 10000); // Poll every 10 seconds
        }
      } catch (error) {
        console.error('Error polling call status:', error);
      }
    };

    // Start polling after 5 seconds
    setTimeout(poll, 5000);
  };

  // Load user's call history
  const loadCallHistory = async () => {
    if (!user?.id) return;

    try {
      
      const result = await callAPI.getUserCallSessions(user.id);
      if (result.success) {
        setCallHistory(result.data);
        
      }
    } catch (error) {
      console.error('Error loading call history:', error);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  // Format duration for display
  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ textAlign: "center", marginTop: "3rem", maxWidth: "600px", margin: "3rem auto", padding: "0 1rem" }}>
      {user?.is_approved ? (
        <>
          <label htmlFor="phone-input" style={{ fontWeight: 600, fontSize: "1.05rem", marginTop: "1.05rem" }}>
            {isEditable ? "Enter Phone Number to Call:" : "Your Phone Number:"}
          </label>
          <br />
          <input
            id="phone-input"
            type="tel"
            value={phoneNumber}
            onChange={handleChange}
            placeholder={isEditable ? "Enter phone number" : ""}
            pattern="[0-9]{10,15}"
            maxLength={15}
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "15px",
              border: "1px solid #028466",
              fontSize: "1.1rem",
              marginTop: "1rem",
              outline: "none",
              backgroundColor: isEditable ? "white" : "#f3f4f6",
              cursor: isEditable ? "text" : "not-allowed",
              width: "100%",
              maxWidth: "300px"
            }}
            inputMode="numeric"
            autoComplete="tel"
            readOnly={!isEditable}
          />
          <br />
          
          <button
            style={{
              marginTop: "1.5rem",
              background: isLoading ? "#ccc" : "#028466",
              color: "#fff",
              border: "2px solid #028466", // Bordure ajoutée
              borderRadius: "999px",
              padding: "0.75rem 2.5rem",
              fontSize: "1.1rem",
              fontWeight: 600,
              cursor: isLoading || !phoneNumber ? "not-allowed" : "pointer",
              transition: "background 0.2s",
              opacity: phoneNumber && !isLoading ? 1 : 0.7,
              display: "inline-flex",          
              alignItems: "center",     
              justifyContent: "center", 
              gap: "8px"                
            }}
            onClick={handleCallInitiate}
            disabled={!phoneNumber || isLoading}
          >
            <Phone style={{width:"16px", height:"16px"}} />
            {isLoading ? '🔄 Calling...' : ' Call via Twilio'}
          </button>

          {callStatus && (
            <div style={{
              marginTop: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f0f9ff",
              border: "1px solid #0284c7",
              borderRadius: "10px",
              color: "#0c4a6e"
            }}>
              {callStatus}
            </div>
          )}

          {currentCallSession && (
            <div style={{
              marginTop: "1.5rem",
              padding: "1rem",
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              textAlign: "left"
            }}>
              <h4 style={{ margin: "0 0 0.5rem 0", color: "#1e293b" }}>Current Call Session</h4>
              <p><strong>Session ID:</strong> {currentCallSession.id}</p>
              <p><strong>Status:</strong> {currentCallSession.call_status || currentCallSession.status}</p>
              <p><strong>Phone:</strong> {formatPhoneForDisplay(currentCallSession.phone_number_called)}</p>
              {currentCallSession.duration_seconds && (
                <p><strong>Duration:</strong> {formatDuration(currentCallSession.duration_seconds)}</p>
              )}
            </div>
          )}

          <div style={{ marginTop: "2rem" }}>
            <button
              onClick={() => setShowHistory(!showHistory)}
              style={{
                background: "transparent",
                color: "#028466",
                border: "1px solid #028466",
                borderRadius: "999px",
                padding: "0.5rem 1.5rem",
                fontSize: "1rem",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {showHistory ? 'Hide' : 'Show'} Call History
            </button>

            {showHistory && (
              <div style={{
                marginTop: "1rem",
                textAlign: "left",
                backgroundColor: "#fafafa",
                borderRadius: "10px",
                padding: "1rem",
                maxHeight: "400px",
                overflowY: "auto"
              }}>
                <h4 style={{ margin: "0 0 1rem 0", textAlign: "center" }}>Recent Calls</h4>
                {callHistory.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#666" }}>No call history found</p>
                ) : (
                  <div>
                    {callHistory.map((call) => (
                      <div key={call.id} style={{
                        padding: "0.75rem",
                        marginBottom: "0.5rem",
                        backgroundColor: "white",
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb"
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <strong>{formatPhoneForDisplay(call.phone_number_called)}</strong>
                            <div style={{ fontSize: "0.9rem", color: "#666" }}>
                              {formatDate(call.start_time)}
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ 
                              fontSize: "0.9rem", 
                              color: call.call_status === 'completed' ? '#059669' : '#dc2626',
                              fontWeight: 600
                            }}>
                              {call.call_status}
                            </div>
                            {call.duration_seconds && (
                              <div style={{ fontSize: "0.8rem", color: "#666" }}>
                                {formatDuration(call.duration_seconds)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{ marginTop: "2rem", color: "red" }}>
          Your account is not approved yet. You cannot make calls.
        </div>
      )}
    </div>
  );
}