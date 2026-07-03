/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FileText, Printer, Award, BookOpen, ShieldCheck, X } from 'lucide-react';
import { Application, Course, Department } from '../types';

interface PdfViewProps {
  type: 'application' | 'admission_letter';
  application: Application;
  course?: Course;
  department?: Department;
  onClose: () => void;
}

export default function PdfView({ type, application, course, department, onClose }: PdfViewProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto print:p-0 print:bg-white print:relative print:inset-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:rounded-none">
        
        {/* Modal Controls - Hidden during Printing */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2 text-indigo-600 font-semibold">
            <FileText className="w-5 h-5" />
            <span>{type === 'application' ? 'Application PDF Viewer' : 'Official Admission Letter'}</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Canvas */}
        <div className="p-8 md:p-12 overflow-y-auto flex-1 print:overflow-visible print:p-0">
          {type === 'application' ? (
            /* Application Summary Document Layout */
            <div className="border border-gray-200 p-8 rounded-lg space-y-8 bg-white text-gray-800 font-sans print:border-0 print:p-0">
              
              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-center pb-6 border-b-2 border-indigo-600 space-y-4 md:space-y-0">
                <div className="text-center md:text-left">
                  <h1 className="text-2xl font-bold tracking-tight text-gray-900">EVEREST COLLEGE</h1>
                  <p className="text-xs text-indigo-600 font-semibold tracking-widest mt-1">OF TECHNOLOGY & MANAGEMENT</p>
                  <p className="text-xs text-gray-500 mt-1">Sector 4, Campus Drive, WA | admissions@everest.edu</p>
                </div>
                <div className="text-center md:text-right">
                  <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider mb-2">
                    {application.status}
                  </span>
                  <p className="text-xs text-gray-500">Form ID: <strong className="font-mono text-gray-800">{application.id}</strong></p>
                  <p className="text-xs text-gray-500 mt-0.5">Submitted: {application.submittedAt ? new Date(application.submittedAt).toLocaleDateString() : 'N/A'}</p>
                </div>
              </div>

              {/* Course Applied */}
              <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-between border border-gray-100">
                <div>
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-bold block">Selected Program</span>
                  <strong className="text-indigo-900 text-base">{course?.name || 'N/A'}</strong>
                  <p className="text-xs text-gray-500 mt-0.5">Department: {department?.name || 'N/A'}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-bold block">Application Fee</span>
                  <strong className="text-emerald-700 text-base">{application.feePaid ? 'Paid - $1000' : 'Pending Payment'}</strong>
                  {application.paymentId && <p className="text-xs font-mono text-gray-400">TX: {application.paymentId}</p>}
                </div>
              </div>

              {/* Photo & Basic Details Row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 flex flex-col items-center md:items-start space-y-2">
                  <div className="w-32 h-40 border-2 border-gray-200 rounded-md overflow-hidden bg-gray-50">
                    {application.photoUrl ? (
                      <img src={application.photoUrl} alt="Passport photo" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-center p-2 text-xs text-gray-400">
                        No Photo Uploaded
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-gray-400">Applicant Photo</span>
                </div>

                <div className="md:col-span-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Full Name</span>
                    <p className="font-medium text-gray-900">{application.fullName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Contact Phone</span>
                    <p className="font-medium text-gray-900">{application.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Date of Birth</span>
                    <p className="font-medium text-gray-900">{application.dob || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Gender</span>
                    <p className="font-medium text-gray-900">{application.gender || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Guardian Name</span>
                    <p className="font-medium text-gray-900">{application.guardianName || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-400 font-semibold block">Guardian Phone</span>
                    <p className="font-medium text-gray-900">{application.guardianPhone || 'N/A'}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-gray-400 font-semibold block">Permanent Address</span>
                    <p className="font-medium text-gray-900">{application.address || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Academic Highlights */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest border-b border-gray-150 pb-2 flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Academic Transcripts & Board Results</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-gray-150 p-4 rounded-lg bg-gray-50/50">
                    <h4 className="text-xs font-bold text-indigo-900 mb-2 uppercase">High School Board (Grade 10)</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-400 block font-semibold">Board / Institution</span>
                        <span className="font-medium text-gray-800">{application.highSchoolBoard || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-semibold">Year of Passing</span>
                        <span className="font-medium text-gray-800">{application.highSchoolYear || 'N/A'}</span>
                      </div>
                      <div className="col-span-2 mt-2">
                        <span className="text-gray-400 block font-semibold">Percentage Achieved</span>
                        <span className="text-sm font-bold text-indigo-700">{application.highSchoolPercentage || '0'}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-150 p-4 rounded-lg bg-gray-50/50">
                    <h4 className="text-xs font-bold text-indigo-900 mb-2 uppercase">Senior Secondary Board (Grade 12)</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-400 block font-semibold">Board / Institution</span>
                        <span className="font-medium text-gray-800">{application.seniorSchoolBoard || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-semibold">Year of Passing</span>
                        <span className="font-medium text-gray-800">{application.seniorSchoolYear || 'N/A'}</span>
                      </div>
                      <div className="col-span-2 mt-2">
                        <span className="text-gray-400 block font-semibold">Percentage Achieved</span>
                        <span className="text-sm font-bold text-indigo-700">{application.seniorSchoolPercentage || '0'}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {application.entranceExamScore && (
                  <div className="mt-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-xs flex justify-between items-center">
                    <span className="text-indigo-900 font-semibold uppercase">National Entrance / SAT Score Assessment:</span>
                    <strong className="text-indigo-800 text-sm">{application.entranceExamScore} Points</strong>
                  </div>
                )}
              </div>

              {/* Signatures */}
              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="flex flex-col items-center space-y-2">
                  <div className="h-16 flex items-center justify-center">
                    {application.signatureUrl ? (
                      <img src={application.signatureUrl} alt="Student signature" className="max-h-full max-w-[150px] object-contain filter contrast-125" />
                    ) : (
                      <div className="text-gray-300 italic">Signature Pending</div>
                    )}
                  </div>
                  <div className="w-full border-t border-gray-300 pt-1 font-semibold text-gray-500">Applicant Signature</div>
                </div>
                <div className="flex flex-col items-center justify-end space-y-2">
                  <div className="h-16 flex items-center justify-center text-gray-300 italic font-mono text-[10px]">
                    VERIFIED SECURE ELECTRONICALLY
                  </div>
                  <div className="w-full border-t border-gray-300 pt-1 font-semibold text-gray-500">Registrar / Admissions Clerk</div>
                </div>
              </div>
            </div>
          ) : (
            /* Official College Admission Letter Layout */
            <div className="border-[8px] border-double border-indigo-900 p-10 rounded-lg space-y-8 bg-white text-gray-800 font-serif relative overflow-hidden print:border-0 print:p-0">
              
              {/* Premium watermark crest overlay for print */}
              <div className="absolute inset-0 opacity-5 flex items-center justify-center pointer-events-none">
                <Award className="w-96 h-96 text-indigo-900" />
              </div>

              {/* Crest Header */}
              <div className="text-center pb-6 border-b border-indigo-900/40 relative">
                <div className="flex justify-center mb-3">
                  <Award className="w-14 h-14 text-indigo-900" />
                </div>
                <h1 className="text-3xl font-extrabold tracking-wide text-indigo-950 font-serif">EVEREST COLLEGE</h1>
                <p className="text-xs tracking-[0.25em] text-indigo-800 font-bold uppercase mt-1">Office of the Admissions Registrar</p>
                <p className="text-xs text-gray-500 font-sans mt-2">Everest Academic Hills, Sector 4, WA | telephone: +1 (555) 123-4567</p>
              </div>

              {/* Date & Address */}
              <div className="space-y-4 text-sm font-sans">
                <div className="flex justify-between font-semibold">
                  <span>Ref: ECTM/ADM-2026/{application.id.toUpperCase().split('-')[1] || 'LET'}</span>
                  <span>Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                
                <div className="pt-2">
                  <p className="text-gray-500 font-semibold text-xs uppercase tracking-wider">To the Applicant,</p>
                  <p className="font-bold text-gray-900 text-base">{application.fullName}</p>
                  <p className="text-gray-600">{application.address}</p>
                  <p className="text-gray-600">Tel: {application.phone}</p>
                </div>
              </div>

              {/* Letter Body */}
              <div className="space-y-4 text-sm leading-relaxed text-gray-800">
                <h2 className="text-lg font-bold text-center text-indigo-950 underline decoration-indigo-800">
                  SUBJECT: PROVISIONAL OFFER OF ADMISSION - ACADEMIC YEAR 2026-2027
                </h2>
                
                <p>Dear <strong className="font-sans text-gray-900">{application.fullName}</strong>,</p>
                
                <p>
                  We are delighted to inform you that, following a comprehensive review of your academic accomplishments, board percentages, and entrance scores, the Board of Admission and Registrar of Everest College has approved your admission into the 
                  <strong className="text-indigo-950"> {course?.name || 'Academic Course'}</strong> under the <strong className="text-indigo-950">{department?.name || 'Engineering Faculty'}</strong>.
                </p>

                <p>
                  Everest College has long stood for academic innovation, elite mentoring networks, and a dynamic student culture. Your profile highlights a distinct record of scholastic excellence, which we are excited to see you expand and apply in our modern laboratories.
                </p>

                <p>
                  Please take note of the following enrollment compliance requirements to secure your seat:
                </p>

                <ul className="list-disc pl-6 space-y-2 font-sans text-xs bg-indigo-50/50 p-4 rounded-lg border border-indigo-100">
                  <li>
                    <strong>Submission of Original Transcripts:</strong> Please present your original physical marksheets and identity proofs for clerical matching on or before <strong>August 15, 2026</strong>.
                  </li>
                  <li>
                    <strong>Tuition Fee Installment:</strong> The payment of the initial annual tuition fee installment of <strong>${course?.annualFee?.toLocaleString() || '1,00,000'}</strong> must be completed to activate your official university enrollment number.
                  </li>
                  <li>
                    <strong>Commencement of Semester:</strong> Combined orientation programs and campus tours will begin on <strong>September 1, 2026</strong>.
                  </li>
                </ul>

                <p>
                  We congratulate you on your achievements and extend our warmest welcome into the Everest student family.
                </p>

                <p className="italic font-medium">Sincerely,</p>
              </div>

              {/* Signature Block */}
              <div className="pt-6 border-t border-indigo-900/10 flex flex-col md:flex-row justify-between items-center text-xs text-center font-sans space-y-6 md:space-y-0">
                <div className="flex flex-col items-center space-y-1">
                  <div className="h-10 flex items-center justify-center">
                    <ShieldCheck className="w-10 h-10 text-emerald-600" />
                  </div>
                  <strong className="text-gray-900">EduAdmission Verified Seal</strong>
                  <span className="text-gray-500">Board of Trustees</span>
                </div>

                <div className="flex flex-col items-center space-y-1">
                  <div className="font-serif italic font-semibold text-gray-800 text-sm h-10 flex items-end">
                    Dr. Sarah Jenkins
                  </div>
                  <strong className="text-gray-900">Dr. Sarah Jenkins</strong>
                  <span className="text-gray-500">Director of Admissions</span>
                </div>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
