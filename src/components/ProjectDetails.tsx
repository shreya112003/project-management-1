import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../AppContext';
import { ArrowLeft, Plus, ChevronRight, Package, CheckCircle, Clock, X, Trash2 } from 'lucide-react';
import { Lot, Category, WorkflowStatus } from '../types';

export const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { projects, user, updateProject, addLog } = useAppContext();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLotName, setNewLotName] = useState('');
  const [newLotQuantity, setNewLotQuantity] = useState('');
  const [categories, setCategories] = useState<{ id: string, name: string, quantity: string }[]>([
    { id: '1', name: '', quantity: '' }
  ]);
  const [error, setError] = useState('');

  const project = projects.find(p => p.id === id);

  if (!project) {
    return <div>Project not found</div>;
  }

  const handleAddCategory = () => {
    setCategories([...categories, { id: Date.now().toString(), name: '', quantity: '' }]);
  };

  const handleRemoveCategory = (id: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter(c => c.id !== id));
    }
  };

  const handleCategoryChange = (id: string, field: 'name' | 'quantity', value: string) => {
    setCategories(categories.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleCreateLot = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newLotName || !newLotQuantity) {
      setError('Lot name and quantity are required.');
      return;
    }

    const lotQty = parseInt(newLotQuantity, 10);
    if (isNaN(lotQty) || lotQty <= 0) {
      setError('Lot quantity must be a positive number.');
      return;
    }

    let totalCatQty = 0;
    const finalCategories: Category[] = [];

    for (const cat of categories) {
      if (!cat.name || !cat.quantity) {
        setError('All category names and quantities are required.');
        return;
      }
      const catQty = parseInt(cat.quantity, 10);
      if (isNaN(catQty) || catQty <= 0) {
        setError('Category quantities must be positive numbers.');
        return;
      }
      totalCatQty += catQty;
      finalCategories.push({
        id: `cat_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        name: cat.name,
        quantity: catQty,
        delivered: 0,
        pending: catQty,
        productionStatus: 'Pending'
      });
    }

    if (totalCatQty !== lotQty) {
      setError(`Sum of category quantities (${totalCatQty}) must equal lot quantity (${lotQty}).`);
      return;
    }

    const newLot: Lot = {
      id: `l${Date.now()}`,
      projectId: project.id,
      name: newLotName,
      totalQuantity: lotQty,
      status: 'Pending',
      progress: 0,
      categories: finalCategories,
      workflow: {
        advance: { status: 'Pending' },
        inspection: { status: 'Pending' },
        signOff: { status: 'Pending' },
        production: { status: 'Pending' },
        dispatch: { status: 'Pending' }
      }
    };

    const updatedProject = {
      ...project,
      lots: [...project.lots, newLot]
    };

    updateProject(updatedProject);
    addLog('Created Lot', `${newLot.name} in ${project.name}`);
    
    // Reset form
    setNewLotName('');
    setNewLotQuantity('');
    setCategories([{ id: '1', name: '', quantity: '' }]);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center space-x-4">
          <Link to="/projects" className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
            <p className="text-slate-500">Client: {project.client}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className={`px-3 py-1 rounded-full text-sm font-semibold mb-2 ${
            project.status === 'Completed' ? 'bg-green-100 text-green-800' :
            project.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
            'bg-slate-100 text-slate-800'
          }`}>
            {project.status}
          </span>
          <div className="text-right">
            <span className="text-sm text-slate-500">Total Quantity: </span>
            <span className="font-bold text-slate-800">{project.totalQuantity} units</span>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-semibold text-slate-800">Overall Progress</h2>
          <span className="text-2xl font-bold text-blue-600">{project.progress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${project.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
            style={{ width: `${project.progress}%` }}
          ></div>
        </div>
      </div>

      {/* Lots Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800">Project Lots</h2>
          {user?.role === 'Admin' && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium text-sm">Add Lot</span>
            </button>
          )}
        </div>

        <div className="space-y-4">
          {project.lots.map(lot => (
            <Link
              key={lot.id}
              to={`/projects/${project.id}/lots/${lot.id}`}
              className="block bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md hover:border-blue-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    lot.status === 'Completed' ? 'bg-green-100 text-green-600' :
                    lot.status === 'In Progress' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {lot.status === 'Completed' ? <CheckCircle className="w-6 h-6" /> :
                     lot.status === 'In Progress' ? <Clock className="w-6 h-6" /> :
                     <Package className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{lot.name}</h3>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-slate-500">
                      <span>Quantity: {lot.totalQuantity}</span>
                      <span>•</span>
                      <span>Categories: {lot.categories.length}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-8">
                  <div className="w-48 hidden md:block">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-600">Progress</span>
                      <span className="font-bold text-slate-800">{lot.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${lot.progress === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${lot.progress}%` }}
                      ></div>
                    </div>
                  </div>
                  <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-blue-500 transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Add Lot Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 shrink-0">
              <h2 className="text-xl font-bold text-slate-800">Create New Lot</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
                  {error}
                </div>
              )}
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Lot Name *</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="e.g., Lot A"
                      value={newLotName}
                      onChange={e => setNewLotName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Quantity *</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      placeholder="e.g., 100"
                      value={newLotQuantity}
                      onChange={e => setNewLotQuantity(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-slate-700">Categories *</label>
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="text-sm text-blue-600 font-medium hover:text-blue-700 flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Category
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {categories.map((cat, index) => (
                      <div key={cat.id} className="flex items-start space-x-3">
                        <div className="flex-1">
                          <input
                            type="text"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            placeholder="Category Name (e.g., Steel Doors)"
                            value={cat.name}
                            onChange={e => handleCategoryChange(cat.id, 'name', e.target.value)}
                          />
                        </div>
                        <div className="w-32">
                          <input
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                            placeholder="Qty"
                            value={cat.quantity}
                            onChange={e => handleCategoryChange(cat.id, 'quantity', e.target.value)}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat.id)}
                          disabled={categories.length === 1}
                          className="p-2 text-slate-400 hover:text-red-500 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors mt-0.5"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-3 text-sm text-slate-500 flex justify-between">
                    <span>Sum of categories must equal total lot quantity.</span>
                    <span className={`font-medium ${
                      categories.reduce((sum, c) => sum + (parseInt(c.quantity) || 0), 0) === parseInt(newLotQuantity) 
                        ? 'text-green-600' 
                        : 'text-slate-700'
                    }`}>
                      Current Sum: {categories.reduce((sum, c) => sum + (parseInt(c.quantity) || 0), 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end space-x-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateLot}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Create Lot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
