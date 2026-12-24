import React, { useEffect, useState } from 'react';
import {
  ControlBar,
  LiveKitRoom,
  RoomAudioRenderer,
  useConnectionState,
  LayoutContextProvider, // 👈 add this
} from '@livekit/components-react';
import '@livekit/components-styles';
import { ConnectionState } from 'livekit-client';
import { Video, Wifi, UserPlus, MessageSquare, RefreshCw, Settings } from 'lucide-react';

const joinRoomServerUrl = 'wss://acmevoicerealestateweb-fdt1avn0.livekit.cloud';

interface PlaygroundProps {
  onNavigateToConfig?: () => void;
}

export default function Playground({ onNavigateToConfig }: PlaygroundProps) {
  const [token, setToken] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [currentRoom, setCurrentRoom] = useState<string>('');
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncSuccess, setSyncSuccess] = useState(false);

  const joinRoom = async () => {
    if (token || isConnecting) return;
    setIsConnecting(true);
    setConnectionError(null);
    try {
      const response = await fetch('https://api.example.com/getToken');
      if (!response.ok) throw new Error(`Failed to get room credentials: ${response.status} ${response.statusText}`);
      const data = await response.json();
      setCurrentRoom(data.room);
      setToken(data.token);
    } catch (error) {
      console.error('Failed to join room:', error);
      setConnectionError(error instanceof Error ? error.message : 'Failed to join room');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectFromRoom = () => {
    setToken('');
    setCurrentRoom('');
  };

  const syncConfiguration = async () => {
    setSyncing(true);
    setSyncError(null);
    setSyncSuccess(false);
    
    try {
      // First get the current config from re-web
      const getResponse = await fetch('https://api.example.com/config');
      if (!getResponse.ok) {
        throw new Error('Failed to get current configuration');
      }
      const currentConfig = await getResponse.json();

      const payload = {
        language: currentConfig.language,
        voice: currentConfig.voice,
        speed: currentConfig.speed,
        temperature: currentConfig.temperature,
        knowledge_base: null,
        greeting: currentConfig.greeting,
        prompt: currentConfig.prompt,
        guardrails: currentConfig.guardrails
      };

      // Send to acmevoice-realestate endpoint for syncing
      const response = await fetch('https://api.example.com/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to sync configuration');
      }

      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (error) {
      console.error('Error syncing configuration:', error);
      setSyncError(error instanceof Error ? error.message : 'Failed to sync configuration');
    } finally {
      setSyncing(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-4xl space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Video className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">LiveKit Playground</h3>
              <p className="text-sm text-gray-600">Test video conferencing functionality with LiveKit</p>
            </div>
          </div>
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <h4 className="text-2xl font-bold text-gray-900 mb-3">Connect with Acmevoice AI</h4>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Test our AI-powered real estate assistant. Acmevoice is ready to help you with property inquiries and scheduling.
              </p>

              {/* Configuration Management Buttons */}
              <div className="flex items-center justify-center space-x-4 mb-8">
                <button
                  onClick={syncConfiguration}
                  disabled={syncing}
                  className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync Configuration'}</span>
                </button>
                
                {onNavigateToConfig && (
                  <button
                    onClick={onNavigateToConfig}
                    className="flex items-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                    <span>Change Configuration</span>
                  </button>
                )}
              </div>

              {/* Sync Status Messages */}
              {syncSuccess && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
                  <p className="text-green-600 text-sm font-medium">Configuration synced successfully!</p>
                </div>
              )}

              {syncError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
                  <p className="text-red-600 text-sm">{syncError}</p>
                </div>
              )}

              {connectionError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
                  <p className="text-red-600 text-sm">{connectionError}</p>
                </div>
              )}

              <button
                onClick={joinRoom}
                disabled={isConnecting}
                className="inline-flex items-center space-x-3 px-8 py-4 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {isConnecting ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    <span className="text-lg font-medium">Connecting to Acmevoice...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-6 h-6" />
                    <span className="text-lg font-medium">Visit Playground</span>
                  </>
                )}
              </button>

              <div className="mt-12 p-6 bg-gray-50 rounded-xl max-w-lg mx-auto">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Wifi className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-700">Connection Details</span>
                </div>
                <div className="grid grid-cols-1 gap-3 text-sm text-gray-600">
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="font-medium">AI Agent:</span>
                    <span className="text-blue-600 font-semibold">Acmevoice Real Estate</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="font-medium">Server:</span>
                    <span className="text-gray-500 text-xs">acmevoicerealestateweb-fdt1avn0.livekit.cloud</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="font-medium">Features:</span>
                    <span className="text-green-600">Video • Audio • AI Chat</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full h-full">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Video className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">LiveKit Conference</h3>
              <p className="text-sm text-gray-600">Connected to {currentRoom}</p>
            </div>
          </div>
          <button
            onClick={disconnectFromRoom}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Leave Room
          </button>
        </div>
      </div>

      <LiveKitRoom
        video={false}
        audio={true}
        token={token}
        serverUrl={joinRoomServerUrl}
        data-lk-theme="default"
        style={{ height: 'calc(100vh - 200px)' }}
        onDisconnected={disconnectFromRoom}
        connect // 👈 ensure auto-connect
      >
        <LiveKitRoomContent onLeave={disconnectFromRoom} />
      </LiveKitRoom>
    </div>
  );
}

