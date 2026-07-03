/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, BookOpen, Clock, CheckCircle, AlertTriangle, 
  XCircle, Search, Filter, Eye, ShieldCheck, RefreshCw, 
  LogOut, FileText, Download, Edit3, X
} from 'lucide-react';
import { Application, Course, Department } from '../types';

interface OfficerDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function OfficerDashboard({ user, onLogout }: OfficerDashboardProps) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  
  // Filtering and Searching states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  
  // Detailed review modal
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  
  // Correction dialog
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [correctionNotes, setCorrectionNotes] = useState('');

  // Loading indicator
  const [isLoading, setIsLoading] = useState(false);

  const fetchRegistry = () => {
    setIsLoading(true);
    Promise.all([
      fetch('/api/applications').then(res => res.json()),
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/courses').then(res => res.json())
    ]).then(([appsData, deptsData, coursesData]) => {
      setApplications(appsData || []);
      setDepartments(deptsData || []);
      setCourses(coursesData || []);
    }).catch(err => console.error('Officer fetch failure:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchRegistry();
  }, []);

  // Filter application list
  const filteredApps = applications.filter(app => {
    const matchesSearch = app.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.phone.includes(searchTerm) || 
                          (app.studentId && app.studentId.includes(searchTerm));
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || app.departmentId === departmentFilter;

    // Do not show 'draft' applications to officers, as they are not submitted yet
    return matchesSearch && matchesStatus && matchesDepartment && app.status !== 'draft';
  });

  // Action: Update Application Status
  const handleUpdateStatus = async (appId: string, status: string, notes?: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, correctionNotes: notes })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update application.');
      }
      
      // Reload lists and close dialogs
      fetchRegistry();
      setSelectedApp(null);
      setShowCorrectionModal(false);
      setCorrectionNotes('');
      alert(`Application has been set to "${status.replace('_', ' ')}".`);
    } catch (error: any) {
      alert(error.message || 'Operation failed.');
    }
  };

  // Quick stats calculations
  const totalPending = applications.filter(a => a.status === 'submitted').length;
  const totalReviewing = applications.filter(a => a.status === 'under_review').length;
  const totalApproved = applications.filter(a => a.status === 'approved').length;
  const totalCorrections = applications.filter(a => a.status === 'correction_requested').length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar for officer */}
      <aside className="md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-slate-950/40">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
            <div>
              <span className="font-bold text-white text-sm block tracking-wide">EduAdmission</span>
              <span className="text-[10px] text-indigo-300 block font-semibold uppercase tracking-wider">Officer Terminal</span>
            </div>
          </div>

          <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 text-indigo-300 flex items-center justify-center font-bold text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-white text-xs block truncate">{user.name}</span>
              <span className="text-[10px] text-slate-400 block font-mono truncate">{user.email}</span>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider px-4 block mb-2">Enrollment Board</span>
            <button className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-bold rounded-lg bg-indigo-600 text-white shadow-xs cursor-pointer">
              <Users className="w-4 h-4" />
              <span>Applicants Registry</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Terminal</span>
          </button>
        </div>
      </aside>

      {/* Main Container workspace */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Registrar Review Workspace</h1>
            <p className="text-gray-500 text-xs">Verify student transcripts, cross-verify boards percentages, and confirm courses eligibility.</p>
          </div>
          <button
            onClick={fetchRegistry}
            className="p-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-1.5 text-xs text-gray-600 font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync DB Logs</span>
          </button>
        </div>

        {/* Dynamic Quick stats widgets banner */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Unverified</span>
              <p className="text-2xl font-extrabold text-gray-900">{totalPending}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Under Review</span>
              <p className="text-2xl font-extrabold text-gray-900">{totalReviewing}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Admitted</span>
              <p className="text-2xl font-extrabold text-emerald-700">{totalApproved}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Corrections</span>
              <p className="text-2xl font-extrabold text-yellow-600">{totalCorrections}</p>
            </div>
          </div>
        </div>

        {/* Filter and Table Section */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          
          {/* Filters Bar */}
          <div className="p-5 border-b border-gray-150 bg-gray-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by student name or ID..."
                className="w-full bg-white border border-gray-250 p-2.5 pl-9 rounded-lg text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {/* Department filter */}
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none font-semibold text-gray-600"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.code}</option>
                ))}
              </select>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none font-semibold text-gray-600"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted (New)</option>
                <option value="under_review">Under Review</option>
                <option value="correction_requested">Correction Requested</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Table list */}
          {filteredApps.length === 0 ? (
            <div className="p-16 text-center text-xs text-gray-400 font-semibold">
              No matching submitted applicant files discovered.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-100/80 text-gray-500 font-bold border-b border-gray-200">
                    <th className="p-4">Applicant Profile</th>
                    <th className="p-4">Target Course</th>
                    <th className="p-4">High School (%)</th>
                    <th className="p-4">Senior Sec (%)</th>
                    <th className="p-4">Fee status</th>
                    <th className="p-4">Review status</th>
                    <th className="p-4 text-center">Form Reviews</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700 font-medium">
                  {filteredApps.map((app) => {
                    const course = courses.find(c => c.id === app.courseId);
                    return (
                      <tr key={app.id} className="hover:bg-gray-50/40">
                        <td className="p-4">
                          <div>
                            <span className="font-bold text-gray-900 block">{app.fullName}</span>
                            <span className="text-[10px] text-gray-400 font-mono block mt-0.5">{app.phone}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div>
                            <span className="font-semibold block">{course ? course.code : 'General'}</span>
                            <span className="text-[10px] text-gray-400 block truncate max-w-[150px]">{course ? course.name : 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="p-4 text-gray-900 font-bold">{app.highSchoolPercentage}%</td>
                        <td className="p-4 text-gray-900 font-bold">{app.seniorSchoolPercentage}%</td>
                        <td className="p-4">
                          {app.feePaid ? (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-sm uppercase tracking-wide">Paid</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-sm uppercase tracking-wide">Pending</span>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-extrabold ${
                            app.status === 'submitted' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                            app.status === 'under_review' ? 'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse' :
                            app.status === 'correction_requested' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' :
                            app.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {app.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="px-3 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-gray-600 font-semibold inline-flex items-center space-x-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Evaluate Profile</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* Expanded Applicant Evaluation Sheet overlay drawer */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-end z-50 p-4">
          <div className="bg-white w-full max-w-3xl h-full rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between">
            
            {/* Header */}
            <div className="bg-slate-900 text-white p-6 flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 border border-slate-700">
                  {selectedApp.photoUrl ? (
                    <img src={selectedApp.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-xs">{selectedApp.fullName.charAt(0)}</div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-sm block">{selectedApp.fullName}</h3>
                  <span className="text-[10px] text-indigo-300 font-mono">Admission Files Evaluator</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable details body */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-gray-600">
              
              {/* Application details stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 border border-gray-150 rounded-xl font-semibold">
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block mb-0.5">Target Course</span>
                  <p className="text-gray-900 font-bold">{courses.find(c => c.id === selectedApp.courseId)?.code || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block mb-0.5">Application Date</span>
                  <p className="text-gray-900 font-bold">{selectedApp.submittedAt ? new Date(selectedApp.submittedAt).toLocaleDateString() : 'Draft'}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block mb-0.5">Entrance score</span>
                  <p className="text-gray-900 font-bold">{selectedApp.entranceExamScore || 'None submitted'}</p>
                </div>
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block mb-0.5">Fee processing</span>
                  <p className={selectedApp.feePaid ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                    {selectedApp.feePaid ? 'Completed' : 'Unpaid'}
                  </p>
                </div>
              </div>

              {/* Personal Details list */}
              <div className="space-y-3">
                <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-1 uppercase tracking-wider text-indigo-900">Personal & Guardian Records</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-400 font-semibold block">Date of Birth</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedApp.dob || 'None'}</p>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Gender</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedApp.gender || 'None'}</p>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Guardian Guardian Name</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedApp.guardianName || 'None'}</p>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Guardian Phone</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedApp.guardianPhone || 'None'}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-400 font-semibold block">Mailing Address</span>
                    <p className="font-bold text-gray-900 mt-0.5">{selectedApp.address || 'None'}</p>
                  </div>
                </div>
              </div>

              {/* Academic scores */}
              <div className="space-y-3 pt-4 border-t border-gray-150">
                <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-1 uppercase tracking-wider text-indigo-900">Academic Percentages & Boards</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <strong className="block text-indigo-900 mb-1">Grade 10 boards</strong>
                    <p>Board: <strong>{selectedApp.highSchoolBoard || 'N/A'}</strong></p>
                    <p className="mt-0.5">Year: <strong>{selectedApp.highSchoolYear}</strong></p>
                    <p className="mt-0.5 text-sm">Marks Score: <strong className="text-indigo-950 font-extrabold">{selectedApp.highSchoolPercentage}%</strong></p>
                  </div>

                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <strong className="block text-indigo-900 mb-1">Grade 12 boards</strong>
                    <p>Board: <strong>{selectedApp.seniorSchoolBoard || 'N/A'}</strong></p>
                    <p className="mt-0.5">Year: <strong>{selectedApp.seniorSchoolYear}</strong></p>
                    <p className="mt-0.5 text-sm">Marks Score: <strong className="text-indigo-950 font-extrabold">{selectedApp.seniorSchoolPercentage}%</strong></p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents Image attachments */}
              <div className="space-y-3 pt-4 border-t border-gray-150">
                <h4 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-1 uppercase tracking-wider text-indigo-900">Transcript Attachments & Signatures</h4>
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Photo attachment check */}
                  <div className="p-3 border border-gray-200 rounded-lg text-center space-y-2 bg-gray-50">
                    <span className="font-semibold block text-[10px] text-gray-400">PASSPORT PHOTO</span>
                    {selectedApp.photoUrl ? (
                      <div className="h-40 overflow-hidden rounded border border-gray-300">
                        <img src={selectedApp.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-40 flex items-center justify-center border border-dashed border-gray-300 rounded bg-white font-mono text-[10px] text-gray-400">Missing</div>
                    )}
                  </div>

                  {/* Signature attachment check */}
                  <div className="p-3 border border-gray-200 rounded-lg text-center space-y-2 bg-gray-50">
                    <span className="font-semibold block text-[10px] text-gray-400">SIGNATURE SCAN</span>
                    {selectedApp.signatureUrl ? (
                      <div className="h-40 overflow-hidden rounded border border-gray-300 flex items-center justify-center bg-white">
                        <img src={selectedApp.signatureUrl} alt="Sign" className="max-h-full max-w-full object-contain" />
                      </div>
                    ) : (
                      <div className="h-40 flex items-center justify-center border border-dashed border-gray-300 rounded bg-white font-mono text-[10px] text-gray-400">Missing</div>
                    )}
                  </div>

                  {/* Marksheet Grade 10 check */}
                  <div className="p-3 border border-gray-200 rounded-lg text-center space-y-2 bg-gray-50 col-span-2">
                    <span className="font-semibold block text-[10px] text-gray-400">OFFICIAL GRADE 10 MARKSHEET</span>
                    {selectedApp.highSchoolMarkssheetUrl ? (
                      <div className="h-48 overflow-y-auto rounded border border-gray-300 flex items-start justify-center bg-white p-2">
                        <img src={selectedApp.highSchoolMarkssheetUrl} alt="Marksheet 10" className="max-w-full" />
                      </div>
                    ) : (
                      <div className="h-48 flex items-center justify-center border border-dashed border-gray-300 rounded bg-white font-mono text-[10px] text-gray-400">No marksheet file uploaded</div>
                    )}
                  </div>

                  {/* Marksheet Grade 12 check */}
                  <div className="p-3 border border-gray-200 rounded-lg text-center space-y-2 bg-gray-50 col-span-2">
                    <span className="font-semibold block text-[10px] text-gray-400">OFFICIAL GRADE 12 MARKSHEET</span>
                    {selectedApp.seniorSchoolMarkssheetUrl ? (
                      <div className="h-48 overflow-y-auto rounded border border-gray-300 flex items-start justify-center bg-white p-2">
                        <img src={selectedApp.seniorSchoolMarkssheetUrl} alt="Marksheet 12" className="max-w-full" />
                      </div>
                    ) : (
                      <div className="h-48 flex items-center justify-center border border-dashed border-gray-300 rounded bg-white font-mono text-[10px] text-gray-400">No marksheet file uploaded</div>
                    )}
                  </div>

                </div>
              </div>

            </div>

            {/* Decisions Actions Footer Panel */}
            <div className="bg-gray-100 p-5 border-t border-gray-200 flex flex-wrap justify-between gap-3 shrink-0">
              
              {/* Trigger review */}
              {selectedApp.status === 'submitted' && (
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, 'under_review')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Mark Under Review
                </button>
              )}

              <div className="flex gap-2 ml-auto">
                {/* Ask corrections */}
                <button
                  onClick={() => setShowCorrectionModal(true)}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Request Corrections</span>
                </button>

                {/* Reject */}
                <button
                  onClick={() => {
                    if (confirm(`Reject admission application for ${selectedApp.fullName}?`)) {
                      handleUpdateStatus(selectedApp.id, 'rejected');
                    }
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Reject File
                </button>

                {/* Approve offer */}
                <button
                  onClick={() => {
                    if (confirm(`Approve official Everest Admission Offer for ${selectedApp.fullName}?`)) {
                      handleUpdateStatus(selectedApp.id, 'approved');
                    }
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Approve Admission
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Request Correction Modal Popup */}
      {showCorrectionModal && selectedApp && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col border border-gray-150">
            
            <div className="bg-slate-900 text-white p-5">
              <h3 className="font-bold text-sm">Request Student Corrections</h3>
              <span className="text-[10px] text-slate-300 block">This will return the application state to "Correction Requested"</span>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Correction Instructions & Notes</label>
                <textarea
                  required
                  rows={4}
                  value={correctionNotes}
                  onChange={(e) => setCorrectionNotes(e.target.value)}
                  placeholder="e.g. Your Grade 12 board marksheet is blurry or truncated. Please re-upload a clear scanned copy of your official transcript file."
                  className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowCorrectionModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!correctionNotes}
                  onClick={() => handleUpdateStatus(selectedApp.id, 'correction_requested', correctionNotes)}
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Dispatch Request
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
