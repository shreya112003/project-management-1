import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppContext } from '../AppContext';
import { ArrowLeft, CheckCircle, Clock, FileText, Upload, Edit3, Save, X, AlertCircle, Truck } from 'lucide-react';
import { format } from 'date-fns';
import { WorkflowStep, WorkflowStatus } from '../types';

const STEPS = [
  { id: 'advance', label: 'Advance Payment', role: 'Accounts' },
  { id: 'inspection', label: 'Site Inspection', role: 'SiteInspector' },
  { id: 'signOff', label: 'Technical Sign-Off', role: 'TechnicalTeam' },
  { id: 'production', label: 'Production', role: 'FactoryTeam' },
  { id: 'dispatch', label: 'Dispatch', role: 'Accounts' },
];

export const LotDetails: React.FC = () => {
  const { projectId, lotId } = useParams<{ projectId: string, lotId: string }>();
  const { projects, user, updateProject, addLog } = useAppContext();
  const [activeStep, setActiveStep] = useState<string>('advance');
  const [isEditingCategories, setIsEditingCategories] = useState(false);
  const [editingCatName, setEditingCatName] = useState('');
  const [editingCatQty, setEditingCatQty] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const project = projects.find(p => p.id === projectId);
  const lot = project?.lots.find(l => l.id === lotId);

  if (!project || !lot) return <div>Lot not found</div>;

  const isStepAccessible = (stepId: string) => {
    const stepIndex = STEPS.findIndex(s => s.id === stepId);
    if (stepIndex === 0) return true;
    const prevStepId = STEPS[stepIndex - 1].id as keyof typeof lot.workflow;
    
    if (stepId === 'dispatch') {
       if (selectedCategoryId) {
          const cat = lot.categories.find(c => c.id === selectedCategoryId);
          return cat?.productionStatus === 'Completed';
       } else {
          return lot.categories.some(c => c.productionStatus === 'Completed') || lot.workflow.production.status === 'Completed';
       }
    }

    if (stepId === 'production') {
       return lot.workflow.signOff.status === 'Completed';
    }

    return lot.workflow[prevStepId].status === 'Completed';
  };

  const handleSaveCategory = () => {
    if (!editingCatName || !editingCatQty) return;
    
    const qty = parseInt(editingCatQty, 10);
    if (isNaN(qty) || qty <= 0) return;

    const newCategory = {
      id: `cat_${Date.now()}`,
      name: editingCatName,
      quantity: qty,
      delivered: 0,
      pending: qty,
      productionStatus: 'Pending' as WorkflowStatus
    };

    const updatedLot = {
      ...lot,
      categories: [...lot.categories, newCategory]
    };

    const updatedProject = {
      ...project,
      lots: project.lots.map(l => l.id === lot.id ? updatedLot : l)
    };

    updateProject(updatedProject);
    addLog('Added Category', `${newCategory.name} to ${lot.name}`);
    setEditingCatName('');
    setEditingCatQty('');
    setIsEditingCategories(false);
  };

  const handleStepAction = (stepId: keyof typeof lot.workflow, data: any) => {
    if (!user) return;
    
    const updatedLot = { ...lot };

    if (stepId === 'production') {
      updatedLot.categories = updatedLot.categories.map(c => ({ ...c, productionStatus: 'Completed' }));
    }

    updatedLot.workflow[stepId] = {
      status: 'Completed',
      timestamp: new Date().toISOString(),
      updatedBy: user.id,
      data: { ...updatedLot.workflow[stepId].data, ...data }
    };

    // Auto-enable next step
    const stepIndex = STEPS.findIndex(s => s.id === stepId);
    if (stepIndex < STEPS.length - 1) {
      const nextStepId = STEPS[stepIndex + 1].id as keyof typeof lot.workflow;
      if (updatedLot.workflow[nextStepId].status === 'Pending') {
        updatedLot.workflow[nextStepId].status = nextStepId === 'dispatch' ? 'Not Started' : 'In Progress';
      }
    }

    const updatedProject = {
      ...project,
      lots: project.lots.map(l => l.id === lot.id ? updatedLot : l)
    };

    updateProject(updatedProject);
    addLog(`Completed ${STEPS.find(s => s.id === stepId)?.label}`, `${lot.name} (${project.name})`);
  };

  const handleCategoryProduction = (categoryId: string) => {
    if (!user) return;
    
    const updatedCategories = lot.categories.map(c => 
      c.id === categoryId ? { ...c, productionStatus: 'Completed' as WorkflowStatus } : c
    );
    
    const updatedLot = { ...lot, categories: updatedCategories };
    
    const allCompleted = updatedCategories.every(c => c.productionStatus === 'Completed');
    if (allCompleted) {
      updatedLot.workflow.production = {
        status: 'Completed',
        timestamp: new Date().toISOString(),
        updatedBy: user.id,
      };
      if (updatedLot.workflow.dispatch.status === 'Pending') {
        updatedLot.workflow.dispatch.status = 'Not Started';
      }
    } else {
      updatedLot.workflow.production.status = 'In Progress';
      // If some production is done, dispatch can start, so it shouldn't be 'Pending' anymore
      if (updatedLot.workflow.dispatch.status === 'Pending') {
        updatedLot.workflow.dispatch.status = 'Not Started';
      }
    }

    const updatedProject = {
      ...project,
      lots: project.lots.map(l => l.id === lot.id ? updatedLot : l)
    };

    updateProject(updatedProject);
    const catName = lot.categories.find(c => c.id === categoryId)?.name;
    addLog(`Completed Production for ${catName}`, `${lot.name} (${project.name})`);
  };

  const renderStepContent = (stepId: string) => {
    const stepData = lot.workflow[stepId as keyof typeof lot.workflow];
    const stepConfig = STEPS.find(s => s.id === stepId);
    const canEdit = user?.role === stepConfig?.role || user?.role === 'Admin';
    const isLocked = !isStepAccessible(stepId);

    if (isLocked && stepId !== 'dispatch' && stepId !== 'production') {
      return (
        <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
          <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-400" />
          <p className="font-medium">This step is locked.</p>
          <p className="text-sm">Complete previous steps to unlock.</p>
        </div>
      );
    }

    if (stepData.status === 'Completed' && stepId !== 'dispatch' && stepId !== 'production') {
      return (
        <div className="p-6 bg-green-50 rounded-xl border border-green-200">
          <div className="flex items-center space-x-3 mb-4 text-green-800">
            <CheckCircle className="w-6 h-6" />
            <h3 className="text-lg font-bold">Completed</h3>
          </div>
          <div className="space-y-2 text-sm text-green-700">
            <p><span className="font-semibold">Completed by:</span> {stepConfig?.role}</p>
            <p><span className="font-semibold">Completed on:</span> {stepData.timestamp ? format(new Date(stepData.timestamp), 'PPpp') : 'N/A'}</p>
            {stepData.data && Object.entries(stepData.data).map(([key, value]) => (
              <p key={key}><span className="font-semibold capitalize">{key}:</span> {String(value)}</p>
            ))}
          </div>
        </div>
      );
    }

    if (!canEdit && stepId !== 'dispatch' && stepId !== 'production') {
      return (
        <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
          <Clock className="w-12 h-12 mx-auto mb-3 text-slate-400" />
          <p className="font-medium">Waiting for {stepConfig?.role}</p>
          <p className="text-sm">You do not have permission to complete this step.</p>
        </div>
      );
    }

    // Action Forms based on step
    switch (stepId) {
      case 'advance':
        return (
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Record Advance Payment</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount Received</label>
              <input type="number" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Enter amount..." id="advAmount" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Proof</label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                <span className="text-sm text-slate-500">Click to upload receipt</span>
              </div>
            </div>
            <button
              onClick={() => handleStepAction('advance', { amount: (document.getElementById('advAmount') as HTMLInputElement)?.value, proof: 'uploaded_receipt.pdf' })}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Mark Payment Received
            </button>
          </div>
        );
      case 'inspection':
        return (
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Site Inspection Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Length (mm)</label>
                <input type="number" id="insLength" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Breadth (mm)</label>
                <input type="number" id="insBreadth" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Drawings</label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                <span className="text-sm text-slate-500">Click to upload drawings</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
              <textarea id="insNotes" rows={3} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
            </div>
            <button
              onClick={() => handleStepAction('inspection', {
                length: (document.getElementById('insLength') as HTMLInputElement)?.value,
                breadth: (document.getElementById('insBreadth') as HTMLInputElement)?.value,
                notes: (document.getElementById('insNotes') as HTMLTextAreaElement)?.value,
                drawings: 'site_drawing.pdf'
              })}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Complete Inspection
            </button>
          </div>
        );
      case 'signOff':
        return (
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Technical Sign-Off</h3>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">Review Inspection Data</h4>
              <p className="text-sm text-slate-600">Length: {lot.workflow.inspection.data?.length}mm | Breadth: {lot.workflow.inspection.data?.breadth}mm</p>
              <p className="text-sm text-slate-600">Notes: {lot.workflow.inspection.data?.notes}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Upload Approval Document</label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 mx-auto text-slate-400 mb-2" />
                <span className="text-sm text-slate-500">Click to upload approval</span>
              </div>
            </div>
            <button
              onClick={() => handleStepAction('signOff', { document: 'tech_approval.pdf' })}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Approve & Sign-Off
            </button>
          </div>
        );
      case 'production': {
        const selectedCategory = selectedCategoryId ? lot.categories.find(c => c.id === selectedCategoryId) : null;
        const catsToRender = selectedCategory ? [selectedCategory] : lot.categories;
        
        if (isLocked) {
          return (
            <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-400" />
              <p className="font-medium">Production is locked.</p>
              <p className="text-sm">Complete Technical Sign-Off to unlock.</p>
            </div>
          );
        }

        return (
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-slate-800">
              Production Status {selectedCategory ? `- ${selectedCategory.name}` : '(Combined)'}
            </h3>
            {catsToRender.every(c => c.productionStatus === 'Completed') && (
              <p className="text-sm text-green-700 font-medium">Completed by: {stepConfig?.role}</p>
            )}
            <div className="space-y-3 mb-4">
              {catsToRender.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="font-medium text-slate-700">{cat.name}</span>
                  <div className="flex items-center space-x-3">
                    <span className={`text-sm font-semibold ${cat.productionStatus === 'Completed' ? 'text-green-600' : cat.productionStatus === 'In Progress' ? 'text-yellow-600' : 'text-slate-500'}`}>
                      {cat.productionStatus || 'Pending'}
                    </span>
                    {cat.productionStatus !== 'Completed' && canEdit && (
                      <button
                        onClick={() => handleCategoryProduction(cat.id)}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                      >
                        Mark Done
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {!selectedCategory && canEdit && catsToRender.some(c => c.productionStatus !== 'Completed') && (
              <button
                onClick={() => handleStepAction('production', {})}
                className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Mark All Production Completed
              </button>
            )}
          </div>
        );
      }
      case 'dispatch': {
        const selectedCategory = selectedCategoryId ? lot.categories.find(c => c.id === selectedCategoryId) : null;
        const catsToRender = selectedCategory ? [selectedCategory] : lot.categories;
        
        const totalDelivered = catsToRender.reduce((acc, cat) => acc + cat.delivered, 0);
        const totalQuantity = catsToRender.reduce((acc, cat) => acc + cat.quantity, 0);
        const dispatchStatus = isLocked ? 'Pending' : totalQuantity > 0 && totalDelivered === totalQuantity ? 'Completed' : totalDelivered > 0 ? 'In Progress' : 'Not Started';

        return (
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-4 text-center">
            <Truck className="w-12 h-12 mx-auto text-blue-500 mb-2" />
            <h3 className="text-lg font-bold text-slate-800">Dispatch Status: {dispatchStatus}</h3>
            {dispatchStatus === 'Completed' && (
              <p className="text-sm text-green-700 font-medium">Completed by: {stepConfig?.role}</p>
            )}
            
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-left space-y-2 mb-4">
              <h4 className="font-semibold text-slate-700 border-b border-slate-200 pb-2 mb-2">Delivery Summary {selectedCategory ? `- ${selectedCategory.name}` : ''}</h4>
              {catsToRender.map(cat => (
                <div key={cat.id} className="flex justify-between text-sm">
                  <span className="text-slate-600">{cat.name}:</span>
                  <span className="font-medium text-slate-800">{cat.delivered} / {cat.quantity} delivered</span>
                </div>
              ))}
            </div>

            {dispatchStatus !== 'Completed' && (
              <>
                <p className="text-sm text-slate-600">
                  {isLocked ? 'Complete production to unlock dispatch.' : 'Go to the Dispatch screen to manage deliveries.'}
                </p>
                {!isLocked && (
                  <Link
                    to="/dispatch"
                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Go to Dispatch
                  </Link>
                )}
              </>
            )}
            {dispatchStatus === 'Completed' && (
               <div className="flex items-center justify-center space-x-2 text-green-600 font-medium mt-4">
                 <CheckCircle className="w-5 h-5" />
                 <span>All selected items have been successfully dispatched.</span>
               </div>
            )}
          </div>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center space-x-4">
          <Link to={`/projects/${projectId}`} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-500" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{lot.name}</h1>
            <p className="text-slate-500">Project: {project.name}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-sm text-slate-500">Total Quantity: </span>
          <span className="font-bold text-slate-800 text-xl">{lot.totalQuantity} units</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Categories */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Categories</h2>
              {user?.role === 'Admin' && (
                <button onClick={() => setIsEditingCategories(!isEditingCategories)} className="text-blue-600 hover:text-blue-800 p-1">
                  {isEditingCategories ? <X className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
                </button>
              )}
            </div>
            
            <div className="p-4 space-y-4">
              <div
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedCategoryId === null ? 'bg-blue-50 border-blue-400 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                }`}
                onClick={() => setSelectedCategoryId(null)}
              >
                <div className="font-semibold text-slate-800 text-center">Combined View (All Categories)</div>
              </div>
              {lot.categories.map(cat => (
                <div 
                  key={cat.id} 
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedCategoryId === cat.id ? 'bg-blue-50 border-blue-400 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                  }`}
                  onClick={() => setSelectedCategoryId(cat.id)}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-slate-800">{cat.name}</span>
                    <span className="text-sm font-bold text-slate-700">{cat.quantity}</span>
                  </div>
                  <div className="flex space-x-2 text-xs">
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-md flex-1 text-center">Delivered: {cat.delivered}</span>
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-md flex-1 text-center">Pending: {cat.pending}</span>
                  </div>
                </div>
              ))}

              {isEditingCategories && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <input
                    type="text"
                    placeholder="Category Name"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
                    value={editingCatName}
                    onChange={e => setEditingCatName(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Quantity"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:border-blue-500"
                    value={editingCatQty}
                    onChange={e => setEditingCatQty(e.target.value)}
                  />
                  <button
                    onClick={handleSaveCategory}
                    className="w-full bg-slate-800 text-white py-2 rounded-lg text-sm font-medium hover:bg-slate-900 flex items-center justify-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Category</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Workflow Stepper */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Workflow Progress</h2>
            </div>
            
            <div className="flex flex-col md:flex-row">
              {/* Stepper Navigation */}
              <div className="w-full md:w-1/3 border-r border-slate-200 p-4 space-y-2 bg-slate-50/50">
                {STEPS.map((step, index) => {
                  let stepData = lot.workflow[step.id as keyof typeof lot.workflow];
                  let displayStatus = stepData.status;
                  
                  if (step.id === 'production') {
                    const selectedCategory = selectedCategoryId ? lot.categories.find(c => c.id === selectedCategoryId) : null;
                    if (selectedCategory) {
                      displayStatus = selectedCategory.productionStatus || 'Pending';
                    } else {
                      const allCompleted = lot.categories.length > 0 && lot.categories.every(c => c.productionStatus === 'Completed');
                      const anyStarted = lot.categories.some(c => c.productionStatus === 'Completed' || c.productionStatus === 'In Progress');
                      displayStatus = allCompleted ? 'Completed' : anyStarted ? 'In Progress' : stepData.status;
                    }
                  } else if (step.id === 'dispatch') {
                    const selectedCategory = selectedCategoryId ? lot.categories.find(c => c.id === selectedCategoryId) : null;
                    const catsToCheck = selectedCategory ? [selectedCategory] : lot.categories;
                    const totalDelivered = catsToCheck.reduce((acc, cat) => acc + cat.delivered, 0);
                    const totalQuantity = catsToCheck.reduce((acc, cat) => acc + cat.quantity, 0);
                    const isLocked = !isStepAccessible(step.id);
                    
                    if (isLocked) {
                      displayStatus = 'Pending';
                    } else if (totalQuantity > 0 && totalDelivered === totalQuantity) {
                      displayStatus = 'Completed';
                    } else if (totalDelivered > 0) {
                      displayStatus = 'In Progress';
                    } else {
                      displayStatus = 'Not Started';
                    }
                  }

                  const isLocked = !isStepAccessible(step.id);
                  const isActive = activeStep === step.id;
                  
                  return (
                    <button
                      key={step.id}
                      onClick={() => (!isLocked || step.id === 'dispatch') && setActiveStep(step.id)}
                      disabled={isLocked && step.id !== 'dispatch'}
                      className={`w-full text-left p-3 rounded-lg flex items-center space-x-3 transition-all ${
                        isActive ? 'bg-blue-100 border-blue-300 shadow-sm' : 
                        (isLocked && step.id !== 'dispatch') ? 'opacity-50 cursor-not-allowed hover:bg-transparent' : 
                        'hover:bg-slate-100'
                      } border border-transparent`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                        displayStatus === 'Completed' ? 'bg-green-500 text-white' :
                        displayStatus === 'In Progress' ? 'bg-yellow-500 text-white' :
                        'bg-slate-200 text-slate-500'
                      }`}>
                        {displayStatus === 'Completed' ? <CheckCircle className="w-5 h-5" /> : index + 1}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="flex flex-col items-start">
                          <p className={`font-semibold text-sm ${isActive ? 'text-blue-800' : 'text-slate-700'}`}>{step.label}</p>
                          {!isLocked && displayStatus !== 'Completed' && (user?.role === step.role || user?.role === 'Admin') && (
                            <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded uppercase tracking-wider mt-0.5 mb-0.5">Action Required</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{displayStatus}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Step Content */}
              <div className="w-full md:w-2/3 p-6 bg-slate-50/30">
                {renderStepContent(activeStep)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
