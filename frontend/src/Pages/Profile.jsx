
import React, { use, useEffect, useState } from 'react';
import useAuth from '../hooks/useAuth';
import clientsService from '../Services/clients';
import '../styles/Profile.css'; 
import defaultAvatar from '../assets/anonymous_user_avatar.png'; // Default avatar image
import { Edit2, Eye, EyeOff } from 'lucide-react';
import authService from '../services/authService';


export default function Profile({setNotification}) {
    const { user } = useAuth();
    const [client, setClient] = useState(null);
    const [error, setError] = useState('');
    // const [editingPhone, setEditingPhone] = useState(false);
    const [phone, setPhone] = useState('');
    const [saving, setSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetError, setResetError] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    //showPassword
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);


    useEffect(() => {
        if (client) setPhone(client.phone_number  || ''); // Met à jour le téléphone si le client est chargé
    }, [client]);

  
    useEffect(() => {
        if (!user) return; // Attend que user soit chargé
        const clientId = user?.id;
        if (!clientId) {
        setError('User not authenticated');
        return;
        }

        clientsService.getClientById(clientId)
        .then(setClient)
        .catch((err) => setError(err.message || 'Failed to load profile'));
    }, [user]);

    const handleSavePhone = async () => {
      setSaving(true);
      try {
        await clientsService.updateClientPhone(client.id, phone);
        const updatedClient = await clientsService.getClientById(client.id); // fetch updated data
        setClient(updatedClient);
        setPhone(updatedClient.phone_number  || ''); // Update phone state
        setShowModal(false);
      } catch (err) {
        setError(err.message || 'Failed to update phone number');
      }
      setSaving(false);
};


    const handleResetPassword = async (e) => {
      e.preventDefault();
      setResetError('');
      if (!oldPassword || !newPassword || !confirmPassword) {
        setResetError('All fields are required.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setResetError('Passwords do not match.');
        return;
      }
      setResetLoading(true);
      try {
        await authService.resetPassword({ oldPassword, newPassword, confirmPassword });
        setNotification({
          type: 'success',
          message: 'Password changed.'
        });
        // alert('Password changed successfully');
        setShowResetModal(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } catch (err) {
        // setResetError(err.message || 'Failed to reset password');
        setNotification({
          type: 'error',
          message: err.message || 'Failed to reset password'
        });
      }
      setResetLoading(false);
    };

    if (!user) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;
    if (!client) return <div>Loading...</div>;


    return (
    <div className="profile-wrapper">
      <h2>Profile</h2>
      <div className="profile-container">
        <div className="profile-card">
          <div className="avatar">
            <img
                src={defaultAvatar}
                alt="User Avatar"
                className="avatar-img"
            />
            </div>
          <h3>{client.full_name}</h3>
          <span className="badge">{client.role}</span>
        </div>

        <div className="profile-details">
          <div><strong>Full Name</strong><p>{client.full_name}</p></div>
          <div><strong>Email</strong><p>{client.email}</p></div>
         <div>
        <strong>Phone</strong>
        <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {phone || '-'}
          {client.role === 'client' && (
          <button
            onClick={() => setShowModal(true)}
            style={{ background: 'none', border: 'none', marginLeft: 8, cursor: 'pointer' }}
            aria-label="Edit phone"
          >
            <Edit2 size={18} color="#028466" />
          </button>
          )}
        </p>
      </div>
          <div><strong>Member Since</strong><p>{new Date(client.created_at).toDateString()}</p></div>
        </div>
      </div>
      {showModal && (
    <div style={{
          position: "fixed", top: 0, right: 0, width: "100%", height: "100vh",
          background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
          <div className="modal-content" style={{
            background: "#fff", padding: 32, borderRadius: 12, width: 400, minWidth: 320, boxShadow: "0 2px 16px #0002"
          }}>           
           <h3>Edit Phone Number</h3>
              <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
              style={{ padding: 8, borderRadius: 8, border: '1px solid #028466', width: "100%", margin: "16px 0" }}
              maxLength={15}
              autoFocus
            />
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "8px 18px", cursor: "pointer", borderRadius: 8, border: "1px solid #ccc", background: "#f0f0f0" }}>
                Cancel
              </button>
               <button
                onClick={handleSavePhone}
                disabled={saving || !phone}
                style={{ background: "#028466", color: "#fff", padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", transition: "background 0.2s" }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL RESET PASSWORD */}
      {showResetModal && (
        <div style={{
          position: "fixed",
            top: 0, right: 0, width: "100%", height: "100vh",
            background: "rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            overflowY: "auto" // Ajouté

        }}>
          <div className="modal-content" style={{
          background: "#fff",
          padding: 32,
          borderRadius: 12,
          width: 400, // largeur fixe
          maxWidth: "90vw",
          boxShadow: "0 2px 16px #0002",
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          overflowY: "auto", // Ajouté
          maxHeight: "90vh"  // Ajouté pour éviter le débordement     
          }}>
            <h3>Reset Password</h3>
            <form onSubmit={handleResetPassword}>
              {/* oldpassword */}
              <div style={{ position: "relative" }}>
              <input
                type={showOld ? "text" : "password"}
                placeholder="Old Password"
                value={oldPassword}
                onChange={e => setOldPassword(e.target.value)}
                style={{ padding: 8, borderRadius: 8, border: '1px solid #028466', width: "100%", margin: "10px 0" }}
                autoFocus
              />
              <span
                onClick={() => setShowOld(v => !v)}
                style={{ position: "absolute", right: 10, top: 18, cursor: "pointer" }}
              >
                {showOld ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
              </div>

              {/* newpasswod */}
              <div style={{ position: "relative" }}>
              <input
                type={showNew ? "text" : "password"}
                placeholder="New Password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                style={{ padding: 8, borderRadius: 8, border: '1px solid #028466', width: "100%", margin: "10px 0" }}
              />
            <span
              onClick={() => setShowNew(v => !v)}
              style={{ position: "absolute", right: 10, top: 18, cursor: "pointer" }}
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
              </div>
              {/* confirm password */}
              <div style={{ position: "relative" }}>
              <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm New Password"
              value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                style={{ padding: 8, borderRadius: 8, border: '1px solid #028466', width: "100%", margin: "10px 0" }}
                />
              <span
              onClick={() => setShowConfirm(v => !v)}
              style={{ position: "absolute", right: 10, top: 18, cursor: "pointer" }}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
                </div>
              {resetError && <div style={{ color: "red", marginBottom: 8 }}>{resetError}</div>}
              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 10 }}>
                <button type="button" onClick={() => setShowResetModal(false)} style={{ padding: "8px 18px", borderRadius: 8, border: "1px solid #ccc", background: "#f0f0f0", cursor: "pointer"}}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  style={{ background: "#028466", color: "#fff", padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer"}}
                >
                  {resetLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
       {/* Bouton Reset Password */}
    <div style={{ marginTop: "2rem", textAlign: "left" }}>
      <button
        className="reset-password-btn"
        onClick={() => setShowResetModal(true)}
        style={{
          background: "#028466",
          color: "#fff",
          border: "none",
          borderRadius: "999px",
          padding: "0.75rem 2.5rem",
          fontSize: "1.1rem",
          fontWeight: 600,
          cursor: "pointer",
          transition: "background 0.2s"
        }}
      >
        Reset Password
      </button>
    </div>
    </div>
  );
}