import React from 'react';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { api, Case } from '../utils/api';
import { 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  Eye,
  TrendingUp,
  Users,
  FileText
} from 'lucide-react';

interface DashboardProps {
  accessToken: string;
  onViewCase: (caseId: string) => void;
}

export function Dashboard({ accessToken, onViewCase }: DashboardProps) {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'reviewed'>('all');

  useEffect(() => {
    loadCases();
  }, [filter]);

  const loadCases = async () => {
    try {
      setLoading(true);
      const statusFilter = filter === 'all' ? undefined : filter;
      const response = await api.getCases(accessToken, statusFilter);
      setCases(response.cases || []);
    } catch (err: any) {
      setError(err.message);
      console.error('Load cases error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return <Badge variant="destructive" className="gap-1"><AlertTriangle className="w-3 h-3" />Yüksek Risk</Badge>;
      case 'medium':
        return <Badge className="bg-orange-500 hover:bg-orange-600 gap-1"><TrendingUp className="w-3 h-3" />Orta Risk</Badge>;
      case 'low':
        return <Badge variant="secondary" className="gap-1"><CheckCircle className="w-3 h-3" />Düşük Risk</Badge>;
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'reviewed') {
      return <Badge variant="default" className="bg-green-600 hover:bg-green-700">İncelendi</Badge>;
    }
    return <Badge variant="secondary" className="gap-1"><Clock className="w-3 h-3" />Beklemede</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(date);
  };

  const getAITopPrediction = (aiAnalysis: any) => {
    if (!aiAnalysis || !Array.isArray(aiAnalysis) || aiAnalysis.length === 0) {
      return { label: 'Analiz Bekleniyor', score: 0 };
    }
    
    const top = aiAnalysis[0];
    return {
      label: top.label || 'Bilinmiyor',
      score: Math.round((top.score || 0) * 100)
    };
  };

  const stats = {
    total: cases.length,
    pending: cases.filter(c => c.status === 'pending').length,
    highRisk: cases.filter(c => c.risk_level === 'high').length,
    reviewed: cases.filter(c => c.status === 'reviewed').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Vakalar yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Toplam Vaka</CardDescription>
            <CardTitle className="text-blue-600">{stats.total}</CardTitle>
          </CardHeader>
          <CardContent>
            <FileText className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Bekleyen</CardDescription>
            <CardTitle className="text-orange-600">{stats.pending}</CardTitle>
          </CardHeader>
          <CardContent>
            <Clock className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Yüksek Risk</CardDescription>
            <CardTitle className="text-red-600">{stats.highRisk}</CardTitle>
          </CardHeader>
          <CardContent>
            <AlertTriangle className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>İncelendi</CardDescription>
            <CardTitle className="text-green-600">{stats.reviewed}</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle className="w-5 h-5 text-gray-400" />
          </CardContent>
        </Card>
      </div>

      {/* Triage Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Triage Panosu - Vaka Önceliklendirme</CardTitle>
              <CardDescription>
                Yüksek riskli vakalar otomatik olarak en üstte görüntülenir
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                onClick={() => setFilter('all')}
              >
                Tümü
              </Button>
              <Button
                variant={filter === 'pending' ? 'default' : 'outline'}
                onClick={() => setFilter('pending')}
              >
                Bekleyen
              </Button>
              <Button
                variant={filter === 'reviewed' ? 'default' : 'outline'}
                onClick={() => setFilter('reviewed')}
              >
                İncelendi
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {cases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Henüz vaka bulunmuyor</p>
            </div>
          ) : (
            <div className="space-y-3">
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
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getRiskBadge(caseItem.risk_level)}
                          {getStatusBadge(caseItem.status)}
                          {caseItem.risk_level === 'high' && caseItem.status === 'pending' && (
                            <Badge variant="destructive" className="animate-pulse">
                              ACİL İNCELEME GEREKLİ
                            </Badge>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <p>
                            <span className="text-gray-600">Hasta:</span>{' '}
                            <span>{caseItem.patient?.name || 'Bilinmiyor'}</span>
                          </p>
                          <p>
                            <span className="text-gray-600">TC Kimlik:</span>{' '}
                            <span>{caseItem.patient?.tc_kimlik || '-'}</span>
                          </p>
                          <p>
                            <span className="text-gray-600">AI Analizi:</span>{' '}
                            <span className={aiPrediction.score > 70 ? 'text-red-600' : ''}>
                              {aiPrediction.label} ({aiPrediction.score}%)
                            </span>
                          </p>
                          <p className="text-sm text-gray-500">
                            Oluşturulma: {formatDate(caseItem.created_at)}
                          </p>
                          {caseItem.reviewed_at && (
                            <p className="text-sm text-gray-500">
                              İncelenme: {formatDate(caseItem.reviewed_at)}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={() => onViewCase(caseItem.id)}
                          variant={caseItem.status === 'pending' ? 'default' : 'outline'}
                          className="gap-2"
                        >
                          <Eye className="w-4 h-4" />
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
