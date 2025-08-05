import React, { useState, useEffect } from 'react';
import '../../styles/notification.css'; // Assuming you have a CSS file for styling
const Notification = ({ message, type, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, 6000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!isVisible) return null;

  const notificationClass = `notification ${type === 'error' ? 'error' : 'success'}`;

  return (
    <div className={notificationClass}>
      <span>{message}</span>
      {/* <button
        onClick={() => {
          setIsVisible(false);
          if (onClose) onClose();
        }}
        className="close-button"
      >
        ×
      </button> */}
    </div>
  );
};

export default Notification;

// import React, { useState, useEffect } from 'react';

// const Notification = ({ message, type, onClose }) => {
//   const [isVisible, setIsVisible] = useState(true);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       setIsVisible(false);
//       if (onClose) onClose();
//     }, 3000);

//     return () => clearTimeout(timer);
//   }, [onClose]);

//   if (!isVisible) return null;

//   const bgColor = type === 'error' ? 'bg-red-500' : 'bg-green-500';

//   return (
//     <div 
//       className={`fixed bottom-4 right-4 ${bgColor} text-white px-6 py-4 rounded-lg shadow-xl z-50 flex items-center justify-between gap-4`}>
//       {message}
//       <button
//         onClick={() => {
//           setIsVisible(false);
//           if (onClose) onClose();
//         }}
//         className="font-bold text-lg"
//       >
//         ×
//       </button>
//     </div>
//   );
// };

// export default Notification;