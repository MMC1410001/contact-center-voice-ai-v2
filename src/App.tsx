import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchCallData } from './store/slices/callDataSlice';
import LoginScreen from './components/LoginScreen';
import TranscriptPage from './components/TranscriptPage';
import Layout from './components/Layout';
import Overview from './components/sections/Overview';
import Conversations from './components/sections/Conversations';
import AgentConfig from './components/sections/AgentConfig';
import KnowledgeBase from './components/sections/KnowledgeBase';
import Properties from './components/sections/Properties';
import Settings from './components/sections/Settings';
import Playground from './components/sections/Playground';
import { CallLog } from './types';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const dispatch = useAppDispatch();
  const { lastFetched, filteredData } = useAppSelector((state) => state.callData);
  const [activeSection, setActiveSection] = useState('overview');
  const [selectedCall, setSelectedCall] = useState<CallLog | null>(null);
  
  // Fetch call data on app load if not fetched recently (within 5 minutes)
  React.useEffect(() => {
    if (isAuthenticated) {
      const now = Date.now();
      const fiveMinutes = 5 * 60 * 1000;
      
      if (!lastFetched || (now - lastFetched) > fiveMinutes) {
        dispatch(fetchCallData());
      }
    }
  }, [isAuthenticated, dispatch, lastFetched]);
  
  // Check if we should show transcript view
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#transcript-')) {
        const callId = hash.replace('#transcript-', '');
        const call = filteredData.callLogs.find(c => c.session_id === callId);
        if (call) {
          setSelectedCall(call);
          setActiveSection('transcript');
        } else {
          // If call not found, go back to conversations
          setSelectedCall(null);
          setActiveSection('conversations');
          window.history.pushState(null, '', window.location.pathname);
        }
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [filteredData.callLogs]);

  const handleBackFromTranscript = () => {
    setSelectedCall(null);
    setActiveSection('conversations');
    window.history.pushState(null, '', window.location.pathname);
  };

  const handleViewTranscript = (call: CallLog) => {
    setSelectedCall(call);
    setActiveSection('transcript');
    window.location.hash = `transcript-${call.session_id}`;
  };
  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderSection = () => {
    if (activeSection === 'transcript' && selectedCall) {
      return <TranscriptPage call={selectedCall} onBack={handleBackFromTranscript} />;
    }
    
    switch (activeSection) {
      case 'overview':
        return <Overview />;
      case 'conversations':
        return <Conversations onViewTranscript={handleViewTranscript} />;
      case 'agent-config':
        return <AgentConfig onNavigateToPlayground={() => setActiveSection('playground')} />;
      case 'knowledge':
        return <KnowledgeBase />;
      case 'properties':
        return <Properties />;
      case 'settings':
        return <Settings />;
      case 'playground':
        return <Playground onNavigateToConfig={() => setActiveSection('agent-config')} />;
      default:
        return <Overview />;
    }
  };

  return (
    <Layout activeSection={activeSection} onSectionChange={setActiveSection}>
      {renderSection()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;