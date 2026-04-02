import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Project, Log, Role } from './types';
import { MOCK_USERS, MOCK_PROJECTS, MOCK_LOGS } from './mockData';

interface AppContextType {
  user: User | null;
  login: (userId: string) => void;
  logout: () => void;
  projects: Project[];
  logs: Log[];
  updateProject: (project: Project) => void;
  addProject: (project: Project) => void;
  addLog: (action: string, details?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [logs, setLogs] = useState<Log[]>(MOCK_LOGS);

  const login = (userId: string) => {
    const foundUser = MOCK_USERS.find(u => u.id === userId);
    if (foundUser) setUser(foundUser);
  };

  const logout = () => setUser(null);

  const updateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  const addProject = (project: Project) => {
    setProjects(prev => [project, ...prev]);
  };

  const addLog = (action: string, details?: string) => {
    if (!user) return;
    const newLog: Log = {
      id: `log_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      timestamp: new Date().toISOString(),
      details,
    };
    setLogs(prev => [newLog, ...prev]);
  };

  return (
    <AppContext.Provider value={{ user, login, logout, projects, logs, updateProject, addProject, addLog }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
