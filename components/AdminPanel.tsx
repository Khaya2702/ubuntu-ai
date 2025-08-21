
import React from 'react';
import { PERSONAS } from '../constants';
import type { Persona } from '../types';
import { DashboardIcon, ChatIcon, ResetIcon } from './icons';

interface AdminPanelProps {
  onToggleView: () => void;
  isDashboardVisible: boolean;
  onLoadPersona: (persona: Persona) => void;
  onReset: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onToggleView, isDashboardVisible, onLoadPersona, onReset }) => {
  return (
    <div className="bg-white bg-opacity-80 backdrop-blur-md rounded-lg shadow-xl p-4 space-y-4 h-full">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Demo Controls</h2>
      
      <div className="space-y-2">
        <button
          onClick={onToggleView}
          className="w-full flex items-center justify-center gap-2 bg-indigo-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors"
        >
          {isDashboardVisible ? <ChatIcon /> : <DashboardIcon />}
          <span>{isDashboardVisible ? 'Show Demo' : 'Show Analytics'}</span>
        </button>
        <button
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 bg-red-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-600 transition-colors"
        >
          <ResetIcon />
          <span>Reset Demo</span>
        </button>
      </div>
      
      <div>
        <h3 className="text-lg font-semibold text-gray-700 mt-4 border-b pb-1 mb-2">Load Persona</h3>
        <div className="space-y-2">
          {PERSONAS.map((persona) => (
            <button
              key={persona.name}
              onClick={() => onLoadPersona(persona)}
              className="w-full text-left bg-gray-100 p-3 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <p className="font-bold text-gray-800">{persona.name}</p>
              <p className="text-sm text-gray-600">{persona.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
