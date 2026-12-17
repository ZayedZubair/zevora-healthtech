/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ZevoraProvider, useZevora } from './context/ZevoraContext';
import { LoginPage } from './components/LoginPage';
import { AppShell } from './components/AppShell';
import { OverviewPage } from './pages/OverviewPage';
import { PatientsPage } from './pages/PatientsPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { MedicalHistoryPage } from './pages/MedicalHistoryPage';
import { VisitsPage } from './pages/VisitsPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { LabReportsPage } from './pages/LabReportsPage';
import { MedicalImagingPage } from './pages/MedicalImagingPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

const ZevoraWorkspace: React.FC = () => {
  const { session, activeSection } = useZevora();

  if (!session) {
    return <LoginPage />;
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewPage />;
      case 'patients':
        return session.role === 'patient' ? <OverviewPage /> : <PatientsPage />;
      case 'doctors':
        return <DoctorsPage />;
      case 'medical-history':
        return <MedicalHistoryPage />;
      case 'visits':
        return <VisitsPage />;
      case 'prescriptions':
        return <PrescriptionsPage />;
      case 'lab-reports':
        return <LabReportsPage />;
      case 'medical-imaging':
        return <MedicalImagingPage />;
      case 'documents':
        return <DocumentsPage />;
      case 'analytics':
        return session.role === 'patient' ? <OverviewPage /> : <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewPage />;
    }
  };

  return <AppShell>{renderSection()}</AppShell>;
};

export default function App() {
  return (
    <ZevoraProvider>
      <ZevoraWorkspace />
    </ZevoraProvider>
  );
}
