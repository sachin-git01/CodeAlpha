const openImageEditor = (file, options = {}) =>
  new Promise((resolve) => {
    const aspectRatio = options.aspectRatio || 4 / 5;
    const outputWidth = options.outputWidth || 1200;
    const outputHeight = Math.round(outputWidth / aspectRatio);
    const sourceUrl = URL.createObjectURL(file);
    const image = new Image();

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop image-editor-backdrop';
    modal.innerHTML = `
      <section class="image-editor modal">
        <header class="image-editor-head">
          <div>
            <h2>${options.title || 'Crop and adjust image'}</h2>
            <p>Frame the image before upload.</p>
          </div>
          <button type="button" id="cancelImageEdit" class="ghost">Cancel</button>
        </header>
        <canvas id="imageEditorCanvas" width="${outputWidth}" height="${outputHeight}"></canvas>
        <div class="editor-controls">
          <label>Zoom<input id="editZoom" type="range" min="1" max="3" step="0.01" value="1"></label>
          <label>Move X<input id="editX" type="range" min="-100" max="100" step="1" value="0"></label>
          <label>Move Y<input id="editY" type="range" min="-100" max="100" step="1" value="0"></label>
          <label>Brightness<input id="editBrightness" type="range" min="70" max="130" step="1" value="100"></label>
          <label>Contrast<input id="editContrast" type="range" min="70" max="130" step="1" value="100"></label>
        </div>
        <div class="row end">
          <button type="button" id="resetImageEdit" class="ghost">Reset</button>
          <button type="button" id="applyImageEdit">Use image</button>
        </div>
      </section>
    `;

    document.body.appendChild(modal);

    const canvas = modal.querySelector('#imageEditorCanvas');
    const ctx = canvas.getContext('2d');
    const controls = {
      zoom: modal.querySelector('#editZoom'),
      x: modal.querySelector('#editX'),
      y: modal.querySelector('#editY'),
      brightness: modal.querySelector('#editBrightness'),
      contrast: modal.querySelector('#editContrast')
    };

    function draw() {
      if (!image.complete) return;

      const zoom = Number(controls.zoom.value);
      const moveX = Number(controls.x.value) / 100;
      const moveY = Number(controls.y.value) / 100;
      const brightness = Number(controls.brightness.value);
      const contrast = Number(controls.contrast.value);
      const scale = Math.max(canvas.width / image.width, canvas.height / image.height) * zoom;
      const width = image.width * scale;
      const height = image.height * scale;
      const maxX = Math.max(0, (width - canvas.width) / 2);
      const maxY = Math.max(0, (height - canvas.height) / 2);
      const x = (canvas.width - width) / 2 + moveX * maxX;
      const y = (canvas.height - height) / 2 + moveY * maxY;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.drawImage(image, x, y, width, height);
      ctx.restore();
    }

    Object.values(controls).forEach((control) => control.addEventListener('input', draw));

    modal.querySelector('#resetImageEdit').addEventListener('click', () => {
      controls.zoom.value = 1;
      controls.x.value = 0;
      controls.y.value = 0;
      controls.brightness.value = 100;
      controls.contrast.value = 100;
      draw();
    });

    modal.querySelector('#cancelImageEdit').addEventListener('click', () => {
      URL.revokeObjectURL(sourceUrl);
      modal.remove();
      resolve(null);
    });

    modal.querySelector('#applyImageEdit').addEventListener('click', () => {
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(sourceUrl);
          modal.remove();
          if (!blob) return resolve(null);
          const cleanName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${cleanName}-edited.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.9
      );
    });

    image.onload = () => draw();
    image.src = sourceUrl;
  });

const bindImageEditor = (input, options = {}) => {
  if (!input || input.dataset.imageEditorBound) return;
  input.dataset.imageEditorBound = 'true';
  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.className = 'ghost crop-edit-btn';
  editButton.textContent = 'Edit crop / adjust';
  editButton.hidden = true;
  input.closest('label')?.insertAdjacentElement('afterend', editButton);

  const setEditedFile = (file) => {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;

    if (options.preview) {
      options.preview.src = URL.createObjectURL(file);
      options.preview.hidden = false;
    }

    editButton.hidden = false;
  };

  editButton.addEventListener('click', async () => {
    const file = input.files?.[0];
    if (!file) return;
    const edited = await openImageEditor(file, options);
    if (edited) setEditedFile(edited);
  });

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const edited = await openImageEditor(file, options);
    if (!edited) {
      input.value = '';
      if (options.preview) {
        options.preview.hidden = true;
        options.preview.removeAttribute('src');
      }
      editButton.hidden = true;
      return;
    }

    setEditedFile(edited);
  });
};
