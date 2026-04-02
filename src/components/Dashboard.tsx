import React from 'react';
import { useAppContext } from '../AppContext';
import { FolderKanban, CheckCircle, Clock, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { projects } = useAppContext();

  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'In Progress').length;
  const completedProjects = projects.filter(p => p.status === 'Completed').length;
  const pendingDeliveries = projects.reduce((acc, p) => {
    return acc + p.lots.reduce((lotAcc, lot) => {
      return lotAcc + lot.categories.reduce((catAcc, cat) => catAcc + cat.pending, 0);
    }, 0);
  }, 0);

  const stats = [
    { title: 'Total Projects', value: totalProjects, icon: FolderKanban, color: 'bg-blue-500' },
    { title: 'Active Projects', value: activeProjects, icon: Clock, color: 'bg-yellow-500' },
    { title: 'Completed Projects', value: completedProjects, icon: CheckCircle, color: 'bg-green-500' },
    { title: 'Pending Deliveries', value: pendingDeliveries, icon: Truck, color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-slate-500">Last updated: Just now</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Projects */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-slate-800">Recent Projects</h2>
          <Link to="/projects" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</Link>
        </div>
        <div className="divide-y divide-slate-200">
          {projects.slice(0, 5).map((project) => (
            <div key={project.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-slate-800">{project.name}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    project.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    project.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-slate-100 text-slate-800'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500">Client: {project.client} | Total Qty: {project.totalQuantity}</p>
              </div>
              <div className="w-48 flex flex-col items-end">
                <div className="flex justify-between w-full mb-1">
                  <span className="text-sm font-medium text-slate-700">Progress</span>
                  <span className="text-sm font-medium text-slate-700">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${project.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
              </div>
              <div className="ml-6">
                <Link
                  to={`/projects/${project.id}`}
                  className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