function LiveKitRoomContent({ onLeave }: { onLeave: () => void }) {
  const connectionState = useConnectionState();

  if (connectionState !== ConnectionState.Connected) {
    return (
      <div className="h-full bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Connecting to room...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden relative">
      {/* Provide a layout context for ControlBar and any layout-aware components */}
      <LayoutContextProvider>
        <CallInterface />
        <RoomAudioRenderer />
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
          <ControlBar
            controls={{
              camera: false,
              screenShare: false,
              microphone: true,
              chat: false,
              leave: true,
            }}
            onLeave={onLeave}
          />
        </div>
      </LayoutContextProvider>
    </div>
  );
}

function CallInterface() {
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAISpeaking((prev) => !prev);
      setAudioLevel(Math.random() * 100);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-50 to-gray-100 relative pb-20">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-purple-500 rounded-full blur-3xl"></div>
      </div>

      <div className="relative">
        <div
          className={`absolute inset-0 rounded-full border-4 transition-all duration-1000 ${
            isAISpeaking ? 'border-blue-400 scale-110 opacity-60' : 'border-gray-300 scale-100 opacity-30'
          }`}
          style={{ width: '280px', height: '280px', left: '-40px', top: '-40px' }}
        ></div>

        <div
          className={`absolute inset-0 rounded-full border-2 transition-all duration-700 ${
            isAISpeaking ? 'border-blue-500 scale-105 opacity-80' : 'border-gray-400 scale-100 opacity-50'
          }`}
          style={{ width: '240px', height: '240px', left: '-20px', top: '-20px' }}
        ></div>

        <div
          className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-500 relative overflow-hidden ${
            isAISpeaking ? 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-2xl scale-105' : 'bg-gradient-to-br from-gray-400 to-gray-600 shadow-lg scale-100'
          }`}
        >
          {isAISpeaking && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-end space-x-1">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-white rounded-full transition-all duration-200"
                    style={{ height: `${20 + ((audioLevel + i * 10) % 40)}px`, animationDelay: `${i * 100}ms` }}
                  ></div>
                ))}
              </div>
            </div>
          )}

          <div className={`relative z-10 transition-all duration-300 ${isAISpeaking ? 'scale-90' : 'scale-100'}`}>
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <MessageSquare className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-6 left-6">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">Connected to Acmevoice AI</span>
          </div>
        </div>
      </div>
    </div>
  );
}