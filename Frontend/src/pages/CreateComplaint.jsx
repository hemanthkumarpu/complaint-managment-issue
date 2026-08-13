import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { api } from '../services/api';
import {
  FilePlus,
  AlignLeft,
  MapPin,
  AlertOctagon,
  Upload,
  X,
  FileText,
  CheckCircle2,
  ArrowLeft,
  Send
} from 'lucide-react';
import BackButton from '../components/BackButton';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';

const CreateComplaint = () => {
  const { createNewComplaint, fetchComplaints } = useComplaints();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [files, setFiles] = useState([]);
  
  const [categoriesList, setCategoriesList] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Load active categories from DB
  useEffect(() => {
    const loadCategories = async () => {
      setLoadingCategories(true);
      try {
        const data = await api.categories.getAll(false);
        const cats = Array.isArray(data) ? data : data.categories || [];
        setCategoriesList(cats.map(c => ({ value: c.name, label: `${c.name} - ${c.description || 'General'}` })));
        if (cats.length > 0) {
          setCategory(cats[0].name);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
        setCategoriesList([
          { value: 'IT & Software', label: 'IT & Software' },
          { value: 'Facilities & Maintenance', label: 'Facilities & Maintenance' },
          { value: 'Human Resources', label: 'Human Resources' },
          { value: 'General Inquiry', label: 'General Inquiry' },
        ]);
        setCategory('IT & Software');
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Please provide a complaint summary or title.');
      return;
    }
    if (!category) {
      setError('Please select a service category.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a detailed description of your complaint.');
      return;
    }

    setLoading(true);
    try {
      await createNewComplaint({
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim() || 'Not Specified',
        priority,
        attachments: files
      });

      await fetchComplaints();
      setSuccess(true);
      setTimeout(() => {
        navigate('/user/complaints');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please check form fields.');
    } finally {
      setLoading(false);
    }
  };

  const priorityOptions = [
    { value: 'LOW', label: 'Low - Minor issue / General inquiry' },
    { value: 'MEDIUM', label: 'Medium - Standard operational issue' },
    { value: 'HIGH', label: 'High - Major blockage requiring rapid response' },
    { value: 'CRITICAL', label: 'Critical - Emergency or urgent resolution needed' }
  ];

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl text-center space-y-4 max-w-xl mx-auto font-sans page-fade-in">
        <div className="bg-emerald-500/10 p-5 rounded-full text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 animate-bounce">
          <CheckCircle2 className="w-14 h-14" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Complaint Submitted Successfully!</h2>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm max-w-sm">
          Your ticket is registered in the database and assigned to the supervisor queue for rapid dispatch.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto font-sans page-fade-in pb-12">
      {/* Top Header & Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="mb-3">
            <BackButton to="/user/dashboard" label="Back to Dashboard" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2.5">
            <FilePlus className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Submit New Ticket
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Provide details below to file an official support ticket in the database.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form Box */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 md:p-8 space-y-6 shadow-xs">
        {/* Title / Summary */}
        <Input
          label="Complaint Title / Summary"
          type="text"
          placeholder="Brief title (e.g. Wi-Fi router offline in Building B)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* Category & Location Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Select
            label="Service Category"
            options={categoriesList}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={loadingCategories ? 'Loading categories...' : 'Select Category'}
            required
          />
          <Input
            label="Specific Location (Optional)"
            type="text"
            placeholder="Room No, Office Block, Floor, etc."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            icon={MapPin}
          />
        </div>

        {/* Priority Select */}
        <Select
          label="Impact & Priority Level"
          options={priorityOptions}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          icon={AlertOctagon}
          required
        />

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
            Detailed Issue Description
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">*</span>
          </label>
          <div className="relative rounded-2xl shadow-xs">
            <div className="absolute top-3.5 left-3.5 text-slate-400 dark:text-slate-500">
              <AlignLeft className="w-5 h-5" />
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, when it started, and any symptoms or errors experienced..."
              required
              rows={5}
              className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 py-3 pl-11 pr-4 text-xs md:text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none smooth-transition"
            />
          </div>
        </div>

        {/* File Attachments Upload Zone */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Attachments (Optional)</label>
          
          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center hover:border-indigo-500/60 dark:hover:border-indigo-500/60 smooth-transition relative cursor-pointer group bg-slate-50/50 dark:bg-slate-950/40">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="w-8 h-8 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 smooth-transition mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Click or Drag & Drop files to attach</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Images, PDFs, or log files (Max 5MB each)</p>
          </div>

          {/* Selected File Badges */}
          {files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer smooth-transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6">
          <button
            type="button"
            onClick={() => navigate('/user/dashboard')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold smooth-transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Cancel
          </button>
          
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={Send}
            className="font-bold px-8 py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-xl shadow-md text-xs tracking-wider uppercase cursor-pointer smooth-transition"
          >
            Submit Complaint
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateComplaint;
