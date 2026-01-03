"use client";

import { useState, useEffect } from "react";
import { X, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface RegistrationStatusProps {
  className?: string;
}

export function RegistrationStatus({ className }: RegistrationStatusProps) {
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    action?: string;
  } | null>(() => {
    // Initialize state from localStorage
    if (typeof window !== 'undefined') {
      const registrationStatus = localStorage.getItem('registrationStatus');
      const verificationStatus = localStorage.getItem('verificationStatus');

      if (registrationStatus) {
        try {
          const status = JSON.parse(registrationStatus);
          if (status.showOnAllPages) {
            return {
              type: status.type,
              text: status.message,
              action: status.action
            };
          }
        } catch (e) {
          console.error('Error parsing registration status:', e);
        }
      }

      if (verificationStatus) {
        try {
          const status = JSON.parse(verificationStatus);
          if (status.showOnAllPages) {
            return {
              type: status.type,
              text: status.message,
              action: status.action
            };
          }
        } catch (e) {
          console.error('Error parsing verification status:', e);
        }
      }
    }
    return null;
  });

  const dismissMessage = () => {
    setMessage(null);
    // Clear the messages from localStorage
    localStorage.removeItem('registrationStatus');
    localStorage.removeItem('verificationStatus');
  };

  if (!message) return null;

  const getIcon = () => {
    switch (message.type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'info':
        return <AlertCircle className="h-5 w-5 text-blue-500" />;
      default:
        return null;
    }
  };

  const getBgColor = () => {
    switch (message.type) {
      case 'success':
        return 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800';
    }
  };

  return (
    <div className={`border rounded-lg p-4 mb-4 ${getBgColor()} ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          {getIcon()}
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {message.text}
            </p>
            {message.action && (
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {message.action}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={dismissMessage}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
