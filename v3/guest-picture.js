(() => {
  'use strict';
  const base = document.currentScript?.src || document.baseURI;
  const pictures = {
    purple: 'messenger/sir-purple.png',
    taco: 'assets/visit/asada-paper.webp',
    sopes: 'assets/visit/sopes-paper-v2.webp',
    lime: null
  };
  const copy = {
    ru: {
      title: 'Выберите аватар',
      info: 'Другие пользователи увидят аватар рядом с вашим ником. Аватар можно сменить в профиле.',
      purple: 'Сэр Пёрпл', taco: 'Тако', sopes: 'Сопес', lime: 'Лайм', photo: 'Ваше фото',
      gallery: 'Выбрать фото', camera: 'Камера', save: 'Сохранить и продолжить', skip: 'Пропустить',
      preparing: 'Готовим фото…', saving: 'Сохраняем…',
      format: 'Выберите JPG, PNG или WebP до 5 МБ.',
      invalid: 'Не удалось открыть фото. Выберите другое.',
      error: 'Аватар не сохранился. Попробуйте ещё раз или пропустите этот шаг.',
      rate: 'Слишком много попыток. Смените аватар позже в профиле.',
      signin: 'Войдите снова, чтобы поменять аватар.'
    },
    es: {
      title: 'Elige tu avatar',
      info: 'Los demás verán tu avatar junto a tu nick. Puedes cambiarlo en tu perfil.',
      purple: 'Sir Purple', taco: 'Tacos', sopes: 'Sopes', lime: 'Limón', photo: 'Tu foto',
      gallery: 'Elegir foto', camera: 'Cámara', save: 'Guardar y continuar', skip: 'Saltar este paso',
      preparing: 'Preparando foto…', saving: 'Guardando…',
      format: 'Elige un archivo JPG, PNG o WebP de hasta 5 MB.',
      invalid: 'No pudimos abrir la foto. Elige otra.',
      error: 'No pudimos guardar tu avatar. Vuelve a intentarlo o salta este paso.',
      rate: 'Demasiados intentos. Cambia tu avatar más tarde desde tu perfil.',
      signin: 'Vuelve a iniciar sesión para cambiar tu avatar.'
    },
    en: {
      title: 'Choose your avatar',
      info: 'Other users will see your avatar next to your nickname. You can change it in your profile.',
      purple: 'Sir Purple', taco: 'Tacos', sopes: 'Sopes', lime: 'Lime', photo: 'Your photo',
      gallery: 'Choose photo', camera: 'Camera', save: 'Save and continue', skip: 'Skip for now',
      preparing: 'Preparing photo…', saving: 'Saving…',
      format: 'Choose a JPG, PNG or WebP up to 5 MB.',
      invalid: "We couldn't open that photo. Try another one.",
      error: "We couldn't save your avatar. Try again or skip this step.",
      rate: 'Too many attempts. Change your avatar later in your profile.',
      signin: 'Sign in again to change your avatar.'
    }
  };

  // Match the chat profile endpoint. Only the cropped square leaves this device.
  async function crop(file) {
    if (!file.size || file.size > 5 * 1024 * 1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
      throw Error('format');
    }
    const url = URL.createObjectURL(file);
    try {
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      const w = photo.naturalWidth, h = photo.naturalHeight, edge = Math.min(w, h);
      if (!edge || Math.max(w, h) > 12000) throw Error('invalid');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = Math.min(256, edge);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fffaf1';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(photo, (w-edge)/2, (h-edge)/2, edge, edge, 0, 0, canvas.width, canvas.height);
      for (const quality of [.88, .75, .6]) {
        const jpeg = canvas.toDataURL('image/jpeg', quality);
        if (jpeg.startsWith('data:image/jpeg;base64,') && jpeg.length <= 120000) return jpeg;
      }
      throw Error('invalid');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  window.ftsGuestPicture = ({root, lang, user, request, done}) => {
    const t = copy[lang] || copy.en;
    const step = document.createElement('section');
    step.className = 'fts-picture';
    step.lang = lang;
    step.setAttribute('aria-label', t.title);
    step.innerHTML = `
      <h1 tabindex="-1">${t.title}</h1>
      <div class="fts-picture-preview" aria-live="polite"></div>
      <strong class="fts-picture-name" dir="ltr"></strong>
      <div class="fts-picture-options" role="group" aria-label="${t.title}"></div>
      <div class="fts-picture-inputs">
        <button type="button" class="fts-picture-gallery">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m3 17 4-4 4 4 5-6 5 5"/></svg>
          ${t.gallery}
        </button>
        <input hidden type="file" accept="image/jpeg,image/png,image/webp" aria-label="${t.gallery}">
        <button type="button" class="fts-picture-camera">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h2l2-3h6l2 3h2a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"/><circle cx="12" cy="13" r="4"/></svg>
          ${t.camera}
        </button>
        <input hidden type="file" accept="image/jpeg,image/png,image/webp" capture="user" aria-label="${t.camera}">
      </div>
      <p class="fts-picture-info">${t.info}</p>
      <p class="fts-picture-status" role="status"></p>
      <button type="button" class="fts-picture-save">${t.save}</button>
      <button type="button" class="fts-picture-skip">${t.skip}</button>`;
    const find = name => step.querySelector('.fts-picture-' + name);
    const preview = find('preview'), status = find('status'), save = find('save'), skip = find('skip');
    find('name').textContent = '@' + user.nick;
    let choice, image, finished = false, saving = false, reading = false;
    const active = () => !finished && step.isConnected && step.parentNode === root;
    const options = [...guestAvatars.names,...Object.keys(pictures)].map(key => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.avatar = key;
      button.setAttribute('aria-label', t[key] || guestAvatars.label(key,lang));
      if (key === 'lime') {
        button.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#88b548" stroke="#45601c"/><circle cx="24" cy="24" r="15" fill="#dbea96" stroke="#fff7ce"/><path d="M24 9v30M9 24h30M13 13l22 22M35 13 13 35" stroke="#fff7ce"/></svg>';
      } else {
        const img = new Image();
        img.alt = '';
        img.src = pictures[key] ? new URL(pictures[key], base).href : guestAvatars.src(key);
        button.append(img);
      }
      button.onclick = () => select(key);
      find('options').append(button);
      return button;
    });

    function select(key, photo = '') {
      choice = key;
      image = photo;
      status.textContent = '';
      preview.dataset.kind = key;
      preview.setAttribute('role', 'img');
      preview.setAttribute('aria-label', t[key] || guestAvatars.label(key,lang));
      for (const button of options) {
        const chosen = button.dataset.avatar === key;
        button.setAttribute('aria-pressed', String(chosen));
        if (chosen) preview.replaceChildren(button.firstElementChild.cloneNode(true));
      }
      if (photo) {
        const img = new Image();
        img.alt = '';
        img.src = photo;
        preview.replaceChildren(img);
      }
    }

    function lock() {
      for (const control of step.querySelectorAll('button,input')) {
        control.disabled = saving || finished || (reading && control !== skip);
      }
      save.textContent = saving ? t.saving : reading ? t.preparing : t.save;
      step.setAttribute('aria-busy', String(saving || reading));
    }

    for (const input of step.querySelectorAll('input')) {
      input.previousElementSibling.onclick = () => input.click();
      input.onchange = async () => {
        const file = input.files[0];
        input.value = '';
        if (!file || saving || reading || !active()) return;
        reading = true;
        status.textContent = '';
        lock();
        try {
          const jpeg = await crop(file);
          if (active()) select('photo', jpeg);
        } catch (error) {
          if (active()) status.textContent = error.message === 'format' ? t.format : t.invalid;
        } finally {
          reading = false;
          lock();
        }
      };
    }

    function finish(current) {
      if (!active()) return;
      finished = true;
      lock();
      done(current);
    }
    skip.onclick = () => { if (!saving) finish(user); };
    save.onclick = async () => {
      if (saving || reading || !active()) return;
      if (choice === user.avatar && !image) return finish(user);
      saving = true;
      status.textContent = '';
      lock();
      let updated;
      try {
        const response = await request('/profile', await guestAvatars.payload(choice, image));
        updated = response.user;
        if (!updated || updated.nick !== user.nick || updated.owner) throw Error('signin');
      } catch (error) {
        const code = error?.code || error?.message;
        status.textContent = code === 'rate' ? t.rate : code === 'signin' ? t.signin :
          code === 'avatar' || code === 'large' ? t.invalid : t.error;
        saving = false;
        lock();
        return;
      }
      saving = false;
      finish(updated);
    };
    select(Object.keys(pictures).includes(user.avatar) ? user.avatar : 'purple');
    root.replaceChildren(step);
    step.querySelector('h1').focus();
  };
})();
