import React from 'react';
import { Phone, Clock, MessageSquare, ChevronRight } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { CallLog } from '../../types';

interface ConversationsProps {
  onViewTranscript: (call: CallLog) => void;
}

export default function Conversations({ onViewTranscript }: ConversationsProps) {
  const { filteredData } = useAppSelector((state) => state.callData);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCallPreview = (transcript: any[]) => {
    // Don't show transcript content, just indicate if transcript exists
    return transcript && transcript.length > 0 ? 'Call completed with conversation' : 'No conversation recorded';
  };

  if (!filteredData.callLogs || filteredData.callLogs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
        <div className="text-center">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Conversations Found</h3>
          <p className="text-gray-600">No call conversations are available to display.</p>
        </div>
      </div>
    );
  }

  // Sort calls by start_time in descending order (latest first)
  const sortedCallLogs = [...filteredData.callLogs].sort((a, b) => {
    return new Date(b.start_time).getTime() - new Date(a.start_time).getTime();
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Conversations</h2>
          <p className="text-sm text-gray-600 mt-1">
            {sortedCallLogs.length} conversation{sortedCallLogs.length !== 1 ? 's' : ''} found
          </p>
        </div>
        
        <div className="divide-y divide-gray-100">
          {sortedCallLogs.map((call) => (
            <div
              key={call.id}
              className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => onViewTranscript(call)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3 mb-1">
                      <h3 className="text-sm font-medium text-gray-900">
                        {call.phone_number}
                      </h3>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Completed
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(call.start_time)} at {formatTime(call.start_time)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>Duration: {formatDuration(call.duration)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{call.transcript.length} messages</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-500 truncate">
                      {getCallPreview(call.transcript)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      View Transcript
                    </div>
                    <div className="text-xs text-gray-500">
                      Click to analyze
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}