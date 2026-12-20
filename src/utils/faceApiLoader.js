import * as faceapi from '@vladmandic/face-api';

let modelsLoaded = false;

export async function loadFaceModels() {
  if (modelsLoaded) return true;

  const MODEL_URL = '/models';
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
  ]);

  modelsLoaded = true;
  return true;
}

export async function analyzeMediaElement(mediaElement) {
  if (!mediaElement) return null;

  const options = new faceapi.TinyFaceDetectorOptions({
    inputSize: 320,
    scoreThreshold: 0.5
  });

  const detection = await faceapi
    .detectSingleFace(mediaElement, options)
    .withFaceExpressions();

  if (!detection) return null;

  const sorted = Object.entries(detection.expressions)
    .map(([emotion, score]) => ({
      emotion,
      score,
      percent: Math.round(score * 100)
    }))
    .sort((a, b) => b.score - a.score);

  return {
    box: detection.detection.box,
    dominant: sorted.at(0),
    breakdown: sorted
  };
}

export function drawFaceOverlay(canvas, mediaElement, result) {
  if (!canvas || !mediaElement) return;

  const displaySize = {
    width: mediaElement.clientWidth || mediaElement.width,
    height: mediaElement.clientHeight || mediaElement.height
  };

  faceapi.matchDimensions(canvas, displaySize);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!result) return;

  const nativeW = mediaElement.videoWidth || mediaElement.naturalWidth || displaySize.width;
  const nativeH = mediaElement.videoHeight || mediaElement.naturalHeight || displaySize.height;
  const scaleX = displaySize.width / nativeW;
  const scaleY = displaySize.height / nativeH;

  const x = result.box.x * scaleX;
  const y = result.box.y * scaleY;
  const w = result.box.width * scaleX;
  const h = result.box.height * scaleY;

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);

  const label = `${result.dominant.emotion.toUpperCase()} (${result.dominant.percent}%)`;
  ctx.font = 'bold 14px system-ui, sans-serif';
  const textWidth = ctx.measureText(label).width;

  ctx.fillStyle = '#10b981';
  ctx.fillRect(x, Math.max(0, y - 26), textWidth + 14, 24);
  ctx.fillStyle = '#111827';
  ctx.fillText(label, x + 7, Math.max(17, y - 9));
}

export function captureThumbnail(mediaElement) {
  const offscreen = document.createElement('canvas');
  offscreen.width = 160;
  offscreen.height = 120;
  const ctx = offscreen.getContext('2d');
  ctx.drawImage(mediaElement, 0, 0, offscreen.width, offscreen.height);
  return offscreen.toDataURL('image/jpeg', 0.75);
}
