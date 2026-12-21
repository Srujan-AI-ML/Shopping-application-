import React from 'react';
import { CheckCircleIcon } from './Icons.jsx';

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="hn-toast" role="status" aria-live="polite">
      <CheckCircleIcon size={18} />
      <span>{message}</span>
    </div>
  );
}

export default Toast;
