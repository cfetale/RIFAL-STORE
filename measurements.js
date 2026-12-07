(() => {
  const methods = [...document.querySelectorAll('[data-method]')];
  const panels = {manual: document.getElementById('manualPanel'), sheet: document.getElementById('sheetPanel'), photo: document.getElementById('photoPanel')};
  const status = document.getElementById('measureStatus');
  let unit = 'cm';
  methods.forEach(btn => btn.addEventListener('click', () => {
    methods.forEach(item => { const active = item === btn; item.classList.toggle('active', active); item.setAttribute('aria-selected', String(active)); });
    Object.entries(panels).forEach(([key, panel]) => panel.hidden = key !== btn.dataset.method);
    status.textContent = btn.dataset.method === 'photo' ? 'ميزة القياس بالصور قيد التجهيز والمعايرة.' : 'اختر بياناتك ثم اضغط مراجعة المقاسات.';
  }));
  document.querySelectorAll('[data-unit]').forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.unit;
    if (next === unit) return;
    const factor = next === 'in' ? 1 / 2.54 : 2.54;
    document.querySelectorAll('#manualPanel input[type=number]').forEach(input => {
      if (input.value !== '') input.value = (Number(input.value) * factor).toFixed(1);
      input.placeholder = next === 'in' ? 'بالإنش' : 'بالسنتيمتر';
    });
    unit = next;
    document.querySelectorAll('[data-unit]').forEach(item => item.classList.toggle('active', item === btn));
    status.textContent = next === 'in' ? 'تم تغيير الوحدة إلى الإنش.' : 'تم تغيير الوحدة إلى السنتيمتر.';
  }));
  const fileInput = document.getElementById('measureFile');
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    document.getElementById('filePreview').textContent = file ? 'الملف المختار: ' + file.name + ' (' + Math.round(file.size / 1024) + ' KB)' : '';
  });
  document.getElementById('checkMeasurements').addEventListener('click', () => {
    const active = document.querySelector('[data-method].active')?.dataset.method;
    if (active === 'manual') {
      const fields = [...document.querySelectorAll('#manualPanel input[type=number]')];
      const missing = fields.filter(input => !input.value || Number(input.value) <= 0);
      if (missing.length) {
        status.textContent = 'باقي ' + missing.length + ' من المقاسات. أكملها أو أرفق ورقة الخياط بدلاً منها.';
        missing[0].focus();
        return;
      }
      status.textContent = 'تمت مراجعة وجود المقاسات التسعة. راجع الأرقام مع شريط القياس والخياط قبل اعتمادها.';
    } else if (active === 'sheet') {
      status.textContent = fileInput.files[0] ? 'تم اختيار الملف محلياً. رفعه وربطه بالطلب غير متاح حتى الآن.' : 'اختر صورة أو ملف PDF لورقة المقاسات أولاً.';
    } else {
      status.textContent = 'القياس الآلي بالصور غير متاح بعد؛ استخدم الإدخال اليدوي أو ورقة الخياط حالياً.';
    }
  });

  function collectDraft() {
    const active = document.querySelector('[data-method].active')?.dataset.method;
    const design = window.RIFALDesign?.get?.() || {};
    const draft = {
      brand: 'RIFAL',
      createdAt: new Date().toISOString(),
      design: {
        fabric: design.fabric, collar: design.collarLabel, cuff: design.cuffLabel,
        pocket: design.pocketLabel, chestOpening: design.placketLabel
      },
      measurementMethod: active,
      unit,
      measurements: active === 'manual' ? Object.fromEntries([...document.querySelectorAll('#manualPanel input[type=number]')].map(input => [input.id.replace('m-',''), input.value])) : null,
      notes: document.getElementById('measureNotes').value.trim(),
      attachmentName: active === 'sheet' ? (fileInput.files[0]?.name || null) : null,
      attachmentIncluded: false
    };
    return draft;
  }
  function draftText(draft) {
    const lines = [
      'RIFAL — ملخص تصميم ومقاسات الثوب',
      'التصميم: ' + Object.entries(draft.design).map(([k,v]) => v || 'غير محدد').join(' | '),
      'طريقة المقاس: ' + ({manual:'إدخال يدوي',sheet:'ورقة خياط مرفقة',photo:'مساعدة بالقياس'}[draft.measurementMethod] || 'غير محددة')
    ];
    if (draft.measurements) {
      const labels = {height:'الطول',thobe:'طول الثوب',shoulder:'عرض الكتف',chest:'محيط الصدر',waist:'محيط البطن',hip:'محيط الأرداف',sleeve:'طول الكم',neck:'محيط الرقبة',wrist:'محيط المعصم'};
      Object.entries(draft.measurements).forEach(([key,value]) => lines.push(labels[key] + ': ' + value + ' ' + (draft.unit === 'cm' ? 'سم' : 'إنش')));
    }
    if (draft.attachmentName) lines.push('اسم الملف المختار: ' + draft.attachmentName + ' (الملف نفسه غير مرفق في هذا الملخص)');
    if (draft.notes) lines.push('ملاحظات الخياط: ' + draft.notes);
    lines.push('تنبيه: مسودة محلية وليست طلباً مؤكداً أو مرسلاً للمتجر.');
    return lines.join('\\n');
  }
  document.getElementById('prepareOrder').addEventListener('click', async () => {
    const active = document.querySelector('[data-method].active')?.dataset.method;
    if (active === 'photo') { status.textContent = 'طريقة القياس بالصور لم تُفعّل بعد. اختر الإدخال اليدوي أو ورقة الخياط.'; return; }
    if (active === 'manual' && [...document.querySelectorAll('#manualPanel input[type=number]')].some(input => !input.value || Number(input.value) <= 0)) {
      status.textContent = 'أكمل المقاسات التسعة أولاً ثم جهّز الملخص.'; return;
    }
    if (active === 'sheet' && !fileInput.files[0]) { status.textContent = 'اختر ورقة المقاسات أولاً.'; return; }
    const draft = collectDraft();
    try {
      localStorage.setItem('rifal-order-draft', JSON.stringify(draft));
      await navigator.clipboard.writeText(draftText(draft));
      status.textContent = 'جهّزنا ملخص التصميم والمقاسات وحفظنا مسودة على هذا الجهاز، ونسخناها لك. هذا ليس طلباً مرسلاً بعد.';
    } catch {
      status.textContent = 'تعذّر النسخ أو الحفظ في هذا المتصفح. راجع صلاحيات المتصفح وحاول مرة ثانية.';
    }
  });
  document.getElementById('clearMeasurements').addEventListener('click', () => {
    document.querySelectorAll('#manualPanel input').forEach(input => input.value = '');
    document.getElementById('measureNotes').value = '';
    fileInput.value = '';
    document.getElementById('filePreview').textContent = '';
    localStorage.removeItem('rifal-order-draft');\n    status.textContent = 'تم مسح الحقول والمسودة المحلية من هذا الجهاز.';
  });
})();