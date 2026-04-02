import React from 'react';
import { useAppContext } from '../AppContext';
import { Activity, Clock, UserCircle } from 'lucide-react';
import { format } from 'date-fns';

export const ActivityLogs: React.FC = () => {
  const { logs } = useAppContext();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center space-x-3">
          <Activity className="w-8 h-8 text-blue-600" />
          <span>Activity & Audit Logs</span>
        </h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-semibold text-slate-800">Recent Activity</h2>
        </div>
        
        <div className="p-6">
          <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-4">
            {logs.map((log, index) => (
              <div key={log.id} className="relative pl-8">
                {/* Timeline Dot */}
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>
                
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <UserCircle className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{log.userName}</p>
                        <p className="text-xs text-slate-500">{log.userRole}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-slate-500 bg-white px-2 py-1 rounded-md border border-slate-200">
                      <Clock className="w-3 h-3" />
                      <span>{format(new Date(log.timestamp), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <p className="text-slate-800 font-medium">{log.action}</p>
                    {log.details && (
                      <p className="text-sm text-slate-600 mt-1 bg-white p-2 rounded border border-slate-100">{log.details}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {logs.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                <Activity className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No activity logs found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
