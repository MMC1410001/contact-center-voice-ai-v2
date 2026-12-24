import React, { ReactNode } from 'react';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Settings as SettingsIcon, 
  Bot, 
  Brain, 
  Home,
  LogOut,
  User,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAppSelector } from '../store/hooks';

interface LayoutProps {
  children: ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export default function Layout({ children, activeSection, onSectionChange }: LayoutProps) {
  const { user, logout } = useAuth();
  const { filteredData: { totalUsageMinutes } } = useAppSelector((state) => state.callData);
  const [expandedSections, setExpandedSections] = React.useState<string[]>(['home', 'agent']);

  const menuSections = [
    {
      id: 'home',
      label: 'Home',
      icon: LayoutDashboard,
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'conversations', label: 'Transcriptions', icon: MessageSquare },
      ]
    },
    {
      id: 'agent',
      label: 'Agent',
      icon: Bot,
      items: [
        { id: 'agent-config', label: 'Configuration', icon: Bot },
        { id: 'knowledge', label: 'Knowledge Base', icon: Brain },
        { id: 'properties', label: 'Product Catalog', icon: Home },
        { id: 'playground', label: 'Playground', icon: MessageSquare },
      ]
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm border-r border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="items-center space-x-3">
            
              <img src="/AcmevoiceLogo.png" alt="" className="h-15 w-full object-cover" />
              <p className="text-md text-gray-500 text-left font-bold">Admin Panel</p>
          </div>
        </div>

        <nav className="p-4">
          <div className="space-y-1">
            {menuSections.map((section) => {
              const SectionIcon = section.icon;
              const isExpanded = expandedSections.includes(section.id);
              
              return (
                <div key={section.id}>
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <SectionIcon className="w-4 h-4" />
                      <span>{section.label}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                  
                  {isExpanded && (
                    <div className="ml-6 mt-1 space-y-1">
                      {section.items.map((item) => {
                        const ItemIcon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => onSectionChange(item.id)}
                            className={`w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-md text-left transition-colors ${
                              activeSection === item.id
                                ? 'bg-gray-100 text-gray-900 font-medium'
                                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                          >
                            <ItemIcon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
          {/* Settings above profile */}
          <div className="mb-3">
            <button
              onClick={() => onSectionChange('settings')}
              className={`w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-md text-left transition-colors ${
                activeSection === 'settings'
                  ? 'bg-gray-100 text-gray-900 font-medium'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.plan} Plan</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 capitalize">
                {activeSection.replace('-', ' ')}
              </h2>
              <p className="text-gray-600 mt-1">
                Manage your AI voice agent operations
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Minutes Remaining</p>
                <p className="font-semibold text-lg text-green-600">
                  {Math.max(0, (user?.monthlyLimit || 2000) - totalUsageMinutes).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}