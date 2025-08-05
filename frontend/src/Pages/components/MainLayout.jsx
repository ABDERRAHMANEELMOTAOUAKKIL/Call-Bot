import { Outlet, Link, useNavigate } from "react-router-dom";
import React, { useState } from "react";
import './MainLayout.css';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");


  const handleSidebarToggle = () => setSidebarOpen(!sidebarOpen);
  const handleOverlayClick = () => setSidebarOpen(false);

    const handleLogout = () => {
    // Ici tu peux aussi vider le localStorage ou le contexte utilisateur
    localStorage.removeItem("user");
    setShowLogoutModal(false);
    navigate("/login");
  };


  return (
    <div className="layout-container">
      {/* Bouton hamburger visible sur mobile */}
      <button
        className="sidebar-toggle"
        onClick={handleSidebarToggle}
        aria-label="Ouvrir le menu"
      >
        &#9776;
      </button>

      <nav className={`sidebar${sidebarOpen ? ' open' : ''}`}>
             {user.role === "admin" && (
            <>
        <h3>Admin Panel</h3>
        <ul>
          <li>
            <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
            <span className="inline-block" aria-hidden="true" style={{marginRight: "0.5rem"}}>
                {/* Icône Dashboard */}
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
              <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" fill="#059669"/>
            </svg>
          </span>
            Dashboard
            </Link>
            </li>
          <li><Link to="/clients" onClick={() => setSidebarOpen(false)}>
            <span className="inline-block" aria-hidden="true" style={{marginRight: "0.5rem"}}>
            {/* Icône Utilisateurs/Clients */}
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13zm8 0c-.29 0-.62.02-.97.05C17.16 14.1 19 15.03 19 16.5V19h5v-2.5c0-2.33-4.67-3.5-7-3.5z" fill="#059669"/>
            </svg>
          </span>
          Clients
          </Link>
          </li>
        </ul>
           </>
          )}
          {/* Liens pour les utilisateurs normaux */}
          {user.role === "client" && (
            <>
          <h3>Dashboard</h3>

              <ul>
                <li>
                  <Link to="/calls" onClick={() => setSidebarOpen(false)}>
                    <span className="inline-block" aria-hidden="true" style={{marginRight: "0.5rem"}}>
                      {/* Icône Dashboard client */}
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                      <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.2 2.2z" fill="#059669"/>
                    </svg>
                    </span>
                    Call
                  </Link>
                </li>

                    <li>
                  <Link to="/call_history" onClick={() => setSidebarOpen(false)}>
                    <span className="inline-block" aria-hidden="true" style={{marginRight: "0.5rem"}}>
                    <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" stroke="#059669" strokeWidth="2" fill="none"/>
                    <path d="M12 7v5l3 3" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    {/* <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.24 1.01l-2.2 2.2z" fill="#059669"/> */}
                  </svg>
                    </span>
                    Call History
                  </Link>
                </li>
              
              </ul>
            </>
            )}
  
        {/* Bouton logout en bas */}
        <div style={{ marginTop: "auto" }}>
              <ul>
                <li>
                  <button
                    type="button"
                    className="cursor-pointer flex items-center pl-3 py-3 pr-2 text-gray-500 hover:bg-green-50 rounded"
                    onClick={() => {
                      setSidebarOpen(false);
                      navigate("/profile");
                    }}
                    style={{
                      width: "100%",
                      border: "none",
                      background: "none",
                      fontWeight: "bold"
                    }}
                  >
                    <span className="inline-block" style={{ marginRight: "0.5rem" }}>
                      <svg className="text-gray-500 w-5 h-5" viewBox="0 0 20 20" fill="none">
                        <circle cx="10" cy="7" r="4" fill="currentColor" />
                        <path d="M2 18c0-2.5 4-4 8-4s8 1.5 8 4v1H2v-1z" fill="currentColor" />
                      </svg>
                    </span>
                    <span className="text-base">Profile</span>
                  </button>
                </li>
              </ul>
          
          <button
            type="button"
            className="cursor-pointer flex items-center pl-3 py-3 pr-2 text-gray-500 hover:bg-red-50 rounded logout-btn"
            onClick={() => setShowLogoutModal(true)}
            style={{
              width: "100%",
              border: "none",
              background: "none",
              fontWeight: "bold",
              marginTop: "2rem"
            }}
          >
            <span className="inline-block " style={{marginRight: "0.5rem"}}>
              <svg className="text-gray-500 w-5 h-5" viewBox="0 0 20 20" fill="none">
                <path
                  d="M3.33368 9.99996C3.33368 10.221 3.42148 10.4329 3.57776 10.5892C3.73404 10.7455 3.946 10.8333 4.16701 10.8333H10.492L8.57535 12.7416C8.49724 12.8191 8.43524 12.9113 8.39294 13.0128C8.35063 13.1144 8.32885 13.2233 8.32885 13.3333C8.32885 13.4433 8.35063 13.5522 8.39294 13.6538C8.43524 13.7553 8.49724 13.8475 8.57535 13.925C8.65281 14.0031 8.74498 14.0651 8.84653 14.1074C8.94808 14.1497 9.057 14.1715 9.16701 14.1715C9.27702 14.1715 9.38594 14.1497 9.48749 14.1074C9.58904 14.0651 9.68121 14.0031 9.75868 13.925L13.092 10.5916C13.1679 10.5124 13.2273 10.4189 13.267 10.3166C13.3504 10.1137 13.3504 9.88618 13.267 9.68329C13.2273 9.581 13.1679 9.48755 13.092 9.40829L9.75868 6.07496C9.68098 5.99726 9.58874 5.93563 9.48722 5.89358C9.3857 5.85153 9.27689 5.82988 9.16701 5.82988C9.05713 5.82988 8.94832 5.85153 8.8468 5.89358C8.74529 5.93563 8.65304 5.99726 8.57535 6.07496C8.49765 6.15266 8.43601 6.2449 8.39396 6.34642C8.35191 6.44794 8.33027 6.55674 8.33027 6.66663C8.33027 6.77651 8.35191 6.88532 8.39396 6.98683C8.43601 7.08835 8.49765 7.18059 8.57535 7.25829L10.492 9.16663H4.16701C3.946 9.16663 3.73404 9.25442 3.57776 9.4107C3.42148 9.56698 3.33368 9.77895 3.33368 9.99996ZM14.167 1.66663H5.83368C5.17064 1.66663 4.53475 1.93002 4.06591 2.39886C3.59707 2.8677 3.33368 3.50358 3.33368 4.16663V6.66663C3.33368 6.88764 3.42148 7.0996 3.57776 7.25588C3.73404 7.41216 3.946 7.49996 4.16701 7.49996C4.38803 7.49996 4.59999 7.41216 4.75627 7.25588C4.91255 7.0996 5.00035 6.88764 5.00035 6.66663V4.16663C5.00035 3.94561 5.08814 3.73365 5.24442 3.57737C5.4007 3.42109 5.61267 3.33329 5.83368 3.33329H14.167C14.388 3.33329 14.6 3.42109 14.7563 3.57737C14.9125 3.73365 15.0003 3.94561 15.0003 4.16663V15.8333C15.0003 16.0543 14.9125 16.2663 14.7563 16.4225C14.6 16.5788 14.388 16.6666 14.167 16.6666H5.83368C5.61267 16.6666 5.4007 16.5788 5.24442 16.4225C5.08814 16.2663 5.00035 16.0543 5.00035 15.8333V13.3333C5.00035 13.1123 4.91255 12.9003 4.75627 12.744C4.59999 12.5878 4.38803 12.5 4.16701 12.5C3.946 12.5 3.73404 12.5878 3.57776 12.744C3.42148 12.9003 3.33368 13.1123 3.33368 13.3333V15.8333C3.33368 16.4963 3.59707 17.1322 4.06591 17.6011C4.53475 18.0699 5.17064 18.3333 5.83368 18.3333H14.167C14.8301 18.3333 15.4659 18.0699 15.9348 17.6011C16.4036 17.1322 16.667 16.4963 16.667 15.8333V4.16663C16.667 3.50358 16.4036 2.8677 15.9348 2.39886C15.4659 1.93002 14.8301 1.66663 14.167 1.66663Z"
                  fill="currentColor"></path>
              </svg>
            </span>
            <span className="text-base">Log Out</span>
          </button>
        </div>
      </nav>

      {sidebarOpen && <div className="sidebar-overlay" onClick={handleOverlayClick}></div>}
         {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Confirm Logout</h3>
            <p>Are you sure you want to log out ?</p>
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
              <button onClick={handleLogout} style={{ background: "#dc2626", color: "#fff", padding: "0.5rem 1.2rem", border: "none", borderRadius: "8px", cursor:"pointer" }}>Yes</button>
              <button onClick={() => setShowLogoutModal(false)} style={{ background: "#e5e7eb", color: "#111827", padding: "0.5rem 1.2rem", border: "none", borderRadius: "8px", cursor:"pointer"  }}>Cancel</button>
            </div>
          </div>
        </div>
      )}


      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}