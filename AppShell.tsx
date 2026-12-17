import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Scan,
  Search,
  Settings,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useZevora } from '../context/ZevoraContext';
import { NavSection, UserRole } from '../types/zevora';
import { ZevoraLogo } from './ZevoraLogo';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['admin', 'doctor', 'patient'] },
  { id: 'patients', label: 'Patients', icon: Users, roles: ['admin', 'doctor'] },
  { id: 'doctors', label: 'Doctors', icon: Stethoscope, roles: ['admin', 'doctor', 'patient'] },
  { id: 'medical-history', label: 'Medical History', icon: History, roles: ['admin', 'doctor', 'patient'] },
  { id: 'visits', label: 'Visits', icon: CalendarClock, roles: ['admin', 'doctor', 'patient'] },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText, roles: ['admin', 'doctor', 'patient'] },
  { id: 'lab-reports', label: 'Laboratory Reports', icon: FileSpreadsheet, roles: ['admin', 'doctor', 'patient'] },
  { id: 'medical-imaging', label: 'Medical Imaging', icon: Scan, roles: ['admin', 'doctor', 'patient'] },
  { id: 'documents', label: 'Documents', icon: FolderOpen, roles: ['admin', 'doctor', 'patient'] },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, roles: ['admin', 'doctor'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin', 'doctor', 'patient'] },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    session,
    activeSection,
    setActiveSection,
    openPatientProfile,
    loginAsDemo,
    logout,
    visiblePatients,
    doctors,
    visibleVisits,
    visiblePrescriptions,
    visibleLabReports,
    visibleImaging,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useZevora();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const roleNavItems = useMemo(() => {
    if (!session) return [];
    return NAV_ITEMS.filter((item) => item.roles.includes(session.role));
  }, [session]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Global Smart Search Results across Patients, Doctors, Visits, Prescriptions, Lab Reports, Imaging
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      id: string;
      title: string;
      subtitle: string;
      category: string;
      onSelect: () => void;
    }> = [];

    visiblePatients.forEach((p) => {
      if (
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      ) {
        results.push({
          id: `p-${p.id}`,
          title: `${p.fullName} (${p.id})`,
          subtitle: `${p.age}y · ${p.gender} · ${p.bloodGroup} · ${p.city}`,
          category: 'Patient',
          onSelect: () => {
            if (session?.role === 'patient') {
              setActiveSection('overview');
            } else {
              openPatientProfile(p.id);
            }
          },
        });
      }
    });

    doctors.forEach((d) => {
      if (
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q)
      ) {
        results.push({
          id: `d-${d.id}`,
          title: d.name,
          subtitle: `${d.specialty} · ${d.hospital}`,
          category: 'Doctor',
          onSelect: () => setActiveSection('doctors'),
        });
      }
    });

    visibleImaging.forEach((img) => {
      if (
        img.studyTitle.toLowerCase().includes(q) ||
        img.modality.toLowerCase().includes(q) ||
        img.bodyRegion.toLowerCase().includes(q) ||
        img.id.toLowerCase().includes(q)
      ) {
        const pat = visiblePatients.find((p) => p.id === img.patientId);
        results.push({
          id: `i-${img.id}`,
          title: `${img.studyTitle} (${img.id})`,
          subtitle: `${pat?.fullName || img.patientId} · ${img.modality} · ${img.scanDate}`,
          category: 'Imaging',
          onSelect: () => setActiveSection('medical-imaging'),
        });
      }
    });

    visiblePrescriptions.forEach((rx) => {
      if (
        rx.id.toLowerCase().includes(q) ||
        rx.diagnosis.toLowerCase().includes(q) ||
        rx.medications.some((m) => m.name.toLowerCase().includes(q))
      ) {
        const pat = visiblePatients.find((p) => p.id === rx.patientId);
        results.push({
          id: `rx-${rx.id}`,
          title: `${rx.id} · ${rx.diagnosis}`,
          subtitle: `${pat?.fullName || rx.patientId} · ${rx.medications.map((m) => m.name).join(', ')}`,
          category: 'Prescription',
          onSelect: () => setActiveSection('prescriptions'),
        });
      }
    });

    visibleLabReports.forEach((lab) => {
      if (
        lab.testName.toLowerCase().includes(q) ||
        lab.id.toLowerCase().includes(q)
      ) {
        const pat = visiblePatients.find((p) => p.id === lab.patientId);
        results.push({
          id: `lab-${lab.id}`,
          title: `${lab.testName} (${lab.id})`,
          subtitle: `${pat?.fullName || lab.patientId} · ${lab.testDate} · ${lab.overallStatus}`,
          category: 'Lab Report',
          onSelect: () => setActiveSection('lab-reports'),
        });
      }
    });

    visibleVisits.forEach((v) => {
      if (
        v.diagnosis.toLowerCase().includes(q) ||
        v.chiefComplaint.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q)
      ) {
        const pat = visiblePatients.find((p) => p.id === v.patientId);
        results.push({
          id: `v-${v.id}`,
          title: `${v.diagnosis}`,
          subtitle: `${pat?.fullName || v.patientId} · ${v.visitDate} · ${v.visitType}`,
          category: 'Medical Record',
          onSelect: () => setActiveSection('visits'),
        });
      }
    });

    return results.slice(0, 10);
  }, [
    searchQuery,
    visiblePatients,
    doctors,
    visibleImaging,
    visiblePrescriptions,
    visibleLabReports,
    visibleVisits,
    session?.role,
    openPatientProfile,
    setActiveSection,
  ]);

  if (!session) return null;

  const roleLabel =
    session.role === 'admin'
      ? 'Administrator Portal'
      : session.role === 'doctor'
      ? 'Doctor Portal'
      : 'Patient Portal';

  const SidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-white border-r border-[#E5E2DA]">
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5E2DA]">
        <button
          onClick={() => {
            setActiveSection('overview');
            if (isMobile) setMobileOpen(false);
          }}
          className="flex items-center cursor-pointer"
          aria-label="ZEVORA Home"
        >
          <ZevoraLogo size="sm" collapsed={!isMobile && collapsed} />
        </button>

        {!isMobile ? (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[#6E7470] hover:text-[#1C1F1D] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        ) : (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-[#6E7470] hover:text-[#1C1F1D] cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {roleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                if (isMobile) setMobileOpen(false);
              }}
              title={!isMobile && collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#EFF4F0] text-[#2F4D3D] border border-[#D4E0D8]'
                  : 'text-[#4A504C] hover:bg-[#FAF9F5] hover:text-[#1C1F1D] border border-transparent'
              } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#4B6B5A]' : 'text-[#6E7470]'
                }`}
              />
              {(isMobile || !collapsed) && (
                <span className="truncate">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Bottom Mode Footer */}
      <div className="p-3 border-t border-[#E5E2DA] space-y-2">
        {(isMobile || !collapsed) && (
          <div className="px-2.5 py-2 rounded-lg bg-[#FAF9F5] border border-[#E5E2DA] text-[11px] text-[#6E7470] leading-snug">
            <div className="font-medium text-[#1C1F1D] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-[#4B6B5A]" />
              Local Demo Mode
            </div>
            <div className="mt-0.5">Browser-persisted fictional data</div>
          </div>
        )}
        <button
          onClick={logout}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#4A504C] hover:bg-[#FAF9F5] hover:text-[#1C1F1D] transition-colors cursor-pointer ${
            !isMobile && collapsed ? 'justify-center px-2' : ''
          }`}
          title="Sign Out"
        >
          <LogOut className="w-4 h-4 text-[#6E7470] shrink-0" />
          {(isMobile || !collapsed) && <span>Switch / Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F5] text-[#1C1F1D]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        } no-print`}
      >
        <div className="sticky top-0 h-screen">{SidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {SidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E5E2DA] px-4 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg text-[#4A504C] hover:bg-[#FAF9F5] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Smart Search */}
            <div ref={searchRef} className="relative flex-1 max-w-md">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#6E7470] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search patient ID, name, doctor, scan, lab, Rx..."
                  className="w-full pl-9 pr-8 py-2 text-sm bg-[#FAF9F5] border border-[#E5E2DA] rounded-lg focus:outline-none focus:border-[#4B6B5A] placeholder:text-[#8A908C]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 text-[#6E7470] hover:text-[#1C1F1D] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white border border-[#E5E2DA] rounded-xl shadow-lg overflow-hidden z-40 max-h-96 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-[#6E7470]">
                      No matching clinical records found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#F1EFE9]">
                      {searchResults.map((res) => (
                        <button
                          key={res.id}
                          onClick={() => {
                            res.onSelect();
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-[#FAF9F5] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#1C1F1D] truncate">
                              {res.title}
                            </div>
                            <div className="text-xs text-[#6E7470] truncate">
                              {res.subtitle}
                            </div>
                          </div>
                          <span className="text-[11px] font-mono text-[#4B6B5A] shrink-0">
                            {res.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: Role Indicator, Notifications, Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline-block text-xs font-medium text-[#4B6B5A] whitespace-nowrap">
              {roleLabel}
            </span>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg text-[#4A504C] hover:bg-[#FAF9F5] border border-transparent hover:border-[#E5E2DA] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#4B6B5A] text-white text-[10px] font-mono flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E2DA] rounded-xl shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#E5E2DA] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1C1F1D]">
                      Clinical Notifications
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-[#4B6B5A] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-[#F1EFE9] max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setActiveSection(n.targetSection);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-[#FAF9F5] transition-colors cursor-pointer ${
                          !n.read ? 'bg-[#FAF9F5]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1C1F1D]">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-[#6E7470] shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-[#4A504C] mt-1 leading-snug">
                          {n.message}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile & Quick Demo Switcher */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileMenuOpen((o) => !o)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-[#E5E2DA] hover:bg-[#FAF9F5] transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-md bg-[#4B6B5A] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                  {session.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="hidden sm:block text-left min-w-0 max-w-[140px]">
                  <div className="text-xs font-semibold text-[#1C1F1D] truncate">
                    {session.name}
                  </div>
                  <div className="text-[11px] text-[#6E7470] truncate capitalize">
                    {session.role}
                  </div>
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E2DA] rounded-xl shadow-lg overflow-hidden z-40 py-1.5">
                  <div className="px-4 py-2 border-b border-[#F1EFE9]">
                    <div className="text-xs font-semibold text-[#1C1F1D]">
                      {session.name}
                    </div>
                    <div className="text-[11px] text-[#6E7470]">{session.title}</div>
                  </div>
                  <div className="px-3 py-1.5 text-[11px] font-medium text-[#6E7470]">
                    Switch Demo Portal
                  </div>
                  <button
                    onClick={() => {
                      loginAsDemo('admin');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-[#FAF9F5] text-[#1C1F1D] cursor-pointer"
                  >
                    Administrator Portal
                  </button>
                  <button
                    onClick={() => {
                      loginAsDemo('doctor', 'DOC-01');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-[#FAF9F5] text-[#1C1F1D] cursor-pointer"
                  >
                    Doctor Portal (Dr. Ayesha Siddiqui)
                  </button>
                  <button
                    onClick={() => {
                      loginAsDemo('patient', 'ZEV-1001');
                      setProfileMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-[#FAF9F5] text-[#1C1F1D] cursor-pointer"
                  >
                    Patient Portal (Ahmed Khan · ZEV-1001)
                  </button>
                  <div className="border-t border-[#F1EFE9] mt-1 pt-1">
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Return to Login Screen
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
