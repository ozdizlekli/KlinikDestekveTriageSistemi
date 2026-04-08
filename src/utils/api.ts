import { projectId, publicAnonKey } from './supabase/info';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1`;

export interface Patient {
  id: string;
  tc_kimlik: string;
  name: string;
  age?: number;
  gender?: string;
  notes?: string;
  created_at: string;
}

export interface Case {
  id: string;
  patient_id: string;
  image_url: string;
  image_path: string;
  ai_analysis: any;
  risk_level: 'high' | 'medium' | 'low' | 'unknown';
  doctor_notes: string;
  final_decision: string | null;
  status: 'pending' | 'reviewed';
  created_at: string;
  reviewed_at?: string;
  patient?: Patient;
}

export const api = {
  async signup(email: string, password: string, name: string) {
    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/signup`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${publicAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    return response.json();
  },

  async createPatient(accessToken: string, patient: Partial<Patient>) {
    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/patients`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(patient),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create patient');
    }

    return response.json();
  },

  async getPatients(accessToken: string, search?: string) {
    const url = new URL(`${BASE_URL}/make-server-1a3e0afb/patients`);
    if (search) url.searchParams.set('search', search);

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch patients');
    }

    return response.json();
  },

  async getPatient(accessToken: string, patientId: string) {
    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/patients/${patientId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch patient');
    }

    return response.json();
  },

  async createCase(accessToken: string, patientId: string, imageFile: File, aiAnalysis?: any) {
    const formData = new FormData();
    formData.append('patient_id', patientId);
    formData.append('image', imageFile);
    
    // Add AI analysis results if provided
    if (aiAnalysis) {
      formData.append('ai_analysis', JSON.stringify(aiAnalysis));
    }

    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/cases`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create case');
    }

    return response.json();
  },

  async getCases(accessToken: string, status?: string) {
    const url = new URL(`${BASE_URL}/make-server-1a3e0afb/cases`);
    if (status) url.searchParams.set('status', status);

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch cases');
    }

    return response.json();
  },

  async getCase(accessToken: string, caseId: string) {
    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/cases/${caseId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch case');
    }

    return response.json();
  },

  async updateCaseDecision(accessToken: string, caseId: string, finalDecision: string, doctorNotes: string) {
    const response = await fetch(`${BASE_URL}/make-server-1a3e0afb/cases/${caseId}/decision`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        final_decision: finalDecision,
        doctor_notes: doctorNotes,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update case decision');
    }

    return response.json();
  },
};