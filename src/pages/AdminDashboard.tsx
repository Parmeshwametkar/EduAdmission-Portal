/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area
} from 'recharts';
import { 
  Building2, BookOpen, Users, Settings, Plus, Edit2, Trash2, 
  RefreshCw, LogOut, ShieldCheck, Database, Calendar, DollarSign,
  AlertCircle, CheckCircle, FileText
} from 'lucide-react';
import { Department, Course, Faculty, AuditLog } from '../types';

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
}

type ManageTab = 'analytics' | 'departments' | 'courses' | 'faculty' | 'audit_logs';

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<ManageTab>('analytics');
  
  // Datasets
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [applicationsCount, setApplicationsCount] = useState({ total: 0, approved: 0, pending: 0 });

  // CRUD Loading states
  const [isLoading, setIsLoading] = useState(false);

  // Form Modals states
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showFacultyModal, setShowFacultyModal] = useState(false);

  // Form Fields - Department
  const [deptForm, setDeptForm] = useState<Partial<Department>>({ name: '', code: '', hodName: '', establishedYear: 2026, description: '' });
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);

  // Form Fields - Course
  const [courseForm, setCourseForm] = useState<Partial<Course>>({ name: '', code: '', departmentId: '', durationYears: 4, eligibility: '', annualFee: 5000, totalSeats: 60, availableSeats: 60 });
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  // Form Fields - Faculty
  const [facultyForm, setFacultyForm] = useState<Partial<Faculty>>({ name: '', designation: '', departmentId: '', qualification: '', email: '', photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' });
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);

  const fetchAdminData = () => {
    setIsLoading(true);
    Promise.all([
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/courses').then(res => res.json()),
      fetch('/api/faculty').then(res => res.json()),
      fetch('/api/audit-logs').then(res => res.json()),
      fetch('/api/applications').then(res => res.json())
    ]).then(([deptsData, coursesData, facultyData, logsData, appsData]) => {
      setDepartments(deptsData || []);
      setCourses(coursesData || []);
      setFaculty(facultyData || []);
      setAuditLogs(logsData || []);
      
      if (appsData) {
        setApplicationsCount({
          total: appsData.filter((a: any) => a.status !== 'draft').length,
          approved: appsData.filter((a: any) => a.status === 'approved').length,
          pending: appsData.filter((a: any) => a.status === 'submitted' || a.status === 'under_review').length
        });
      }
    }).catch(err => console.error('Admin data refresh failure:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Department POST / PUT
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name || !deptForm.code || !deptForm.hodName) return;

    try {
      const endpoint = editingDeptId ? `/api/departments/${editingDeptId}` : '/api/departments';
      const method = editingDeptId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deptForm)
      });
      if (!res.ok) throw new Error('Failed to save department details.');

      setShowDeptModal(false);
      setEditingDeptId(null);
      setDeptForm({ name: '', code: '', hodName: '', establishedYear: 2026, description: '' });
      fetchAdminData();
      alert('Department state successfully written to database.');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Department DELETE
  const handleDeleteDept = async (id: string) => {
    if (!confirm('Warning: Deleting this department will affect associated degree courses. Proceed?')) return;
    try {
      const res = await fetch(`/api/departments/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Course POST / PUT
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.name || !courseForm.code || !courseForm.departmentId) return;

    try {
      const endpoint = editingCourseId ? `/api/courses/${editingCourseId}` : '/api/courses';
      const method = editingCourseId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseForm)
      });
      if (!res.ok) throw new Error('Failed to save course program.');

      setShowCourseModal(false);
      setEditingCourseId(null);
      setCourseForm({ name: '', code: '', departmentId: '', durationYears: 4, eligibility: '', annualFee: 5000, totalSeats: 60, availableSeats: 60 });
      fetchAdminData();
      alert('Degree scheme successfully configured.');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Course DELETE
  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Permanently remove this degree scheme from the active syllabus prospectus?')) return;
    try {
      const res = await fetch(`/api/courses/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Faculty POST / PUT
  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facultyForm.name || !facultyForm.designation || !facultyForm.departmentId) return;

    try {
      const endpoint = editingFacultyId ? `/api/faculty/${editingFacultyId}` : '/api/faculty';
      const method = editingFacultyId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(facultyForm)
      });
      if (!res.ok) throw new Error('Failed to save faculty profile.');

      setShowFacultyModal(false);
      setEditingFacultyId(null);
      setFacultyForm({ name: '', designation: '', departmentId: '', qualification: '', email: '', photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' });
      fetchAdminData();
      alert('Faculty credentials successfully updated.');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Faculty DELETE
  const handleDeleteFaculty = async (id: string) => {
    if (!confirm('Remove this academic faculty from public portal directory listings?')) return;
    try {
      const res = await fetch(`/api/faculty/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Deletion failed.');
      fetchAdminData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Prepare Analytics datasets
  const chartDeptData = departments.map(dept => {
    const courseIds = courses.filter(c => c.departmentId === dept.id).map(c => c.id);
    return {
      name: dept.code,
      coursesCount: courseIds.length,
      facultyCount: faculty.filter(f => f.departmentId === dept.id).length
    };
  });

  const chartStatusData = [
    { name: 'Admitted', value: applicationsCount.approved, color: '#10b981' },
    { name: 'In Review', value: applicationsCount.pending, color: '#6366f1' }
  ];

  const totalInstitutionalSeats = courses.reduce((acc, curr) => acc + curr.totalSeats, 0);
  const activeBookedSeats = courses.reduce((acc, curr) => acc + (curr.totalSeats - curr.availableSeats), 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar navigation */}
      <aside className="md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between shrink-0">
        <div>
          {/* Header logo */}
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-slate-950/40">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
            <div>
              <span className="font-bold text-white text-sm block tracking-wide">EduAdmission</span>
              <span className="text-[10px] text-indigo-300 block font-semibold uppercase tracking-wider">Admin HQ</span>
            </div>
          </div>

          {/* User profile details */}
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-extrabold text-sm border-2 border-indigo-500">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-white text-xs block truncate">{user.name}</span>
              <span className="text-[10px] text-indigo-300 block font-mono truncate">{user.email}</span>
            </div>
          </div>

          {/* Tabs selectors */}
          <nav className="p-4 space-y-1">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider px-4 block mb-2">Systems Controls</span>
            
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Executive Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab('departments')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'departments' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Manage Departments</span>
            </button>

            <button
              onClick={() => setActiveTab('courses')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'courses' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Manage Courses</span>
            </button>

            <button
              onClick={() => setActiveTab('faculty')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'faculty' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Faculty Roster</span>
            </button>

            <button
              onClick={() => setActiveTab('audit_logs')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'audit_logs' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Database Audit Logs</span>
            </button>
          </nav>
        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold text-rose-400 hover:text-rose-200 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Close Workspace</span>
          </button>
        </div>
      </aside>

      {/* Main Panel workspace */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto space-y-8">
        
        {/* Upper Header strip */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 capitalize">
              {activeTab === 'audit_logs' ? 'Security Audit' : activeTab.replace('_', ' ') + ' Control center'}
            </h1>
            <p className="text-gray-500 text-xs">Administrative authority dashboard. Configure catalog offerings and trace database events.</p>
          </div>
          <button
            onClick={fetchAdminData}
            className="p-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-1.5 text-xs text-gray-600 font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Assets Cache</span>
          </button>
        </div>

        {/* Tab 1: EXECUTIVE ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Stats count strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">All Submissions</span>
                  <p className="text-2xl font-extrabold text-gray-900">{applicationsCount.total}</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Admitted Students</span>
                  <p className="text-2xl font-extrabold text-emerald-700">{applicationsCount.approved}</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Departments</span>
                  <p className="text-2xl font-extrabold text-gray-900">{departments.length}</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex items-center space-x-4">
                <div className="p-3 bg-yellow-50 text-yellow-600 rounded-lg">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Degree Schemes</span>
                  <p className="text-2xl font-extrabold text-gray-900">{courses.length}</p>
                </div>
              </div>
            </div>

            {/* Recharts Data Analytics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Department Capacity Allocation */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm md:col-span-2 space-y-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Academic Department Load</h3>
                  <p className="text-gray-400 text-[10px]">Comparative syllabus count and active PhD faculty distribution per faculty cluster.</p>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsBarChart data={chartDeptData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <RechartsTooltip contentStyle={{ fontSize: 11 }} />
                      <Bar dataKey="coursesCount" fill="#4f46e5" name="Degree Programs" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="facultyCount" fill="#06b6d4" name="PhD Faculties" radius={[4, 4, 0, 0]} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Application Funnel Ratio */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Review Funnel Allocation</h3>
                  <p className="text-gray-400 text-[10px]">Ratio of admitted student profiles to pending verifications.</p>
                </div>
                
                <div className="h-44 flex items-center justify-center">
                  {applicationsCount.total === 0 ? (
                    <span className="text-xs text-gray-400">No active applications statistics.</span>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartStatusData}
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(val) => [`${val} applications`, 'Volume']} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-4 text-[11px] text-gray-500">
                  <div className="flex justify-between">
                    <span className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block" />
                      <span>Approved Offers</span>
                    </span>
                    <strong className="text-gray-900">{applicationsCount.approved}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full inline-block" />
                      <span>In Review Queue</span>
                    </span>
                    <strong className="text-gray-900">{applicationsCount.pending}</strong>
                  </div>
                </div>
              </div>

            </div>

            {/* Seat capacity matrix bento */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 space-y-4">
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Syllabus Seating Capacity Matrix</h3>
                <p className="text-gray-400 text-[10px]">Real-time track of registered intake compared to remaining available vacancy.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Consolidated Seats</span>
                  <p className="text-2xl font-extrabold text-slate-800">{totalInstitutionalSeats} seats</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Active Registrations</span>
                  <p className="text-2xl font-extrabold text-indigo-700">{activeBookedSeats} booked</p>
                </div>
                <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">Current Vacancy Buffer</span>
                  <p className="text-2xl font-extrabold text-emerald-700">
                    {courses.reduce((acc, curr) => acc + curr.availableSeats, 0)} free
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: MANAGE DEPARTMENTS */}
        {activeTab === 'departments' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4.5 border border-gray-200 rounded-xl shadow-xs">
              <span className="text-xs text-gray-500">Add, view, and modify high-level academic departments.</span>
              <button
                onClick={() => {
                  setEditingDeptId(null);
                  setDeptForm({ name: '', code: '', hodName: '', establishedYear: 2026, description: '' });
                  setShowDeptModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Department</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-100/80 text-gray-500 font-bold border-b border-gray-200">
                    <th className="p-4">Department Code</th>
                    <th className="p-4">Department Name</th>
                    <th className="p-4">Head of Department (HOD)</th>
                    <th className="p-4">Est Year</th>
                    <th className="p-4 text-center">Catalog Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700 font-medium">
                  {departments.map((dept) => (
                    <tr key={dept.id} className="hover:bg-gray-50/40">
                      <td className="p-4 font-mono font-bold text-indigo-900 uppercase">{dept.code}</td>
                      <td className="p-4 font-bold text-gray-900">{dept.name}</td>
                      <td className="p-4">{dept.hodName}</td>
                      <td className="p-4 font-mono">{dept.establishedYear}</td>
                      <td className="p-4 text-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingDeptId(dept.id);
                            setDeptForm(dept);
                            setShowDeptModal(true);
                          }}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 rounded hover:bg-indigo-50 inline-block cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDept(dept.id)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 rounded hover:bg-rose-50 inline-block cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: MANAGE COURSES */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4.5 border border-gray-200 rounded-xl shadow-xs">
              <span className="text-xs text-gray-500">Configure degree schemes, annual pricing, durations, and seating capacities.</span>
              <button
                onClick={() => {
                  setEditingCourseId(null);
                  setCourseForm({ name: '', code: '', departmentId: departments[0]?.id || '', durationYears: 4, eligibility: '', annualFee: 5000, totalSeats: 60, availableSeats: 60 });
                  setShowCourseModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Degree Course</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-100/80 text-gray-500 font-bold border-b border-gray-200">
                    <th className="p-4">Syllabus Code</th>
                    <th className="p-4">Course Name</th>
                    <th className="p-4">Department Cluster</th>
                    <th className="p-4">Annual Fee</th>
                    <th className="p-4">Capacity Seats</th>
                    <th className="p-4 text-center">Catalog Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700 font-medium">
                  {courses.map((course) => {
                    const dept = departments.find(d => d.id === course.departmentId);
                    return (
                      <tr key={course.id} className="hover:bg-gray-50/40">
                        <td className="p-4 font-mono font-bold text-indigo-900">{course.code}</td>
                        <td className="p-4 font-bold text-gray-900">{course.name}</td>
                        <td className="p-4 font-semibold text-gray-500">{dept ? dept.code : 'General'}</td>
                        <td className="p-4 font-bold text-emerald-700">${course.annualFee.toLocaleString()}</td>
                        <td className="p-4">{course.availableSeats} / {course.totalSeats} remaining</td>
                        <td className="p-4 text-center space-x-2">
                          <button
                            onClick={() => {
                              setEditingCourseId(course.id);
                              setCourseForm(course);
                              setShowCourseModal(true);
                            }}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 rounded hover:bg-indigo-50 inline-block cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 rounded hover:bg-rose-50 inline-block cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: FACULTY ROSTER */}
        {activeTab === 'faculty' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-4.5 border border-gray-200 rounded-xl shadow-xs">
              <span className="text-xs text-gray-500">Edit public portal faculty bios and email targets.</span>
              <button
                onClick={() => {
                  setEditingFacultyId(null);
                  setFacultyForm({ name: '', designation: '', departmentId: departments[0]?.id || '', qualification: '', email: '', photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150' });
                  setShowFacultyModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Faculty Profile</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {faculty.map((f) => {
                const dept = departments.find(d => d.id === f.departmentId);
                return (
                  <div key={f.id} className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-200 bg-gray-50">
                        <img src={f.photoUrl} alt={f.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-gray-900 leading-none">{f.name}</h4>
                        <span className="text-[10px] text-indigo-600 block mt-1">{f.designation}</span>
                      </div>
                    </div>

                    <div className="text-[11px] text-gray-500 space-y-0.5 font-medium">
                      <p>Department: <strong className="text-gray-800">{dept ? dept.code : 'General'}</strong></p>
                      <p>Degree: <strong className="text-gray-800">{f.qualification}</strong></p>
                      <p className="font-mono pt-1 text-indigo-900">{f.email}</p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex justify-end space-x-2">
                      <button
                        onClick={() => {
                          setEditingFacultyId(f.id);
                          setFacultyForm(f);
                          setShowFacultyModal(true);
                        }}
                        className="px-2.5 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 font-semibold rounded-md transition-colors cursor-pointer"
                      >
                        Edit Profile
                      </button>
                      <button
                        onClick={() => handleDeleteFaculty(f.id)}
                        className="px-2.5 py-1.5 bg-gray-100 hover:bg-rose-50 hover:text-rose-600 text-gray-600 font-semibold rounded-md transition-colors cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 5: DATABASE AUDIT LOGS */}
        {activeTab === 'audit_logs' && (
          <div className="space-y-4">
            <p className="text-xs text-gray-500 font-semibold">Security Registry tracking admin logins, document uploads, and student approvals.</p>
            
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead>
                  <tr className="bg-gray-100/80 text-gray-500 font-bold border-b border-gray-200">
                    <th className="p-3.5">Security Timestamp</th>
                    <th className="p-3.5">User operator</th>
                    <th className="p-3.5">Action trigger</th>
                    <th className="p-3.5">IP Address</th>
                    <th className="p-3.5">Details context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150 text-gray-700 font-medium">
                  {auditLogs.slice().reverse().map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50/40">
                      <td className="p-3.5 font-mono text-gray-400">{new Date(log.timestamp).toLocaleString()}</td>
                      <td className="p-3.5 font-semibold text-gray-950">{log.userEmail}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-sm uppercase text-[10px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-gray-400">{log.ipAddress}</td>
                      <td className="p-3.5 text-gray-500">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* MODAL - Add/Edit Department */}
      {showDeptModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-150">
            <div className="bg-slate-900 text-white p-5">
              <h3 className="font-bold text-sm">{editingDeptId ? 'Update Department Details' : 'Add New Department'}</h3>
            </div>
            <form onSubmit={handleSaveDept} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Department Name</label>
                <input
                  type="text" required
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="e.g. Computer Science Engineering"
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Board Code</label>
                  <input
                    type="text" required
                    value={deptForm.code}
                    onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                    placeholder="CSE"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500 uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Est Year</label>
                  <input
                    type="number" required
                    value={deptForm.establishedYear}
                    onChange={(e) => setDeptForm({ ...deptForm, establishedYear: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">HOD Chairman Name</label>
                <input
                  type="text" required
                  value={deptForm.hodName}
                  onChange={(e) => setDeptForm({ ...deptForm, hodName: e.target.value })}
                  placeholder="Dr. Thomas Miller"
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={deptForm.description || ''}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowDeptModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL - Add/Edit Course */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-150 animate-fade-in">
            <div className="bg-slate-900 text-white p-5">
              <h3 className="font-bold text-sm">{editingCourseId ? 'Update Syllabus Course' : 'Configure New Degree Course'}</h3>
            </div>
            <form onSubmit={handleSaveCourse} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Degree Name</label>
                <input
                  type="text" required
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  placeholder="B.Tech Computer Science"
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Syllabus Code</label>
                  <input
                    type="text" required
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    placeholder="BTECH-CS"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500 uppercase"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Department Cluster</label>
                  <select
                    value={courseForm.departmentId}
                    onChange={(e) => setCourseForm({ ...courseForm, departmentId: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Duration Years</label>
                  <input
                    type="number" required
                    value={courseForm.durationYears}
                    onChange={(e) => setCourseForm({ ...courseForm, durationYears: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Annual Fee ($)</label>
                  <input
                    type="number" required
                    value={courseForm.annualFee}
                    onChange={(e) => setCourseForm({ ...courseForm, annualFee: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Total Seats</label>
                  <input
                    type="number" required
                    value={courseForm.totalSeats}
                    onChange={(e) => setCourseForm({ ...courseForm, totalSeats: Number(e.target.value), availableSeats: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Minimum Admission Eligibility Rules</label>
                <input
                  type="text" required
                  value={courseForm.eligibility}
                  onChange={(e) => setCourseForm({ ...courseForm, eligibility: e.target.value })}
                  placeholder="e.g. Min 60% aggregate in PCM in 10+2 examinations."
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Degree
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL - Add/Edit Faculty */}
      {showFacultyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-150 animate-fade-in">
            <div className="bg-slate-900 text-white p-5">
              <h3 className="font-bold text-sm">{editingFacultyId ? 'Update Faculty Credentials' : 'Enroll New Academic Faculty'}</h3>
            </div>
            <form onSubmit={handleSaveFaculty} className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Faculty Name</label>
                <input
                  type="text" required
                  value={facultyForm.name}
                  onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                  placeholder="Dr. Katherine Vance"
                  className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Designation Role</label>
                  <input
                    type="text" required
                    value={facultyForm.designation}
                    onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })}
                    placeholder="Associate Professor"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Department Cluster</label>
                  <select
                    value={facultyForm.departmentId}
                    onChange={(e) => setFacultyForm({ ...facultyForm, departmentId: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">High Qualifications</label>
                  <input
                    type="text" required
                    value={facultyForm.qualification}
                    onChange={(e) => setFacultyForm({ ...facultyForm, qualification: e.target.value })}
                    placeholder="Ph.D. in Computer Science"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Email address</label>
                  <input
                    type="email" required
                    value={facultyForm.email}
                    onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                    placeholder="vance@everest.edu"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowFacultyModal(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
