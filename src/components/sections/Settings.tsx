import React from 'react';
import { Clock, Settings as SettingsIcon, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppSelector } from '../../store/hooks';

export default function Settings() {
  const { user } = useAuth();
  const { filteredData: { totalUsageMinutes }, loading } = useAppSelector((state) => state.callData);

  // Calculate usage based on real data
  const monthlyLimit = user?.monthlyLimit || 2000;
  const minutesUsed = totalUsageMinutes;
  const minutesRemaining = Math.max(0, monthlyLimit - minutesUsed);
  const usagePercentage = monthlyLimit > 0 ? (minutesUsed / monthlyLimit) * 100 : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading usage data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Usage Summary */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Usage Summary</h3>
            <p className="text-sm text-gray-600">Track your current usage and plan details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Minutes Remaining</p>
                <p className="text-2xl font-bold text-gray-800">
                  {minutesRemaining.toLocaleString()}
                </p>
              </div>
              <Clock className="w-8 h-8 text-gray-600" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Monthly Limit</p>
                <p className="text-2xl font-bold text-gray-800">
                  {monthlyLimit.toLocaleString()}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-gray-600" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Current Plan</p>
                <p className="text-2xl font-bold text-gray-800 capitalize">
                  {user?.plan}
                </p>
              </div>
              <SettingsIcon className="w-8 h-8 text-gray-600" />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600 font-medium">Minutes Used</p>
                <p className="text-2xl font-bold text-gray-800">
                  {minutesUsed.toLocaleString()}
                </p>
              </div>
              <SettingsIcon className="w-8 h-8 text-gray-600" />
            </div>
          </div>
        </div>

        {/* Usage Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Monthly Usage</span>
            <span className="text-sm text-gray-600">
              {minutesUsed} / {monthlyLimit} minutes used
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gray-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
        </div>

        <div className="text-sm text-gray-600">
          {usagePercentage > 80 && (
            <span className="text-gray-800 font-medium ml-1">
              You're running low on minutes!
            </span>
          )}
        </div>
      </div>
  );
}