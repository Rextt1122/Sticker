const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const editorSection = document.getElementById('editorSection');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

const sizeSlider = document.getElementById('sizeSlider');
const rotateSlider = document.getElementById('rotateSlider');
const opacitySlider = document.getElementById('opacitySlider');
const borderToggle = document.getElementById('borderToggle');
const borderColor = document.getElementById('borderColor');
const borderWidth = document.getElementById('borderWidth');

const sizeValue = document.getElementById('sizeValue');
const rotateValue = document.getElementById('rotateValue');
const opacityValue = document.getElementById('opacityValue');
const borderWidthValue = document.getElementById('borderWidthValue');

const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');

let uploadedImage = null;
let settings = {
  size: 200,
  rotation: 0,
  opacity: 100,
  border: false,
  borderColor: '#10b981',
  borderWidth: 2,
};

uploadArea.addEventListener('click', () => imageInput.click());

uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleImageUpload(files[0]);
  }
});

imageInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleImageUpload(e.target.files[0]);
  }
});

function handleImageUpload(file) {
  const uploadSection = document.querySelector('.upload-section');
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      uploadedImage = img;
      uploadSection.style.display = 'none';
      editorSection.style.display = 'grid';
      resizeCanvas();
      draw();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function resizeCanvas() {
  if (!uploadedImage) return;
  canvas.width = 500;
  canvas.height = 500;
}

function draw() {
  if (!uploadedImage) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((settings.rotation * Math.PI) / 180);

  ctx.globalAlpha = settings.opacity / 100;

  const size = settings.size;
  const ratio = uploadedImage.width / uploadedImage.height;
  let drawWidth = size;
  let drawHeight = size;
  
  if (ratio > 1) {
    drawHeight = size / ratio;
  } else {
    drawWidth = size * ratio;
  }

  ctx.drawImage(uploadedImage, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

  if (settings.border) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = settings.borderColor;
    ctx.lineWidth = settings.borderWidth;
    ctx.strokeRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  }

  ctx.restore();
}

sizeSlider.addEventListener('input', (e) => {
  settings.size = parseInt(e.target.value);
  sizeValue.textContent = `${settings.size}px`;
  draw();
});

rotateSlider.addEventListener('input', (e) => {
  settings.rotation = parseInt(e.target.value);
  rotateValue.textContent = `${settings.rotation}°`;
  draw();
});

opacitySlider.addEventListener('input', (e) => {
  settings.opacity = parseInt(e.target.value);
  opacityValue.textContent = `${settings.opacity}%`;
  draw();
});

borderToggle.addEventListener('change', (e) => {
  settings.border = e.target.checked;
  draw();
});

borderColor.addEventListener('input', (e) => {
  settings.borderColor = e.target.value;
  draw();
});

borderWidth.addEventListener('input', (e) => {
  settings.borderWidth = parseInt(e.target.value);
  borderWidthValue.textContent = `${settings.borderWidth}px`;
  draw();
});

resetBtn.addEventListener('click', () => {
  settings = {
    size: 200,
    rotation: 0,
    opacity: 100,
    border: false,
    borderColor: '#10b981',
    borderWidth: 2,
  };

  sizeSlider.value = 200;
  rotateSlider.value = 0;
  opacitySlider.value = 100;
  borderToggle.checked = false;
  borderColor.value = '#10b981';
  borderWidth.value = 2;

  sizeValue.textContent = '200px';
  rotateValue.textContent = '0°';
  opacityValue.textContent = '100%';
  borderWidthValue.textContent = '2px';

  draw();
});

downloadBtn.addEventListener('click', () => {
  if (!uploadedImage) {
    alert('Please upload an image first');
    return;
  }

  const format = document.querySelector('input[name="format"]:checked').value;
  const link = document.createElement('a');

  if (format === 'whatsapp') {

    const waCanvas = document.createElement('canvas');
    waCanvas.width = 512;
    waCanvas.height = 512;
    const waCtx = waCanvas.getContext('2d');

    waCtx.save();
    
    waCtx.translate(256, 256);
    waCtx.rotate((settings.rotation * Math.PI) / 180);
    
    const scaleFactor = 512 / 500;
    const scaledSize = settings.size * scaleFactor;
    
    const ratio = uploadedImage.width / uploadedImage.height;
    let scaledWidth = scaledSize;
    let scaledHeight = scaledSize;
    
    if (ratio > 1) {
      scaledHeight = scaledSize / ratio;
    } else {
      scaledWidth = scaledSize * ratio;
    }
    
    waCtx.globalAlpha = settings.opacity / 100;
    waCtx.drawImage(uploadedImage, -scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);

    if (settings.border) {
      waCtx.globalAlpha = 1;
      waCtx.strokeStyle = settings.borderColor;
      waCtx.lineWidth = settings.borderWidth;
      waCtx.strokeRect(-scaledWidth / 2, -scaledHeight / 2, scaledWidth, scaledHeight);
    }

    waCtx.restore();

    link.href = waCanvas.toDataURL('image/webp', 0.9);
    link.download = `sticker.webp`;
    
  } else if (format === 'png' || format === 'webp') {
    link.href = canvas.toDataURL(`image/${format}`);
    link.download = `sticker.${format}`;
    
  } else if (format === 'jpg') {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    tempCtx.fillStyle = '#ffffff';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.drawImage(canvas, 0, 0);
    
    link.href = tempCanvas.toDataURL('image/jpeg', 0.95);
    link.download = `sticker.jpg`;
  }

  link.click();
});

window.addEventListener('load', () => {
  const waGuide = document.getElementById('waGuide');
  const formatRadios = document.querySelectorAll('input[name="format"]');

  function updateGuideVisibility() {
    const selectedFormat = document.querySelector('input[name="format"]:checked').value;
    if (selectedFormat === 'whatsapp') {
      waGuide.style.display = 'block';
    } else {
      waGuide.style.display = 'none';
    }
  }

  formatRadios.forEach(radio => {
    radio.addEventListener('change', updateGuideVisibility);
  });

  // Run once initially
  updateGuideVisibility();

  // Tab switching logic for the guide
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTab = button.getAttribute('data-tab');

      // Update active button
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      // Update active content
      tabContents.forEach(content => {
        if (content.id === targetTab) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });
    });
  });
});

