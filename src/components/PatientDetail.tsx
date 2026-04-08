import React from 'react';
import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { api, Patient, Case } from '../utils/api';
import { analyzeXRay, calculateRiskLevel } from '../utils/model';
import { ArrowLeft, Upload, User, Calendar, FileText, Image as ImageIcon, AlertTriangle, Brain } from 'lucide-react';

interface PatientDetailProps {
  accessToken: string;
  patientId: string;
  onBack: () => void;
  onViewCase: (caseId: string) => void;
}

export function PatientDetail({ accessToken, patientId, onBack, onViewCase }: PatientDetailProps) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPatientData();
  }, [patientId]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const response = await api.getPatient(accessToken, patientId);
      setPatient(response.patient);
      setCases(response.cases || []);
      setError('');
    } catch (err: any) {
      setError(err.message);
      console.error('Load patient error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Lütfen geçerli bir resim dosyası seçin (JPG, PNG)');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Dosya boyutu 10MB\'dan küçük olmalıdır');
      return;
    }

    try {
      setUploading(true);
      setError('');
      
      // Run AI analysis on the image before uploading
      let aiAnalysis = null;
      let skipAI = false;
      
      try {
        console.log('🧠 Running AI analysis on X-ray image...');
        const predictions = await analyzeXRay(file);
        aiAnalysis = predictions;
        console.log('✅ AI analysis completed:', aiAnalysis);
      } catch (aiError: any) {
        console.error('⚠️ AI analysis error:', aiError);
        
        // Check if it's a model not found error
        if (aiError.message.includes('Model dosyası bulunamadı')) {
          // Model not configured yet - skip AI and continue with upload
          console.warn('⚠️ Model henüz yüklenmemiş. AI analizi atlanıyor.');
          skipAI = true;
        } else {
          // Other AI errors - show warning but continue
          setError(`⚠️ AI analizi başarısız (${aiError.message}), yine de yüklemeye devam ediliyor...`);
        }
      }
      
      // Upload case with or without AI analysis results
      const response = await api.createCase(accessToken, patientId, file, aiAnalysis);
      
      // Reload patient data to show new case
      await loadPatientData();
      
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Show success message
      setError('');
    } catch (err: any) {
      setError(err.message);
      console.error('Upload case error:', err);
    } finally {
      setUploading(false);
    }
  };

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return <Badge variant="destructive">Yüksek Risk</Badge>;
      case 'medium':
        return <Badge className="bg-orange-500 hover:bg-orange-600">Orta Risk</Badge>;
      case 'low':
        return <Badge variant="secondary">Düşük Risk</Badge>;
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'reviewed') {
      return <Badge variant="default" className="bg-green-600 hover:bg-green-700">İncelendi</Badge>;
    }
    return <Badge variant="secondary">Beklemede</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  };

  const getAITopPrediction = (aiAnalysis: any) => {
    if (!aiAnalysis || !Array.isArray(aiAnalysis) || aiAnalysis.length === 0) {
      return { label: 'Analiz yapılıyor...', score: 0 };
    }
    
    const top = aiAnalysis[0];
    return {
      label: top.label || 'Bilinmiyor',
      score: Math.round((top.score || 0) * 100)
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Hasta bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Hasta bulunamadı</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={onBack} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        Geri Dön
      </Button>

      {/* Patient Info */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="w-6 h-6" />
                {patient.name}
              </CardTitle>
              <CardDescription className="mt-2">
                TC Kimlik: {patient.tc_kimlik}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {patient.age && (
              <div>
                <p className="text-sm text-gray-600">Yaş</p>
                <p>{patient.age}</p>
              </div>
            )}
            {patient.gender && (
              <div>
                <p className="text-sm text-gray-600">Cinsiyet</p>
                <p>{patient.gender}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Kayıt Tarihi</p>
              <p>{formatDate(patient.created_at)}</p>
            </div>
          </div>
          {patient.notes && (
            <div className="mt-4">
              <p className="text-sm text-gray-600">Notlar</p>
              <p>{patient.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload X-ray */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Yeni Vaka Oluştur (Röntgen Yükle)
          </CardTitle>
          <CardDescription>
            Göğüs röntgeni görüntüsü yükleyin - AI analizi otomatik olarak başlayacak
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="gap-2"
              size="lg"
            >
              <ImageIcon className="w-5 h-5" />
              {uploading ? 'Yükleniyor ve Analiz Ediliyor...' : 'Röntgen Görüntüsü Seç'}
            </Button>
            {uploading && (
              <div className="flex items-center gap-2 text-blue-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span>AI analizi yapılıyor...</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Desteklenen formatlar: JPG, PNG (Maks. 10MB)
          </p>
        </CardContent>
      </Card>

      {/* Cases List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Vakalar ({cases.length})
          </CardTitle>
          <CardDescription>
            Bu hastaya ait tüm röntgen vakaları
          </CardDescription>
        </CardHeader>
        <CardContent>
          {cases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Henüz vaka bulunmuyor</p>
              <p className="text-sm">Yukarıdan röntgen görüntüsü yükleyerek vaka oluşturun</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cases.map((caseItem) => {
                const aiPrediction = getAITopPrediction(caseItem.ai_analysis);
                
                return (
                  <div
                    key={caseItem.id}
                    className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
                      caseItem.risk_level === 'high' && caseItem.status === 'pending'
                        ? 'border-red-500 bg-red-50'
                        : ''
                    }`}
                  >
                    <div className="flex gap-4">
                      {/* Thumbnail */}
                      <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {caseItem.image_url ? (
                          <img
                            src={caseItem.image_url}
                            alt="Röntgen"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getRiskBadge(caseItem.risk_level)}
                          {getStatusBadge(caseItem.status)}
                        </div>
                        <p className="mb-1">
                          <span className="text-gray-600">AI Analizi:</span>{' '}
                          <span className={aiPrediction.score > 70 ? 'text-red-600' : ''}>
                            {aiPrediction.label} ({aiPrediction.score}%)
                          </span>
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(caseItem.created_at)}
                        </p>
                        {caseItem.final_decision && (
                          <p className="text-sm mt-2">
                            <span className="text-gray-600">Doktor Kararı:</span>{' '}
                            <span>{caseItem.final_decision}</span>
                          </p>
                        )}
                      </div>

                      {/* Action */}
                      <div>
                        <Button
                          onClick={() => onViewCase(caseItem.id)}
                          variant={caseItem.status === 'pending' ? 'default' : 'outline'}
                        >
                          {caseItem.status === 'pending' ? 'İncele' : 'Görüntüle'}
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}