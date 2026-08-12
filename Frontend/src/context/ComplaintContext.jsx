import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import * as complaintService from '../services/complaintService';
import { useAuth } from './AuthContext';

const ComplaintContext = createContext(null);

export const ComplaintProvider = ({ children }) => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [currentComplaint, setCurrentComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: ''
  });

  const fetchComplaints = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.getComplaints();
      setComplaints(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Refetch complaints when user logs in
  useEffect(() => {
    if (user) {
      fetchComplaints();
    } else {
      setComplaints([]);
      setCurrentComplaint(null);
    }
  }, [user, fetchComplaints]);

  const fetchComplaintDetails = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.getComplaintById(id);
      setCurrentComplaint(data);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to fetch complaint details');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const createNewComplaint = async (complaintData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await complaintService.createComplaint(complaintData);
      setComplaints(prev => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to create complaint');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addComplaintComment = async (id, text) => {
    setError(null);
    try {
      const updated = await complaintService.addComment(id, text);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to add comment');
      throw err;
    }
  };

  const assignToSelf = async (id) => {
    setError(null);
    try {
      const updated = await complaintService.assignComplaint(id);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to assign complaint');
      throw err;
    }
  };

  const startWorkOnComplaint = async (id) => {
    setError(null);
    try {
      const updated = await complaintService.startProgress(id);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to start progress');
      throw err;
    }
  };

  const resolveComplaintItem = async (id, resolutionNote) => {
    setError(null);
    try {
      const updated = await complaintService.resolveComplaint(id, resolutionNote);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to resolve complaint');
      throw err;
    }
  };

  const acceptComplaintResolution = async (id) => {
    setError(null);
    try {
      const updated = await complaintService.acceptResolution(id);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to accept resolution');
      throw err;
    }
  };

  const rejectComplaintResolution = async (id, reason) => {
    setError(null);
    try {
      const updated = await complaintService.rejectResolution(id, reason);
      setCurrentComplaint(updated);
      setComplaints(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to reject resolution');
      throw err;
    }
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      category: ''
    });
  };

  // Get statistics
  const stats = React.useMemo(() => {
    const defaultStats = {
      total: 0,
      pending: 0,
      assigned: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
      reopened: 0
    };

    if (complaints.length === 0) return defaultStats;

    return complaints.reduce((acc, c) => {
      acc.total += 1;
      const statusKey = c.status.toLowerCase();
      if (statusKey === 'pending') acc.pending += 1;
      else if (statusKey === 'assigned') acc.assigned += 1;
      else if (statusKey === 'in_progress') acc.inProgress += 1;
      else if (statusKey === 'resolved') acc.resolved += 1;
      else if (statusKey === 'closed') acc.closed += 1;
      else if (statusKey === 'reopened') acc.reopened += 1;
      return acc;
    }, defaultStats);
  }, [complaints]);

  // Apply filters
  const filteredComplaints = React.useMemo(() => {
    return complaints.filter(c => {
      const matchesSearch = 
        c.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.description.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.id.toLowerCase().includes(filters.search.toLowerCase());
      
      const matchesStatus = filters.status ? c.status === filters.status : true;
      const matchesPriority = filters.priority ? c.priority === filters.priority : true;
      const matchesCategory = filters.category ? c.category === filters.category : true;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [complaints, filters]);

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        filteredComplaints,
        currentComplaint,
        loading,
        error,
        stats,
        filters,
        setFilters,
        resetFilters,
        fetchComplaints,
        fetchComplaintDetails,
        createNewComplaint,
        addComplaintComment,
        assignToSelf,
        startWorkOnComplaint,
        resolveComplaintItem,
        acceptComplaintResolution,
        rejectComplaintResolution,
        setError
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaints = () => {
  const context = useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaints must be used within a ComplaintProvider');
  }
  return context;
};
export default ComplaintContext;
