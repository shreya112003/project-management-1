import { Project, Role, User, Log } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', role: 'Admin', avatar: 'https://i.pravatar.cc/150?u=u1' },
  { id: 'u2', name: 'Bob Accounts', role: 'Accounts', avatar: 'https://i.pravatar.cc/150?u=u2' },
  { id: 'u3', name: 'Charlie Inspector', role: 'SiteInspector', avatar: 'https://i.pravatar.cc/150?u=u3' },
  { id: 'u4', name: 'Dave Tech', role: 'TechnicalTeam', avatar: 'https://i.pravatar.cc/150?u=u4' },
  { id: 'u5', name: 'Eve Factory', role: 'FactoryTeam', avatar: 'https://i.pravatar.cc/150?u=u5' },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Skyline Towers',
    client: 'Apex Builders',
    totalQuantity: 500,
    status: 'In Progress',
    progress: 45,
    createdAt: '2026-03-01T10:00:00Z',
    lots: [
      {
        id: 'l1',
        projectId: 'p1',
        name: 'Lot 1 - Ground Floor',
        totalQuantity: 200,
        status: 'In Progress',
        progress: 60,
        categories: [
          { id: 'c1', name: 'Steel Doors', quantity: 100, delivered: 50, pending: 50, productionStatus: 'Completed' },
          { id: 'c2', name: 'Wood Windows', quantity: 100, delivered: 0, pending: 100, productionStatus: 'In Progress' },
        ],
        workflow: {
          advance: { status: 'Completed', timestamp: '2026-03-05T10:00:00Z', updatedBy: 'u2', data: { amount: 50000, proof: 'receipt.pdf' } },
          inspection: { status: 'Completed', timestamp: '2026-03-10T14:30:00Z', updatedBy: 'u3', data: { length: 200, breadth: 150, drawings: 'drawing.pdf', notes: 'All good' } },
          signOff: { status: 'Completed', timestamp: '2026-03-12T09:15:00Z', updatedBy: 'u4', data: { document: 'approval.pdf' } },
          production: { status: 'In Progress', timestamp: '2026-03-15T11:00:00Z', updatedBy: 'u5' },
          dispatch: { status: 'Pending' },
        }
      },
      {
        id: 'l2',
        projectId: 'p1',
        name: 'Lot 2 - First Floor',
        totalQuantity: 300,
        status: 'Pending',
        progress: 20,
        categories: [
          { id: 'c3', name: 'PVC Windows', quantity: 300, delivered: 0, pending: 300, productionStatus: 'Pending' },
        ],
        workflow: {
          advance: { status: 'Completed', timestamp: '2026-03-20T10:00:00Z', updatedBy: 'u2' },
          inspection: { status: 'Pending' },
          signOff: { status: 'Pending' },
          production: { status: 'Pending' },
          dispatch: { status: 'Pending' },
        }
      }
    ]
  },
  {
    id: 'p2',
    name: 'Oceanview Villas',
    client: 'Coastal Developments',
    totalQuantity: 150,
    status: 'Completed',
    progress: 100,
    createdAt: '2026-01-15T08:00:00Z',
    lots: [
      {
        id: 'l3',
        projectId: 'p2',
        name: 'Lot 1 - All Villas',
        totalQuantity: 150,
        status: 'Completed',
        progress: 100,
        categories: [
          { id: 'c4', name: 'Wood Doors', quantity: 50, delivered: 50, pending: 0, productionStatus: 'Completed' },
          { id: 'c5', name: 'Wood Windows', quantity: 100, delivered: 100, pending: 0, productionStatus: 'Completed' },
        ],
        workflow: {
          advance: { status: 'Completed', timestamp: '2026-01-20T10:00:00Z', updatedBy: 'u2' },
          inspection: { status: 'Completed', timestamp: '2026-01-25T14:30:00Z', updatedBy: 'u3' },
          signOff: { status: 'Completed', timestamp: '2026-01-28T09:15:00Z', updatedBy: 'u4' },
          production: { status: 'Completed', timestamp: '2026-02-10T11:00:00Z', updatedBy: 'u5' },
          dispatch: { status: 'Completed', timestamp: '2026-02-15T16:00:00Z', updatedBy: 'u2' },
        }
      }
    ]
  }
];

export const MOCK_LOGS: Log[] = [
  { id: 'log1', userId: 'u2', userName: 'Bob Accounts', userRole: 'Accounts', action: 'Updated Advance Payment', timestamp: '2026-03-05T10:00:00Z', details: 'Lot 1 - Ground Floor (Skyline Towers)' },
  { id: 'log2', userId: 'u3', userName: 'Charlie Inspector', userRole: 'SiteInspector', action: 'Completed Site Inspection', timestamp: '2026-03-10T14:30:00Z', details: 'Lot 1 - Ground Floor (Skyline Towers) - Uploaded drawing.pdf' },
  { id: 'log3', userId: 'u4', userName: 'Dave Tech', userRole: 'TechnicalTeam', action: 'Technical Sign-Off', timestamp: '2026-03-12T09:15:00Z', details: 'Lot 1 - Ground Floor (Skyline Towers) - Uploaded approval.pdf' },
  { id: 'log4', userId: 'u5', userName: 'Eve Factory', userRole: 'FactoryTeam', action: 'Started Production', timestamp: '2026-03-15T11:00:00Z', details: 'Lot 1 - Ground Floor (Skyline Towers)' },
  { id: 'log5', userId: 'u2', userName: 'Bob Accounts', userRole: 'Accounts', action: 'Updated Advance Payment', timestamp: '2026-03-20T10:00:00Z', details: 'Lot 2 - First Floor (Skyline Towers)' },
];
