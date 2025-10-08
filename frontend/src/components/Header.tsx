'use client';

import type { Participant } from '@/lib/types';

interface HeaderProps {
  participant: Participant | null;
  isOnline: boolean;
  rideDetails?: {
    pickupLocation?: string;
    dropoffLocation?: string;
    estimatedArrival?: string;
  };
}

export default function Header({ participant, isOnline, rideDetails }: HeaderProps) {
  if (!participant) return null;

  return (
    <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-lg">
            {participant.avatar ? (
              <img
                src={participant.avatar}
                alt={participant.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              participant.name.charAt(0).toUpperCase()
            )}
          </div>
          {isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-gray-900 truncate">
            {participant.name}
          </h2>
          <p className="text-sm text-gray-500 capitalize">
            {isOnline ? (
              <span className="text-green-600">● Online</span>
            ) : (
              <span className="text-gray-400">Offline</span>
            )}
            {' • '}
            {participant.role}
          </p>
        </div>
      </div>

      {rideDetails && (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm">
          <div className="flex items-start space-x-2">
            <span className="text-blue-600">📍</span>
            <div className="flex-1">
              <p className="text-gray-700">
                <span className="font-medium">Pickup:</span> {rideDetails.pickupLocation}
              </p>
              <p className="text-gray-700 mt-1">
                <span className="font-medium">Drop-off:</span> {rideDetails.dropoffLocation}
              </p>
              {rideDetails.estimatedArrival && (
                <p className="text-blue-600 mt-1 font-medium">
                  ETA: {new Date(rideDetails.estimatedArrival).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}