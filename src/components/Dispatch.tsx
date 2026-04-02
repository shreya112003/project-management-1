import React, { useState } from 'react';
import { useAppContext } from '../AppContext';
import { Truck, CheckCircle, AlertCircle, Search, Package } from 'lucide-react';
import { Project, Lot, Category } from '../types';

export const Dispatch: React.FC = () => {
  const { projects, user, updateProject, addLog } = useAppContext();
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [selectedLot, setSelectedLot] = useState<string>('');
  const [dispatchQuantities, setDispatchQuantities] = useState<Record<string, number>>({});

  const project = projects.find(p => p.id === selectedProject);
  const lot = project?.lots.find(l => l.id === selectedLot);

  // Only show lots that have reached the dispatch stage (at least one category produced)
  const dispatchableLots = project?.lots.filter(l => 
    l.categories.some(c => c.productionStatus === 'Completed') || l.workflow.production.status === 'Completed'
  ) || [];

  const handleQuantityChange = (categoryId: string, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 0) {
      setDispatchQuantities(prev => ({ ...prev, [categoryId]: numValue }));
    } else if (value === '') {
      const newQuantities = { ...dispatchQuantities };
      delete newQuantities[categoryId];
      setDispatchQuantities(newQuantities);
    }
  };

  const handleDispatch = () => {
    if (!project || !lot || !user) return;

    let hasUpdates = false;
    const updatedCategories = lot.categories.map(cat => {
      const dispatchQty = dispatchQuantities[cat.id] || 0;
      if (dispatchQty > 0 && dispatchQty <= cat.pending) {
        hasUpdates = true;
        return {
          ...cat,
          delivered: cat.delivered + dispatchQty,
          pending: cat.pending - dispatchQty
        };
      }
      return cat;
    });

    if (hasUpdates) {
      const updatedLot = { ...lot, categories: updatedCategories };
      
      // Check if all categories are fully delivered
      const isFullyDelivered = updatedCategories.every(c => c.pending === 0);
      if (isFullyDelivered) {
        updatedLot.workflow.dispatch.status = 'Completed';
        updatedLot.workflow.dispatch.timestamp = new Date().toISOString();
        updatedLot.status = 'Completed';
      } else {
        updatedLot.workflow.dispatch.status = 'In Progress';
      }

      const updatedProject = {
        ...project,
        lots: project.lots.map(l => l.id === lot.id ? updatedLot : l)
      };

      // Check if project is fully completed
      const isProjectCompleted = updatedProject.lots.every(l => l.status === 'Completed');
      if (isProjectCompleted) {
        updatedProject.status = 'Completed';
        updatedProject.progress = 100;
      }

      updateProject(updatedProject);
      addLog('Dispatched Items', `${lot.name} (${project.name})`);
      setDispatchQuantities({});
      alert('Dispatch recorded successfully!');
    } else {
      alert('Please enter valid quantities to dispatch.');
    }
  };

  if (user?.role !== 'Accounts' && user?.role !== 'Admin') {
    return (
      <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200 max-w-2xl mx-auto mt-12">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
        <p className="text-lg">Only Accounts and Admin roles can manage dispatches.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center space-x-3">
          <Truck className="w-8 h-8 text-blue-600" />
          <span>Dispatch Management</span>
        </h1>
      </div>

      {/* Selection Area */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Project</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <select
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white font-medium text-slate-700"
              value={selectedProject}
              onChange={(e) => {
                setSelectedProject(e.target.value);
                setSelectedLot('');
                setDispatchQuantities({});
              }}
            >
              <option value="">-- Select Project --</option>
              {projects.filter(p => p.status !== 'Completed').map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.client})</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Select Lot (Ready for Dispatch)</label>
          <div className="relative">
            <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <select
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-white font-medium text-slate-700 disabled:bg-slate-100 disabled:text-slate-400"
              value={selectedLot}
              onChange={(e) => {
                setSelectedLot(e.target.value);
                setDispatchQuantities({});
              }}
              disabled={!selectedProject || dispatchableLots.length === 0}
            >
              <option value="">-- Select Lot --</option>
              {dispatchableLots.map(l => (
                <option key={l.id} value={l.id}>{l.name} - {l.totalQuantity} units</option>
              ))}
            </select>
          </div>
          {selectedProject && dispatchableLots.length === 0 && (
            <p className="text-sm text-red-500 mt-2 flex items-center space-x-1">
              <AlertCircle className="w-4 h-4" />
              <span>No lots are ready for dispatch in this project.</span>
            </p>
          )}
        </div>
      </div>

      {/* Dispatch Form */}
      {lot && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Record Dispatch</h2>
              <p className="text-sm text-slate-500">{lot.name} | {project?.name}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              lot.workflow.dispatch.status === 'Completed' ? 'bg-green-100 text-green-800' :
              lot.workflow.dispatch.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
              'bg-slate-100 text-slate-800'
            }`}>
              {lot.workflow.dispatch.status}
            </span>
          </div>

          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 text-sm uppercase tracking-wider">
                    <th className="p-4 font-semibold rounded-tl-lg">Category</th>
                    <th className="p-4 font-semibold text-center">Total Qty</th>
                    <th className="p-4 font-semibold text-center text-green-600">Delivered</th>
                    <th className="p-4 font-semibold text-center text-red-600">Pending</th>
                    <th className="p-4 font-semibold rounded-tr-lg w-48">Dispatch Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lot.categories.map(cat => (
                    <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-medium text-slate-800">{cat.name}</td>
                      <td className="p-4 text-center font-semibold text-slate-600">{cat.quantity}</td>
                      <td className="p-4 text-center font-bold text-green-600">{cat.delivered}</td>
                      <td className="p-4 text-center font-bold text-red-600">{cat.pending}</td>
                      <td className="p-4">
                        <input
                          type="number"
                          min="0"
                          max={cat.pending}
                          disabled={cat.pending === 0 || cat.productionStatus !== 'Completed'}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400 text-center font-medium"
                          placeholder={cat.pending === 0 ? "Done" : cat.productionStatus !== 'Completed' ? "Prod. Pending" : "Qty"}
                          value={dispatchQuantities[cat.id] || ''}
                          onChange={(e) => handleQuantityChange(cat.id, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleDispatch}
                disabled={Object.keys(dispatchQuantities).length === 0 || Object.values(dispatchQuantities).every(v => v === 0)}
                className="flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed shadow-md"
              >
                <Truck className="w-5 h-5" />
                <span>Confirm Dispatch</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
