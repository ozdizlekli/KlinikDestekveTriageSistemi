import * as tf from '@tensorflow/tfjs';

// Geliştirme sırasında TensorFlow.js uyarılarını gizle
if (typeof window !== 'undefined') {
  tf.env().set('IS_TEST', true);
}

// 14 Patoloji etiketi (Sıralama modelinle uyumlu olmalı)
export const PATHOLOGY_LABELS = [
  'Atelectasis',
  'Cardiomegaly',
  'Effusion',
  'Infiltration',
  'Mass',
  'Nodule',
  'Pneumonia',
  'Pneumothorax',
  'Consolidation',
  'Edema',
  'Emphysema',
  'Fibrosis',
  'Pleural Thickening',
  'Hernia'
];

// DİKKAT: Burada LayersModel yerine GraphModel kullanıyoruz
let model: tf.GraphModel | null = null;
let isLoading = false;
let loadError: string | null = null;

/**
 * Model dosyalarının varlığını kontrol eder
 */
async function checkModelExists(): Promise<boolean> {
  try {
    const response = await fetch('/tfjs_model/model.json', { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * TensorFlow.js modelini yükler
 */
export async function loadModel(): Promise<tf.GraphModel> {
  if (model) return model;

  if (loadError) throw new Error(loadError);

  if (isLoading) {
    while (isLoading) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    if (model) return model;
    if (loadError) throw new Error(loadError);
  }

  try {
    isLoading = true;
    
    const modelExists = await checkModelExists();
    if (!modelExists) {
      throw new Error('Model dosyası bulunamadı. Lütfen /public/tfjs_model/ klasörünü kontrol edin.');
    }
    
    console.log('🧠 Loading TensorFlow.js Graph Model...');
    
    // loadLayersModel yerine loadGraphModel kullanıyoruz
    model = await tf.loadGraphModel('/tfjs_model/model.json');
    
    console.log('✅ Model loaded successfully');
    loadError = null;
    return model;
  } catch (error: any) {
    const errorMsg = error.message || 'Bilinmeyen hata';
    loadError = errorMsg;
    console.error('❌ Model loading error:', errorMsg);
    throw new Error(errorMsg);
  } finally {
    isLoading = false;
  }
}

/**
 * Görüntüyü model girişi için hazırlar (224x224, RGB, 0-1 Normalizasyon)
 */
function preprocessImage(imageElement: HTMLImageElement): tf.Tensor4D {
  return tf.tidy(() => {
    let tensor = tf.browser.fromPixels(imageElement);
    const resized = tf.image.resizeBilinear(tensor, [224, 224]);
    const normalized = resized.div(255.0);
    const batched = normalized.expandDims(0) as tf.Tensor4D;
    return batched;
  });
}

/**
 * Röntgen görüntüsünü analiz eder
 */
export async function analyzeXRay(imageFile: File): Promise<Array<{ label: string; score: number }>> {
  try {
    const loadedModel = await loadModel();
    const imageUrl = URL.createObjectURL(imageFile);
    const img = new Image();
    
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl;
    });
    
    const inputTensor = preprocessImage(img);
    
    // Tahmin yürütme
    const prediction = loadedModel.predict(inputTensor) as tf.Tensor;
    const scores = await prediction.data();
    
    inputTensor.dispose();
    prediction.dispose();
    URL.revokeObjectURL(imageUrl);
    
    const results = PATHOLOGY_LABELS.map((label, index) => ({
      label,
      score: scores[index]
    }));
    
    results.sort((a, b) => b.score - a.score);
    
    console.log('🧠 AI Analysis completed:', results);
    return results;
    
  } catch (error) {
    console.error('Error analyzing X-ray:', error);
    throw new Error('Görüntü analizi başarısız oldu: ' + (error as Error).message);
  }
}

/**
 * Risk seviyesini hesaplar
 */
export function calculateRiskLevel(
  predictions: Array<{ label: string; score: number }>
): 'high' | 'medium' | 'low' | 'unknown' {
  if (!predictions || predictions.length === 0) return 'unknown';
  
  const maxScore = predictions[0].score;
  if (maxScore > 0.7) return 'high';
  if (maxScore > 0.4) return 'medium';
  return 'low';
}

/**
 * Modelin uygulama başında yüklenmesini sağlar
 */
export function preloadModel() {
  loadModel().catch(err => {
    console.warn('Model preload failed:', err.message);
  });
}