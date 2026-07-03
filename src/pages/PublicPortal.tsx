/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Award, ShieldCheck, Users, Mail, Phone, MapPin, 
  GraduationCap, Calendar, ChevronDown, CheckCircle2, Trophy, 
  Building2, Image as ImageIcon, Star, HelpCircle, ArrowRight 
} from 'lucide-react';
import { Department, Course, Faculty, Announcement, Event, Testimonial } from '../types';

interface PublicPortalProps {
  onNavigate: (route: string) => void;
}

export default function PublicPortal({ onNavigate }: PublicPortalProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  
  // FAQ toggle state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Contact form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    // Fetch data from local Express APIs
    Promise.all([
      fetch('/api/departments').then(res => res.json()),
      fetch('/api/courses').then(res => res.json()),
      fetch('/api/faculty').then(res => res.json()),
      fetch('/api/announcements').then(res => res.json()),
      fetch('/api/contact-messages').then(res => {
        // Just general loading, seed-data testimonial trigger
      })
    ]).then(([deptsData, coursesData, facultyData, annData]) => {
      setDepartments(deptsData || []);
      setCourses(coursesData || []);
      setFaculty(facultyData || []);
      setAnnouncements(annData || []);
    }).catch(err => console.error('Failed to load public portal data:', err));

    // Fallback static datasets for visuals
    setEvents([
      { id: 'evt-1', title: 'Everest Open House & Lab Tour', description: 'Interact with research faculties and check out the robotics and AI smart labs.', date: 'July 15, 2026', time: '10:00 AM - 4:00 PM', location: 'Everest Campus Ground' },
      { id: 'evt-2', title: 'Admissions & Scholarships AMA', description: 'Live Q&A webinar with the Dean of Registrations answering fee, score, and form queries.', date: 'July 10, 2026', time: '4:00 PM - 5:30 PM', location: 'Everest Zoom Webinar Room' }
    ]);

    setTestimonials([
      { id: 'tst-1', name: 'Emily Watson', course: 'B.Tech Computer Science (Graduated 2025)', yearOfGraduation: 2025, feedback: 'The academic rigor, combined with the helpful guidance from the Admission Office and top tier computer labs, helped me land an elite software engineering job at Google.', rating: 5, photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100' },
      { id: 'tst-2', name: 'Rajesh Kumar', course: 'Master of Business Administration (Graduated 2024)', yearOfGraduation: 2024, feedback: 'The case-study heavy learning, entrepreneurship support, and outstanding placement networks at our business school was a life-transforming experience.', rating: 5, photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100' }
    ]);
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.subject || !contactForm.message) return;

    setIsSubmittingContact(true);
    try {
      const res = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      if (res.ok) {
        setContactSuccess(true);
        setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
        setTimeout(() => setContactSuccess(false), 5000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const FAQS = [
    { q: 'What is the last date to apply for admissions?', a: 'Online applications for the academic batch 2026-2027 are accepted until July 31st, 2026. However, it is recommended to apply early as seat limits are department-specific.' },
    { q: 'What are the eligibility scores for scholarships?', a: 'Our Merit Scholarships offer a 50% waiver on tuition fees. To qualify, you must achieve over 95% in Senior School (Grade 12) board examinations or score 1400+ on the SAT (or national equivalents).' },
    { q: 'Can I save my application form and submit it later?', a: 'Yes! Our student dashboard lets you register an account, fill details in chunks, and click "Save Draft." You can edit your draft at any point before clicking final submission.' },
    { q: 'What documents do I need to scan and upload?', a: 'You need to upload: (1) A clean passport-size photograph (2) Scanned image of your signatures (3) High School Grade 10 Marksheet (4) Senior Secondary Grade 12 Marksheet (5) National ID proof (Passport, driving license, or state card).' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Upper Announcement Banner */}
      <div className="bg-indigo-900 text-indigo-100 py-2.5 px-4 text-center text-xs font-semibold tracking-wide flex items-center justify-center space-x-2">
        <span className="bg-rose-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-full animate-pulse">Admissions Open</span>
        <span>Enrollment for Academic Session 2026-2027 is actively open. Apply before July 31, 2026!</span>
        <button 
          onClick={() => onNavigate('auth')} 
          className="underline hover:text-white font-bold ml-2 cursor-pointer flex items-center space-x-1"
        >
          <span>Apply Online Now</span>
          <ArrowRight className="w-3.5 h-3.5 inline-block" />
        </button>
      </div>

      {/* Main Navigation bar */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-gray-150 z-30 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-gray-900">EduAdmission</span>
              <span className="text-xs text-indigo-600 block font-bold tracking-widest leading-none">EVEREST CAMPUS</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-gray-600">
            <a href="#about" className="hover:text-indigo-600 transition-colors">About Us</a>
            <a href="#departments" className="hover:text-indigo-600 transition-colors">Departments</a>
            <a href="#courses" className="hover:text-indigo-600 transition-colors">Courses</a>
            <a href="#process" className="hover:text-indigo-600 transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-indigo-600 transition-colors">Testimonials</a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">FAQ</a>
            <a href="#contact" className="hover:text-indigo-600 transition-colors">Contact</a>
          </nav>

          <div className="flex items-center space-x-3">
            <button 
              onClick={() => onNavigate('auth')}
              className="px-4.5 py-2.5 text-sm font-semibold text-gray-700 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button 
              onClick={() => onNavigate('auth')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md cursor-pointer transition-all"
            >
              Register & Apply
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 text-white py-20 md:py-32 overflow-hidden">
        {/* Background decorative vector */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-yellow-300 via-indigo-500 to-indigo-950" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-center md:text-left">
            <span className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-800 text-indigo-200 text-xs font-semibold rounded-full uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              <span>Accredited A++ Academic Excellence</span>
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none">
              Design Your Future <br />
              At Everest College
            </h1>
            <p className="text-indigo-200 text-base md:text-lg max-w-lg leading-relaxed">
              Experience modular enterprise learning, global tech internship affiliations, and A++ accredited degree programs. Submit your application online under our simplified 3-step digital process.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row justify-center md:justify-start gap-4">
              <button 
                onClick={() => onNavigate('auth')}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-xl transition-all cursor-pointer flex items-center justify-center space-x-2 text-sm"
              >
                <span>Launch Application Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a 
                href="#courses"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 transition-all text-center text-sm"
              >
                Explore Degree Schemes
              </a>
            </div>
          </div>

          {/* Interactive Stat Hero Banner Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 shadow-2xl text-indigo-50 space-y-6">
            <h3 className="font-bold text-lg border-b border-white/10 pb-3 flex items-center space-x-2 text-yellow-300">
              <CheckCircle2 className="w-5 h-5 text-yellow-400" />
              <span>Institutional Highlights</span>
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider">Placement Rate</span>
                <p className="text-3xl font-extrabold text-white mt-1">98.2%</p>
                <p className="text-[10px] text-indigo-200">Across Computer & MBA disciplines</p>
              </div>
              <div>
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider">Active Recruiters</span>
                <p className="text-3xl font-extrabold text-white mt-1">120+</p>
                <p className="text-[10px] text-indigo-200">Google, Microsoft, Amazon, etc.</p>
              </div>
              <div>
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider">Faculty PhD Ratio</span>
                <p className="text-3xl font-extrabold text-white mt-1">94%</p>
                <p className="text-[10px] text-indigo-200">Leading global researchers</p>
              </div>
              <div>
                <span className="text-xs uppercase text-indigo-300 font-bold tracking-wider">Total Scholarships</span>
                <p className="text-3xl font-extrabold text-white mt-1">$2.5M+</p>
                <p className="text-[10px] text-indigo-200">Granted annually based on merit</p>
              </div>
            </div>

            <div className="bg-indigo-950/40 p-4 rounded-xl border border-white/5 space-y-2">
              <strong className="text-xs text-rose-300 uppercase tracking-widest block font-bold">Important Dates</strong>
              <div className="flex justify-between text-xs">
                <span>Application Gateways Close</span>
                <span className="font-bold text-white">July 31, 2026</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Merit Entrance Verification</span>
                <span className="font-bold text-white">August 10, 2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Everest Section */}
      <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest block">About Everest College</span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Fostering Innovation & Academic Integrity</h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            Founded with a mission to merge industry competency with technical excellence, Everest College has stood as a top tier educational hub for over three decades. Our alumni form leading startup nodes and research centers globally.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-8 border border-gray-150 shadow-xs hover:shadow-md transition-all space-y-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg">Elite Infrastructure</h3>
            <p className="text-gray-500 text-xs leading-relaxed">
              Experience interactive classroom lectures, immersive robotics studios, high-frequency antenna fields, and standard student activity cores.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-gray-150 shadow-xs hover:shadow-md transition-all space-y-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg">Affiliated Internships</h3>
            <p className="text-gray-500 text-xs leading-relaxed">
              We coordinate summer internship blocks and semester-long training opportunities directly in partnership with top software hubs and financial institutions.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 border border-gray-150 shadow-xs hover:shadow-md transition-all space-y-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 text-lg">A++ Accreditation</h3>
            <p className="text-gray-500 text-xs leading-relaxed">
              Accredited with highest ratings by national assessment councils, guaranteeing global acceptance of all degrees.
            </p>
          </div>
        </div>
      </section>

      {/* Departments Listing */}
      <section id="departments" className="py-16 bg-gray-100 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Academic Structure</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Our Core Departments</h2>
            <p className="text-gray-500 text-xs leading-relaxed">
              Each department is led by distinguished researchers who drive specialized training labs and peer-reviewed studies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {departments.map((dept) => (
              <div key={dept.id} className="bg-white rounded-xl p-5 border border-gray-200 shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md uppercase font-bold block w-fit">
                    {dept.code}
                  </span>
                  <h3 className="font-bold text-gray-900 text-sm mt-3">{dept.name}</h3>
                  <p className="text-gray-500 text-[11px] leading-relaxed mt-1">{dept.description}</p>
                </div>
                <div className="pt-3 border-t border-gray-100 text-[11px] text-gray-500">
                  <p>HOD: <strong className="text-gray-800">{dept.hodName}</strong></p>
                  <p className="mt-0.5">Est: <span className="font-semibold text-gray-700">{dept.establishedYear}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses & Eligibility Scheme Section */}
      <section id="courses" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Degree Schemes</span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Course Offerings & Eligibility</h2>
          <p className="text-gray-500 text-xs leading-relaxed">
            Select from undergraduate engineering specialties, business modules, or graduate engineering programs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course) => {
            const dept = departments.find(d => d.id === course.departmentId);
            return (
              <div key={course.id} className="bg-white rounded-2xl border border-gray-150 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-sm">
                      {course.code}
                    </span>
                    <span className="text-xs text-indigo-600 font-semibold">{course.durationYears} Years</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-snug">{course.name}</h3>
                    <p className="text-[10px] text-gray-400 uppercase mt-1">Department: {dept ? dept.name : 'General'}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 space-y-1">
                    <span className="text-[9px] text-gray-400 uppercase font-bold block">Eligibility Rules</span>
                    <p className="text-[11px] text-gray-600 leading-snug">{course.eligibility}</p>
                  </div>
                </div>

                <div className="bg-gray-50 px-6 py-4 border-t border-gray-150 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-[10px] text-gray-400 block uppercase font-bold leading-none">Annual Tuition</span>
                    <strong className="text-indigo-950 text-sm font-bold mt-1 block">${course.annualFee.toLocaleString()}</strong>
                  </div>
                  <button 
                    onClick={() => onNavigate('auth')}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-[11px] transition-colors cursor-pointer"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Online Application Procedure */}
      <section id="process" className="py-20 bg-indigo-950 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-widest block">How It Works</span>
            <h2 className="text-3xl font-extrabold tracking-tight">Our 3-Step Seamless Application Funnel</h2>
            <p className="text-indigo-200 text-xs">
              Say goodbye to long clerical queues and complex physical envelopes. Apply completely online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            
            {/* Step 1 */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4">
              <span className="w-10 h-10 bg-indigo-800 text-white flex items-center justify-center rounded-xl font-bold text-base border border-white/10 shadow-lg">
                1
              </span>
              <h3 className="font-bold text-lg text-white">Create Account & Register</h3>
              <p className="text-indigo-200 text-xs leading-relaxed">
                Register as a "Student" with your personal email ID. Access your secure, persistent admissions console from any device.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4">
              <span className="w-10 h-10 bg-indigo-800 text-white flex items-center justify-center rounded-xl font-bold text-base border border-white/10 shadow-lg">
                2
              </span>
              <h3 className="font-bold text-lg text-white">Complete Profile & Docs</h3>
              <p className="text-indigo-200 text-xs leading-relaxed">
                Input your high school scores, guardian contact details, and scan/upload your photo, signature and marksheets. Save drafts at any point.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-4">
              <span className="w-10 h-10 bg-indigo-800 text-white flex items-center justify-center rounded-xl font-bold text-base border border-white/10 shadow-lg">
                3
              </span>
              <h3 className="font-bold text-lg text-white">Pay Fee & Submit Form</h3>
              <p className="text-indigo-200 text-xs leading-relaxed">
                Process your $1,000 application fee online in our secure checkout frame and submit. Admissions officers will verify your files.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Campus Life & Facilities Showcase */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Campus Amenities</span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Immersive Campus Facilities</h2>
          <p className="text-gray-500 text-xs leading-relaxed">
            Our green educational campus is designed to support academic synergy, athletic progress, and high-quality focus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs">
            <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=400" alt="Central Library" className="w-full h-40 object-cover" />
            <div className="p-4 space-y-1">
              <h4 className="font-bold text-sm text-gray-900">Central Digital Library</h4>
              <p className="text-gray-500 text-[11px] leading-relaxed">Over 100,000 volumes, direct journal subscriptions, and 24/7 student reading pods.</p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs">
            <img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=400" alt="Supercomputing Smart Lab" className="w-full h-40 object-cover" />
            <div className="p-4 space-y-1">
              <h4 className="font-bold text-sm text-gray-900">Advanced AI Compute Lab</h4>
              <p className="text-gray-500 text-[11px] leading-relaxed">NVIDIA cluster access for graduate machine learning and algorithm testing.</p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs">
            <img src="https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=400" alt="Sports Arena" className="w-full h-40 object-cover" />
            <div className="p-4 space-y-1">
              <h4 className="font-bold text-sm text-gray-900">Comprehensive Sports Arena</h4>
              <p className="text-gray-500 text-[11px] leading-relaxed">Olympic-standard tracks, basketball courts, and full-time strength training hubs.</p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-xs">
            <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=400" alt="Secure Residence Hall" className="w-full h-40 object-cover" />
            <div className="p-4 space-y-1">
              <h4 className="font-bold text-sm text-gray-900">Resident Hostels</h4>
              <p className="text-gray-500 text-[11px] leading-relaxed">Secure, hygienic, and Wi-Fi enabled boarding chambers with clean dining halls.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Placement Records */}
      <section className="py-16 bg-gray-100 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Elite Network</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Our Career & Placement Records</h2>
            <p className="text-gray-500 text-xs">
              Meet the global giants who recruit directly from Everest engineering and management streams annually.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 text-center text-sm font-bold text-gray-400">
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>GOOGLE</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>MICROSOFT</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>AMAZON</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>META</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>STRIPE</span>
            </div>
            <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-center h-20 shadow-xs hover:text-indigo-600 transition-colors">
              <span>DELOITTE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Faculty Profiles Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Expert Instruction</span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Distinguished Research Faculty</h2>
          <p className="text-gray-500 text-xs">
            Learn directly from leaders, authors, and industry inventors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {faculty.slice(0, 4).map((f) => {
            const dept = departments.find(d => d.id === f.departmentId);
            return (
              <div key={f.id} className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-xs text-center p-6 space-y-4">
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto border-2 border-indigo-100 bg-gray-50">
                  <img src={f.photoUrl} alt={f.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-gray-900 leading-snug">{f.name}</h4>
                  <p className="text-[11px] text-indigo-600 font-medium mt-0.5">{f.designation}</p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{dept ? dept.code : 'Engineering'}</p>
                </div>
                <div className="pt-3 border-t border-gray-100 text-[10px] text-gray-500 space-y-0.5">
                  <p className="font-semibold">{f.qualification}</p>
                  <p className="font-mono text-indigo-900">{f.email}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-16 bg-gray-100 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Success Stories</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">What Our Alumni Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white p-8 rounded-2xl border border-gray-150 shadow-xs space-y-5 flex flex-col justify-between">
                <p className="text-gray-600 italic text-xs leading-relaxed">
                  "{t.feedback}"
                </p>
                <div className="flex items-center space-x-3 pt-4 border-t border-gray-100">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-50">
                    <img src={t.photoUrl} alt={t.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-gray-900 leading-none">{t.name}</h4>
                    <span className="text-[10px] text-gray-400 mt-1 block leading-none">{t.course}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="py-20 max-w-3xl mx-auto px-4 space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Clear Answers</span>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full px-6 py-4.5 text-left flex items-center justify-between font-semibold text-gray-950 text-sm hover:bg-gray-50 cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5 pt-1 text-xs text-gray-500 leading-relaxed border-t border-gray-100 bg-gray-50/30">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Live Inquiry & Contact Section */}
      <section id="contact" className="py-16 bg-gray-100 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div className="space-y-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Have Questions?</span>
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Get in Touch with Admissions</h2>
            <p className="text-gray-500 text-xs leading-relaxed">
              Our admissions team responds to high-school transcripts evaluation, eligibility certificates, and payment queries within 24 hours. Submit your request or visit our desk directly.
            </p>

            <div className="space-y-4 pt-4 text-xs text-gray-600">
              <div className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-gray-900 block font-semibold">Everest Campus Hills</strong>
                  <span>Main Academic Block, Sector 4, WA 98101</span>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-gray-900 block font-semibold">Admissions Hotline</strong>
                  <span className="font-mono">+1 (555) 123-4567 (Mon-Fri, 9am - 5pm)</span>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-gray-900 block font-semibold">Official Email Inbox</strong>
                  <span className="font-mono">admissions@everest.edu | help@everest.edu</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900 text-lg border-b border-gray-100 pb-3">Submit Instant Inquiry</h3>
            
            {contactSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-3 text-emerald-800 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold block">Inquiry Submitted Successfully!</strong>
                  <span>Our Admission Officer will evaluate your query and reply to your email address within 24 business hours.</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Jane Doe"
                      className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="jane@doe.com"
                      className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Phone (Optional)</label>
                    <input
                      type="text"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Inquiry Subject</label>
                    <input
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      placeholder="e.g. Scholarship Application"
                      className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Inquiry Message</label>
                  <textarea
                    required
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Provide details about your query here..."
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingContact}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  {isSubmittingContact ? 'Submitting query...' : 'Submit Admission Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-indigo-950 text-white/80 py-12 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-bold text-white tracking-wider text-sm">EduAdmission</span>
            </div>
            <p className="text-[11px] text-indigo-200 leading-relaxed">
              Accredited Everest College of Technology & Management. Elevating professional knowledge and technical leadership since 1995.
            </p>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Admissions Guides</h4>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#courses" className="hover:text-indigo-300">Degree Curriculums</a></li>
              <li><a href="#process" className="hover:text-indigo-300">Online Submission Funnel</a></li>
              <li><a href="#about" className="hover:text-indigo-300">Scholarship Guidelines</a></li>
              <li><a href="#faq" className="hover:text-indigo-300">Frequently Answered Queries</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Core Departments</h4>
            <ul className="space-y-2 text-[11px]">
              <li><span className="hover:text-indigo-300">Computer Science</span></li>
              <li><span className="hover:text-indigo-300">Electronics & Wireless Comm</span></li>
              <li><span className="hover:text-indigo-300">Mechanical & Robotics Lab</span></li>
              <li><span className="hover:text-indigo-300">Business Administration School</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Compliance & Security</h4>
            <p className="text-[11px] leading-relaxed text-indigo-200">
              This portal utilizes TLS-encrypted REST APIs, verified electronic registry, role-based controls, and sandbox transaction tracking.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-white/10 text-center text-[10px] text-indigo-300">
          <p>© 2026 Everest College of Technology and Management. All Rights Reserved. Designed for Online Enrollment Registrars.</p>
        </div>
      </footer>

    </div>
  );
}
