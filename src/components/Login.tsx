import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../AppContext';
import { MOCK_USERS } from '../mockData';
import { Shield, UserCircle, Settings, FileText, Truck, Factory } from 'lucide-react';

const roleIcons: Record<string, React.ElementType> = {
  Admin: Shield,
  Accounts: FileText,
  SiteInspector: UserCircle,
  TechnicalTeam: Settings,
  FactoryTeam: Factory,
};

export const Login: React.FC = () => {
  const { login } = useAppContext();
  const navigate = useNavigate();

  const handleLogin = (userId: string) => {
    login(userId);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <div className="w-16 h-16 bg-white rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg">
            <span className="text-3xl font-bold text-blue-600">M</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">ManuTrack</h1>
          <p className="text-blue-100">Project Management & Delivery System</p>
        </div>
        
        <div className="p-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 text-center">Select your role to login</h2>
          <div className="space-y-3">
            {MOCK_USERS.map((user) => {
              const Icon = roleIcons[user.role] || UserCircle;
              return (
                <button
                  key={user.id}
                  onClick={() => handleLogin(user.id)}
                  className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-100 group-hover:text-blue-600 text-slate-500 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-slate-800 group-hover:text-blue-700">{user.name}</p>
                      <p className="text-sm text-slate-500 group-hover:text-blue-500">{user.role}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white text-slate-400 transition-colors">
                    →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
