import React from 'react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription } from './ui/alert';
import { api, Case, Patient } from '../utils/api';
import { 
  ArrowLeft, 
  AlertTriangle, 
  CheckCircle, 
  AlertCircle,
  FileText,
  User,
  Activity,
  TrendingUp
} from 'lucide-react';

interface CaseReviewProps {
  accessToken: string;
  caseId: string;
  onBack: () => void;
  onDecisionMade?: () => void;
}

export function CaseReview({ accessToken, caseId, onBack, onDecisionMade }: CaseReviewProps) {
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');
  const [selectedDecision, setSelectedDecision] = useState<string | null>(null);

  useEffect(() => {
    loadCaseData();
  }, [caseId]);

  const loadCaseData = async () => {
    try {
      setLoading(true);
      const response = await api.getCase(accessToken, caseId);
      setCaseData(response.case);
      setPatient(response.patient);
      setDoctorNotes(response.case.doctor_notes || '');
      setError('');
    } catch (err: any) {
      setError(err.message);
      console.error('Load case error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDecision = async () => {
    if (!selectedDecision) {
      setError('Lütfen bir karar seçin');
      return;
    }

    try {
      setSaving(true);
      setError('');
      
      await api.updateCaseDecision(accessToken, caseId, selectedDecision, doctorNotes);
      
      // Reload case data
      await loadCaseData();
      
      // Notify parent component
      if (onDecisionMade) {
        onDecisionMade();
      }
    } catch (err: any) {
      setError(err.message);
      console.error('Save decision error:', err);
    } finally {
      setSaving(false);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskLabel = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return 'Yüksek Risk';
      case 'medium':
        return 'Orta Risk';
      case 'low':
        return 'Düşük Risk';
      default:
        return 'Risk Seviyesi Belirlenemedi';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  };

  const getAIAnalysisFormatted = (aiAnalysis: any) => {
    if (!aiAnalysis || !Array.isArray(aiAnalysis) || aiAnalysis.length === 0) {
      return [{ label: 'Analiz yapılıyor...', score: 0, percentage: '0%' }];
    }
    
    return aiAnalysis.slice(0, 5).map(item => ({
      label: item.label || 'Bilinmiyor',
      score: item.score || 0,
      percentage: `${Math.round((item.score || 0) * 100)}%`
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Vaka bilgileri yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!caseData || !patient) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Vaka bulunamadı</AlertDescription>
      </Alert>
    );
  }

  const aiResults = getAIAnalysisFormatted(caseData.ai_analysis);
  const isReviewed = caseData.status === 'reviewed';

  return (
    <div className="space-y-6">
      <Button variant="outline" onClick={onBack} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        Geri Dön
      </Button>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="mb-2">Doktor Karar Arayüzü</h1>
          {isReviewed && (
            <Badge variant="default" className="bg-green-600">
              <CheckCircle className="w-3 h-3 mr-1" />
              İnceleme Tamamlandı
            </Badge>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Vaka ID</p>
          <p className="text-xs text-gray-500">{caseData.id}</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Main Grid: Image + AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: X-ray Image */}
        <Card>
          <CardHeader>
            <CardTitle>Göğüs Röntgeni Görüntüsü</CardTitle>
            <CardDescription>Hasta: {patient.name} (TC: {patient.tc_kimlik})</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Image */}
              <div className="bg-black rounded-lg overflow-hidden aspect-square flex items-center justify-center">
                {caseData.image_url ? (
                  <img
                    src={caseData.image_url}
                    alt="Göğüs Röntgeni"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <FileText className="w-16 h-16 text-gray-600" />
                )}
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600">Hasta Adı</p>
                  <p>{patient.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">TC Kimlik</p>
                  <p>{patient.tc_kimlik}</p>
                </div>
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
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Vaka Oluşturulma</p>
                  <p>{formatDate(caseData.created_at)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: AI Analysis */}
        <Card className={`border-2 ${getRiskColor(caseData.risk_level)}`}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  AI Analizi Sonuçları
                </CardTitle>
                <CardDescription className="mt-2">
                  Keras Deep Learning Model - 14 Patoloji Tespiti
                </CardDescription>
              </div>
              <div className="text-right">
                {caseData.risk_level === 'high' && (
                  <AlertTriangle className="w-8 h-8 text-red-600 animate-pulse" />
                )}
                {caseData.risk_level === 'medium' && (
                  <TrendingUp className="w-8 h-8 text-orange-600" />
                )}
                {caseData.risk_level === 'low' && (
                  <CheckCircle className="w-8 h-8 text-green-600" />
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Risk Level Badge */}
            <div className={`p-4 rounded-lg border-2 ${getRiskColor(caseData.risk_level)}`}>
              <p className="text-sm mb-1">Risk Seviyesi</p>
              <p className="text-2xl">{getRiskLabel(caseData.risk_level)}</p>
            </div>

            {/* AI Predictions */}
            <div>
              <p className="mb-3">Tespit Edilen Patolojiler:</p>
              <div className="space-y-2">
                {aiResults.map((result, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className={index === 0 ? '' : 'text-gray-600'}>
                        {result.label}
                      </span>
                      <span className={index === 0 ? 'text-blue-600' : 'text-gray-500'}>
                        {result.percentage}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          index === 0
                            ? result.score > 0.7
                              ? 'bg-red-600'
                              : result.score > 0.4
                              ? 'bg-orange-500'
                              : 'bg-blue-600'
                            : 'bg-gray-400'
                        }`}
                        style={{ width: result.percentage }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Recommendation */}
            {aiResults[0] && aiResults[0].score > 0.7 && (
              <Alert variant="destructive">
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>
                  <span>Yüksek olasılıklı patoloji tespit edildi. Detaylı inceleme önerilir.</span>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Decision Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Doktor Kararı</CardTitle>
          <CardDescription>
            AI analizi sonucunu değerlendirerek nihai kararınızı verin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Doctor Notes */}
          <div>
            <label className="block mb-2">Doktor Notları</label>
            <Textarea
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="Gözlemler, ek bulgular, öneriler..."
              rows={4}
              disabled={isReviewed}
            />
          </div>

          {/* Decision Buttons */}
          {!isReviewed ? (
            <div>
              <p className="mb-3">Nihai Karar:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  variant={selectedDecision === 'Patoloji Tespit Edildi' ? 'default' : 'outline'}
                  onClick={() => setSelectedDecision('Patoloji Tespit Edildi')}
                  className="h-auto py-4 flex-col gap-2"
                  disabled={saving}
                >
                  <AlertCircle className="w-6 h-6" />
                  <span>Patoloji Tespit Edildi</span>
                  <span className="text-xs opacity-80">(Zatürre, Ödem, vb.)</span>
                </Button>

                <Button
                  variant={selectedDecision === 'Normal' ? 'default' : 'outline'}
                  onClick={() => setSelectedDecision('Normal')}
                  className="h-auto py-4 flex-col gap-2"
                  disabled={saving}
                >
                  <CheckCircle className="w-6 h-6" />
                  <span>Normal</span>
                  <span className="text-xs opacity-80">(Patoloji yok)</span>
                </Button>

                <Button
                  variant={selectedDecision === 'Şüpheli - Tekrar İncele' ? 'default' : 'outline'}
                  onClick={() => setSelectedDecision('Şüpheli - Tekrar İncele')}
                  className="h-auto py-4 flex-col gap-2"
                  disabled={saving}
                >
                  <AlertTriangle className="w-6 h-6" />
                  <span>Şüpheli</span>
                  <span className="text-xs opacity-80">(Ek inceleme gerekli)</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">Verilen Karar:</p>
              <p className="text-lg text-green-900">{caseData.final_decision}</p>
              {caseData.reviewed_at && (
                <p className="text-sm text-gray-500 mt-2">
                  İncelenme Tarihi: {formatDate(caseData.reviewed_at)}
                </p>
              )}
            </div>
          )}

          {/* Save Button */}
          {!isReviewed && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onBack}>
                İptal
              </Button>
              <Button
                onClick={handleSaveDecision}
                disabled={!selectedDecision || saving}
                className="gap-2"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Kaydediliyor...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Kararı Kaydet ve İncelemeyi Tamamla
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}