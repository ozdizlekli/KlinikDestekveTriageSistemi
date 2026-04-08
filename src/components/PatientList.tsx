import React from 'react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { api, Patient } from '../utils/api';
import { UserPlus, Search, User, Calendar, FileText } from 'lucide-react';

interface PatientListProps {
  accessToken: string;
  onSelectPatient: (patientId: string) => void;
}

export function PatientList({ accessToken, onSelectPatient }: PatientListProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // New patient form
  const [newPatient, setNewPatient] = useState({
    name: '',
    tc_kimlik: '',
    age: '',
    gender: '',
    notes: ''
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async (search?: string) => {
    try {
      setLoading(true);
      const response = await api.getPatients(accessToken, search);
      setPatients(response.patients || []);
      setError('');
    } catch (err: any) {
      setError(err.message);
      console.error('Load patients error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadPatients(searchQuery);
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const response = await api.createPatient(accessToken, {
        name: newPatient.name,
        tc_kimlik: newPatient.tc_kimlik,
        age: newPatient.age ? parseInt(newPatient.age) : undefined,
        gender: newPatient.gender || undefined,
        notes: newPatient.notes || undefined
      });

      setShowAddDialog(false);
      setNewPatient({ name: '', tc_kimlik: '', age: '', gender: '', notes: '' });
      loadPatients();
    } catch (err: any) {
      setError(err.message);
      console.error('Add patient error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short' }).format(date);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Hasta Yönetimi</CardTitle>
              <CardDescription>
                Hastaları görüntüleyin, arayın ve yeni hasta ekleyin
              </CardDescription>
            </div>
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Yeni Hasta Ekle
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Yeni Hasta Oluştur</DialogTitle>
                  <DialogDescription>
                    Hasta bilgilerini girin
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddPatient}>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Ad Soyad *</Label>
                      <Input
                        id="name"
                        value={newPatient.name}
                        onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                        placeholder="Ahmet Yılmaz"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tc_kimlik">TC Kimlik No *</Label>
                      <Input
                        id="tc_kimlik"
                        value={newPatient.tc_kimlik}
                        onChange={(e) => setNewPatient({ ...newPatient, tc_kimlik: e.target.value })}
                        placeholder="12345678901"
                        maxLength={11}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="age">Yaş</Label>
                        <Input
                          id="age"
                          type="number"
                          value={newPatient.age}
                          onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                          placeholder="45"
                          min="0"
                          max="150"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="gender">Cinsiyet</Label>
                        <select
                          id="gender"
                          value={newPatient.gender}
                          onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="">Seçiniz</option>
                          <option value="Erkek">Erkek</option>
                          <option value="Kadın">Kadın</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="notes">Notlar</Label>
                      <Input
                        id="notes"
                        value={newPatient.notes}
                        onChange={(e) => setNewPatient({ ...newPatient, notes: e.target.value })}
                        placeholder="Ek bilgiler..."
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                      İptal
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Yükleniyor...' : 'Hasta Oluştur'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex gap-2 mb-6">
            <div className="flex-1">
              <Input
                placeholder="İsim veya TC Kimlik ile ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} className="gap-2">
              <Search className="w-4 h-4" />
              Ara
            </Button>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Hastalar yükleniyor...</p>
            </div>
          ) : patients.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Hasta bulunamadı</p>
              <p className="text-sm">Yeni hasta eklemek için yukarıdaki butona tıklayın</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients.map((patient) => (
                <Card 
                  key={patient.id} 
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onSelectPatient(patient.id)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{patient.name}</CardTitle>
                        <CardDescription className="mt-1">
                          TC: {patient.tc_kimlik}
                        </CardDescription>
                      </div>
                      <User className="w-8 h-8 text-gray-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      {patient.age && (
                        <p className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          {patient.age} yaşında
                        </p>
                      )}
                      {patient.gender && (
                        <p className="text-gray-600">{patient.gender}</p>
                      )}
                      <p className="text-gray-500 text-xs">
                        Kayıt: {formatDate(patient.created_at)}
                      </p>
                    </div>
                    <Button variant="outline" className="w-full mt-4 gap-2" size="sm">
                      <FileText className="w-4 h-4" />
                      Vakaları Görüntüle
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}