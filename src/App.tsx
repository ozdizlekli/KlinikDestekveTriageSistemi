import { useEffect, useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { Dashboard } from './components/Dashboard';
import { PatientList } from './components/PatientList';
import { PatientDetail } from './components/PatientDetail';
import { CaseReview } from './components/CaseReview';
import { Button } from './components/ui/button';
import { createClient } from './utils/supabase/client';
import { preloadModel } from './utils/model';
import { 
  LayoutDashboard, 
  Users, 
  LogOut, 
  Activity,
  Menu,
  X
} from 'lucide-react';

type View = 'dashboard' | 'patients' | 'patient-detail' | 'case-review';

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const supabase = createClient();

  // Check for existing session on mount
  useEffect(() => {
    checkSession();
    // Preload TensorFlow.js model in background (optional - will fail silently if not configured)
    preloadModel();
  }, []);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setAccessToken(session.access_token);
      setUserName(session.user.user_metadata?.name || 'Doktor');
    }
  };

  const handleLoginSuccess = (token: string, name: string) => {
    setAccessToken(token);
    setUserName(name);
    setCurrentView('dashboard');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
    setUserName('');
    setCurrentView('dashboard');
  };

  const handleViewCase = (caseId: string) => {
    setSelectedCaseId(caseId);
    setCurrentView('case-review');
    setMobileMenuOpen(false);
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentView('patient-detail');
    setMobileMenuOpen(false);
  };

  const handleBackFromPatientDetail = () => {
    setSelectedPatientId(null);
    setCurrentView('patients');
  };

  const handleBackFromCaseReview = () => {
    setSelectedCaseId(null);
    setCurrentView('dashboard');
  };

  const handleDecisionMade = () => {
    // Refresh dashboard after decision is made
    setCurrentView('dashboard');
    setSelectedCaseId(null);
  };

  // If not logged in, show login page
  if (!accessToken) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-blue-900">Göğüs Röntgeni AI Sistemi</h1>
                <p className="text-xs text-gray-500">Klinik Destek ve Triage</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <p className="text-sm">{userName}</p>
                <p className="text-xs text-gray-500">Doktor</p>
              </div>
              <Button variant="outline" onClick={handleLogout} className="gap-2">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Çıkış</span>
              </Button>
              <Button
                variant="ghost"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-white">
            <div className="px-4 py-4 space-y-2">
              <Button
                variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                onClick={() => {
                  setCurrentView('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Triage Panosu
              </Button>
              <Button
                variant={currentView === 'patients' ? 'default' : 'ghost'}
                onClick={() => {
                  setCurrentView('patients');
                  setMobileMenuOpen(false);
                }}
                className="w-full justify-start gap-2"
              >
                <Users className="w-4 h-4" />
                Hasta Yönetimi
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Sidebar - Desktop Only */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="bg-white rounded-lg border p-4 sticky top-24">
              <nav className="space-y-2">
                <Button
                  variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                  onClick={() => setCurrentView('dashboard')}
                  className="w-full justify-start gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Triage Panosu
                </Button>
                <Button
                  variant={currentView === 'patients' || currentView === 'patient-detail' ? 'default' : 'ghost'}
                  onClick={() => setCurrentView('patients')}
                  className="w-full justify-start gap-2"
                >
                  <Users className="w-4 h-4" />
                  Hasta Yönetimi
                </Button>
              </nav>

              <div className="mt-6 pt-6 border-t">
                <div className="text-sm text-gray-600 space-y-1">
                  <p>14 Patoloji Tespiti</p>
                  <p className="text-xs text-gray-500">
                    AI destekli göğüs röntgeni analizi
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {currentView === 'dashboard' && (
              <Dashboard
                accessToken={accessToken}
                onViewCase={handleViewCase}
              />
            )}
            
            {currentView === 'patients' && (
              <PatientList
                accessToken={accessToken}
                onSelectPatient={handleSelectPatient}
              />
            )}
            
            {currentView === 'patient-detail' && selectedPatientId && (
              <PatientDetail
                accessToken={accessToken}
                patientId={selectedPatientId}
                onBack={handleBackFromPatientDetail}
                onViewCase={handleViewCase}
              />
            )}
            
            {currentView === 'case-review' && selectedCaseId && (
              <CaseReview
                accessToken={accessToken}
                caseId={selectedCaseId}
                onBack={handleBackFromCaseReview}
                onDecisionMade={handleDecisionMade}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}