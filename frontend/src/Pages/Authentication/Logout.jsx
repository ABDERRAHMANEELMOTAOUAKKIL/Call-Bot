import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

export default function Logout() {
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      await authService.logout();
      navigate('/login');
    };

    performLogout();
  }, [navigate]);

  return null; // This component doesn't render anything
}