import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { FilePlus, AlignLeft, MapPin, AlertOctagon, Upload, X, FileText, CheckCircle2, ChevronLeft } from 'lucide-react';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';

const CreateComplaint = () => {
  const { createNewComplaint } = useComplaints();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [files, setFiles] = useState([]);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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

    if (!title || !description || !category || !location || !priority) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await createNewComplaint({
        title,
        description,
        category,
        location,
        priority,
        attachments: files
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/my-complaints');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please check fields.');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'Infrastructure', label: 'Infrastructure (Classrooms, Buildings)' },
    { value: 'IT Services', label: 'IT Services (Wi-Fi, Server, Software)' },
    { value: 'Maintenance', label: 'Maintenance (Electrical, Plumbing)' },
    { value: 'Academic', label: 'Academic & Courses' },
    { value: 'Food & Dining', label: 'Food & Dining (Mess, Cafeteria)' },
    { value: 'Others', label: 'Others' }
  ];

  const priorities = [
    { value: 'LOW', label: 'Low (General feedback / non-urgent issues)' },
    { value: 'MEDIUM', label: 'Medium (Interferes with standard workflow)' },
    { value: 'HIGH', label: 'High (Major blockages requiring quick service)' },
    { value: 'URGENT', label: 'Urgent (Safety risk or system-wide disruption)' }
  ];

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl border border-slate-100 p-8 shadow-xl text-center space-y-4 max-w-xl mx-auto font-sans">
        <div className="bg-emerald-50 p-4 rounded-full text-emerald-600 animate-bounce">
          <CheckCircle2 className="w-16 h-16" />
        </div>
        <h2 className="text-2xl font-black text-slate-800">Complaint Submitted!</h2>
        <p className="text-slate-500 text-sm max-w-sm">
          Your issue has been recorded in the database. You are being redirected to your complaints tracker.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors mb-2 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <FilePlus className="w-6 h-6 text-primary-600" />
            File New Complaint
          </h2>
          <p className="text-xs text-slate-400">
            Submit details regarding the issue. Administrators will review and assign support officers.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 space-y-6 shadow-xs">
        {/* Title */}
        <Input
          label="Complaint Summary / Title"
          type="text"
          placeholder="Brief title of the issue (e.g. Wi-Fi router down in Library)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* Category & Location Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Select
            label="Service Category"
            options={categories}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Choose category"
            required
          />
          <Input
            label="Specific Location"
            type="text"
            placeholder="Room No, Hostel Block, Floor, etc."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            icon={MapPin}
            required
          />
        </div>

        {/* Priority */}
        <Select
          label="Impact & Priority Level"
          options={priorities}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          placeholder="Choose priority"
          icon={AlertOctagon}
          required
        />

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
            Detailed Description
            <span className="text-rose-500 font-bold">*</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="absolute top-3.5 left-3.5 text-slate-400">
              <AlignLeft className="w-5 h-5" />
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide as much context as possible. Include details like exact timings, attempts to fix, or critical impact..."
              required
              rows={5}
              className="w-full rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 py-3 pl-11 pr-4 text-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
        </div>

        {/* Attachment Upload Block */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700">Supporting Attachments (Optional)</label>
          
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-primary-400 transition-colors relative cursor-pointer group">
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="w-8 h-8 text-slate-400 group-hover:text-primary-500 transition-colors mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">Drag & Drop files or click to upload</p>
            <p className="text-[10px] text-slate-400 mt-1">Upload images, logs or PDFs (Max 5MB each)</p>
          </div>

          {/* Uploaded File List */}
          {files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-700 truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-slate-200/50 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-4 border-t border-slate-100 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={FilePlus}
          >
            File Complaint
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateComplaint;
