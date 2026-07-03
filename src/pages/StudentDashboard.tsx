/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, BookOpen, GraduationCap, Clock, CheckCircle, AlertTriangle, 
  XCircle, FileText, Upload, CreditCard, Key, LogOut, CheckCircle2, 
  HelpCircle, Sparkles, Printer, FileDown
} from 'lucide-react';
import { Application, Course, Department, Payment } from '../types';
import PdfView from '../components/PdfView';

interface StudentDashboardProps {
  user: any;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'status' | 'form' | 'payments' | 'settings'>('status');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  
  // Active application being worked on (or draft)
  const [currentApp, setCurrentApp] = useState<Partial<Application>>({
    fullName: user.name,
    phone: '',
    dob: '',
    gender: 'Male',
    guardianName: '',
    guardianPhone: '',
    address: '',
    highSchoolBoard: '',
    highSchoolYear: 2024,
    highSchoolPercentage: 0,
    seniorSchoolBoard: '',
    seniorSchoolYear: 2026,
    seniorSchoolPercentage: 0,
    entranceExamScore: undefined,
    photoUrl: '',
    signatureUrl: '',
    highSchoolMarkssheetUrl: '',
    seniorSchoolMarkssheetUrl: '',
    idProofUrl: ''
  });

  // Multi-step form step tracking (1 to 4)
  const [formStep, setFormStep] = useState(1);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  // Payment checkout states
  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutCard, setCheckoutCard] = useState({ number: '', expiry: '', cvv: '' });

  // PDF Preview states
  const [pdfPreviewType, setPdfPreviewType] = useState<'application' | 'admission_letter' | null>(null);

  // Settings states
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPassword: '' });
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [settingsError, setSettingsError] = useState('');

  // Initial Data Load
  const loadDashboardData = () => {
    Promise.all([
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/courses').then(res => res.json()),
      fetch(`/api/applications?studentId=${user.id}`).then(res => res.json())
    ]).then(([deptsData, coursesData, appsData]) => {
      setDepartments(deptsData || []);
      setCourses(coursesData || []);
      setApplications(appsData || []);
      
      if (appsData && appsData.length > 0) {
        // If there's an active application or draft, load it
        const latestApp = appsData[appsData.length - 1];
        setCurrentApp(latestApp);
        // If it's already submitted, lock form edits
        if (latestApp.status !== 'draft' && latestApp.status !== 'correction_requested') {
          setActiveTab('status');
        }
      }
    }).catch(err => console.error('Dashboard reload error:', err));
  };

  useEffect(() => {
    loadDashboardData();
  }, [user.id]);

  // Read files and convert to base64 strings
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof Application) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setCurrentApp(prev => ({
        ...prev,
        [fieldName]: reader.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  // Save Draft application
  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...currentApp,
          studentId: user.id,
          status: 'draft'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Draft save failure.');

      setCurrentApp(data);
      setFormSuccess('Draft application saved successfully!');
      loadDashboardData();
    } catch (err: any) {
      setFormError(err.message || 'Draft failed to save.');
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Submit Application Form
  const handleFinalSubmit = async () => {
    setFormError('');
    setFormSuccess('');

    // Validations before submit
    if (!currentApp.fullName || !currentApp.phone || !currentApp.dob || !currentApp.guardianName || !currentApp.address) {
      setFormError('Please complete all personal details in Step 1 before submitting.');
      setFormStep(1);
      return;
    }

    if (!currentApp.highSchoolBoard || !currentApp.highSchoolPercentage || !currentApp.seniorSchoolBoard || !currentApp.seniorSchoolPercentage) {
      setFormError('Please complete all academic marks details in Step 2 before submitting.');
      setFormStep(2);
      return;
    }

    if (!currentApp.courseId || !currentApp.departmentId) {
      setFormError('Please select a course and department in Step 3 before submitting.');
      setFormStep(3);
      return;
    }

    if (!currentApp.photoUrl || !currentApp.signatureUrl) {
      setFormError('Uploading a Photo and Signature is mandatory in Step 4.');
      setFormStep(4);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...currentApp,
          studentId: user.id,
          status: 'submitted'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failure.');

      setCurrentApp(data);
      setFormSuccess('Application form submitted! Next step: Complete your fee payment.');
      loadDashboardData();
      setActiveTab('status');
    } catch (err: any) {
      setFormError(err.message || 'Form submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // simulated Razorpay Payment
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutCard.number || !checkoutCard.expiry || !checkoutCard.cvv) return;

    setIsProcessingPayment(true);
    try {
      const res = await fetch('/api/payments/pay-fee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: currentApp.id,
          studentId: user.id,
          amount: 1000,
          paymentMethod: 'Credit/Debit Card'
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkout failed.');

      setShowCheckout(false);
      loadDashboardData();
      alert('Application Form fee paid successfully! Your application has been logged for Admissions Officer verification.');
    } catch (err: any) {
      alert(err.message || 'Sandbox billing failed.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Profile Update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: profileName,
          email: profileEmail
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Profile update failed.');

      setSettingsSuccess('Profile details modified. Please reload to see changes.');
    } catch (err: any) {
      setSettingsError(err.message || 'Settings failed to save.');
    }
  };

  // Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');

    if (!passwordForm.current || !passwordForm.newPassword) return;

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: passwordForm.current,
          newPassword: passwordForm.newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password update failure.');

      setSettingsSuccess('Account Password updated successfully.');
      setPasswordForm({ current: '', newPassword: '' });
    } catch (err: any) {
      setSettingsError(err.message || 'Password update failed.');
    }
  };

  // Get active application
  const activeApp = applications[applications.length - 1];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Sidebar navigation */}
      <aside className="md:w-64 bg-indigo-950 text-indigo-100 flex flex-col justify-between shrink-0">
        <div>
          {/* Header */}
          <div className="p-6 border-b border-indigo-900 flex items-center space-x-3 bg-indigo-900/40">
            <GraduationCap className="w-6 h-6 text-indigo-400" />
            <div>
              <span className="font-bold text-white text-sm block tracking-wide">Everest College</span>
              <span className="text-[10px] text-indigo-300 block font-semibold uppercase tracking-wider">Student Console</span>
            </div>
          </div>

          {/* User profile brief */}
          <div className="p-6 border-b border-indigo-900 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-indigo-800 text-indigo-100 flex items-center justify-center font-bold text-sm">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <span className="font-bold text-white text-xs block truncate">{user.name}</span>
              <span className="text-[10px] text-indigo-300 block font-mono truncate">{user.email}</span>
            </div>
          </div>

          {/* Tabs */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('status')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'status' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-indigo-900/60 text-indigo-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Application Status</span>
            </button>
            <button
              onClick={() => setActiveTab('form')}
              disabled={activeApp && activeApp.status !== 'draft' && activeApp.status !== 'correction_requested'}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                activeTab === 'form' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-indigo-900/60 text-indigo-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Fill Admission Form</span>
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'payments' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-indigo-900/60 text-indigo-200'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payment History</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-xs' : 'hover:bg-indigo-900/60 text-indigo-200'
              }`}
            >
              <Key className="w-4 h-4" />
              <span>Account Settings</span>
            </button>
          </nav>
        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-indigo-900">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-semibold text-rose-300 hover:text-rose-100 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        
        {activeTab === 'status' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200 pb-4 space-y-2 sm:space-y-0">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Application Dashboard</h1>
                <p className="text-gray-500 text-xs">Track your academic admission process and check digital registrar decisions.</p>
              </div>
              <span className="text-xs bg-gray-200 text-gray-700 font-bold px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                Student ID: {user.id.split('-')[1] || user.id}
              </span>
            </div>

            {/* Check if no application is loaded */}
            {!activeApp ? (
              <div className="bg-white rounded-2xl p-8 border border-gray-150 shadow-xs text-center space-y-4">
                <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-fit mx-auto">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg">You have no active admissions applications.</h3>
                <p className="text-gray-500 text-xs max-w-md mx-auto leading-relaxed">
                  Start your online enrollment by submitting personal credentials, academic board percentages, and scanning required certificates.
                </p>
                <button
                  onClick={() => setActiveTab('form')}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors shadow-sm cursor-pointer"
                >
                  Create Application Profile
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Highlight current application status card */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3">
                  
                  {/* Status Indicator */}
                  <div className="p-6 md:p-8 bg-indigo-50/50 border-r border-gray-200 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block tracking-wider">Application Status</span>
                      <div className="flex items-center space-x-2 mt-2">
                        {activeApp.status === 'draft' && <FileText className="w-6 h-6 text-gray-500" />}
                        {activeApp.status === 'submitted' && <Clock className="w-6 h-6 text-indigo-500 animate-pulse" />}
                        {activeApp.status === 'under_review' && <Clock className="w-6 h-6 text-blue-500 animate-pulse" />}
                        {activeApp.status === 'correction_requested' && <AlertTriangle className="w-6 h-6 text-yellow-500" />}
                        {activeApp.status === 'approved' && <CheckCircle className="w-6 h-6 text-emerald-500" />}
                        {activeApp.status === 'rejected' && <XCircle className="w-6 h-6 text-rose-500" />}
                        
                        <strong className="text-lg font-extrabold capitalize text-gray-900">
                          {activeApp.status.replace('_', ' ')}
                        </strong>
                      </div>
                    </div>

                    <div className="text-xs text-gray-500">
                      <p>Program: <strong>{courses.find(c => c.id === activeApp.courseId)?.name || 'General Course'}</strong></p>
                      <p className="mt-1">Last Update: {new Date(activeApp.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>

                  {/* Context and Actions based on status */}
                  <div className="p-6 md:p-8 md:col-span-2 space-y-4 flex flex-col justify-between">
                    <div className="text-xs text-gray-500 leading-relaxed space-y-2">
                      {activeApp.status === 'draft' && (
                        <p>Your application form has been saved locally as a draft. Please complete all pending academic scores, upload verification files, and submit the final form for processing.</p>
                      )}
                      {activeApp.status === 'submitted' && (
                        <p>Your admission application has been received successfully! Our academic committee is verifying your high-school board scores and credentials. Keep checking this portal for updates.</p>
                      )}
                      {activeApp.status === 'under_review' && (
                        <p>Your documents are currently undergoing physical verification by our Admissions Registrar. We will contact you or update your letter immediately upon final decision.</p>
                      )}
                      {activeApp.status === 'correction_requested' && (
                        <div className="space-y-2">
                          <p className="font-bold text-yellow-800">Review Board Action Required:</p>
                          <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-yellow-700 font-mono text-[11px]">
                            "{activeApp.correctionNotes || 'Please re-upload a clear marksheet file.'}"
                          </div>
                          <p>Click "Edit Form" below to make the required adjustments and re-submit for review.</p>
                        </div>
                      )}
                      {activeApp.status === 'approved' && (
                        <div className="space-y-2">
                          <p className="font-bold text-emerald-800 flex items-center space-x-1">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Congratulations! Offer Confirmed.</span>
                          </p>
                          <p>Your admission at Everest College has been formally approved! Below, you can access your formal Admission Letter detailing fee deposit schedules and academic orientation dates.</p>
                        </div>
                      )}
                      {activeApp.status === 'rejected' && (
                        <p className="text-rose-700">We regret to inform you that your application did not meet our admissions standards for this session. Thank you for your interest in Everest.</p>
                      )}
                    </div>

                    {/* Actions Panel */}
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                      {/* Form edit trigger */}
                      {(activeApp.status === 'draft' || activeApp.status === 'correction_requested') && (
                        <button
                          onClick={() => setActiveTab('form')}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          Edit / Complete Form
                        </button>
                      )}

                      {/* Download application Summary PDF */}
                      <button
                        onClick={() => setPdfPreviewType('application')}
                        className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-lg flex items-center space-x-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Application Summary</span>
                      </button>

                      {/* View Admission letter if approved */}
                      {activeApp.status === 'approved' && (
                        <button
                          onClick={() => setPdfPreviewType('admission_letter')}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1 shadow-sm cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5 text-yellow-300" />
                          <span>View Official Admission Letter</span>
                        </button>
                      )}

                      {/* Pay Fee trigger if submitted and not paid */}
                      {activeApp.status !== 'draft' && !activeApp.feePaid && (
                        <button
                          onClick={() => setShowCheckout(true)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Admission Fee ($1000)</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>

                {/* Tracking Progress timeline */}
                <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 space-y-6 shadow-xs">
                  <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3">Admissions Milestones Tracker</h3>
                  
                  <div className="relative pl-6 space-y-6 border-l-2 border-indigo-100">
                    {/* Milestone 1 */}
                    <div className="relative">
                      <div className="absolute -left-[31px] w-4 h-4 rounded-full bg-indigo-600 border-4 border-white shadow-xs" />
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">Student Account Registered</h4>
                        <p className="text-gray-400 text-[10px]">{new Date(user.createdAt).toLocaleString()}</p>
                      </div>
                    </div>

                    {/* Milestone 2 */}
                    <div className="relative">
                      <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-4 border-white shadow-xs ${
                        activeApp.submittedAt ? 'bg-indigo-600' : 'bg-gray-200'
                      }`} />
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">Application Form Completed & Submitted</h4>
                        <p className="text-gray-400 text-[10px]">
                          {activeApp.submittedAt ? new Date(activeApp.submittedAt).toLocaleString() : 'Pending final submission'}
                        </p>
                      </div>
                    </div>

                    {/* Milestone 3 */}
                    <div className="relative">
                      <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-4 border-white shadow-xs ${
                        activeApp.feePaid ? 'bg-indigo-600' : 'bg-gray-200'
                      }`} />
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">Application Fee Processed</h4>
                        <p className="text-gray-400 text-[10px]">
                          {activeApp.feePaid ? 'Receipt linked to enrollment' : 'Pending payment checkout'}
                        </p>
                      </div>
                    </div>

                    {/* Milestone 4 */}
                    <div className="relative">
                      <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-4 border-white shadow-xs ${
                        activeApp.status === 'approved' || activeApp.status === 'rejected' ? 'bg-indigo-600' : 'bg-gray-200'
                      }`} />
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">Registrar Decision finalized</h4>
                        <p className="text-gray-400 text-[10px]">
                          {activeApp.status === 'approved' ? 'Admitted into university programs' : activeApp.status === 'rejected' ? 'Admissions gate completed' : 'Awaiting document verification reviews'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step-by-Step Form filling Tab */}
        {activeTab === 'form' && (
          <div className="space-y-8 max-w-4xl">
            <div className="border-b border-gray-200 pb-4">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Admission Enrollment Form</h1>
              <p className="text-gray-500 text-xs">Fill in your academic percentages, select degree schemes, and submit document transcripts.</p>
            </div>

            {/* Alert boxes */}
            {formSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2.5 text-emerald-800 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            {formError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2.5 text-rose-800 text-xs">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Step Indicators */}
            <div className="grid grid-cols-4 gap-2 border-b border-gray-150 pb-6 text-center text-xs font-semibold text-gray-400">
              <button 
                onClick={() => setFormStep(1)} 
                className={`pb-2 border-b-2 cursor-pointer transition-colors ${formStep === 1 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-gray-600'}`}
              >
                1. Personal Details
              </button>
              <button 
                onClick={() => setFormStep(2)} 
                className={`pb-2 border-b-2 cursor-pointer transition-colors ${formStep === 2 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-gray-600'}`}
              >
                2. Academic Marks
              </button>
              <button 
                onClick={() => setFormStep(3)} 
                className={`pb-2 border-b-2 cursor-pointer transition-colors ${formStep === 3 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-gray-600'}`}
              >
                3. Course Selector
              </button>
              <button 
                onClick={() => setFormStep(4)} 
                className={`pb-2 border-b-2 cursor-pointer transition-colors ${formStep === 4 ? 'border-indigo-600 text-indigo-600 font-bold' : 'border-transparent hover:text-gray-600'}`}
              >
                4. Document Uploads
              </button>
            </div>

            {/* Form Panels */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 shadow-xs">
              {formStep === 1 && (
                <div className="space-y-6">
                  <h3 className="font-bold text-gray-900 text-sm">Step 1: Personal Details & Guardian Info</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Full Applicant Name</label>
                      <input
                        type="text"
                        required
                        value={currentApp.fullName || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, fullName: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Contact Phone</label>
                      <input
                        type="text"
                        required
                        value={currentApp.phone || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, phone: e.target.value })}
                        placeholder="+1 (555) 123-4567"
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Date of Birth</label>
                      <input
                        type="date"
                        required
                        value={currentApp.dob || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, dob: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Gender</label>
                      <select
                        value={currentApp.gender || 'Male'}
                        onChange={(e) => setCurrentApp({ ...currentApp, gender: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      >
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Guardian Name</label>
                      <input
                        type="text"
                        required
                        value={currentApp.guardianName || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, guardianName: e.target.value })}
                        placeholder="Father / Mother Name"
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Guardian Contact Phone</label>
                      <input
                        type="text"
                        required
                        value={currentApp.guardianPhone || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, guardianPhone: e.target.value })}
                        placeholder="+1 (555) 987-6543"
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Permanent Residential Address</label>
                      <textarea
                        required
                        rows={3}
                        value={currentApp.address || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, address: e.target.value })}
                        placeholder="123 Main St, Apartment 4B, City, State, Zip"
                        className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {formStep === 2 && (
                <div className="space-y-6">
                  <h3 className="font-bold text-gray-900 text-sm">Step 2: High School Boards & Academic Scores</h3>
                  
                  {/* High School board details */}
                  <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold text-indigo-900 uppercase">Grade 10 / Secondary School Transcript</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Board Board Name</label>
                        <input
                          type="text"
                          required
                          value={currentApp.highSchoolBoard || ''}
                          onChange={(e) => setCurrentApp({ ...currentApp, highSchoolBoard: e.target.value })}
                          placeholder="e.g. CBSE / State Board / IB"
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Year of Passing</label>
                        <input
                          type="number"
                          required
                          value={currentApp.highSchoolYear || 2024}
                          onChange={(e) => setCurrentApp({ ...currentApp, highSchoolYear: Number(e.target.value) })}
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Marks Percentage (%)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          max={100}
                          step="0.01"
                          value={currentApp.highSchoolPercentage || ''}
                          onChange={(e) => setCurrentApp({ ...currentApp, highSchoolPercentage: Number(e.target.value) })}
                          placeholder="92.4"
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Senior school details */}
                  <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-4">
                    <h4 className="text-xs font-bold text-indigo-900 uppercase">Grade 12 / Senior Secondary Transcript</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Board Board Name</label>
                        <input
                          type="text"
                          required
                          value={currentApp.seniorSchoolBoard || ''}
                          onChange={(e) => setCurrentApp({ ...currentApp, seniorSchoolBoard: e.target.value })}
                          placeholder="e.g. CBSE / State Board / IB"
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Year of Passing</label>
                        <input
                          type="number"
                          required
                          value={currentApp.seniorSchoolYear || 2026}
                          onChange={(e) => setCurrentApp({ ...currentApp, seniorSchoolYear: Number(e.target.value) })}
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Marks Percentage (%)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          max={100}
                          step="0.01"
                          value={currentApp.seniorSchoolPercentage || ''}
                          onChange={(e) => setCurrentApp({ ...currentApp, seniorSchoolPercentage: Number(e.target.value) })}
                          placeholder="89.5"
                          className="w-full bg-white border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Entrance exam optional */}
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">National Entrance Test / SAT Assessment Score (Optional)</label>
                    <input
                      type="number"
                      value={currentApp.entranceExamScore || ''}
                      onChange={(e) => setCurrentApp({ ...currentApp, entranceExamScore: e.target.value ? Number(e.target.value) : undefined })}
                      placeholder="e.g. 1480"
                      className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                    <span className="text-[9px] text-gray-400 mt-1 block">Students achieving SAT &gt; 1400 qualify for immediate scholarship considerations.</span>
                  </div>
                </div>
              )}

              {formStep === 3 && (
                <div className="space-y-6">
                  <h3 className="font-bold text-gray-900 text-sm">Step 3: Select Academic Course & Department</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Target Faculty / Department</label>
                      <select
                        value={currentApp.departmentId || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, departmentId: e.target.value, courseId: '' })}
                        className="w-full bg-gray-50 border border-gray-250 p-3.5 rounded-lg text-xs outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Choose Department --</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Course Degree Program</label>
                      <select
                        value={currentApp.courseId || ''}
                        onChange={(e) => setCurrentApp({ ...currentApp, courseId: e.target.value })}
                        disabled={!currentApp.departmentId}
                        className="w-full bg-gray-50 border border-gray-250 p-3.5 rounded-lg text-xs outline-none focus:border-indigo-500 disabled:opacity-50"
                      >
                        <option value="">-- Choose Degree Course --</option>
                        {courses
                          .filter(c => c.departmentId === currentApp.departmentId)
                          .map((course) => (
                            <option key={course.id} value={course.id}>{course.name} ({course.code})</option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* Display selected course metrics */}
                  {currentApp.courseId && (
                    <div className="p-5 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-3">
                      <span className="text-[9px] font-bold uppercase text-indigo-600 block tracking-wider">Academic Billing Summary</span>
                      {(() => {
                        const selectedCourse = courses.find(c => c.id === currentApp.courseId);
                        if (!selectedCourse) return null;
                        return (
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div>
                              <span className="text-gray-400">Duration Years</span>
                              <p className="font-bold text-gray-900 mt-0.5">{selectedCourse.durationYears} Years Program</p>
                            </div>
                            <div>
                              <span className="text-gray-400">Annual Tuition Fee</span>
                              <p className="font-bold text-gray-900 mt-0.5">${selectedCourse.annualFee.toLocaleString()} / Year</p>
                            </div>
                            <div>
                              <span className="text-gray-400">Total Seats Scheduled</span>
                              <p className="font-bold text-gray-900 mt-0.5">{selectedCourse.totalSeats} seats</p>
                            </div>
                            <div>
                              <span className="text-gray-400">Current Available Seats</span>
                              <p className="font-bold text-emerald-700 mt-0.5">{selectedCourse.availableSeats} vacancy open</p>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {formStep === 4 && (
                <div className="space-y-6">
                  <h3 className="font-bold text-gray-900 text-sm">Step 4: Upload Identity & Academic Documents</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Photo upload */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-indigo-900 block mb-1">Passport Size Photograph</span>
                        <p className="text-[10px] text-gray-400 mb-4">Upload a clean face shot with light background (Max 2MB, JPEG/PNG).</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-20 border border-gray-300 rounded overflow-hidden bg-gray-200 shrink-0">
                          {currentApp.photoUrl ? (
                            <img src={currentApp.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[9px] text-gray-400 font-mono">None</div>
                          )}
                        </div>
                        <label className="flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-sm">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose Image</span>
                          <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'photoUrl')} className="hidden" />
                        </label>
                      </div>
                    </div>

                    {/* Signature upload */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-indigo-900 block mb-1">Applicant Signatures</span>
                        <p className="text-[10px] text-gray-400 mb-4">Please scan and crop your signatures on clear white paper (Max 2MB).</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="w-20 h-10 border border-gray-300 rounded bg-gray-200 shrink-0 flex items-center justify-center font-mono">
                          {currentApp.signatureUrl ? (
                            <img src={currentApp.signatureUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                          ) : (
                            <span className="text-[9px] text-gray-400">None</span>
                          )}
                        </div>
                        <label className="flex items-center space-x-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-sm">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose Signature</span>
                          <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'signatureUrl')} className="hidden" />
                        </label>
                      </div>
                    </div>

                    {/* Transcripts files simulation */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl md:col-span-2 space-y-4">
                      <span className="text-[10px] font-bold uppercase text-indigo-900 block">Marksheets & Academic Certificates</span>
                      <div className="space-y-3 text-xs">
                        
                        <div className="flex justify-between items-center bg-white p-3 border border-gray-150 rounded-lg">
                          <div>
                            <strong className="block text-gray-800">High School Board Marksheet (Grade 10)</strong>
                            <span className="text-[9px] text-gray-400">Official certificate matching Grade 10 declaration</span>
                          </div>
                          <label className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer">
                            <span>{currentApp.highSchoolMarkssheetUrl ? '✓ Re-Upload' : 'Upload File'}</span>
                            <input type="file" onChange={(e) => handleFileUpload(e, 'highSchoolMarkssheetUrl')} className="hidden" />
                          </label>
                        </div>

                        <div className="flex justify-between items-center bg-white p-3 border border-gray-150 rounded-lg">
                          <div>
                            <strong className="block text-gray-800">Senior Secondary Certificate (Grade 12)</strong>
                            <span className="text-[9px] text-gray-400">Official marks transcript matching Grade 12 declaration</span>
                          </div>
                          <label className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer">
                            <span>{currentApp.seniorSchoolMarkssheetUrl ? '✓ Re-Upload' : 'Upload File'}</span>
                            <input type="file" onChange={(e) => handleFileUpload(e, 'seniorSchoolMarkssheetUrl')} className="hidden" />
                          </label>
                        </div>

                        <div className="flex justify-between items-center bg-white p-3 border border-gray-150 rounded-lg">
                          <div>
                            <strong className="block text-gray-800">Government Certified Identity Proof</strong>
                            <span className="text-[9px] text-gray-400">Passport, Driving License, or State Identity Card</span>
                          </div>
                          <label className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer">
                            <span>{currentApp.idProofUrl ? '✓ Re-Upload' : 'Upload File'}</span>
                            <input type="file" onChange={(e) => handleFileUpload(e, 'idProofUrl')} className="hidden" />
                          </label>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation controls within form */}
              <div className="mt-8 pt-6 border-t border-gray-150 flex justify-between items-center">
                <button
                  type="button"
                  disabled={formStep === 1}
                  onClick={() => setFormStep(prev => prev - 1)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:bg-gray-50 disabled:text-gray-300 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Previous Step
                </button>

                <div className="space-x-3">
                  <button
                    type="button"
                    disabled={isSavingDraft}
                    onClick={handleSaveDraft}
                    className="px-4.5 py-2.5 border border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    {isSavingDraft ? 'Saving Draft...' : 'Save Draft'}
                  </button>

                  {formStep < 4 ? (
                    <button
                      type="button"
                      onClick={() => setFormStep(prev => prev + 1)}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    >
                      Next Step
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleFinalSubmit}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                    >
                      {isSubmitting ? 'Submitting Form...' : 'Submit Application'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Receipts tab */}
        {activeTab === 'payments' && (
          <div className="space-y-8">
            <div className="border-b border-gray-200 pb-4">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Billing & Receipts</h1>
              <p className="text-gray-500 text-xs font-medium">Verify your payment history and download invoice transaction records.</p>
            </div>

            {applications.length > 0 && !applications[applications.length - 1].feePaid && (
              <div className="bg-indigo-50 border border-indigo-150 p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1 text-xs">
                  <strong className="text-indigo-950 font-bold text-sm block">Outstanding Form Application Fee</strong>
                  <p className="text-indigo-800">You must process the online registration fee of **$1,000** to submit your transcript files for review.</p>
                </div>
                <button
                  onClick={() => setShowCheckout(true)}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-md cursor-pointer shrink-0"
                >
                  Pay Form Fee Online ($1000)
                </button>
              </div>
            )}

            {/* Simulated Receipt List */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-gray-100 bg-gray-50/50">
                <h3 className="font-bold text-gray-900 text-sm">Transaction Logs</h3>
              </div>
              
              {applications.filter(a => a.feePaid).length === 0 ? (
                <div className="p-12 text-center text-xs text-gray-400 font-medium">
                  No payment records linked to this account yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100/80 text-gray-500 font-semibold border-b border-gray-200">
                        <th className="p-4">Invoice Reference</th>
                        <th className="p-4">Paid For</th>
                        <th className="p-4">Method</th>
                        <th className="p-4">Transaction hash</th>
                        <th className="p-4">Paid Amount</th>
                        <th className="p-4">Payment status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150 text-gray-700 font-medium">
                      {applications.filter(a => a.feePaid).map((app, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/40">
                          <td className="p-4 font-bold text-indigo-900">INV-2026-00{idx + 1}</td>
                          <td className="p-4">{courses.find(c => c.id === app.courseId)?.name || 'Degree Form'}</td>
                          <td className="p-4">Credit/Debit Sandbox</td>
                          <td className="p-4 font-mono text-gray-400">{app.paymentId || 'TXN_DUMMY'}</td>
                          <td className="p-4 font-bold text-emerald-700">$1,000.00</td>
                          <td className="p-4">
                            <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full uppercase">Success</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Profile Settings and Password change Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-8 max-w-2xl">
            <div className="border-b border-gray-200 pb-4">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Account Configuration</h1>
              <p className="text-gray-500 text-xs">Configure your dashboard username, email targets, and security password key.</p>
            </div>

            {/* Alert boxes */}
            {settingsSuccess && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2.5 text-emerald-800 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{settingsSuccess}</span>
              </div>
            )}

            {settingsError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2.5 text-rose-800 text-xs">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{settingsError}</span>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 space-y-8 shadow-xs">
              
              {/* Profile details */}
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-2">Modify Contact Credentials</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Full User Name</label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Save Profile Settings
                </button>
              </form>

              {/* Password update */}
              <form onSubmit={handleChangePassword} className="space-y-4 pt-6 border-t border-gray-150">
                <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-2">Change Account Password</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.current}
                      onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                      placeholder="••••••••"
                      className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">New Secure Password</label>
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Min 6 characters"
                      className="w-full bg-gray-50 border border-gray-250 p-3 rounded-lg text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Update Secure Password
                </button>
              </form>

            </div>
          </div>
        )}

      </main>

      {/* simulated Razorpay Checkout modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full overflow-hidden flex flex-col">
            
            <div className="bg-emerald-600 text-white p-5 flex items-center space-x-3">
              <CreditCard className="w-6 h-6 animate-pulse" />
              <div>
                <h3 className="font-extrabold text-sm tracking-wide">Razorpay Checkout Sandbox</h3>
                <span className="text-[10px] text-emerald-100 block">EduAdmission Merchant Gateway</span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-gray-50 border border-gray-150 rounded-lg text-xs flex justify-between font-semibold">
                <span>Enrollment Processing Fee</span>
                <strong className="text-emerald-700">$1,000.00</strong>
              </div>

              <form onSubmit={handlePaymentSubmit} className="space-y-4">
                <div>
                  <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Dummy Debit/Credit Card Number</label>
                  <input
                    type="text"
                    required
                    value={checkoutCard.number}
                    onChange={(e) => setCheckoutCard({ ...checkoutCard, number: e.target.value })}
                    placeholder="4111 2222 3333 4444"
                    className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Expiry Date</label>
                    <input
                      type="text"
                      required
                      value={checkoutCard.expiry}
                      onChange={(e) => setCheckoutCard({ ...checkoutCard, expiry: e.target.value })}
                      placeholder="MM/YY"
                      className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">CVV Security Code</label>
                    <input
                      type="password"
                      required
                      value={checkoutCard.cvv}
                      onChange={(e) => setCheckoutCard({ ...checkoutCard, cvv: e.target.value })}
                      placeholder="•••"
                      maxLength={3}
                      className="w-full bg-gray-50 border border-gray-250 p-2.5 rounded-lg text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex space-x-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowCheckout(false)}
                    className="flex-1 py-3 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-600 font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingPayment}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-md transition-colors cursor-pointer"
                  >
                    {isProcessingPayment ? 'Processing...' : 'Pay $1,000'}
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-gray-50 py-3 text-center border-t border-gray-100 text-[9px] text-gray-400 font-medium">
              Demo Sandbox. No real card funds will be routed or deducted.
            </div>
          </div>
        </div>
      )}

      {/* PDF Modal Viewer overlay */}
      {pdfPreviewType && activeApp && (
        <PdfView
          type={pdfPreviewType}
          application={activeApp as Application}
          course={courses.find(c => c.id === activeApp.courseId)}
          department={departments.find(d => d.id === activeApp.departmentId)}
          onClose={() => setPdfPreviewType(null)}
        />
      )}

    </div>
  );
}
