import React from 'react';
import { Phone, Calendar, Clock, TrendingUp, CalendarDays } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { fetchCallData, setDateFilter } from '../../store/slices/callDataSlice';
import LineChart from '../charts/LineChart';
import BarChart from '../charts/BarChart';

export default function Overview() {
  const dispatch = useAppDispatch();
  const { 
    filteredData: { metrics, callVolumeData, bookingsData }, 
    loading, 
    error, 
    dateFilter 
  } = useAppSelector((state) => state.callData);

  const handleRefresh = () => {
    dispatch(fetchCallData());
  };

  const handleDateFilterChange = (field: 'from' | 'to', value: string) => {
    dispatch(setDateFilter({
      ...dateFilter,
      [field]: value
    }));
  };

  const applyDateFilter = () => {
    // Filter is applied automatically when dateFilter changes
    // This function can be used for additional actions if needed
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading call data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-medium mb-2">Error Loading Data</h3>
        <p className="text-red-600 text-sm">{error}</p>
        <p className="text-red-600 text-sm mt-2">Make sure the API server is running on api.cc.acmevoice.in/api/data</p>
      </div>
    );
  }

  const metricsData = [
    {
      title: 'Total Calls',
      value: metrics.totalCalls.toLocaleString(),
      icon: Phone,
      color: 'bg-gray-600'
    },
    {
      title: 'Bookings',
      value: metrics.bookings.toString(),
      icon: Calendar,
      color: 'bg-gray-700'
    },
    {
      title: 'Avg Call Time',
      value: `${metrics.averageCallTime} min`,
      icon: Clock,
      color: 'bg-gray-800'
    },
    {
      title: 'Success Rate',
      value: `${metrics.successRate}%`,
      icon: TrendingUp,
      color: 'bg-gray-900'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Date Range Filter */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CalendarDays className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Date Range</h3>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">From:</label>
              <input
                type="date"
                value={dateFilter.from}
                onChange={(e) => handleDateFilterChange('from', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-gray-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700">To:</label>
              <input
                type="date"
                value={dateFilter.to}
                onChange={(e) => handleDateFilterChange('to', e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-gray-500 focus:border-transparent"
              />
            </div>
            <button 
              onClick={applyDateFilter}
              className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 transition-colors text-sm font-medium"
            >
              Apply Filter
            </button>
            <button 
              onClick={handleRefresh}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricsData.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.title} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                </div>
                <div className={`w-12 h-12 ${metric.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Call Volume (24h)</h3>
            <p className="text-sm text-gray-600">Number of calls throughout the day</p>
          </div>
          <LineChart data={callVolumeData} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Weekly Bookings</h3>
            <p className="text-sm text-gray-600">Appointments scheduled per day</p>
          </div>
          <BarChart data={bookingsData} />
        </div>
      </div>
    </div>
  );
}