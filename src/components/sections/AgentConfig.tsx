import React, { useState } from 'react';
import { Bot, Save, Volume2, Globe, MessageCircle, Shield, RefreshCw } from 'lucide-react';

interface AgentConfigProps {
  onNavigateToPlayground?: () => void;
}

export default function AgentConfig({ onNavigateToPlayground }: AgentConfigProps) {
  const [config, setConfig] = useState({
    language: 'en-US',
    voice: 'en-US-Chirp-HD-F',
    speed: 1.0,
    temperature: 0.0,
    basePrompt: 'You are Acmevoice, a professional AI voice assistant for a real estate company. You are knowledgeable, friendly, and focused on helping customers find their perfect home. Always be helpful and provide accurate information about properties, schedule viewings, and assist with real estate inquiries.',
    greeting: 'Hello! Thank you for calling our real estate office. My name is Acmevoice, and I\'m here to help you find your perfect home. How can I assist you today?',
    guardrails: 'Always maintain professional tone. Do not provide legal advice. Only discuss properties in our current inventory. If asked about financing, direct customers to speak with our mortgage specialists. Never share personal information about other clients.'
  });

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load configuration from API on component mount
  React.useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    setLoadingConfig(true);
    setError(null);
    try {
      const response = await fetch('https://api.example.com/config');
      if (!response.ok) {
        throw new Error('Failed to load configuration');
      }
      const data = await response.json();
      
      // Update only the greeting from API, keep other fields as they are
      setConfig(prev => ({
        ...prev,
        greeting: data.greeting || prev.greeting,
        speed: data.speed || prev.speed,
        temperature: data.temperature || prev.temperature
      }));
      // Update all configuration fields from API response
      setConfig(prev => ({
        ...prev,
        language: data.language || prev.language,
        voice: data.voice || prev.voice,
        speed: data.speed || prev.speed,
        temperature: data.temperature || prev.temperature,
        basePrompt: data.prompt || prev.basePrompt,
        greeting: data.greeting || prev.greeting,
        guardrails: data.guardrails || prev.guardrails
      }));
    } catch (error) {
      console.error('Error loading configuration:', error);
      setError(error instanceof Error ? error.message : 'Failed to load configuration');
    } finally {
      setLoadingConfig(false);
    }
  };

  const languages = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'ar-XA', label: 'Arabic (Saudi Arabia)' },
  ];

  const voices = [
    { value: 'en-US-Chirp3-HD-Despina', label: 'English Female (Chirp3 HD Despina)' },
    { value: 'ar-XA-Chirp3-HD-Erinome', label: 'Arabic Female (Chirp3 HD Erinome)' },
  ];

  // Auto-sync voice when language changes
  const handleLanguageChange = (language: string) => {
    let newVoice = config.voice;
    
    if (language === 'ar-XA') {
      newVoice = 'ar-XA-Chirp3-HD-Erinome';
    } else if (language === 'en-US') {
      newVoice = 'en-US-Chirp3-HD-Despina';
    }
    
    setConfig(prev => ({ 
      ...prev, 
      language,
      voice: newVoice
    }));
  };

  // Filter voices based on selected language
  const getAvailableVoices = () => {
    if (config.language === 'ar-XA') {
      return voices.filter(voice => voice.value.startsWith('ar-'));
    } else {
      return voices.filter(voice => voice.value.startsWith('en-'));
    }
  };

  const speedOptions = [
    { value: 0.7, label: 'Slow (0.7x)' },
    { value: 1.0, label: 'Normal (1.0x)' },
    { value: 1.2, label: 'Fast (1.2x)' },
  ];

  const getTemperatureLabel = (value: number) => {
    if (value === 0) return 'Deterministic';
    if (value === 0.5) return 'Creative';
    if (value === 1) return 'More Creative';
    return `Custom (${value})`;
  };

  const handleSave = () => {
    saveConfiguration();
  };

  const saveConfiguration = async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = {
        language: config.language,
        voice: config.voice,
        speed: config.speed,
        temperature: config.temperature,
        knowledge_base: null,
        greeting: config.greeting,
        prompt: config.basePrompt,
        guardrails: config.guardrails
      };

      // Send only to re-web endpoint when saving configuration
      const response = await fetch('https://api.example.com/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save configuration');
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Error saving configuration:', error);
      setError(error instanceof Error ? error.message : 'Failed to save configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndNavigate = async () => {
    await saveConfiguration();
    if (!error && onNavigateToPlayground) {
      setTimeout(() => {
        onNavigateToPlayground();
      }, 1000); // Small delay to show the "Saved!" message
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Agent Configuration</h3>
            <p className="text-sm text-gray-600">Customize your AI voice agent's behavior and personality</p>
          </div>
          <div className="flex-1"></div>
          <button
            onClick={loadConfiguration}
            disabled={loadingConfig}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loadingConfig ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loadingConfig && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-600 text-sm">Loading configuration...</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Language Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="w-4 h-4 inline mr-2" />
              Language
            </label>
            <select
              value={config.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {languages.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          {/* Voice Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Volume2 className="w-4 h-4 inline mr-2" />
              Voice
            </label>
            <select
              value={config.voice}
              onChange={(e) => setConfig(prev => ({ ...prev, voice: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {getAvailableVoices().map((voice) => (
                <option key={voice.value} value={voice.value}>
                  {voice.label}
                </option>
              ))}
            </select>
          </div>

          {/* Speed Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Speed
            </label>
            <select
              value={config.speed}
              onChange={(e) => setConfig(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {speedOptions.map((speed) => (
                <option key={speed.value} value={speed.value}>
                  {speed.label}
                </option>
              ))}
            </select>
          </div>

          {/* Temperature Slider */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Temperature
            </label>
            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={config.temperature}
                onChange={(e) => setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Deterministic (0)</span>
                <span>Creative (0.5)</span>
                <span>More Creative (1)</span>
              </div>
              <div className="text-center">
                <span className="text-sm font-medium text-gray-700">
                  Temperature: {config.temperature}
                </span>
              </div>
            </div>
          </div>
          
          {/* Temperature Description */}
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">
              <strong>Temperature Controls:</strong>
            </p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• <strong>Deterministic (0):</strong> Consistent, predictable responses with minimal variation</li>
              <li>• <strong>Creative (0.5):</strong> Balanced responses with some variation and creativity</li>
              <li>• <strong>More Creative (1):</strong> Highly varied and creative responses with maximum randomness</li>
            </ul>
          </div>
        </div>

        {/* Base Prompt */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Base Prompt
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Define how your AI agent should behave and respond to customers
          </p>
          <textarea
            value={config.basePrompt}
            onChange={(e) => setConfig(prev => ({ ...prev, basePrompt: e.target.value }))}
            rows={6}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter the base prompt for your AI agent..."
          />
        </div>

        {/* Greeting */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MessageCircle className="w-4 h-4 inline mr-2" />
            Greeting Message
          </label>
          <p className="text-sm text-gray-600 mb-3">
            The initial message your AI agent will say when answering calls
          </p>
          <textarea
            value={config.greeting}
            onChange={(e) => setConfig(prev => ({ ...prev, greeting: e.target.value }))}
            rows={3}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            placeholder="Enter the greeting message..."
          />
        </div>

        {/* Guardrails */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Shield className="w-4 h-4 inline mr-2" />
            Guardrails & Guidelines
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Set boundaries and guidelines for what your AI agent should and shouldn't do
          </p>
          <textarea
            value={config.guardrails}
            onChange={(e) => setConfig(prev => ({ ...prev, guardrails: e.target.value }))}
            rows={4}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
            placeholder="Enter guardrails and guidelines..."
          />
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Configuration is saved per user account and applies to all future calls
          </div>
          <button
            onClick={handleSaveAndNavigate}
            disabled={loading}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              saved
                ? 'bg-gray-100 text-gray-700' 
                : loading
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-gray-800 text-white hover:bg-gray-900'
            } disabled:opacity-50`}
          >
            <Save className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>
              {saved ? 'Saved! Going to Playground...' : loading ? 'Saving...' : 'Save & Go to Playground'}
            </span>
          </button>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration Preview</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">Language:</span>
              <p className="text-gray-600">{languages.find(l => l.value === config.language)?.label}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Voice:</span>
              <p className="text-gray-600">{voices.find(v => v.value === config.voice)?.label}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Prompt Length:</span>
              <p className="text-gray-600">{config.basePrompt.length} characters</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Speed:</span>
              <p className="text-gray-600">{speedOptions.find(s => s.value === config.speed)?.label}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Temperature:</span>
              <p className="text-gray-600">{getTemperatureLabel(config.temperature)}</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Greeting Length:</span>
              <p className="text-gray-600">{config.greeting.length} characters</p>
            </div>
            <div>
              <span className="font-medium text-gray-700">Guardrails Length:</span>
              <p className="text-gray-600">{config.guardrails.length} characters</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}