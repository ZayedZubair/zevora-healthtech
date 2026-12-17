import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  ShieldCheck,
  Stethoscope,
  User,
  UserCog,
} from 'lucide-react';
import { useZevora } from '../context/ZevoraContext';
import { UserRole } from '../types/zevora';
import { ZevoraLogo } from './ZevoraLogo';

export const LoginPage: React.FC = () => {
  const { doctors, allPatients, loginAsDemo, loginWithCredentials } = useZevora();

  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('admin@zevora.demo');
  const [password, setPassword] = useState('zevora-demo-access');
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?.id || 'DOC-01');
  const [selectedPatientId, setSelectedPatientId] = useState(allPatients[0]?.id || 'ZEV-1001');
  const [error, setError] = useState('');

  const handleRoleTab = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    if (role === 'admin') setEmail('admin@zevora.demo');
    if (role === 'doctor') setEmail(doctors[0]?.email || 'ayesha.siddiqui@zevora.demo');
    if (role === 'patient') setEmail(allPatients[0]?.email || 'ahmed.khan@demo.zevora');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your portal email/ID and access password.');
      return;
    }
    loginWithCredentials(selectedRole, email);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-[#1C1F1D] flex flex-col">
      {/* Subtle Top Strip */}
      <header className="border-b border-[#E5E2DA] bg-white/80 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <ZevoraLogo size="md" />
          <div className="text-xs text-[#6E7470] font-mono hidden sm:block">
            Local Demonstration Environment · Fictional Clinical Data
          </div>
        </div>
      </header>

      {/* Main Split Presentation */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left: Editorial Brand Thesis & Instant Portal Exploration */}
        <section className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-mono tracking-wide text-[#4B6B5A]">
              SMART DIGITAL HEALTH RECORD MANAGEMENT PLATFORM
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1F1D] leading-[1.12] max-w-2xl">
              Your complete medical history, organized in one place.
            </h1>
            <p className="text-base text-[#4A504C] max-w-xl leading-relaxed">
              ZEVORA unifies outpatient consultations, CT/MRI/X-ray diagnostic imaging, laboratory panels, e-prescriptions, and patient-consented document archives across three dedicated portals.
            </p>
          </div>

          {/* One-Click Demo Portal Cards */}
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#6E7470]">
              Instant Demonstration Access — Select a Portal Experience
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Admin Demo */}
              <div className="bg-white border border-[#E5E2DA] rounded-xl p-5 flex flex-col justify-between hover:border-[#4B6B5A]/60 transition-colors">
                <div>
                  <div className="w-9 h-9 rounded-lg bg-[#EFF4F0] text-[#4B6B5A] flex items-center justify-center mb-3">
                    <UserCog className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-[#1C1F1D]">
                    Administrator Portal
                  </h2>
                  <p className="text-xs text-[#6E7470] mt-1 leading-relaxed">
                    Full network oversight, patient registry, clinical analytics, imaging archive, and audit logs.
                  </p>
                </div>
                <button
                  onClick={() => loginAsDemo('admin')}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#4B6B5A] hover:bg-[#3D584A] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enter Admin Demo <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Doctor Demo */}
              <div className="bg-white border border-[#E5E2DA] rounded-xl p-5 flex flex-col justify-between hover:border-[#4B6B5A]/60 transition-colors">
                <div>
                  <div className="w-9 h-9 rounded-lg bg-[#EFF4F0] text-[#4B6B5A] flex items-center justify-center mb-3">
                    <Stethoscope className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-[#1C1F1D]">
                    Doctor Portal
                  </h2>
                  <p className="text-xs text-[#6E7470] mt-1 leading-relaxed">
                    Assigned & consented patients, consultation notes, DICOM review, Rx builder, and lab uploads.
                  </p>
                  <select
                    aria-label="Select demo doctor"
                    value={selectedDoctorId}
                    onChange={(e) => setSelectedDoctorId(e.target.value)}
                    className="mt-3 w-full text-xs bg-[#FAF9F5] border border-[#E5E2DA] rounded-md px-2 py-1.5 text-[#1C1F1D]"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => loginAsDemo('doctor', selectedDoctorId)}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#1C1F1D] hover:bg-[#323634] text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enter Doctor Demo <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Patient Demo */}
              <div className="bg-white border border-[#E5E2DA] rounded-xl p-5 flex flex-col justify-between hover:border-[#4B6B5A]/60 transition-colors">
                <div>
                  <div className="w-9 h-9 rounded-lg bg-[#EFF4F0] text-[#4B6B5A] flex items-center justify-center mb-3">
                    <User className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-semibold text-[#1C1F1D]">
                    Patient Portal
                  </h2>
                  <p className="text-xs text-[#6E7470] mt-1 leading-relaxed">
                    Personal medical timeline, scan previews, prescriptions, lab results, and sharing consent.
                  </p>
                  <select
                    aria-label="Select demo patient"
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                    className="mt-3 w-full text-xs bg-[#FAF9F5] border border-[#E5E2DA] rounded-md px-2 py-1.5 text-[#1C1F1D]"
                  >
                    {allPatients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} ({p.id})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={() => loginAsDemo('patient', selectedPatientId)}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#4B6B5A] text-[#4B6B5A] hover:bg-[#EFF4F0] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enter Patient Demo <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#6E7470] max-w-xl pt-2">
            <ShieldCheck className="w-4 h-4 text-[#4B6B5A] shrink-0 mt-0.5" />
            <span>
              All patient records, lab panels, prescriptions, and CT/MRI/X-ray/ultrasound images in this showcase are fictional demonstration data stored locally in your browser.
            </span>
          </div>
        </section>

        {/* Right: Role-Based Sign-In Card */}
        <section className="lg:col-span-5">
          <div className="bg-white border border-[#E5E2DA] rounded-xl p-7 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E5E2DA]">
              <div>
                <h2 className="text-lg font-semibold text-[#1C1F1D]">
                  Role-Based Sign In
                </h2>
                <p className="text-xs text-[#6E7470] mt-0.5">
                  Authenticate into your ZEVORA workspace
                </p>
              </div>
              <Lock className="w-4 h-4 text-[#6E7470]" />
            </div>

            {/* Role Segmented Switch */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1EFE9] rounded-lg mt-5">
              {(['admin', 'doctor', 'patient'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleTab(role)}
                  className={`py-2 px-3 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    selectedRole === role
                      ? 'bg-white text-[#1C1F1D] shadow-xs'
                      : 'text-[#6E7470] hover:text-[#1C1F1D]'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4A504C] mb-1.5">
                  {selectedRole === 'patient'
                    ? 'Patient Email or ID (e.g. ZEV-1001)'
                    : 'Institutional Email'}
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F5] border border-[#E5E2DA] rounded-lg focus:outline-none focus:border-[#4B6B5A]"
                  placeholder="Enter email or ID"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A504C] mb-1.5">
                  Access Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F5] border border-[#E5E2DA] rounded-lg focus:outline-none focus:border-[#4B6B5A]"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium rounded-lg bg-[#4B6B5A] hover:bg-[#3D584A] text-white transition-colors cursor-pointer"
              >
                Sign In as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E5E2DA] text-xs text-[#6E7470] space-y-1.5">
              <div className="font-medium text-[#4A504C]">Demo Credentials Tip:</div>
              <div className="font-mono text-[11px]">
                Admin: admin@zevora.demo · Doctor: ayesha.siddiqui@zevora.demo
              </div>
              <div className="font-mono text-[11px]">
                Patient: ZEV-1001 or ahmed.khan@demo.zevora
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
