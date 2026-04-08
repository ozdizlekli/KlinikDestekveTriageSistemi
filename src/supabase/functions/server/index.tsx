import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as bcrypt from 'https://deno.land/x/bcrypt@v0.4.1/mod.ts';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Initialize storage bucket on startup
const bucketName = 'make-1a3e0afb-xrays';
const { data: buckets } = await supabase.storage.listBuckets();
const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
if (!bucketExists) {
  await supabase.storage.createBucket(bucketName, { public: false });
  console.log(`Created bucket: ${bucketName}`);
}

// Helper: Get authenticated user
async function getAuthUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;
  
  return user;
}

// ==================== AUTH ROUTES ====================

// Sign up new doctor
app.post('/make-server-1a3e0afb/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role: 'doctor' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role: 'doctor',
      created_at: new Date().toISOString()
    });

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Signup error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== PATIENT ROUTES ====================

// Create new patient
app.post('/make-server-1a3e0afb/patients', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { tc_kimlik, name, age, gender, notes } = await c.req.json();
    
    if (!tc_kimlik || !name) {
      return c.json({ error: 'TC Kimlik and name are required' }, 400);
    }

    const patientId = `patient:${crypto.randomUUID()}`;
    const patient = {
      id: patientId,
      tc_kimlik,
      name,
      age: age || null,
      gender: gender || null,
      notes: notes || '',
      created_by: user.id,
      created_at: new Date().toISOString()
    };

    await kv.set(patientId, patient);

    return c.json({ patient });
  } catch (error) {
    console.log(`Create patient error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// List all patients
app.get('/make-server-1a3e0afb/patients', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const search = c.req.query('search') || '';
    const patients = await kv.getByPrefix('patient:');
    
    let filteredPatients = patients;
    if (search) {
      filteredPatients = patients.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.tc_kimlik.includes(search)
      );
    }

    // Sort by created_at descending
    filteredPatients.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return c.json({ patients: filteredPatients });
  } catch (error) {
    console.log(`List patients error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// Get single patient
app.get('/make-server-1a3e0afb/patients/:id', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const patientId = c.req.param('id');
    const patient = await kv.get(patientId);
    
    if (!patient) {
      return c.json({ error: 'Patient not found' }, 404);
    }

    // Get all cases for this patient
    const allCases = await kv.getByPrefix('case:');
    const patientCases = allCases.filter(caseItem => caseItem.patient_id === patientId);
    patientCases.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return c.json({ patient, cases: patientCases });
  } catch (error) {
    console.log(`Get patient error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== CASE ROUTES ====================

// Create new case (upload X-ray and analyze)
app.post('/make-server-1a3e0afb/cases', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const formData = await c.req.formData();
    const patient_id = formData.get('patient_id') as string;
    const image = formData.get('image') as File;
    const aiAnalysisJson = formData.get('ai_analysis') as string;

    if (!patient_id || !image) {
      return c.json({ error: 'Patient ID and image are required' }, 400);
    }

    // Upload image to Supabase Storage
    const fileExt = image.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${patient_id}/${fileName}`;

    const arrayBuffer = await image.arrayBuffer();
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, arrayBuffer, {
        contentType: image.type,
        upsert: false
      });

    if (uploadError) {
      console.log(`Image upload error: ${uploadError.message}`);
      return c.json({ error: `Image upload failed: ${uploadError.message}` }, 500);
    }

    // Get signed URL for the image
    const { data: signedUrlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 year

    // Use AI analysis from frontend (TensorFlow.js/Keras model)
    let aiAnalysis = null;
    try {
      if (aiAnalysisJson) {
        aiAnalysis = JSON.parse(aiAnalysisJson);
        console.log('Using AI analysis from frontend (Keras model):', aiAnalysis);
      } else {
        console.log('No AI analysis provided from frontend');
      }
    } catch (parseError) {
      console.log(`AI analysis parse error: ${parseError.message}`);
    }

    // Determine risk level based on AI analysis
    let riskLevel = 'unknown';
    if (aiAnalysis && Array.isArray(aiAnalysis) && aiAnalysis.length > 0) {
      // Get highest scoring pathology
      const maxScore = aiAnalysis[0].score;
      
      if (maxScore > 0.7) {
        riskLevel = 'high';
      } else if (maxScore > 0.4) {
        riskLevel = 'medium';
      } else {
        riskLevel = 'low';
      }
    }

    // Create case record
    const caseId = `case:${crypto.randomUUID()}`;
    const caseRecord = {
      id: caseId,
      patient_id,
      image_url: signedUrlData?.signedUrl || '',
      image_path: filePath,
      ai_analysis: aiAnalysis,
      risk_level: riskLevel,
      doctor_notes: '',
      final_decision: null,
      status: 'pending',
      created_by: user.id,
      created_at: new Date().toISOString(),
      reviewed_at: null
    };

    await kv.set(caseId, caseRecord);

    return c.json({ case: caseRecord });
  } catch (error) {
    console.log(`Create case error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// List all cases (for triage panel)
app.get('/make-server-1a3e0afb/cases', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const status = c.req.query('status') || '';
    const cases = await kv.getByPrefix('case:');
    
    // Filter by status if provided
    let filteredCases = cases;
    if (status) {
      filteredCases = cases.filter(c => c.status === status);
    }

    // Refresh signed URLs for all cases
    for (const caseItem of filteredCases) {
      if (caseItem.image_path) {
        const { data: signedUrlData } = await supabase.storage
          .from(bucketName)
          .createSignedUrl(caseItem.image_path, 60 * 60 * 24);
        
        if (signedUrlData) {
          caseItem.image_url = signedUrlData.signedUrl;
        }
      }
    }

    // Sort by risk level (high -> medium -> low) and then by created_at
    const riskOrder = { high: 0, medium: 1, low: 2, unknown: 3 };
    filteredCases.sort((a, b) => {
      const riskDiff = riskOrder[a.risk_level] - riskOrder[b.risk_level];
      if (riskDiff !== 0) return riskDiff;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    // Get patient info for each case
    const casesWithPatients = await Promise.all(
      filteredCases.map(async (caseItem) => {
        const patient = await kv.get(caseItem.patient_id);
        return { ...caseItem, patient };
      })
    );

    return c.json({ cases: casesWithPatients });
  } catch (error) {
    console.log(`List cases error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// Get single case
app.get('/make-server-1a3e0afb/cases/:id', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const caseId = c.req.param('id');
    const caseItem = await kv.get(caseId);
    
    if (!caseItem) {
      return c.json({ error: 'Case not found' }, 404);
    }

    // Refresh signed URL
    if (caseItem.image_path) {
      const { data: signedUrlData } = await supabase.storage
        .from(bucketName)
        .createSignedUrl(caseItem.image_path, 60 * 60 * 24);
      
      if (signedUrlData) {
        caseItem.image_url = signedUrlData.signedUrl;
      }
    }

    // Get patient info
    const patient = await kv.get(caseItem.patient_id);

    return c.json({ case: caseItem, patient });
  } catch (error) {
    console.log(`Get case error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

// Update case decision
app.patch('/make-server-1a3e0afb/cases/:id/decision', async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const caseId = c.req.param('id');
    const { final_decision, doctor_notes } = await c.req.json();
    
    if (!final_decision) {
      return c.json({ error: 'Final decision is required' }, 400);
    }

    const caseItem = await kv.get(caseId);
    if (!caseItem) {
      return c.json({ error: 'Case not found' }, 404);
    }

    // Update case
    caseItem.final_decision = final_decision;
    caseItem.doctor_notes = doctor_notes || caseItem.doctor_notes;
    caseItem.status = 'reviewed';
    caseItem.reviewed_at = new Date().toISOString();
    caseItem.reviewed_by = user.id;

    await kv.set(caseId, caseItem);

    return c.json({ case: caseItem });
  } catch (error) {
    console.log(`Update case decision error: ${error.message}`);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);