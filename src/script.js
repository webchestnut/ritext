/* ==========================================================================
   ritext — логика приложения
   Разделы:
     1. Транслитерация
     2. Алфавит и вставка букв
     3. Редактор (contenteditable) + синхронизация с результатом
     4. Панель форматирования (жирный/курсив/подчёркивание/шрифт/размер)
     5. История изменений и кнопка «Обратно»
     6. Копирование / удаление (+ сброс состояния)
     7. Смена языка (перевод)
     8. Экспорт (TXT / PDF / DOCX) + ориентиры разрывов страниц
     9. Полноэкранный режим главного поля
     10. Смена темы (тёмная/светлая)
     11. Toast-уведомления
     12. Выбор тона (прозрачное «стекло» как у Apple)
     13. Язык интерфейса (RU / EN / LV) и плавные анимации
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 0. Локализация интерфейса (нужна раньше всего остального)           */
  /* ------------------------------------------------------------------ */

  // на время первой отрисовки отключаем CSS-переходы, чтобы при загрузке
  // не проигрывалась «анимация» из значений по умолчанию в сохранённые
  document.documentElement.classList.add('is-booting');

  const SUPPORTED_LANGS = ['ru', 'en', 'lv'];
  const SITE_LANG_STORAGE_KEY = 'translit-site-lang';

  const I18N = {
    ru: {
      docTitle: 'ritext',
      expand: 'Во весь экран', collapse: 'Свернуть',
      infoBtn: 'Информация', infoTitle: 'Информация', infoEmail: 'Электронная почта', infoVersion: 'Версия',
      expandAriaOn: 'Развернуть поле текста на весь экран', expandAriaOff: 'Свернуть поле текста',
      themeLight: 'Светлая тема', themeDark: 'Тёмная тема', themeAria: 'Переключить тему',
      toneBtn: 'Выбрать тон', toneTitle: 'Тон интерфейса', tonePopAria: 'Выбор тона интерфейса',
      toneGridAria: 'Готовые тона', toneCustom: 'Свой цвет',
      tone_none: 'Без тона', tone_graphite: 'Графит', tone_silver: 'Серебро',
      tone_blue: 'Синий', tone_indigo: 'Индиго', tone_purple: 'Фиолетовый',
      tone_pink: 'Розовый', tone_red: 'Красный', tone_orange: 'Оранжевый',
      tone_yellow: 'Жёлтый', tone_mint: 'Мята', tone_teal: 'Бирюза',
      tone_green: 'Зелёный', tone_lime: 'Лайм', tone_brown: 'Коричневый', tone_rose: 'Пудра',
      siteLangAria: 'Язык сайта', close: 'Закрыть', menuShow: 'Показать меню', menuHide: 'Скрыть меню',
      translateAria: 'Перевести текст', editorAria: 'Поле для текста',
      exportLabel: 'Экспорт', exportAria: 'Экспорт документа',
      alphabetAria: 'Русский алфавит', insertLetter: 'Вставить букву {letter}',
      closeFull: 'Закрыть полноэкранный режим',
      fmtBold: 'Жирный', fmtItalic: 'Курсив', fmtUnderline: 'Подчёркивание', fmtFont: 'Шрифт', fmtEmoji: 'Смайлики',
      fmtSizeDown: 'Уменьшить размер', fmtSizeUp: 'Увеличить размер',
      fontDefault: 'Обычный текст',
      langBtn: 'Язык ▾', lang_ru: 'Русский язык', lang_en: 'Английский язык', lang_lv: 'Латышский язык',
      revertLang: 'Исходный язык', undo: 'Обратно', copy: 'Копировать', clear: 'Удалить',
      editorPlaceholder: 'Начните печатать здесь…', resultTitle: 'Транслит',
      resultPlaceholder: 'Здесь появится транслит…',
      toastSelectFirst: 'Сначала выделите текст', toastNothingUndo: 'Нечего отменять', toastUndone: 'Отменено',
      toastNothingCopy: 'Нечего копировать', toastCopied: 'Скопировано',
      toastNothingTranslate: 'Нечего переводить', toastTranslating: 'Переводим…',
      toastTranslated: 'Переведено: {lang}', toastTranslateFail: 'Не удалось перевести. Проверьте подключение к интернету',
      toastReverted: 'Исходный текст возвращён',
      toastNothingExport: 'Нечего экспортировать', toastSaved: 'Файл сохранён',
      toastPdfPreparing: 'Готовим PDF…', toastPdfFail: 'Не удалось создать PDF', toastPdfOffline: 'Для экспорта PDF нужен интернет',
      toastDocxFail: 'Не удалось создать DOCX', toastDocxOffline: 'Для экспорта DOCX нужен интернет',
      toastTone: 'Тон: {name}', toastToneOff: 'Тон отключён', toastToneCustom: 'Тон: свой цвет',
      toastSiteLang: 'Язык сайта: {name}',
      stressBtn: 'Ударение', stressAria: 'Показать или скрыть ударения',
      stressOn: 'Ударения включены', stressOff: 'Ударения выключены',
      stressEmpty: 'Введите русский текст, чтобы поставить ударения',
      swapDirAria: 'Кириллица ↔ Латиница', swapToLat: 'Кириллица → Латиница', swapToCyr: 'Латиница → Кириллица',
      statChars: 'Символы', statWords: 'Слова', statPages: 'Стр.', pageGuide: 'стр. {n}',
      autosaveIdle: 'Черновик', autosaveSaving: 'Сохранение…', autosaveSaved: 'Сохранено',
      autosaveRestored: 'Черновик восстановлен',
      qrLabel: 'QR', qrBtn: 'Код', qrTitle: 'QR-код текста', qrHint: 'Отсканируйте камерой — откроется текст',
      qrDownload: 'Скачать PNG', qrEmpty: 'Сначала введите текст', qrTooLong: 'Текст слишком длинный для QR-кода (максимум около 1200 символов)',
      qrNoLib: 'Не удалось загрузить модуль QR. Проверьте интернет',
      ocrLabel: 'OCR', ocrBtn: 'OCR', ocrTitle: 'Текст из PDF или файла', ocrDrop: 'Перетащите PDF или текстовый файл сюда',
      ocrDropSub: 'PDF · TXT · MD · CSV · HTML — читаем сам текст, без «угадывания»',
      ocrWorking: 'Читаем текст…', ocrLangHint: 'Из PDF берётся текстовый слой — максимально точно',
      ocrDone: 'Текст из файла вставлен', ocrFail: 'Не удалось прочитать текст из файла', ocrNoLib: 'Не удалось загрузить модуль чтения PDF. Проверьте интернет',
      exportStressTitle: 'Экспорт TXT с ударениями',
      toastExportStress: 'TXT с ударениями сохранён',
      styleBtn: 'Стиль', styleTitle: 'Стиль интерфейса', styleBg: 'Фон',
      styleBgHint: 'Изображение только на фоне, не на блоках',
      styleBgPick: 'Выбрать фото', styleBgClear: 'Убрать',
      styleGlass: 'Стекло', styleNoBlur: 'Убрать размытие блоков',
      styleNoBlurHint: 'Фото фона будет видно чётче',
      styleBgSet: 'Фон установлен', styleBgRemoved: 'Фон убран',
      styleBgTooBig: 'Файл слишком большой (максимум 2,5 МБ)',
      styleBgBad: 'Нужен файл изображения', styleBgNone: 'Сначала выберите фото',
      stylePosX: 'По горизонтали', stylePosY: 'По вертикали', styleScale: 'Размер',
      stylePosHint: 'Пустые края заполняются размытым фото',
      styleFitWidth: 'По ширине', styleFitHeight: 'По высоте', styleFitCover: 'На весь экран',
      styleSeason: 'Сезон', styleSeasonHint: 'Атмосфера осени или зимы поверх темы',
      styleSeasonAria: 'Сезон интерфейса',
      seasonNone: 'Обычный', seasonAutumn: 'Осень', seasonWinter: 'Зима',
      toastSeasonNone: 'Обычный стиль', toastSeasonAutumn: 'Осенний стиль', toastSeasonWinter: 'Зимний стиль',
      toastSwapEmpty: 'Введите текст для переключения'
    },
    en: {
      docTitle: 'ritext',
      expand: 'Full screen', collapse: 'Collapse',
      infoBtn: 'Info', infoTitle: 'Information', infoEmail: 'Email', infoVersion: 'Version',
      expandAriaOn: 'Expand the text field to full screen', expandAriaOff: 'Collapse the text field',
      themeLight: 'Light theme', themeDark: 'Dark theme', themeAria: 'Switch theme',
      toneBtn: 'Choose tone', toneTitle: 'Interface tone', tonePopAria: 'Interface tone picker',
      toneGridAria: 'Preset tones', toneCustom: 'Custom color',
      tone_none: 'No tone', tone_graphite: 'Graphite', tone_silver: 'Silver',
      tone_blue: 'Blue', tone_indigo: 'Indigo', tone_purple: 'Purple',
      tone_pink: 'Pink', tone_red: 'Red', tone_orange: 'Orange',
      tone_yellow: 'Yellow', tone_mint: 'Mint', tone_teal: 'Teal',
      tone_green: 'Green', tone_lime: 'Lime', tone_brown: 'Brown', tone_rose: 'Blush',
      siteLangAria: 'Site language', close: 'Close', menuShow: 'Show menu', menuHide: 'Hide menu',
      translateAria: 'Translate text', editorAria: 'Text field',
      exportLabel: 'Export', exportAria: 'Export document',
      alphabetAria: 'Russian alphabet', insertLetter: 'Insert letter {letter}',
      closeFull: 'Exit full screen',
      fmtBold: 'Bold', fmtItalic: 'Italic', fmtUnderline: 'Underline', fmtFont: 'Font', fmtEmoji: 'Emoji',
      fmtSizeDown: 'Decrease size', fmtSizeUp: 'Increase size',
      fontDefault: 'Default text',
      langBtn: 'Language ▾', lang_ru: 'Russian', lang_en: 'English', lang_lv: 'Latvian',
      revertLang: 'Original language', undo: 'Undo', copy: 'Copy', clear: 'Clear',
      editorPlaceholder: 'Start typing here…', resultTitle: 'Transliteration',
      resultPlaceholder: 'The transliteration will appear here…',
      toastSelectFirst: 'Select some text first', toastNothingUndo: 'Nothing to undo', toastUndone: 'Undone',
      toastNothingCopy: 'Nothing to copy', toastCopied: 'Copied',
      toastNothingTranslate: 'Nothing to translate', toastTranslating: 'Translating…',
      toastTranslated: 'Translated: {lang}', toastTranslateFail: 'Couldn’t translate. Check your internet connection',
      toastReverted: 'Original text restored',
      toastNothingExport: 'Nothing to export', toastSaved: 'File saved',
      toastPdfPreparing: 'Preparing PDF…', toastPdfFail: 'Couldn’t create the PDF', toastPdfOffline: 'PDF export needs an internet connection',
      toastDocxFail: 'Couldn’t create the DOCX', toastDocxOffline: 'DOCX export needs an internet connection',
      toastTone: 'Tone: {name}', toastToneOff: 'Tone turned off', toastToneCustom: 'Tone: custom color',
      toastSiteLang: 'Site language: {name}',
      stressBtn: 'Stress', stressAria: 'Show or hide stress marks',
      stressOn: 'Stress marks on', stressOff: 'Stress marks off',
      stressEmpty: 'Enter Russian text to add stress marks',
      swapDirAria: 'Cyrillic ↔ Latin', swapToLat: 'Cyrillic → Latin', swapToCyr: 'Latin → Cyrillic',
      statChars: 'Characters', statWords: 'Words', statPages: 'Pages', pageGuide: 'page {n}',
      autosaveIdle: 'Draft', autosaveSaving: 'Saving…', autosaveSaved: 'Saved',
      autosaveRestored: 'Draft restored',
      qrLabel: 'QR', qrBtn: 'Code', qrTitle: 'QR code of the text', qrHint: 'Scan with your camera to open the text',
      qrDownload: 'Download PNG', qrEmpty: 'Enter some text first', qrTooLong: 'The text is too long for a QR code (about 1,200 characters max)',
      qrNoLib: 'Couldn’t load the QR module. Check your connection',
      ocrLabel: 'OCR', ocrBtn: 'OCR', ocrTitle: 'Text from a PDF or file', ocrDrop: 'Drop a PDF or text file here',
      ocrDropSub: 'PDF · TXT · MD · CSV · HTML — we read the actual text, no guessing',
      ocrWorking: 'Reading text…', ocrLangHint: 'Text is taken from the PDF’s text layer — as accurate as it gets',
      ocrDone: 'Text from the file inserted', ocrFail: 'Couldn’t read text from the file', ocrNoLib: 'Couldn’t load the PDF reader. Check your connection',
      exportStressTitle: 'Export TXT with stress marks',
      toastExportStress: 'TXT with stress marks saved',
      styleBtn: 'Style', styleTitle: 'Interface style', styleBg: 'Background',
      styleBgHint: 'The image sits behind the page, not on the panels',
      styleBgPick: 'Choose photo', styleBgClear: 'Remove',
      styleGlass: 'Glass', styleNoBlur: 'Remove panel blur',
      styleNoBlurHint: 'The background photo will look sharper',
      styleBgSet: 'Background set', styleBgRemoved: 'Background removed',
      styleBgTooBig: 'The file is too large (2.5 MB max)',
      styleBgBad: 'Please choose an image file', styleBgNone: 'Choose a photo first',
      stylePosX: 'Horizontal', stylePosY: 'Vertical', styleScale: 'Size',
      stylePosHint: 'Empty edges are filled with a blurred copy of the photo',
      styleFitWidth: 'Fit width', styleFitHeight: 'Fit height', styleFitCover: 'Fill screen',
      styleSeason: 'Season', styleSeasonHint: 'An autumn or winter mood on top of the theme',
      styleSeasonAria: 'Interface season',
      seasonNone: 'Default', seasonAutumn: 'Autumn', seasonWinter: 'Winter',
      toastSeasonNone: 'Default style', toastSeasonAutumn: 'Autumn style', toastSeasonWinter: 'Winter style',
      toastSwapEmpty: 'Enter some text to switch'
    },
    lv: {
      docTitle: 'ritext',
      expand: 'Pilnekrāna režīms', collapse: 'Samazināt',
      infoBtn: 'Informācija', infoTitle: 'Informācija', infoEmail: 'E-pasts', infoVersion: 'Versija',
      expandAriaOn: 'Izvērst teksta lauku pilnā ekrānā', expandAriaOff: 'Samazināt teksta lauku',
      themeLight: 'Gaišā tēma', themeDark: 'Tumšā tēma', themeAria: 'Pārslēgt tēmu',
      toneBtn: 'Izvēlēties toni', toneTitle: 'Saskarnes tonis', tonePopAria: 'Saskarnes toņa izvēle',
      toneGridAria: 'Gatavie toņi', toneCustom: 'Sava krāsa',
      tone_none: 'Bez toņa', tone_graphite: 'Grafīts', tone_silver: 'Sudrabs',
      tone_blue: 'Zils', tone_indigo: 'Indigo', tone_purple: 'Violets',
      tone_pink: 'Rozā', tone_red: 'Sarkans', tone_orange: 'Oranžs',
      tone_yellow: 'Dzeltens', tone_mint: 'Piparmētra', tone_teal: 'Tirkīzs',
      tone_green: 'Zaļš', tone_lime: 'Laims', tone_brown: 'Brūns', tone_rose: 'Pūderrozā',
      siteLangAria: 'Vietnes valoda', close: 'Aizvērt', menuShow: 'Rādīt izvēlni', menuHide: 'Paslēpt izvēlni',
      translateAria: 'Tulkot tekstu', editorAria: 'Teksta lauks',
      exportLabel: 'Eksports', exportAria: 'Dokumenta eksports',
      alphabetAria: 'Krievu alfabēts', insertLetter: 'Ievietot burtu {letter}',
      closeFull: 'Aizvērt pilnekrāna režīmu',
      fmtBold: 'Treknraksts', fmtItalic: 'Kursīvs', fmtUnderline: 'Pasvītrojums', fmtFont: 'Šrifts', fmtEmoji: 'Emocijzīmes',
      fmtSizeDown: 'Samazināt izmēru', fmtSizeUp: 'Palielināt izmēru',
      fontDefault: 'Parasts teksts',
      langBtn: 'Valoda ▾', lang_ru: 'Krievu valoda', lang_en: 'Angļu valoda', lang_lv: 'Latviešu valoda',
      revertLang: 'Oriģinālvaloda', undo: 'Atsaukt', copy: 'Kopēt', clear: 'Dzēst',
      editorPlaceholder: 'Sāciet rakstīt šeit…', resultTitle: 'Transliterācija',
      resultPlaceholder: 'Šeit parādīsies transliterācija…',
      toastSelectFirst: 'Vispirms atlasiet tekstu', toastNothingUndo: 'Nav ko atsaukt', toastUndone: 'Atsaukts',
      toastNothingCopy: 'Nav ko kopēt', toastCopied: 'Nokopēts',
      toastNothingTranslate: 'Nav ko tulkot', toastTranslating: 'Tulkojam…',
      toastTranslated: 'Iztulkots: {lang}', toastTranslateFail: 'Neizdevās iztulkot. Pārbaudiet interneta savienojumu',
      toastReverted: 'Atgriezts oriģinālais teksts',
      toastNothingExport: 'Nav ko eksportēt', toastSaved: 'Fails saglabāts',
      toastPdfPreparing: 'Gatavojam PDF…', toastPdfFail: 'Neizdevās izveidot PDF', toastPdfOffline: 'PDF eksportam nepieciešams internets',
      toastDocxFail: 'Neizdevās izveidot DOCX', toastDocxOffline: 'DOCX eksportam nepieciešams internets',
      toastTone: 'Tonis: {name}', toastToneOff: 'Tonis izslēgts', toastToneCustom: 'Tonis: sava krāsa',
      toastSiteLang: 'Vietnes valoda: {name}',
      stressBtn: 'Uzsvars', stressAria: 'Rādīt vai paslēpt uzsvarus',
      stressOn: 'Uzsvari ieslēgti', stressOff: 'Uzsvari izslēgti',
      stressEmpty: 'Ievadiet tekstu krievu valodā, lai pievienotu uzsvarus',
      swapDirAria: 'Kirilica ↔ latīņu burti', swapToLat: 'Kirilica → latīņu burti', swapToCyr: 'Latīņu burti → kirilica',
      statChars: 'Simboli', statWords: 'Vārdi', statPages: 'Lpp.', pageGuide: '{n}. lpp.',
      autosaveIdle: 'Melnraksts', autosaveSaving: 'Saglabā…', autosaveSaved: 'Saglabāts',
      autosaveRestored: 'Melnraksts atjaunots',
      qrLabel: 'QR', qrBtn: 'Kods', qrTitle: 'Teksta QR kods', qrHint: 'Noskenējiet ar kameru, lai atvērtu tekstu',
      qrDownload: 'Lejupielādēt PNG', qrEmpty: 'Vispirms ievadiet tekstu', qrTooLong: 'Teksts ir pārāk garš QR kodam (maks. apmēram 1200 rakstzīmju)',
      qrNoLib: 'Neizdevās ielādēt QR moduli. Pārbaudiet internetu',
      ocrLabel: 'OCR', ocrBtn: 'OCR', ocrTitle: 'Teksts no PDF vai faila', ocrDrop: 'Ievelciet PDF vai teksta failu šeit',
      ocrDropSub: 'PDF · TXT · MD · CSV · HTML — nolasām pašu tekstu, bez minēšanas',
      ocrWorking: 'Nolasām tekstu…', ocrLangHint: 'Teksts tiek ņemts no PDF teksta slāņa — maksimāli precīzi',
      ocrDone: 'Teksts no faila ievietots', ocrFail: 'Neizdevās nolasīt tekstu no faila', ocrNoLib: 'Neizdevās ielādēt PDF lasītāju. Pārbaudiet internetu',
      exportStressTitle: 'Eksportēt TXT ar uzsvariem',
      toastExportStress: 'TXT ar uzsvariem saglabāts',
      styleBtn: 'Stils', styleTitle: 'Saskarnes stils', styleBg: 'Fons',
      styleBgHint: 'Attēls ir tikai fonā, nevis uz blokiem',
      styleBgPick: 'Izvēlēties foto', styleBgClear: 'Noņemt',
      styleGlass: 'Stikls', styleNoBlur: 'Noņemt bloku izplūdumu',
      styleNoBlurHint: 'Fona foto būs skaidrāks',
      styleBgSet: 'Fons iestatīts', styleBgRemoved: 'Fons noņemts',
      styleBgTooBig: 'Fails ir pārāk liels (maks. 2,5 MB)',
      styleBgBad: 'Izvēlieties attēla failu', styleBgNone: 'Vispirms izvēlieties foto',
      stylePosX: 'Horizontāli', stylePosY: 'Vertikāli', styleScale: 'Izmērs',
      stylePosHint: 'Tukšās malas tiek aizpildītas ar izplūdušu foto',
      styleFitWidth: 'Pēc platuma', styleFitHeight: 'Pēc augstuma', styleFitCover: 'Uz visu ekrānu',
      styleSeason: 'Sezona', styleSeasonHint: 'Rudens vai ziemas noskaņa virs tēmas',
      styleSeasonAria: 'Saskarnes sezona',
      seasonNone: 'Parasts', seasonAutumn: 'Rudens', seasonWinter: 'Ziema',
      toastSeasonNone: 'Parastais stils', toastSeasonAutumn: 'Rudens stils', toastSeasonWinter: 'Ziemas stils',
      toastSwapEmpty: 'Ievadiet tekstu, lai pārslēgtu'
    }
  };

  let appReady = false; // станет true после полной инициализации (нужно для applyLanguage)
  let siteLang = 'ru';
  try {
    const savedLang = localStorage.getItem(SITE_LANG_STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(savedLang)) siteLang = savedLang;
  } catch (err) { /* недоступно — не критично */ }

  // t('ключ', { переменная: значение }) — текст на текущем языке сайта
  function t(key, vars) {
    const raw = (I18N[siteLang] && I18N[siteLang][key]) ?? I18N.ru[key] ?? key;
    return String(raw).replace(/\{(\w+)\}/g, (m, name) =>
      vars && vars[name] !== undefined ? vars[name] : m);
  }

  /* ------------------------------------------------------------------ */
  /* 0b. Библиотеки и шрифты — только по требованию (быстрый старт)       */
  /* ------------------------------------------------------------------ */

  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
  const LIBS = {
    jszip:       { src: CDN + 'jszip/3.10.1/jszip.min.js',          ready: () => window.JSZip },
    html2canvas: { src: CDN + 'html2canvas/1.4.1/html2canvas.min.js', ready: () => window.html2canvas },
    jspdf:       { src: CDN + 'jspdf/2.5.1/jspdf.umd.min.js',        ready: () => window.jspdf },
    qrcode:      { src: CDN + 'qrcodejs/1.0.0/qrcode.min.js',        ready: () => window.QRCode },
    pdfjs:       { src: CDN + 'pdf.js/3.11.174/pdf.min.js',          ready: () => window.pdfjsLib }
  };
  const libPromises = {};
  function loadLib(name) {
    const lib = LIBS[name];
    if (!lib) return Promise.reject(new Error('lib missing: ' + name));
    if (lib.ready()) return Promise.resolve(lib.ready());
    if (!libPromises[name]) {
      libPromises[name] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = lib.src;
        s.async = true;
        s.onload = () => (lib.ready() ? resolve(lib.ready()) : reject(new Error('lib missing: ' + name)));
        s.onerror = () => { s.remove(); delete libPromises[name]; reject(new Error('lib missing: ' + name)); };
        document.head.appendChild(s);
      });
    }
    return libPromises[name];
  }
  // «прогрев»: начинаем качать библиотеку, как только пользователь наводит на кнопку
  function warmLibs(btn, names) {
    if (!btn) return;
    const go = () => names.forEach((n) => loadLib(n).catch(() => {}));
    ['pointerenter', 'focus', 'touchstart'].forEach((ev) => btn.addEventListener(ev, go, { passive: true, once: true }));
  }

  const EDITOR_FONTS_URL = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Unbounded:wght@400;500;600&family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600&family=Sora:wght@400;500;600&family=Fraunces:opsz,wght@9..144,400;9..144,500&family=JetBrains+Mono:wght@400;500&display=swap';
  let editorFontsLink = null;
  function loadEditorFonts() {
    if (editorFontsLink) return;
    editorFontsLink = document.createElement('link');
    editorFontsLink.rel = 'stylesheet';
    editorFontsLink.href = EDITOR_FONTS_URL;
    document.head.appendChild(editorFontsLink);
  }

  /* ------------------------------------------------------------------ */
  /* 1. Транслитерация                                                   */
  /* ------------------------------------------------------------------ */

  const TRANSLIT_MAP = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd',
    'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z', 'и': 'i',
    'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n',
    'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't',
    'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch',
    'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '',
    'э': 'e', 'ю': 'yu', 'я': 'ya'
  };

  function transliterateChar(ch) {
    const lower = ch.toLowerCase();
    const mapped = TRANSLIT_MAP[lower];
    if (mapped === undefined) return ch;
    if (ch === lower) return mapped;
    return mapped.charAt(0).toUpperCase() + mapped.slice(1);
  }

  function transliterate(text) {
    let out = '';
    for (const ch of text) out += transliterateChar(ch);
    return out;
  }

  // Латиница → кириллица (для кнопки ⇄). Обрабатываем длинные сочетания первыми.
  const LAT_TO_CYR_SEQ = [
    ['shch', 'щ'], ['Shch', 'Щ'], ['SHCH', 'Щ'],
    ['sch', 'щ'], ['Sch', 'Щ'], ['SCH', 'Щ'],
    ['zh', 'ж'], ['Zh', 'Ж'], ['ZH', 'Ж'],
    ['kh', 'х'], ['Kh', 'Х'], ['KH', 'Х'],
    ['ts', 'ц'], ['Ts', 'Ц'], ['TS', 'Ц'],
    ['ch', 'ч'], ['Ch', 'Ч'], ['CH', 'Ч'],
    ['sh', 'ш'], ['Sh', 'Ш'], ['SH', 'Ш'],
    ['yu', 'ю'], ['Yu', 'Ю'], ['YU', 'Ю'],
    ['ya', 'я'], ['Ya', 'Я'], ['YA', 'Я'],
    ['yo', 'ё'], ['Yo', 'Ё'], ['YO', 'Ё'],
    ['ye', 'е'], ['Ye', 'Е'], ['YE', 'Е']
  ];
  const LAT_TO_CYR_CHAR = {
    a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и',
    y: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р',
    s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х',
    A: 'А', B: 'Б', V: 'В', G: 'Г', D: 'Д', E: 'Е', Z: 'З', I: 'И',
    Y: 'Й', K: 'К', L: 'Л', M: 'М', N: 'Н', O: 'О', P: 'П', R: 'Р',
    S: 'С', T: 'Т', U: 'У', F: 'Ф', H: 'Х'
  };

  function latinToCyrillic(text) {
    let out = '';
    let i = 0;
    while (i < text.length) {
      let matched = false;
      for (const [lat, cyr] of LAT_TO_CYR_SEQ) {
        if (text.substr(i, lat.length) === lat) {
          out += cyr;
          i += lat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      const ch = text[i];
      out += LAT_TO_CYR_CHAR[ch] !== undefined ? LAT_TO_CYR_CHAR[ch] : ch;
      i += 1;
    }
    return out;
  }

  function isMostlyCyrillic(text) {
    const cyr = (text.match(/[а-яёА-ЯЁ]/g) || []).length;
    const lat = (text.match(/[a-zA-Z]/g) || []).length;
    return cyr >= lat;
  }

  /* ------------------------------------------------------------------ */
  /* 1b. Ударения (словарь + применение)                                  */
  /* ------------------------------------------------------------------ */

  // Только знак ударения (combining acute U+0301). Не трогаем й/ё и прочие
  // диакритики — иначе NFD ломает «й» → «и» и словарь перестаёт находить слова.
  const STRESS_MARK = '\u0301';

  function removeStressMarks(text) {
    // Удаляем только акут ударения, оставляя й, ё и т.п. нетронутыми
    return text.replace(/\u0301/g, '');
  }

  // Словарь: ключ — слово в нижнем регистре БЕЗ ударения,
  // значение — индекс ударной гласной (0-based) в этом слове.
  // Так надёжнее, чем хранить готовые строки с диакритикой.
  // Индекс указывает на гласную, после которой ставится ́.
  const VOWELS = new Set('аеёиоуыэюяАЕЁИОУЫЭЮЯ'.split(''));

  // [слово, индекс_ударной_гласной]
  const STRESS_ENTRIES = [
    // приветствия
    ['привет', 4], ['здравствуйте', 3], ['здравствуй', 3],
    ['спасибо', 4], ['пожалуйста', 3], ['досвидания', 6],
    ['прощай', 4], ['доброе', 1], ['утро', 0],
    ['вечер', 1], ['сегодня', 3], ['завтра', 1],
    ['вчера', 4], ['сейчас', 4], ['всегда', 5], ['никогда', 6],
    // местоимения / вопросы
    ['она', 2], ['оно', 2], ['они', 2],
    ['куда', 3], ['откуда', 3], ['когда', 4], ['почему', 5],
    ['зачем', 3], ['какой', 3], ['какая', 3], ['какое', 3], ['какие', 3],
    ['сколько', 2],
    // существительные
    ['человек', 5], ['люди', 1], ['мужчина', 1], ['женщина', 1],
    ['ребёнок', 3], ['ребенок', 3], ['дети', 1],
    ['друзья', 5], ['семья', 4], ['мама', 1], ['папа', 1],
    ['отец', 2], ['сестра', 5], ['жена', 3], ['имя', 0],
    ['город', 1], ['страна', 5], ['россия', 4],
    ['москва', 5], ['москве', 5], ['москвы', 5], ['москву', 5], ['москвой', 5],
    ['петербург', 6], ['улица', 0], ['улице', 0], ['улицы', 0], ['улицу', 0],
    ['квартира', 5], ['школа', 2], ['университет', 9], ['работа', 3],
    ['время', 2], ['месяц', 1], ['неделя', 3],
    ['минута', 3], ['секунда', 3], ['книга', 2],
    ['письмо', 5], ['телефон', 5], ['компьютер', 5],
    ['интернет', 6], ['язык', 2], ['русский', 1],
    ['английский', 4], ['любовь', 3], ['счастье', 2],
    ['вода', 3], ['молоко', 5], ['еда', 2], ['деньги', 1],
    ['машина', 3], ['автобус', 3], ['поезд', 1],
    ['самолёт', 5], ['самолет', 5],
    ['щербаков', 6], ['щербакова', 6], ['щербакову', 6], ['щербаковым', 6],
    // глаголы
    ['иметь', 2], ['делать', 1], ['говорить', 5], ['сказать', 4],
    ['думать', 1], ['хотеть', 3], ['видеть', 1], ['слышать', 2],
    ['идти', 3], ['ехать', 0], ['живу', 3], ['живёт', 3], ['живет', 3],
    ['работать', 3], ['учиться', 2], ['читать', 3],
    ['писать', 3], ['любить', 3], ['нравиться', 2],
    ['понимать', 5], ['помнить', 1], ['забыть', 3],
    ['прийти', 5], ['уйти', 3], ['открыть', 4], ['закрыть', 4],
    ['начать', 3], ['кончить', 1], ['закончить', 3],
    // прилагательные / наречия
    ['большой', 5], ['маленький', 1], ['хороший', 3],
    ['плохой', 4], ['новый', 1], ['старый', 2],
    ['красивый', 4], ['интересный', 5], ['важный', 1],
    ['первый', 1], ['последний', 4], ['другой', 4],
    ['очень', 0], ['много', 2], ['мало', 1], ['хорошо', 5],
    ['плохо', 2], ['быстро', 1], ['медленно', 1],
    ['ещё', 2], ['еще', 2], ['уже', 2], ['тоже', 1],
    ['только', 1], ['почти', 4], ['совсем', 4], ['иногда', 5],
    // указательные / притяжательные
    ['это', 0], ['этот', 0], ['эта', 0], ['эти', 0],
    ['того', 3], ['тому', 3],
    ['моя', 2], ['моё', 2], ['мое', 2], ['мои', 2],
    ['твоя', 3], ['твоё', 3], ['твое', 3], ['твои', 3],
    ['наша', 1], ['наше', 1], ['наши', 1],
    ['ваша', 1], ['ваше', 1], ['ваши', 1],
    ['его', 2], ['её', 1], ['ее', 1],
    ['себя', 3], ['себе', 3], ['собой', 3],
    // доп. частые
    ['потому', 5], ['поэтому', 2], ['сейчас', 4],
    ['можно', 1], ['нужно', 1], ['нельзя', 5],
    ['здесь', 2], ['теперь', 3], ['потом', 3],
    ['сначала', 4], ['наконец', 5], ['вдруг', 2],
    ['пример', 4], ['вопрос', 4], ['ответ', 3],
    ['слово', 2], 'текст', // handled below
  ];

  // Собираем Map: слово → индекс гласной
  const STRESS_DICT = new Map();
  for (const entry of STRESS_ENTRIES) {
    if (typeof entry === 'string') continue; // skip accidental
    const [word, idx] = entry;
    if (typeof word === 'string' && typeof idx === 'number') {
      STRESS_DICT.set(word, idx);
    }
  }
  // Дополнения одной строкой
  STRESS_DICT.set('текст', 1);
  STRESS_DICT.set('пример', 4);
  STRESS_DICT.set('день', 1); // single syllable — stress on the vowel
  STRESS_DICT.set('ночь', 1);
  STRESS_DICT.set('год', 1);
  STRESS_DICT.set('час', 1);
  STRESS_DICT.set('дом', 1);
  STRESS_DICT.set('друг', 2);
  STRESS_DICT.set('сын', 1);
  STRESS_DICT.set('брат', 2);
  STRESS_DICT.set('муж', 1);
  STRESS_DICT.set('мать', 1);
  STRESS_DICT.set('дочь', 1);
  STRESS_DICT.set('мир', 1);
  STRESS_DICT.set('жизнь', 1);
  STRESS_DICT.set('хлеб', 2);
  STRESS_DICT.set('я', 0);
  STRESS_DICT.set('ты', 1);
  STRESS_DICT.set('он', 0);
  STRESS_DICT.set('мы', 1);
  STRESS_DICT.set('вы', 1);
  STRESS_DICT.set('кто', 2);
  STRESS_DICT.set('что', 2);
  STRESS_DICT.set('где', 2);
  STRESS_DICT.set('как', 1);
  STRESS_DICT.set('чей', 1);
  STRESS_DICT.set('там', 1);
  STRESS_DICT.set('тут', 1);

  // Расширенный словарь частых слов
  STRESS_DICT.set('приветствие', 5);
  STRESS_DICT.set('пожалуйста', 3);
  STRESS_DICT.set('извините', 3);
  STRESS_DICT.set('извини', 3);
  STRESS_DICT.set('спасибо', 4);
  STRESS_DICT.set('здравствуйте', 3);
  STRESS_DICT.set('досвидания', 6);
  STRESS_DICT.set('хорошо', 5);
  STRESS_DICT.set('плохо', 2);
  STRESS_DICT.set('понятно', 3);
  STRESS_DICT.set('конечно', 3);
  STRESS_DICT.set('наверное', 3);
  STRESS_DICT.set('возможно', 5);
  STRESS_DICT.set('действительно', 4);
  STRESS_DICT.set('обязательно', 5);
  STRESS_DICT.set('прекрасно', 4);
  STRESS_DICT.set('замечательно', 4);
  STRESS_DICT.set('интересно', 5);
  STRESS_DICT.set('красиво', 4);
  STRESS_DICT.set('быстро', 1);
  STRESS_DICT.set('медленно', 1);
  STRESS_DICT.set('сегодня', 3);
  STRESS_DICT.set('завтра', 1);
  STRESS_DICT.set('вчера', 4);
  STRESS_DICT.set('сейчас', 4);
  STRESS_DICT.set('потом', 3);
  STRESS_DICT.set('раньше', 1);
  STRESS_DICT.set('всегда', 5);
  STRESS_DICT.set('никогда', 6);
  STRESS_DICT.set('иногда', 5);
  STRESS_DICT.set('часто', 1);
  STRESS_DICT.set('редко', 1);
  STRESS_DICT.set('человек', 5);
  STRESS_DICT.set('люди', 1);
  STRESS_DICT.set('ребёнок', 3);
  STRESS_DICT.set('ребенок', 3);
  STRESS_DICT.set('дети', 1);
  STRESS_DICT.set('семья', 4);
  STRESS_DICT.set('работа', 3);
  STRESS_DICT.set('школа', 2);
  STRESS_DICT.set('университет', 9);
  STRESS_DICT.set('студент', 4);
  STRESS_DICT.set('учитель', 2);
  STRESS_DICT.set('ученик', 3);
  STRESS_DICT.set('книга', 2);
  STRESS_DICT.set('письмо', 5);
  STRESS_DICT.set('слово', 2);
  STRESS_DICT.set('предложение', 6);
  STRESS_DICT.set('вопрос', 4);
  STRESS_DICT.set('ответ', 3);
  STRESS_DICT.set('проблема', 5);
  STRESS_DICT.set('решение', 3);
  STRESS_DICT.set('время', 2);
  STRESS_DICT.set('день', 1);
  STRESS_DICT.set('неделя', 3);
  STRESS_DICT.set('месяц', 1);
  STRESS_DICT.set('год', 1);
  STRESS_DICT.set('утро', 0);
  STRESS_DICT.set('вечер', 1);
  STRESS_DICT.set('ночь', 1);
  STRESS_DICT.set('город', 1);
  STRESS_DICT.set('страна', 5);
  STRESS_DICT.set('россия', 4);
  STRESS_DICT.set('москва', 5);
  STRESS_DICT.set('петербург', 6);
  STRESS_DICT.set('улица', 0);
  STRESS_DICT.set('дом', 1);
  STRESS_DICT.set('квартира', 5);
  STRESS_DICT.set('машина', 3);
  STRESS_DICT.set('автобус', 3);
  STRESS_DICT.set('поезд', 1);
  STRESS_DICT.set('самолёт', 5);
  STRESS_DICT.set('самолет', 5);
  STRESS_DICT.set('телефон', 5);
  STRESS_DICT.set('компьютер', 5);
  STRESS_DICT.set('интернет', 6);
  STRESS_DICT.set('сайт', 1);
  STRESS_DICT.set('язык', 2);
  STRESS_DICT.set('русский', 1);
  STRESS_DICT.set('английский', 4);
  STRESS_DICT.set('латышский', 3);
  STRESS_DICT.set('жизнь', 1);
  STRESS_DICT.set('любовь', 3);
  STRESS_DICT.set('счастье', 2);
  STRESS_DICT.set('здоровье', 3);
  STRESS_DICT.set('деньги', 1);
  STRESS_DICT.set('работа', 3);
  STRESS_DICT.set('делать', 1);
  STRESS_DICT.set('говорить', 5);
  STRESS_DICT.set('сказать', 4);
  STRESS_DICT.set('видеть', 1);
  STRESS_DICT.set('слышать', 2);
  STRESS_DICT.set('думать', 1);
  STRESS_DICT.set('знать', 2);
  STRESS_DICT.set('хотеть', 3);
  STRESS_DICT.set('мочь', 1);
  STRESS_DICT.set('нужно', 1);
  STRESS_DICT.set('можно', 1);
  STRESS_DICT.set('нельзя', 5);
  STRESS_DICT.set('должен', 1);
  STRESS_DICT.set('должна', 3);
  STRESS_DICT.set('должны', 3);
  STRESS_DICT.set('жить', 1);
  STRESS_DICT.set('живу', 3);
  STRESS_DICT.set('живёт', 3);
  STRESS_DICT.set('работает', 3);
  STRESS_DICT.set('работает', 3);
  STRESS_DICT.set('понимать', 5);
  STRESS_DICT.set('понимаю', 5);
  STRESS_DICT.set('помогать', 5);
  STRESS_DICT.set('помоги', 3);
  STRESS_DICT.set('пожалуй', 3);
  STRESS_DICT.set('большой', 5);
  STRESS_DICT.set('маленький', 1);
  STRESS_DICT.set('новый', 1);
  STRESS_DICT.set('старый', 2);
  STRESS_DICT.set('хороший', 3);
  STRESS_DICT.set('плохой', 4);
  STRESS_DICT.set('красивый', 4);
  STRESS_DICT.set('первый', 1);
  STRESS_DICT.set('последний', 4);
  STRESS_DICT.set('другой', 4);
  STRESS_DICT.set('каждый', 1);
  STRESS_DICT.set('весь', 1);
  STRESS_DICT.set('все', 1);
  STRESS_DICT.set('всё', 1);
  STRESS_DICT.set('это', 0);
  STRESS_DICT.set('этот', 0);
  STRESS_DICT.set('эта', 0);
  STRESS_DICT.set('эти', 0);
  STRESS_DICT.set('здесь', 2);
  STRESS_DICT.set('там', 1);
  STRESS_DICT.set('сюда', 3);
  STRESS_DICT.set('туда', 3);
  STRESS_DICT.set('откуда', 3);
  STRESS_DICT.set('куда', 3);
  STRESS_DICT.set('когда', 4);
  STRESS_DICT.set('почему', 5);
  STRESS_DICT.set('потому', 5);
  STRESS_DICT.set('поэтому', 2);
  STRESS_DICT.set('если', 0);
  STRESS_DICT.set('чтобы', 1);
  STRESS_DICT.set('также', 1);
  STRESS_DICT.set('тоже', 1);
  STRESS_DICT.set('только', 1);
  STRESS_DICT.set('ещё', 2);
  STRESS_DICT.set('еще', 2);
  STRESS_DICT.set('уже', 2);
  STRESS_DICT.set('очень', 0);
  STRESS_DICT.set('совсем', 4);
  STRESS_DICT.set('почти', 4);
  STRESS_DICT.set('примерно', 3);
  STRESS_DICT.set('например', 4);
  STRESS_DICT.set('документ', 5);
  STRESS_DICT.set('подпись', 3);
  STRESS_DICT.set('имя', 0);
  STRESS_DICT.set('фамилия', 3);
  STRESS_DICT.set('отчество', 2);
  STRESS_DICT.set('адрес', 2);
  STRESS_DICT.set('номер', 1);
  STRESS_DICT.set('дата', 1);
  STRESS_DICT.set('транслит', 5);
  STRESS_DICT.set('ударение', 3);



  // Частотный словарь ударений (дополнение)
  const FREQ_STRESS = [
    ['который', 4], ['которая', 4], ['которое', 4], ['которые', 4],
    ['этот', 0], ['эта', 0], ['это', 0], ['эти', 0],
    ['быть', 1], ['есть', 0], ['был', 1], ['была', 3], ['было', 1], ['были', 1],
    ['сказать', 4], ['говорить', 5], ['сказал', 4], ['говорит', 5],
    ['мочь', 1], ['может', 1], ['можно', 1], ['нужно', 1],
    ['знать', 2], ['хотеть', 3], ['хочу', 3], ['хочет', 1],
    ['видеть', 1], ['видеть', 1], ['видел', 1],
    ['идти', 2], ['пойти', 3], ['прийти', 4],
    ['делать', 1], ['сделать', 2], ['работает', 3],
    ['думать', 1], ['понимать', 5], ['помнить', 1],
    ['жить', 1], ['люблю', 3], ['любит', 1],
    ['новый', 1], ['новая', 1], ['новое', 1], ['новые', 1],
    ['большой', 5], ['маленький', 1], ['хороший', 3], ['плохой', 4],
    ['первый', 1], ['второй', 4], ['последний', 4],
    ['русский', 1], ['российский', 4],
    ['человек', 5], ['люди', 1], ['мужчина', 3], ['женщина', 1],
    ['ребёнок', 3], ['ребенок', 3], ['дети', 1],
    ['друг', 2], ['подруга', 4], ['семья', 4],
    ['дом', 1], ['город', 1], ['страна', 5], ['мир', 1],
    ['время', 2], ['день', 1], ['год', 1], ['жизнь', 1],
    ['работа', 3], ['дело', 1], ['вопрос', 4], ['ответ', 3],
    ['слово', 2], ['язык', 2], ['книга', 2], ['письмо', 5],
    ['вода', 3], ['земля', 4], ['огонь', 2], ['воздух', 1],
    ['сегодня', 3], ['завтра', 1], ['вчера', 4], ['сейчас', 4],
    ['здесь', 2], ['там', 1], ['сюда', 3], ['туда', 3],
    ['когда', 4], ['почему', 5], ['потому', 5], ['если', 0],
    ['также', 1], ['тоже', 1], ['только', 1], ['уже', 2], ['ещё', 2], ['еще', 2],
    ['очень', 0], ['снова', 2], ['опять', 2], ['почти', 4],
    ['спасибо', 4], ['пожалуйста', 3], ['здравствуйте', 3], ['привет', 4],
    ['хорошо', 5], ['плохо', 2], ['конечно', 3], ['ладно', 1],
    ['москва', 5], ['россия', 4], ['петербург', 6],
    ['документ', 5], ['подпись', 3], ['фамилия', 3], ['отчество', 2],
    ['телефон', 5], ['компьютер', 5], ['интернет', 6],
    ['школа', 2], ['университет', 9], ['студент', 4],
    ['машина', 3], ['дорога', 3], ['улица', 0],
    ['утро', 0], ['вечер', 1], ['ночь', 1], ['неделя', 3], ['месяц', 1],
    ['деньги', 1], ['рубль', 1], ['цена', 3],
    ['проблема', 5], ['решение', 3], ['помощь', 1],
    ['правда', 1], ['ложь', 1], ['история', 2],
    ['музыка', 1], ['фильм', 1], ['игра', 2],
    ['счастье', 2], ['любовь', 3], ['здоровье', 3],
    ['важно', 1], ['интересно', 5], ['понятно', 3],
    ['вместе', 1], ['один', 2], ['одна', 2], ['одно', 2],
    ['всегда', 5], ['никогда', 6], ['иногда', 5],
    ['каждый', 1], ['весь', 1], ['все', 1], ['всё', 1],
    ['надо', 1], ['должен', 1], ['должна', 3],
    ['через', 1], ['между', 1], ['после', 1], ['перед', 1],
    ['около', 1], ['против', 1], ['вместо', 2]
  ];
  FREQ_STRESS.forEach(([w, i]) => { if (!STRESS_DICT.has(w)) STRESS_DICT.set(w, i); });

  // Исправления: в этих словах индекс был указан неверно (не на гласную или не на ту гласную)
  [
    ['мужчина', 4], ['примерно', 4], ['подпись', 1], ['отчество', 0], ['адрес', 3],
    ['транслит', 6], ['ударение', 2], ['здоровье', 4], ['приветствие', 4],
    ['извини', 5], ['извините', 5], ['ученик', 4], ['предложение', 7],
    ['возможно', 4], ['действительно', 6], ['обязательно', 4], ['прекрасно', 5],
    ['замечательно', 5], ['помоги', 5], ['сначала', 2], ['игра', 3],
    ['который', 3], ['которая', 3], ['которое', 3], ['которые', 3],
    ['пойти', 4], ['люблю', 4], ['идти', 3]
  ].forEach(([w, i]) => STRESS_DICT.set(w, i));
  function vowelIndices(lower) {
    const idxs = [];
    for (let i = 0; i < lower.length; i++) {
      if (VOWELS.has(lower[i])) idxs.push(i);
    }
    return idxs;
  }

  function applyStressToWord(word) {
    const clean = removeStressMarks(word);
    const lower = clean.toLowerCase();
    const vowels = vowelIndices(lower);

    // Односложные — тоже помечаем (пользователь просил ударение на всех словах)
    let stressIdx;
    if (lower.indexOf('ё') >= 0) {
      return clean; // «ё» всегда ударная и уже выделена буквой — лишний значок не ставим
    } else if (STRESS_DICT.has(lower)) {
      stressIdx = STRESS_DICT.get(lower);
      if (stressIdx < 0 || stressIdx >= lower.length || !VOWELS.has(lower[stressIdx])) {
        // битый индекс в словаре — fallback
        stressIdx = vowels.length ? vowels[vowels.length - 1] : -1;
      }
    } else if (vowels.length === 1) {
      stressIdx = vowels[0];
    } else if (vowels.length === 2) {
      // двусложные: чаще ударение на первой гласной
      stressIdx = vowels[0];
    } else if (vowels.length >= 3) {
      // многосложные без словаря: предпоследняя гласная (часто ближе к норме)
      stressIdx = vowels[vowels.length - 2];
    } else {
      return word; // нет гласных
    }

    let result = '';
    for (let i = 0; i < clean.length; i++) {
      result += clean[i];
      if (i === stressIdx) result += STRESS_MARK;
    }
    return result;
  }

  function applyStressToText(text) {
    return text.replace(/[а-яёА-ЯЁ]+/g, applyStressToWord);
  }

  function countStressedWords(text) {
    const words = text.match(/[а-яёА-ЯЁ]+/g) || [];
    return words.filter((w) => {
      const lower = removeStressMarks(w).toLowerCase();
      return vowelIndices(lower).length >= 1;
    }).length;
  }

  // Меняем только текстовые узлы внутри редактора — B/I/U/шрифт/размер не трогаем
  function transformEditorTextNodes(transformFn) {
    const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    for (const textNode of nodes) {
      const next = transformFn(textNode.nodeValue);
      if (next !== textNode.nodeValue) textNode.nodeValue = next;
    }
  }

  function applyStressInEditor() {
    transformEditorTextNodes((value) =>
      value.replace(/[а-яёА-ЯЁ\u0301]+/g, (word) => applyStressToWord(word))
    );
  }

  function removeStressInEditor() {
    transformEditorTextNodes((value) => removeStressMarks(value));
  }

  let stressOn = false;

  /* ------------------------------------------------------------------ */
  /* 2. Алфавит и вставка букв                                           */
  /* ------------------------------------------------------------------ */

  const ALPHABET = [
    'а', 'б', 'в', 'г', 'д', 'е', 'ё', 'ж', 'з', 'и',
    'й', 'к', 'л', 'м', 'н', 'о', 'п', 'р', 'с', 'т',
    'у', 'ф', 'х', 'ц', 'ч', 'ш', 'щ', 'ъ', 'ы', 'ь',
    'э', 'ю', 'я'
  ];

  const alphabetEl = document.getElementById('alphabet');
  const editor = document.getElementById('editor');

  ALPHABET.forEach((letter) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'letter-key';
    btn.textContent = letter;
    btn.dataset.letter = letter;
    btn.setAttribute('aria-label', t('insertLetter', { letter }));

    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', (e) => {
      const ch = e.shiftKey ? letter.toUpperCase() : letter;
      insertTextAtCursor(ch);
    });

    alphabetEl.appendChild(btn);
  });

  // Снежная «шапка» над алфавитом должна покрывать всю прокручиваемую ширину (телефон)
  function syncAlphabetCap() {
    alphabetEl.style.setProperty('--cap-w', alphabetEl.scrollWidth + 'px');
  }
  syncAlphabetCap();
  window.addEventListener('load', syncAlphabetCap);
  window.addEventListener('resize', () => { clearTimeout(syncAlphabetCap._t); syncAlphabetCap._t = setTimeout(syncAlphabetCap, 150); });
  if (window.ResizeObserver) new ResizeObserver(syncAlphabetCap).observe(alphabetEl);

  function insertTextAtCursor(text) {
    editor.focus();

    const sel = window.getSelection();
    let range;

    if (sel.rangeCount > 0 && editor.contains(sel.anchorNode)) {
      range = sel.getRangeAt(0);
      range.deleteContents();
    } else {
      range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
    }

    const textNode = (typeof text === 'string') ? document.createTextNode(text) : text;
    range.insertNode(textNode);
    // insertNode режет текстовый узел и оставляет пустые «хвосты» — они сбивают курсор рядом со стикером
    [textNode.previousSibling, textNode.nextSibling].forEach((n) => {
      if (n && n.nodeType === 3 && n.nodeValue === '') n.remove();
    });

    void editor.offsetHeight; // сначала пересчитать вёрстку — иначе Chrome ставит курсор перед только что вставленной картинкой
    range.setStartAfter(textNode);
    range.setEndAfter(textNode);
    sel.removeAllRanges();
    sel.addRange(range);

    updateResult();
    updatePageGuides();
  }

  /* ------------------------------------------------------------------ */
  /* 3. Редактор: синхронизация с панелью результата                     */
  /* ------------------------------------------------------------------ */

  const resultEl = document.getElementById('result');

  /* ---- Стикеры-смайлики: готовые картинки из папки emoji/ ---- */
  // Папка со стикерами. Работает при любой из двух раскладок на GitHub: emoji/a01.webp
  // или emoji/emoji/a01.webp (если папка загрузилась вложенной) — недостающий вариант
  // подбирается автоматически при первой же ошибке загрузки картинки.
  let STICKER_DIR = 'emoji/';
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.nodeName !== 'IMG' || img.dataset.dirTried) return;
    const m = /(?:^|\/)(emoji\/(?:emoji\/)?)([ab]\d\d\.webp)(?:[?#].*)?$/.exec(img.getAttribute('src') || '');
    if (!m) return;
    img.dataset.dirTried = '1';
    STICKER_DIR = m[1] === 'emoji/emoji/' ? 'emoji/' : 'emoji/emoji/';
    img.src = STICKER_DIR + m[2];
  }, true);
  // иконка кнопки могла начать грузиться раньше, чем появился обработчик
  document.querySelectorAll('img.emoji-ico').forEach((im) => {
    if (im.complete && im.naturalWidth === 0) im.dispatchEvent(new Event('error'));
  });

  const STICKER_SETS = [
    { key: 'a', cover: 'a01', items: [["a01", "🥰"], ["a02", "😉"], ["a03", "🤩"], ["a04", "😘"], ["a05", "😂"], ["a06", "🥰"], ["a07", "😊"], ["a08", "😎"], ["a09", "😴"], ["a10", "🥺"], ["a11", "😜"], ["a12", "😠"], ["a13", "🥺"], ["a14", "😭"], ["a15", "😊"], ["a16", "😝"], ["a17", "🤔"], ["a18", "🎧"], ["a19", "😒"], ["a20", "🥺"], ["a21", "🥰"], ["a22", "😋"], ["a23", "😌"], ["a24", "🤓"], ["a25", "😉"], ["a26", "😔"], ["a27", "😆"], ["a28", "🤓"], ["a29", "😎"], ["a30", "😉"], ["a31", "😐"], ["a32", "😭"], ["a33", "😊"], ["a34", "😌"], ["a35", "😉"], ["a36", "😍"], ["a37", "🐱"], ["a38", "🐸"], ["a39", "🐧"], ["a40", "🐶"], ["a41", "🐰"], ["a42", "🐻"], ["a43", "✨"], ["a44", "❤️"], ["a45", "💗"], ["a46", "🌈"], ["a47", "🌙"], ["a48", "☀️"], ["a49", "🌸"], ["a50", "🍀"], ["a51", "🎀"], ["a52", "💬"], ["a53", "✈️"], ["a54", "💌"], ["a55", "🧋"]] },
    { key: 'b', cover: 'b01', items: [["b01", "🥰"], ["b02", "😘"], ["b03", "🥺"], ["b04", "😴"], ["b05", "😍"], ["b06", "🙈"], ["b07", "😜"], ["b08", "🎧"], ["b09", "🥰"], ["b10", "😉"], ["b11", "😏"], ["b12", "😋"], ["b13", "😏"], ["b14", "🥺"], ["b15", "😘"], ["b16", "🤭"], ["b17", "😎"], ["b18", "🙄"], ["b19", "🥰"], ["b20", "😌"], ["b21", "😳"], ["b22", "😜"], ["b23", "🥰"], ["b24", "😘"], ["b25", "🥺"], ["b26", "😴"], ["b27", "😮"], ["b28", "😊"], ["b29", "🙈"], ["b30", "😜"], ["b31", "🤔"], ["b32", "😋"], ["b33", "😘"], ["b34", "😆"], ["b35", "🥺"], ["b36", "😊"], ["b37", "🤭"], ["b38", "😘"], ["b39", "😳"], ["b40", "😜"], ["b41", "🥰"], ["b42", "😔"], ["b44", "😍"], ["b45", "😑"], ["b46", "🥺"], ["b47", "😉"], ["b48", "😤"], ["b49", "😏"], ["b50", "😋"], ["b51", "🤭"], ["b52", "😳"], ["b53", "🥰"], ["b54", "😎"]] }
  ];
  const STICKERS = [];
  const STICKER_MAP = {};
  STICKER_SETS.forEach((set) => set.items.forEach((it) => {
    const st = { id: it[0], ch: it[1] };
    STICKERS.push(st);
    STICKER_MAP[st.id] = st;
  }));


  /* В тексте каждый стикер — обычная картинка <img class="emo-i">. Для транслита, счётчиков и
     экспорта он превращается в один «служебный» символ (область U+E000…), а при копировании и
     сохранении — в похожий обычный смайлик. Благодаря этому стикер ведёт себя как буква:
     ставится в любое место, удаляется Backspace/Delete и выделяется вместе с текстом. */
  STICKERS.forEach((st, i) => { st.pua = String.fromCharCode(0xE000 + i); });
  const STICKER_BY_PUA = {};
  STICKERS.forEach((st) => { STICKER_BY_PUA[st.pua] = st; });
  const PUA_TEST = /[\uE000-\uE0FF]/;
  const PUA_SPLIT = /([\uE000-\uE0FF])/;
  const PUA_ALL = /[\uE000-\uE0FF]/g;

  function toPlainOut(str) {
    return PUA_TEST.test(str) ? str.replace(PUA_ALL, (c) => (STICKER_BY_PUA[c] ? STICKER_BY_PUA[c].ch : '')) : str;
  }

  function makeStickerImg(id, withId) {
    const def = STICKER_MAP[id];
    const img = document.createElement('img');
    img.className = 'emo-i';
    img.src = STICKER_DIR + id + '.webp';
    img.alt = def.ch;
    img.draggable = false;
    if (withId) img.dataset.sid = id;
    return img;
  }
  function makeStickerNode(id) { return makeStickerImg(id, true); }

  try { document.execCommand('enableObjectResizing', false, false); document.execCommand('enableInlineTableEditing', false, false); } catch (err) { /* не критично */ }

  // Текст редактора с учётом стикеров (innerText сам картинки не видит)
  function editorRawText() {
    const imgs = editor.querySelectorAll('img.emo-i');
    if (!imgs.length) return editor.innerText;
    // Рядом с каждой картинкой временно ставим служебный символ. Картинку не трогаем,
    // поэтому курсор и выделение остаются на своих местах.
    const temps = [];
    imgs.forEach((img) => {
      const st = STICKER_MAP[img.dataset.sid];
      const t = document.createTextNode(st ? st.pua : '');
      img.after(t);
      temps.push(t);
    });
    let txt;
    try { txt = editor.innerText; } finally { temps.forEach((t) => t.remove()); }
    return txt;
  }

  // Служебные символы в текстовых узлах → картинки-стикеры (после замены текста целиком)
  function hydrateStickers(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const targets = [];
    let n;
    while ((n = walker.nextNode())) if (PUA_TEST.test(n.nodeValue)) targets.push(n);
    targets.forEach((node) => {
      const parts = node.nodeValue.split(PUA_SPLIT);
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        const st = STICKER_BY_PUA[part];
        if (st) frag.appendChild(makeStickerImg(st.id, true));
        else if (!PUA_TEST.test(part)) frag.appendChild(document.createTextNode(part));
      });
      node.replaceWith(frag);
    });
  }

  // Черновики из прошлой версии: <span class="emo …"> → <img class="emo-i">
  function migrateLegacyStickers(root) {
    root.querySelectorAll('span.emo').forEach((sp) => {
      const id = [...sp.classList].find((c) => STICKER_MAP[c]);
      if (id) sp.replaceWith(makeStickerImg(id, true));
      else sp.replaceWith(document.createTextNode(sp.textContent));
    });
  }

  // Блок «Транслит»: стикеры показываем теми же картинками
  let lastResultText = '';
  function renderResult(str) {
    lastResultText = str;
    if (!PUA_TEST.test(str)) { resultEl.textContent = str; return; }
    const frag = document.createDocumentFragment();
    str.split(PUA_SPLIT).forEach((part) => {
      if (!part) return;
      const st = STICKER_BY_PUA[part];
      if (st) frag.appendChild(makeStickerImg(st.id, false));
      else if (!PUA_TEST.test(part)) frag.appendChild(document.createTextNode(part));
    });
    resultEl.textContent = '';
    resultEl.appendChild(frag);
  }


  // Текст редактора читаем один раз за кадр ввода (innerText вызывает пересчёт вёрстки)
  let frameText = null;
  let lastResultSource = null;
  function updateResult() {
    // Убираем знаки ударения перед транслитом — в латинице они не нужны
    const rawText = frameText != null ? frameText : editorRawText();
    const sourceText = removeStressMarks(rawText.replace(/\u00A0/g, ' '));
    if (sourceText === lastResultSource) return;
    lastResultSource = sourceText;
    if (!sourceText.trim()) {
      renderResult('');
      return;
    }
    // Всегда показываем «другую» сторону:
    // кириллица в редакторе → латиница справа; латиница в редакторе → кириллица справа
    if (isMostlyCyrillic(sourceText)) {
      renderResult(transliterate(sourceText));
    } else {
      renderResult(latinToCyrillic(sourceText));
    }
  }

  /* ------------------------------------------------------------------ */
  /* 4. Панель форматирования (всегда видна в панели инструментов)        */
  /* ------------------------------------------------------------------ */

  const FONT_OPTIONS = [
    { label: 'Space Grotesk', stack: "'Space Grotesk', sans-serif" },
    { label: 'IBM Plex Mono', stack: "'IBM Plex Mono', monospace" },
    { label: 'Unbounded', stack: "'Unbounded', sans-serif" },
    { label: 'DM Mono', stack: "'DM Mono', monospace" },
    { label: 'Manrope', stack: "'Manrope', sans-serif" },
    { label: 'Sora', stack: "'Sora', sans-serif" },
    { label: 'Fraunces', stack: "'Fraunces', serif" },
    { label: 'JetBrains Mono', stack: "'JetBrains Mono', monospace" },
    { labelKey: 'fontDefault', stack: 'inherit' }
  ];

  const fmtBold = document.getElementById('fmtBold');
  const fmtItalic = document.getElementById('fmtItalic');
  const fmtUnderline = document.getElementById('fmtUnderline');
  const fmtFontBtn = document.getElementById('fmtFontBtn');
  const fontMenu = document.getElementById('fontMenu');
  const fmtSizeDown = document.getElementById('fmtSizeDown');
  const fmtSizeUp = document.getElementById('fmtSizeUp');
  const langMenuEl = document.getElementById('langMenu');

  let savedRange = null;

  function restoreSavedSelection() {
    if (!savedRange) return false;
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(savedRange);
    return true;
  }

  function hasUsableSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && !sel.isCollapsed) {
      const r = sel.getRangeAt(0);
      if (editor.contains(r.startContainer) && editor.contains(r.endContainer)) return true;
    }
    return !!(savedRange && !savedRange.collapsed);
  }

  function refreshActiveStates() {
    try {
      fmtBold.classList.toggle('active', document.queryCommandState('bold'));
      fmtItalic.classList.toggle('active', document.queryCommandState('italic'));
      fmtUnderline.classList.toggle('active', document.queryCommandState('underline'));
    } catch (err) {
      // queryCommandState может бросить исключение вне фокуса — не критично
    }
  }

  function clearActiveStates() {
    fmtBold.classList.remove('active');
    fmtItalic.classList.remove('active');
    fmtUnderline.classList.remove('active');
  }

  let selFrame = null;
  document.addEventListener('selectionchange', () => {
    if (selFrame) return;
    selFrame = requestAnimationFrame(() => {
      selFrame = null;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      if (!(editor.contains(range.startContainer) && editor.contains(range.endContainer))) return;
      refreshActiveStates();
    });
  });

  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.fmt-font-wrap')) fontMenu.classList.remove('open');
    if (!e.target.closest('.lang-wrap')) langMenuEl.classList.remove('open');
  });

  function wrapSelectionInSpan(applyStyles) {
    pushHistory();
    restoreSavedSelection();
    const sel = window.getSelection();
    if (!sel.rangeCount) return null;

    const range = sel.getRangeAt(0);
    if (range.collapsed) return null;

    const span = document.createElement('span');
    applyStyles(span, range);

    try {
      range.surroundContents(span);
    } catch (err) {
      const content = range.extractContents();
      span.appendChild(content);
      range.insertNode(span);
    }

    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(newRange);
    savedRange = newRange.cloneRange();

    updateResult();
    return span;
  }

  function applyFontToSelection(fontStack) {
    loadEditorFonts();
    wrapSelectionInSpan((span) => {
      if (fontStack !== 'inherit') span.style.fontFamily = fontStack;
    });
  }

  function adjustFontSize(step) {
    wrapSelectionInSpan((span, range) => {
      let refNode = range.commonAncestorContainer;
      if (refNode.nodeType === Node.TEXT_NODE) refNode = refNode.parentElement;
      const current = parseFloat(getComputedStyle(refNode).fontSize) || 17;
      const next = Math.max(11, Math.min(40, Math.round(current + step)));
      span.style.fontSize = `${next}px`;
    });
  }

  FONT_OPTIONS.forEach((font) => {
    const li = document.createElement('li');
    li.tabIndex = 0;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'font-preview-label';
    if (font.labelKey) {
      nameSpan.dataset.i18n = font.labelKey;
      nameSpan.textContent = t(font.labelKey);
    } else {
      nameSpan.textContent = font.label;
    }
    nameSpan.style.fontFamily = font.stack;
    li.appendChild(nameSpan);

    li.addEventListener('mousedown', (e) => e.preventDefault());
    li.addEventListener('click', () => {
      if (!hasUsableSelection()) {
        showToast(t('toastSelectFirst'));
        fontMenu.classList.remove('open');
        return;
      }
      applyFontToSelection(font.stack);
      fontMenu.classList.remove('open');
    });
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
    });

    fontMenu.appendChild(li);
  });

  [fmtBold, fmtItalic, fmtUnderline, fmtFontBtn, fmtSizeDown, fmtSizeUp].forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
  });

  function runFormatCommand(command) {
    if (!hasUsableSelection()) { showToast(t('toastSelectFirst')); return; }
    pushHistory();
    restoreSavedSelection();
    document.execCommand(command);
    const sel = window.getSelection();
    if (sel.rangeCount) savedRange = sel.getRangeAt(0).cloneRange();
    updateResult();
    refreshActiveStates();
  }

  fmtBold.addEventListener('click', () => runFormatCommand('bold'));
  fmtItalic.addEventListener('click', () => runFormatCommand('italic'));
  fmtUnderline.addEventListener('click', () => runFormatCommand('underline'));

  ['pointerenter', 'focus', 'touchstart'].forEach((ev) => fmtFontBtn.addEventListener(ev, loadEditorFonts, { passive: true, once: true }));
  fmtFontBtn.addEventListener('click', () => {
    loadEditorFonts();
    const isOpen = fontMenu.classList.contains('open');
    if (isOpen) { fontMenu.classList.remove('open'); return; }
    if (typeof setEmojiOpen === 'function') setEmojiOpen(false);
    if (!hasUsableSelection()) { showToast(t('toastSelectFirst')); return; }
    const rect = fmtFontBtn.getBoundingClientRect();
    fontMenu.style.top = `${rect.bottom + 6}px`;
    fontMenu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 206))}px`;
    fontMenu.classList.add('open');
  });

  fmtSizeDown.addEventListener('click', () => {
    if (!hasUsableSelection()) { showToast(t('toastSelectFirst')); return; }
    adjustFontSize(-2);
  });
  fmtSizeUp.addEventListener('click', () => {
    if (!hasUsableSelection()) { showToast(t('toastSelectFirst')); return; }
    adjustFontSize(2);
  });


  /* ------------------------------------------------------------------ */
  /* 4a. Смайлики: вставка в позицию курсора, размер = размер текста     */
  /* ------------------------------------------------------------------ */

  const EMOJI_CATEGORIES = [
    { icon: '😀', list: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😋 😛 😜 🤪 😝 🤗 🤭 🤔 🤨 😐 😶 😏 😒 🙄 😬 😔 😪 😴 😷 🤒 🤕 🤢 🥵 🥶 🥴 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😲 😳 🥺 😨 😰 😢 😭 😱 😖 😞 😓 😩 🥱 😤 😡 😠 🤬 😈 💀' },
    { icon: '👍', list: '👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 ✋ 🖖 👏 🙌 🤝 🙏 💪 👀 🧠 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 💕 💞 💓 💗 💖 💘 💝 👶 👦 👧 👨 👩 👴 👵 🙋 🤷 🙆 🙅 💃 🕺' },
    { icon: '🎄', list: '🎄 🎅 🤶 🦌 ❄️ ⛄ ☃️ 🎁 🎀 🎉 🎊 🎆 🎇 ✨ 🌟 ⭐ 🔔 🕯️ 🍾 🥂 🍷 🍪 🥛 🧦 🧣 🧤 🔥 🧊 🏔️ ⛷️ 🏂 🛷 ⛸️ 🎿 🌲 🍊 🥜 🍬 🍭 🎶 💫' },
    { icon: '🐶', list: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🦄 🐝 🦋 🐢 🐍 🐙 🐬 🐳 🦈 🌸 🌼 🌻 🌹 🌷 🌲 🌳 🍀 🍁 🍂 🌈 ☀️ 🌙 ☁️ ⛅ ⚡ 🌊' },
    { icon: '🍎', list: '🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🍍 🥝 🍅 🥑 🥕 🌽 🥔 🍞 🧀 🍳 🥞 🍔 🍟 🍕 🌭 🌮 🍣 🍦 🍩 🍪 🎂 🍰 🍫 🍬 🍭 ☕ 🍵 🥤 🍺 🍷 🍾' },
    { icon: '⚽', list: '⚽ 🏀 🏈 ⚾ 🎾 🏐 🎮 🎯 🎲 🎵 🎶 🎤 🎧 📱 💻 📷 💡 📚 ✏️ 📌 🔑 🏠 🚗 ✈️ 🚀 ⏰ 💰 🎁 🏆 🥇' },
    { icon: '✅', list: '✅ ❌ ✔️ ❗ ❓ 💯 🔥 💥 💫 ⚡ ➕ ➖ ➡️ ⬅️ ⬆️ ⬇️ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🔺 🔻 ©️ ®️ ™️ ♥️ ♦️ ♠️ ♣️' }
  ];
  const EMOJI_RECENT_KEY = 'ritext-recent-emoji';

  const fmtEmojiBtn = document.getElementById('fmtEmojiBtn');
  const emojiPopover = document.getElementById('emojiPopover');
  const emojiTabsEl = document.getElementById('emojiTabs');
  const emojiGridEl = document.getElementById('emojiGrid');
  let emojiRecent = [];
  try { emojiRecent = JSON.parse(localStorage.getItem(EMOJI_RECENT_KEY) || '[]').slice(0, 24); } catch (err) { emojiRecent = []; }
  // выбрасываем записи, которых больше нет (например, из старых версий)
  emojiRecent = emojiRecent.filter((x) => typeof x === 'string' && (!x.startsWith('sticker:') || STICKER_MAP[x.slice(8)]));
  let emojiTab = 0;

  function emojiTabs() {
    const tabs = STICKER_SETS.map((set) => ({ sticker: set.cover, items: set.items.map((it) => 'sticker:' + it[0]), big: true }));
    if (emojiRecent.length) tabs.push({ icon: '🕘', items: emojiRecent, big: emojiRecent.some((x) => x.startsWith('sticker:')) });
    EMOJI_CATEGORIES.forEach((c) => tabs.push({ icon: c.icon, items: c.list.split(' ') }));
    return tabs;
  }

  function makePickerItem(ch) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'emoji-item';
    b.dataset.e = ch;
    if (ch.startsWith('sticker:')) {
      const id = ch.slice(8);
      if (!STICKER_MAP[id]) return null;
      const img = document.createElement('img');
      img.src = STICKER_DIR + id + '.webp';
      img.alt = STICKER_MAP[id].ch;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 44;
      img.height = 44;
      img.draggable = false;
      b.appendChild(img);
      b.setAttribute('aria-label', STICKER_MAP[id].ch);
    } else {
      b.textContent = ch;
      b.setAttribute('aria-label', ch);
    }
    return b;
  }

  function renderEmojiPicker() {
    const tabs = emojiTabs();
    if (emojiTab >= tabs.length) emojiTab = 0;
    emojiTabsEl.textContent = '';
    tabs.forEach((tab, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-tab' + (i === emojiTab ? ' active' : '');
      if (tab.sticker) {
        const img = document.createElement('img');
        img.src = STICKER_DIR + tab.sticker + '.webp';
        img.alt = '';
        img.width = 24;
        img.height = 24;
        img.draggable = false;
        b.appendChild(img);
      } else {
        b.textContent = tab.icon;
      }
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(i === emojiTab));
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', () => { emojiTab = i; renderEmojiPicker(); emojiGridEl.scrollTop = 0; });
      emojiTabsEl.appendChild(b);
    });
    emojiGridEl.textContent = '';
    emojiGridEl.classList.toggle('is-stickers', !!tabs[emojiTab].big);
    const frag = document.createDocumentFragment();
    tabs[emojiTab].items.forEach((ch) => {
      const b = makePickerItem(ch);
      if (b) frag.appendChild(b);
    });
    emojiGridEl.appendChild(frag);
    emojiGridEl.classList.remove('is-swap');
    void emojiGridEl.offsetWidth;
    emojiGridEl.classList.add('is-swap');
  }

  // один обработчик на всю сетку (быстрее, чем по слушателю на каждый смайл)
  emojiGridEl.addEventListener('mousedown', (e) => e.preventDefault());
  emojiGridEl.addEventListener('click', (e) => {
    const item = e.target.closest('.emoji-item');
    if (item) insertEmoji(item.dataset.e);
  });
  emojiPopover.addEventListener('mousedown', (e) => e.preventDefault());

  function rememberEmoji(ch) {
    emojiRecent = [ch].concat(emojiRecent.filter((x) => x !== ch)).slice(0, 24);
    try { localStorage.setItem(EMOJI_RECENT_KEY, JSON.stringify(emojiRecent)); } catch (err) { /* не критично */ }
  }

  function insertEmoji(ch) {
    // вернуть курсор туда, где он был в тексте, если фокус ушёл на кнопку
    const sel = window.getSelection();
    const inEditor = sel && sel.rangeCount && editor.contains(sel.anchorNode);
    if (!inEditor && savedRange && editor.contains(savedRange.startContainer)) restoreSavedSelection();
    pushHistory();
    isTypingBurst = false;
    // стикер — неизменяемый узел с размером в em, обычный смайлик — текст;
    // и то и другое берёт размер у соседнего текста
    const toInsert = ch.startsWith('sticker:') ? makeStickerNode(ch.slice(8)) : ch;
    insertTextAtCursor(toInsert);
    if (typeof toInsert !== 'string') {
      toInsert.classList.add('is-new');
      toInsert.addEventListener('animationend', () => toInsert.classList.remove('is-new'), { once: true });
    }
    savedRange = null; // устаревший сохранённый курсор мешал бы кнопкам форматирования
    if (typeof ch === 'string' && ch.startsWith('sticker:')) refreshCaretAfterSticker();
    editor.dispatchEvent(new Event('input', { bubbles: true })); // статистика, автосохранение, транслит
    rememberEmoji(ch);
  }

  // Chrome запоминает позицию курсора до того, как картинка отрисована, и потом печатает
  // «перед» ней. Поэтому после загрузки/отрисовки стикера заново выставляем тот же курсор.
  function refreshCaretAfterSticker() {
    const sel = window.getSelection();
    if (!sel.rangeCount || !sel.isCollapsed || !editor.contains(sel.anchorNode)) return;
    const node = sel.anchorNode, off = sel.anchorOffset;
    const reapply = () => {
      const s2 = window.getSelection();
      if (!s2.rangeCount || !s2.isCollapsed || s2.anchorNode !== node || s2.anchorOffset !== off) return; // курсор уже ушёл — не трогаем
      try { s2.setBaseAndExtent(node, off, node, off); } catch (err) { /* ignore */ }
    };
    requestAnimationFrame(reapply);
    setTimeout(reapply, 120);
    const img = node.nodeType === 1 ? node.childNodes[off - 1] : null;
    if (img && img.nodeName === 'IMG' && !img.complete) img.addEventListener('load', reapply, { once: true });
  }

  function placeEmojiPopover() {
    const rect = fmtEmojiBtn.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(330, vw - 16);
    emojiPopover.style.width = w + 'px';
    emojiPopover.style.left = Math.max(8, Math.min(rect.left - 8, vw - w - 8)) + 'px';
    emojiPopover.style.top = (rect.bottom + 6) + 'px';
    // не помещается снизу — открываем над кнопкой; если и сверху нет места — ограничиваем высоту
    const h = emojiPopover.offsetHeight;
    if (rect.bottom + 6 + h > vh - 8 && rect.top - 6 - h > 8) {
      emojiPopover.style.top = (rect.top - 6 - h) + 'px';
      emojiPopover.style.maxHeight = '';
    } else if (rect.bottom + 6 + h > vh - 8) {
      emojiPopover.style.maxHeight = Math.max(160, vh - rect.bottom - 16) + 'px';
      emojiPopover.style.overflowY = 'auto';
    } else {
      emojiPopover.style.maxHeight = '';
    }
  }

  function setEmojiOpen(open) {
    if (open) {
      fontMenu.classList.remove('open');
      renderEmojiPicker();
      emojiPopover.classList.add('open');
      placeEmojiPopover();
    } else {
      emojiPopover.classList.remove('open');
    }
    fmtEmojiBtn.setAttribute('aria-expanded', String(open));
    if (typeof snowFx !== 'undefined') {
      if (open) snowFx.pause();
      else if (htmlEl.classList.contains('season-winter') && !document.hidden) snowFx.start();
    }
  }

  // стрелки внутри меню: по сетке и по вкладкам; Esc — закрыть и вернуть курсор в текст
  emojiPopover.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Escape') { e.stopPropagation(); setEmojiOpen(false); editor.focus(); return; }
    const item = e.target.closest('.emoji-item');
    const tab = e.target.closest('.emoji-tab');
    if (item) {
      const items = Array.from(emojiGridEl.querySelectorAll('.emoji-item'));
      const i = items.indexOf(item);
      const cols = getComputedStyle(emojiGridEl).gridTemplateColumns.split(' ').length || 1;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[k];
      if (step === undefined) return;
      e.preventDefault();
      const next = items[Math.max(0, Math.min(items.length - 1, i + step))];
      if (next) { next.focus(); next.scrollIntoView({ block: 'nearest' }); }
    } else if (tab) {
      const tabs = Array.from(emojiTabsEl.querySelectorAll('.emoji-tab'));
      const i = tabs.indexOf(tab);
      const step = { ArrowLeft: -1, ArrowRight: 1 }[k];
      if (step === undefined) return;
      e.preventDefault();
      const next = tabs[Math.max(0, Math.min(tabs.length - 1, i + step))];
      if (next) { next.click(); const t2 = emojiTabsEl.querySelectorAll('.emoji-tab')[tabs.indexOf(next)]; if (t2) t2.focus(); }
    }
  });
  // прокрутка (в том числе автоматическая, после нажатия на телефоне) не закрывает меню,
  // а переставляет его под кнопку
  let emojiPosRaf = 0;
  function schedulePlaceEmoji() {
    if (!emojiPopover.classList.contains('open') || emojiPosRaf) return;
    emojiPosRaf = requestAnimationFrame(() => {
      emojiPosRaf = 0;
      if (emojiPopover.classList.contains('open')) placeEmojiPopover();
    });
  }
  window.addEventListener('scroll', schedulePlaceEmoji, { capture: true, passive: true });

  // Заранее подгружаем первые стикеры, когда пользователь только подносит курсор к кнопке
  let emojiWarmed = false;
  function warmEmoji() {
    if (emojiWarmed) return;
    emojiWarmed = true;
    STICKER_SETS[0].items.slice(0, 30).forEach((it) => { const im = new Image(); im.decoding = 'async'; im.src = STICKER_DIR + it[0] + '.webp'; });
  }
  ['pointerenter', 'focus', 'touchstart'].forEach((ev) => fmtEmojiBtn.addEventListener(ev, warmEmoji, { passive: true, once: true }));

  fmtEmojiBtn.addEventListener('mousedown', (e) => e.preventDefault());
  fmtEmojiBtn.addEventListener('click', () => setEmojiOpen(!emojiPopover.classList.contains('open')));
  document.addEventListener('mousedown', (e) => {
    if (emojiPopover.classList.contains('open') && !e.target.closest('.fmt-emoji-wrap')) setEmojiOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && emojiPopover.classList.contains('open')) {
      setEmojiOpen(false);
      e.stopImmediatePropagation(); // Esc закрывает только меню смайликов (не выходит из полноэкранного режима)
    }
  });
  window.addEventListener('resize', schedulePlaceEmoji, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', schedulePlaceEmoji, { passive: true });


  /* Панель редактора на компьютере — всегда одна строка: при нехватке места
     сворачиваем подписи кнопок в иконки (сначала справа, потом «Ударение») */
  const editorPanelEl = document.getElementById('editorPanel');
  const editorToolbarEl = editorPanelEl.querySelector('.panel-toolbar');
  let toolbarFitFrame = 0;
  function fitEditorToolbar() {
    toolbarFitFrame = 0;
    editorPanelEl.classList.remove('tb-c1', 'tb-c2');
    if (window.innerWidth <= 900) return;
    const over = () => editorToolbarEl.scrollWidth > editorToolbarEl.clientWidth + 1;
    if (!over()) return;
    editorPanelEl.classList.add('tb-c1');
    if (!over()) return;
    editorPanelEl.classList.add('tb-c2');
  }
  function scheduleToolbarFit() {
    if (!toolbarFitFrame) toolbarFitFrame = requestAnimationFrame(fitEditorToolbar);
  }
  if (window.ResizeObserver) new ResizeObserver(scheduleToolbarFit).observe(editorPanelEl);
  window.addEventListener('resize', scheduleToolbarFit);
  window.addEventListener('load', scheduleToolbarFit);
  // подписи меняются вместе с языком сайта
  new MutationObserver(scheduleToolbarFit).observe(editorToolbarEl, { childList: true, characterData: true, subtree: true });
  scheduleToolbarFit();

  /* ------------------------------------------------------------------ */
  /* 5. История изменений и кнопка «Обратно»                              */
  /* ------------------------------------------------------------------ */

  const undoBtn = document.getElementById('undoBtn');
  const historyStack = [];
  let isTypingBurst = false;
  let typingIdleTimer = null;

  function pushHistory() {
    historyStack.push(editor.innerHTML);
    if (historyStack.length > 60) historyStack.shift();
  }

  // кнопка «Ударение» должна соответствовать тому, что сейчас в тексте
  function syncStressState() {
    const on = editor.textContent.indexOf('\u0301') !== -1;
    stressOn = on;
    const sBtn = document.getElementById('stressBtn');
    if (sBtn) {
      sBtn.classList.toggle('active', on);
      sBtn.setAttribute('aria-pressed', String(on));
    }
  }

  function undo() {
    if (!historyStack.length) { showToast(t('toastNothingUndo')); return; }
    editor.innerHTML = historyStack.pop();
    isTypingBurst = false;
    syncStressState();
    updateResult();
    updatePageGuides();
    refreshActiveStates();
    if (typeof updateStats === 'function') updateStats();
    if (typeof scheduleAutosave === 'function') scheduleAutosave();
    showToast(t('toastUndone'));
  }

  undoBtn.addEventListener('mousedown', (e) => e.preventDefault());
  undoBtn.addEventListener('click', undo);

  // фиксируем состояние ДО начала новой «пачки» правок при обычном наборе
  // текста — так «Обратно» откатывает разумными кусками, а не по букве

  /* Backspace / Delete рядом со стикером: удаляем его сами, а не полагаемся на браузер —
     так стикер стирается как обычная буква одинаково во всех браузерах (и с экранной клавиатуры).
     Через границу строки не заходим: на стыке строк Backspace должен склеивать строки. */
  const INLINE_WRAPPERS = new Set(['SPAN', 'B', 'I', 'U', 'STRONG', 'EM', 'FONT', 'A', 'S', 'SUB', 'SUP']);
  function isEmptyTextNode(n) { return n.nodeType === 3 && n.nodeValue === ''; }
  function siblingSkippingEmpty(node, backward) {
    let n = backward ? node.previousSibling : node.nextSibling;
    while (n && isEmptyTextNode(n)) n = backward ? n.previousSibling : n.nextSibling;
    return n;
  }
  function childSkippingEmpty(el, index, backward) {
    let n = backward ? el.childNodes[index - 1] : el.childNodes[index];
    while (n && isEmptyTextNode(n)) n = backward ? n.previousSibling : n.nextSibling;
    return n;
  }
  function neighborSticker(container, offset, backward) {
    let c = container, o = offset, node = null;
    for (;;) {
      if (c.nodeType === 3) {
        if (backward ? o > 0 : o < c.nodeValue.length) return null; // рядом обычная буква
        node = siblingSkippingEmpty(c, backward);
      } else {
        node = childSkippingEmpty(c, o, backward);
      }
      if (node) break;
      // соседей нет — выходим наверх, но только через «строчные» обёртки (span, b, i …)
      const parent = c.parentNode;
      if (!parent || c === editor || parent === editor.parentNode) return null;
      if (c.nodeType === 1 && !INLINE_WRAPPERS.has(c.nodeName)) return null; // граница строки/блока
      const idx = Array.prototype.indexOf.call(parent.childNodes, c);
      c = parent;
      o = backward ? idx : idx + 1;
      if (c === editor) {
        node = childSkippingEmpty(c, o, backward);
        break;
      }
    }
    // заходим внутрь обёрток (span с размером шрифта и т.п.)
    while (node && node.nodeType === 1 && INLINE_WRAPPERS.has(node.nodeName) && node.firstChild) {
      let inner = backward ? node.lastChild : node.firstChild;
      while (inner && isEmptyTextNode(inner)) inner = backward ? inner.previousSibling : inner.nextSibling;
      if (!inner) break;
      node = inner;
    }
    return node && node.nodeName === 'IMG' && node.classList.contains('emo-i') ? node : null;
  }

  function deleteStickerNearCaret(backward) {
    const sel = window.getSelection();
    if (!sel.rangeCount || !sel.isCollapsed || !editor.contains(sel.anchorNode)) return false;
    const r = sel.getRangeAt(0);
    const target = neighborSticker(r.startContainer, r.startOffset, backward);
    if (!target) return false;
    pushHistory();
    isTypingBurst = false;
    const parent = target.parentNode;
    const idx = Array.prototype.indexOf.call(parent.childNodes, target);
    parent.removeChild(target);
    const nr = document.createRange();
    nr.setStart(parent, idx);
    nr.collapse(true);
    sel.removeAllRanges();
    sel.addRange(nr);
    editor.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }

  // клик/тап по стикеру выделяет его целиком — дальше Backspace или Delete стирает именно его
  editor.addEventListener('click', (e) => {
    const img = e.target;
    if (!img || img.nodeName !== 'IMG' || !img.classList.contains('emo-i') || !editor.contains(img)) return;
    const sel = window.getSelection();
    const r = document.createRange();
    r.selectNode(img);
    sel.removeAllRanges();
    sel.addRange(r);
    editor.focus();
  });

  // современные браузеры: beforeinput (работает и с экранной клавиатуры)
  editor.addEventListener('beforeinput', (e) => {
    if (e.inputType !== 'deleteContentBackward' && e.inputType !== 'deleteContentForward') return;
    if (deleteStickerNearCaret(e.inputType === 'deleteContentBackward')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  });
  // запасной вариант для браузеров без beforeinput
  if (!('onbeforeinput' in editor)) {
    editor.addEventListener('keydown', (e) => {
      if ((e.key !== 'Backspace' && e.key !== 'Delete') || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (deleteStickerNearCaret(e.key === 'Backspace')) e.preventDefault();
    });
  }

  editor.addEventListener('beforeinput', () => {
    if (!isTypingBurst) {
      pushHistory();
      isTypingBurst = true;
    }
  });

  // Вставка из браузера/Word приносит чужие цвета и шрифты (чёрный текст на тёмной теме и т.п.) —
  // вставляем только текст, форматирование задаёт сам редактор
  editor.addEventListener('paste', (e) => {
    const cd = e.clipboardData;
    if (!cd) return;
    const plain = cd.getData('text/plain');
    if (plain === '' && !cd.getData('text/html')) return; // например, картинка — ничего не вставляем
    e.preventDefault();
    const text = plain.replace(/\r\n?/g, '\n');
    pushHistory();
    isTypingBurst = false;
    if (!document.execCommand('insertText', false, text)) insertTextAtCursor(text);
  });
  // перетащенный в поле текст — тоже без форматирования; файлы сюда не бросаем (ниже — импорт целиком)
  editor.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    if (!dt) return;
    if (dt.files && dt.files.length) return; // обработает общий обработчик файлов
    const plain = dt.getData('text/plain');
    if (!plain) return;
    e.preventDefault();
    pushHistory();
    isTypingBurst = false;
    editor.focus();
    let range = null;
    if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(e.clientX, e.clientY);
    else if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(e.clientX, e.clientY);
      if (pos) { range = document.createRange(); range.setStart(pos.offsetNode, pos.offset); range.collapse(true); }
    }
    if (range && editor.contains(range.startContainer)) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    document.execCommand('insertText', false, plain);
  });

  // тяжёлые пересчёты (транслит, линии страниц) — не чаще одного раза за кадр
  let inputFrame = null;

  editor.addEventListener('input', () => {
    if (!inputFrame) {
      const run = () => {
        inputFrame = null;
        frameText = editorRawText();
        try {
          updateResult();
          updatePageGuides();
          if (typeof updateStats === 'function') updateStats();
        } finally {
          frameText = null;
        }
      };
      // очень длинный текст пересчитываем реже, чтобы набор не «залипал»
      if (editor.textContent.length > 20000) inputFrame = setTimeout(run, 250);
      else inputFrame = requestAnimationFrame(run);
    }
    if (typeof scheduleAutosave === 'function') scheduleAutosave();
    clearTimeout(typingIdleTimer);
    typingIdleTimer = setTimeout(() => { isTypingBurst = false; }, 900);
  });

  /* ------------------------------------------------------------------ */
  /* 6. Копирование / удаление (+ полный сброс состояния)                */
  /* ------------------------------------------------------------------ */

  const clearInputBtn = document.getElementById('clearInput');
  const clearOutputBtn = document.getElementById('clearOutput');
  const copyInputBtn = document.getElementById('copyInput');
  const copyOutputBtn = document.getElementById('copyOutput');

  function resetEditorState() {
    savedRange = null;
    clearActiveStates();
    fontMenu.classList.remove('open');
    langMenuEl.classList.remove('open');
    resetTranslationState();
    // сброс режима ударений
    stressOn = false;
    const sBtn = document.getElementById('stressBtn');
    if (sBtn) {
      sBtn.classList.remove('active');
      sBtn.setAttribute('aria-pressed', 'false');
    }
  }

  clearInputBtn.addEventListener('click', () => {
    if (editor.innerHTML) pushHistory();
    editor.innerHTML = '';
    resetEditorState();
    updateResult();
    updateStats();
    scheduleAutosave();
    updatePageGuides();
    editor.focus();
  });

  clearOutputBtn.addEventListener('click', () => {
    if (editor.innerHTML) pushHistory();
    editor.innerHTML = '';
    resetEditorState();
    updateResult();
    updateStats();
    scheduleAutosave();
    updatePageGuides();
  });

  copyInputBtn.addEventListener('click', async () => {
    const text = toPlainOut(editorRawText());
    if (!text.trim()) { showToast(t('toastNothingCopy')); flashBtn(copyInputBtn, 'is-error', 500); return; }
    await copyPlainText(text);
    flashBtn(copyInputBtn, 'is-done', 1300);
  });

  copyOutputBtn.addEventListener('click', async () => {
    const text = toPlainOut(lastResultText);
    if (!text) { showToast(t('toastNothingCopy')); flashBtn(copyOutputBtn, 'is-error', 500); return; }
    await copyPlainText(text);
    flashBtn(copyOutputBtn, 'is-done', 1300);
  });

  // Короткая обратная связь на кнопке: «скопировано» (is-done), «ошибка» (is-error)
  function flashBtn(btn, cls, ms) {
    if (!btn) return;
    btn.classList.remove(cls);
    void btn.offsetWidth; // перезапуск анимации
    btn.classList.add(cls);
    clearTimeout(btn['_flash' + cls]);
    btn['_flash' + cls] = setTimeout(() => btn.classList.remove(cls), ms || 1200);
  }

  async function copyPlainText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('toastCopied'));
    } catch (err) {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
      showToast(t('toastCopied'));
    }
  }

  /* ------------------------------------------------------------------ */
  /* 6b. Ударение + ⇄ (кириллица ↔ латиница)                              */
  /* ------------------------------------------------------------------ */

  const stressBtn = document.getElementById('stressBtn');
  const swapDirBtn = document.getElementById('swapDirBtn');

  if (stressBtn) {
    stressBtn.addEventListener('mousedown', (e) => e.preventDefault());
    stressBtn.addEventListener('click', () => {
      const plain = editorRawText().replace(/\u00A0/g, ' ').trim();
      if (!plain) {
        showToast(t('stressEmpty'));
        return;
      }

      // Ударения имеют смысл только для кириллицы
      if (!isMostlyCyrillic(plain)) {
        showToast(t('stressEmpty'));
        return;
      }

      pushHistory();
      stressOn = !stressOn;
      stressBtn.classList.toggle('active', stressOn);
      stressBtn.setAttribute('aria-pressed', String(stressOn));

      if (stressOn) {
        // Меняем только текст в текстовых узлах — форматирование (B/I/U/шрифт/размер) сохраняется
        applyStressInEditor();
        const found = countStressedWords(removeStressMarks(plain));
        showToast(found > 0 ? t('stressOn') + ' (' + found + ')' : t('stressOn'));
      } else {
        removeStressInEditor();
        showToast(t('stressOff'));
      }

      updateResult();
      updatePageGuides();
      editor.focus();
    });
  }

  if (swapDirBtn) {
    swapDirBtn.addEventListener('mousedown', (e) => e.preventDefault());
    swapDirBtn.addEventListener('click', () => {
      const plain = editorRawText().replace(/\u00A0/g, ' ');
      if (!plain.trim()) {
        showToast(t('toastSwapEmpty'));
        return;
      }

      pushHistory();
      // При переключении направления снимаем ударения (они имеют смысл только в кириллице)
      const clean = removeStressMarks(plain);
      stressOn = false;
      if (stressBtn) {
        stressBtn.classList.remove('active');
        stressBtn.setAttribute('aria-pressed', 'false');
      }

      let result;
      if (isMostlyCyrillic(clean)) {
        result = transliterate(clean);
        showToast(t('swapToLat'));
      } else {
        result = latinToCyrillic(clean);
        showToast(t('swapToCyr'));
      }

      editor.innerText = result;
      hydrateStickers(editor);
      updateResult();
      updatePageGuides();
      editor.focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* 7. Смена языка (перевод)                                             */
  /* ------------------------------------------------------------------ */

  const langBtn = document.getElementById('langBtn');
  const revertLangBtn = document.getElementById('revertLangBtn');

  let originalHtmlBeforeTranslation = null;
  let isTranslated = false;

  function resetTranslationState() {
    originalHtmlBeforeTranslation = null;
    isTranslated = false;
    revertLangBtn.classList.add('is-hidden');
  }

  langBtn.addEventListener('mousedown', (e) => e.preventDefault());
  langBtn.addEventListener('click', () => langMenuEl.classList.toggle('open'));
  new MutationObserver(() => langBtn.setAttribute('aria-expanded', String(langMenuEl.classList.contains('open'))))
    .observe(langMenuEl, { attributes: true, attributeFilter: ['class'] });

  Array.from(langMenuEl.children).forEach((li) => {
    li.tabIndex = 0;
    li.addEventListener('mousedown', (e) => e.preventDefault());
    li.addEventListener('click', () => {
      langMenuEl.classList.remove('open');
      translateEditorTo(li.dataset.lang);
    });
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
    });
  });

  revertLangBtn.addEventListener('mousedown', (e) => e.preventDefault());
  revertLangBtn.addEventListener('click', () => {
    if (originalHtmlBeforeTranslation === null) return;
    editor.innerHTML = originalHtmlBeforeTranslation;
    resetTranslationState();
    syncStressState();
    updateResult();
    updatePageGuides();
    updateStats();
    scheduleAutosave();
    showToast(t('toastReverted'));
  });

  let translateBusy = false;
  async function translateEditorTo(langCode) {
    if (translateBusy) return;
    const text = toPlainOut(editorRawText());
    if (!text.trim()) { showToast(t('toastNothingTranslate')); return; }

    translateBusy = true;
    langBtn.classList.add('is-busy');
    pushHistory();
    if (!isTranslated) originalHtmlBeforeTranslation = editor.innerHTML;

    showToast(t('toastTranslating'));

    try {
      const translated = await translateText(text, langCode);
      if (!translated || !String(translated).trim()) throw new Error('empty');
      setEditorPlainText(translated);
      isTranslated = true;
      // сбрасываем режим ударений — текст другой
      stressOn = false;
      if (stressBtn) {
        stressBtn.classList.remove('active');
        stressBtn.setAttribute('aria-pressed', 'false');
      }
      revertLangBtn.classList.remove('is-hidden');
      updateResult();
      updatePageGuides();
      if (typeof updateStats === 'function') updateStats();
      if (typeof scheduleAutosave === 'function') scheduleAutosave();
      showToast(t('toastTranslated', { lang: t('lang_' + langCode) }));
    } catch (err) {
      showToast(t('toastTranslateFail'));
      flashBtn(langBtn, 'is-error', 500);
    } finally {
      translateBusy = false;
      langBtn.classList.remove('is-busy');
    }
  }

  async function translateText(text, targetLang) {
    // Длинный текст режем на куски — API стабильнее, меньше обрывов
    const MAX = 3500;
    const chunks = [];
    if (text.length <= MAX) {
      chunks.push(text);
    } else {
      // режем по абзацу → предложению → слову; разделитель остаётся в конце куска, ничего не теряется
      let rest = text;
      while (rest.length) {
        if (rest.length <= MAX) {
          chunks.push(rest);
          break;
        }
        const floor = MAX * 0.35;
        let cut = rest.lastIndexOf('\n', MAX);
        if (cut >= floor) cut += 1;
        else {
          cut = rest.lastIndexOf('. ', MAX);
          if (cut >= floor) cut += 2;
          else {
            cut = rest.lastIndexOf(' ', MAX);
            cut = cut >= floor ? cut + 1 : MAX;
          }
        }
        chunks.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
    }

    const parts = [];
    for (let i = 0; i < chunks.length; i++) {
      const rawChunk = chunks[i];
      if (!rawChunk.trim()) {
        parts.push(rawChunk);
        continue;
      }
      // пробелы/переводы строк по краям переводчик «съедает» — возвращаем их на место
      const edge = /^(\s*)([\s\S]*?)(\s*)$/.exec(rawChunk);
      const chunk = edge[2];
      const url =
        'https://translate.googleapis.com/translate_a/single' +
        '?client=gtx&sl=auto&tl=' + encodeURIComponent(targetLang) +
        '&dt=t&ie=UTF-8&oe=UTF-8&q=' + encodeURIComponent(chunk);
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 18000) : null;
      let res;
      try {
        res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      } finally {
        if (timer) clearTimeout(timer);
      }
      if (!res.ok) throw new Error('translate request failed');
      const data = await res.json();
      if (!Array.isArray(data) || !Array.isArray(data[0])) {
        throw new Error('unexpected response');
      }
      const piece = data[0].map(function (seg) { return seg && seg[0] ? seg[0] : ''; }).join('');
      parts.push(edge[1] + piece + edge[3]);
    }
    return parts.join('');
  }

  // Заменяет содержимое редактора обычным текстом (переносы строк — <br>),
  // ЧТО СТИРАЕТ вставленные фото/видео и форматирование — у переведённого
  // текста другой набор слов, перенести их один-в-один невозможно.
  // «Исходный язык» полностью восстанавливает всё как было.
  function setEditorPlainText(text) {
    const holder = document.createElement('div');
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      holder.appendChild(document.createTextNode(line));
      if (i < lines.length - 1) holder.appendChild(document.createElement('br'));
    });
    editor.innerHTML = holder.innerHTML;
  }

  /* ------------------------------------------------------------------ */
  /* 8. Экспорт (TXT / PDF / DOCX) + ориентиры разрывов страниц          */
  /* ------------------------------------------------------------------ */

  // Один «условный» экран-страница A4 в собственных пикселях редактора —
  // приблизительный ориентир, подобранный под текущий базовый размер
  // шрифта/межстрочный интервал. Это визуальная подсказка, а не точный
  // расчёт реального разбиения — оно зависит от программы-читалки.
  const PAGE_GUIDE_HEIGHT = 1150;
  const pageGuidesEl = document.getElementById('pageGuides');

  let lastGuideCount = -1;
  function updatePageGuides() {
    if (!pageGuidesEl) return;
    const total = editor.scrollHeight;
    const count = Math.max(0, Math.floor(total / PAGE_GUIDE_HEIGHT));
    if (count !== lastGuideCount) {
      lastGuideCount = count;
      let html = '';
      for (let i = 1; i <= count; i++) {
        html += '<div class="page-guide-line" style="top:' + (i * PAGE_GUIDE_HEIGHT) + 'px">' +
          '<span class="page-guide-label">' + t('pageGuide', { n: i + 1 }) + '</span></div>';
      }
      pageGuidesEl.innerHTML = html;
    }
    pageGuidesEl.style.transform = 'translateY(' + (-editor.scrollTop) + 'px)';
  }

  editor.addEventListener('scroll', () => {
    pageGuidesEl.style.transform = `translateY(${-editor.scrollTop}px)`;
  });

  window.addEventListener('resize', debounce(updatePageGuides, 250));

  function debounce(fn, delay) {
    let t = null;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  const exportTxtBtn = document.getElementById('exportTxt');
  const exportPdfBtn = document.getElementById('exportPdf');
  const exportDocxBtn = document.getElementById('exportDocx');

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function downloadTextFile(text, filename) {
    // BOM помогает Notepad/Windows корректно открыть кириллицу
    const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' });
    downloadBlob(blob, filename);
  }

  exportTxtBtn.addEventListener('click', () => {
    const text = toPlainOut(editorRawText());
    if (!text.trim()) { showToast(t('toastNothingExport')); return; }
    downloadTextFile(text, 'ritext.txt');
    showToast(t('toastSaved'));
  });

  // ---- PDF: рендерим отформатированный текст на белой «странице»
  //      и превращаем в картинку внутри PDF — так гарантированно
  //      сохраняется кириллица и всё применённое форматирование ----
  let exportBusy = false;
  // Для PDF: стикеры превращаем в встроенные картинки; если браузер не даёт (открыто с диска —
  // холст «заражается»), подставляем обычный смайлик, чтобы экспорт не ломался.
  async function inlineStickersForExport(root) {
    const imgs = Array.from(root.querySelectorAll('img.emo-i'));
    await Promise.all(imgs.map(async (img) => {
      try {
        const probe = new Image();
        probe.src = img.src;
        await probe.decode();
        const c = document.createElement('canvas');
        c.width = probe.naturalWidth; c.height = probe.naturalHeight;
        c.getContext('2d').drawImage(probe, 0, 0);
        img.src = c.toDataURL('image/png'); // бросит SecurityError, если холст «заражён»
      } catch (err) {
        img.replaceWith(document.createTextNode(img.alt || ''));
      }
    }));
  }

  warmLibs(exportPdfBtn, ['html2canvas', 'jspdf']);
  warmLibs(exportDocxBtn, ['jszip']);

  exportPdfBtn.addEventListener('click', async () => {
    if (exportBusy) return;
    const text = editorRawText();
    if (!text.trim()) {
      showToast(t('toastNothingExport'));
      return;
    }

    exportBusy = true;
    exportPdfBtn.classList.add('is-busy');
    showToast(t('toastPdfPreparing'));
    let page = null;

    try {
      await Promise.all([loadLib('html2canvas'), loadLib('jspdf')]);
      // шрифт страницы (Manrope) и шрифты выделенных фрагментов должны успеть загрузиться
      loadEditorFonts();
      if (document.fonts && document.fonts.ready) {
        try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (err) { /* не критично */ }
      }

      const liveWidth = editor.clientWidth || 780;
      page = document.createElement('div');
      page.style.position = 'fixed';
      page.style.top = '-10000px';
      page.style.left = '0';
      page.style.width = liveWidth + 'px';
      page.style.padding = '48px';
      page.style.background = '#ffffff';
      page.style.color = '#111111';
      page.style.fontFamily = "'Manrope', sans-serif";
      page.style.fontSize = '17px';
      page.style.lineHeight = '1.65';
      page.style.whiteSpace = 'pre-wrap';
      page.style.wordWrap = 'break-word';
      page.innerHTML = editor.innerHTML || '';
      document.body.appendChild(page);
      await inlineStickersForExport(page);

      // браузер не рисует слишком большой холст: для очень длинных текстов уменьшаем масштаб
      const scale = Math.max(1, Math.min(2, 15000 / Math.max(1, page.scrollHeight)));
      const canvas = await html2canvas(page, { scale, backgroundColor: '#ffffff', useCORS: true, logging: false });
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      // каждая страница PDF получает только свой кусок холста — файл в разы легче
      const sliceH = Math.max(1, Math.floor((canvas.width * pageHeight) / pageWidth));
      const pageCount = Math.max(1, Math.ceil(canvas.height / sliceH));
      const slice = document.createElement('canvas');
      slice.width = canvas.width;
      slice.height = sliceH;
      const sctx = slice.getContext('2d');
      for (let i = 0; i < pageCount; i++) {
        const h = Math.min(sliceH, canvas.height - i * sliceH);
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, slice.width, slice.height);
        sctx.drawImage(canvas, 0, i * sliceH, canvas.width, h, 0, 0, canvas.width, h);
        if (i > 0) pdf.addPage();
        pdf.addImage(slice.toDataURL('image/png'), 'PNG', 0, 0, pageWidth, pageHeight);
      }

      pdf.save('ritext.pdf');
      showToast(t('toastSaved'));
    } catch (err) {
      showToast(err && String(err.message || err).indexOf('lib missing') !== -1 ? t('toastPdfOffline') : t('toastPdfFail'));
    } finally {
      exportBusy = false;
      exportPdfBtn.classList.remove('is-busy');
      if (page && page.parentNode) page.remove();
    }
  });

  function escapeXml(str) {
    return String(str)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '') // символы, недопустимые в XML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Проходит по DOM редактора и превращает его в список абзацев,
  // каждый абзац — список «прогонов» текста с накопленным форматированием.
  function getFormattedParagraphs() {
    const paragraphs = [];
    let current = [];

    function pushText(text, style) {
      if (text) current.push({ text, ...style });
    }

    function walk(node, style) {
      if (node.nodeType === Node.TEXT_NODE) {
        pushText(node.textContent, style);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      const tag = node.tagName.toLowerCase();
      if (tag === 'br') { current.push({ isBreak: true }); return; }
      // стикер-смайлик → обычный смайлик-символ (иначе в файле он бы просто пропал)
      if (tag === 'img') {
        if (node.classList.contains('emo-i') && node.getAttribute('alt')) pushText(node.getAttribute('alt'), style);
        return;
      }

      const nextStyle = { ...style };
      if (tag === 'b' || tag === 'strong') nextStyle.bold = true;
      if (tag === 'i' || tag === 'em') nextStyle.italic = true;
      if (tag === 'u') nextStyle.underline = true;

      if (node.style && node.style.fontFamily) {
        nextStyle.fontFamily = node.style.fontFamily.replace(/['"]/g, '').split(',')[0].trim();
      }
      if (node.style && node.style.fontSize) {
        const px = parseFloat(node.style.fontSize);
        if (!Number.isNaN(px)) nextStyle.sizeHalfPts = Math.round((px / 1.333) * 2);
      }

      Array.from(node.childNodes).forEach((child) => walk(child, nextStyle));
    }

    function flush() { paragraphs.push(current); current = []; }

    if (!editor.childNodes.length) return [[]];

    Array.from(editor.childNodes).forEach((node) => {
      const isBlock = node.nodeType === Node.ELEMENT_NODE &&
        (node.tagName === 'DIV' || node.tagName === 'P');

      if (isBlock) {
        if (current.length) flush();
        walk(node, {});
        // пустая строка <div><br></div> и завершающий <br> не должны удваивать переносы
        if (current.length === 1 && current[0].isBreak) current = [];
        else if (current.length > 1 && current[current.length - 1].isBreak) current.pop();
        flush();
      } else {
        walk(node, {});
      }
    });

    if (current.length) flush();
    if (!paragraphs.length) paragraphs.push([]);

    return paragraphs;
  }

  // ---- DOCX: минимальный, но валидный .docx (это просто zip с XML) ----
  exportDocxBtn.addEventListener('click', async () => {
    const text = toPlainOut(editorRawText());
    if (!text.trim()) { showToast(t('toastNothingExport')); return; }
    exportDocxBtn.classList.add('is-busy');
    try {
      await loadLib('jszip');
      const zip = new JSZip();
      zip.file('[Content_Types].xml', DOCX_CONTENT_TYPES);
      zip.folder('_rels').file('.rels', DOCX_RELS);
      zip.folder('word').file('document.xml', buildDocxXml());

      const blob = await zip.generateAsync({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });

      downloadBlob(blob, 'ritext.docx');
      showToast(t('toastSaved'));
    } catch (err) {
      showToast(err && String(err.message || err).indexOf('lib missing') !== -1 ? t('toastDocxOffline') : t('toastDocxFail'));
    } finally {
      exportDocxBtn.classList.remove('is-busy');
    }
  });

  const DOCX_CONTENT_TYPES =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>';

  const DOCX_RELS =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  function buildRunProps(run) {
    let props = '';
    if (run.bold) props += '<w:b/>';
    if (run.italic) props += '<w:i/>';
    if (run.underline) props += '<w:u w:val="single"/>';
    if (run.fontFamily) {
      const f = escapeXml(run.fontFamily);
      props += `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:cs="${f}"/>`;
    }
    if (run.sizeHalfPts) props += `<w:sz w:val="${run.sizeHalfPts}"/><w:szCs w:val="${run.sizeHalfPts}"/>`;
    return props ? `<w:rPr>${props}</w:rPr>` : '';
  }

  function buildDocxXml() {
    const paragraphs = getFormattedParagraphs();

    const body = paragraphs.map((runs) => {
      if (!runs.length) return '<w:p/>';
      const runsXml = runs.map((run) => {
        if (run.isBreak) return '<w:r><w:br/></w:r>';
        const props = buildRunProps(run);
        const text = escapeXml(run.text);
        return `<w:r>${props}<w:t xml:space="preserve">${text}</w:t></w:r>`;
      }).join('');
      return `<w:p>${runsXml}</w:p>`;
    }).join('');

    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      `<w:body>${body}<w:sectPr/></w:body>` +
      '</w:document>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* 9. Полноэкранный режим главного поля                                */
  /* ------------------------------------------------------------------ */

  const expandBtn = document.getElementById('expandBtn');
  const expandIcon = document.getElementById('expandIcon');
  const expandLabel = document.getElementById('expandLabel');
  const closeExpandBtn = document.getElementById('closeExpandBtn');
  const editorPanel = document.getElementById('editorPanel');
  let isExpanded = false;

  function setExpanded(state) {
    isExpanded = state;
    editorPanel.classList.toggle('is-expanded', state);
    document.documentElement.classList.toggle('is-editor-expanded', state);
    if (state) snowFx.pause();
    else if (document.documentElement.classList.contains('season-winter') && !document.hidden) snowFx.start();
    closeExpandBtn.classList.toggle('is-hidden', !state);
    expandIcon.textContent = state ? '⤡' : '⤢';
    expandIcon.dataset.on = state ? '1' : '0';
    expandLabel.dataset.i18n = state ? 'collapse' : 'expand';
    expandLabel.textContent = t(expandLabel.dataset.i18n);
    expandBtn.dataset.i18nAria = state ? 'expandAriaOff' : 'expandAriaOn';
    expandBtn.setAttribute('aria-label', t(expandBtn.dataset.i18nAria));
    updatePageGuides();
  }

  expandBtn.addEventListener('click', () => setExpanded(!isExpanded));
  closeExpandBtn.addEventListener('mousedown', (e) => e.preventDefault());
  closeExpandBtn.addEventListener('click', () => setExpanded(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isExpanded) {
      const ep = document.getElementById('emojiPopover');
      if (ep && ep.classList.contains('open')) return; // первым закрывается меню смайликов
      setExpanded(false);
    }
  });

  /* ------------------------------------------------------------------ */
  /* 10. Смена темы (тёмная/светлая)                                     */
  /* ------------------------------------------------------------------ */

  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const htmlEl = document.documentElement;

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.removeAttribute('media'); // цвет зависит от темы сайта, а не от системной
      m.setAttribute('content', theme === 'light' ? '#e8ecf4' : '#0a0c12');
    });
    themeLabel.dataset.i18n = theme === 'light' ? 'themeDark' : 'themeLight';
    themeLabel.textContent = t(themeLabel.dataset.i18n);
    try { localStorage.setItem('translit-theme', theme); } catch (err) { /* недоступно — не критично */ }
  }

  themeToggle.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  (function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('translit-theme'); } catch (err) { /* недоступно — не критично */ }
    applyTheme(saved === 'light' ? 'light' : 'dark');
  })();

  /* ------------------------------------------------------------------ */
  /* 11. Toast-уведомления                                               */
  /* ------------------------------------------------------------------ */

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), Math.max(1500, Math.min(4200, 900 + String(message).length * 45)));
  }

  /* ------------------------------------------------------------------ */
  /* 12. Выбор тона (прозрачное «стекло» как у Apple)                    */
  /* ------------------------------------------------------------------ */

  const TONES = [
    { key: 'tone_none',     hex: null },
    { key: 'tone_graphite', hex: '#8e8e93' },
    { key: 'tone_silver',   hex: '#c7c7cc' },
    { key: 'tone_blue',     hex: '#0a84ff' },
    { key: 'tone_indigo',   hex: '#5e5ce6' },
    { key: 'tone_purple',   hex: '#bf5af2' },
    { key: 'tone_pink',     hex: '#ff2d87' },
    { key: 'tone_red',      hex: '#ff2d1f' },
    { key: 'tone_orange',   hex: '#ff8500' },
    { key: 'tone_yellow',   hex: '#ffd60a' },
    { key: 'tone_mint',     hex: '#66d4cf' },
    { key: 'tone_teal',     hex: '#64d2ff' },
    { key: 'tone_green',    hex: '#30d158' },
    { key: 'tone_lime',     hex: '#a8ff60' },
    { key: 'tone_brown',    hex: '#ac8e68' },
    { key: 'tone_rose',     hex: '#f5c6d0' }
  ];

  const TONE_STORAGE_KEY = 'translit-tone';
  // оттенки (--tone-h*, --tone-s) намеренно НЕ сбрасываются при «Без тона»:
  // так фон плавно гаснет, а при следующем выборе плавно возвращается
  const TONE_ACCENT_VARS = ['--tone-hex', '--tone-hex-hover', '--tone-text'];

  const toneBtn = document.getElementById('toneBtn');
  const toneDot = document.getElementById('toneDot');
  const tonePopover = document.getElementById('tonePopover');
  const toneGrid = document.getElementById('toneGrid');
  const toneCustomInput = document.getElementById('toneCustom');
  const toneCustomSwatch = document.getElementById('toneCustomSwatch');

  let currentToneHex = null;
  let toneHue = null; // «накопленный» оттенок: позволяет переходить кратчайшим путём

  // Режим «Анимировать» убран: на всякий случай чистим сохранённое состояние прошлых версий
  try { localStorage.removeItem('translit-animate'); } catch (err) { /* недоступно — не критично */ }
  htmlEl.classList.remove('tone-animate');

  function isValidHex(value) {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    return '#' + [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('');
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;

    if (d !== 0) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  function relativeLuminance(r, g, b) {
    const lin = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  // ближайший (по кругу 0–360°) путь от текущего оттенка к новому
  function nearestHue(prev, target) {
    const diff = ((((target - prev) % 360) + 540) % 360) - 180;
    return prev + diff;
  }

  function updateToneSwatches() {
    const isPreset = TONES.some((tone) => tone.hex === currentToneHex);

    Array.from(toneGrid.children).forEach((el, i) => {
      const selected = TONES[i].hex === currentToneHex;
      el.classList.toggle('is-selected', selected);
      el.setAttribute('aria-checked', String(selected));
    });

    toneCustomSwatch.classList.toggle('is-selected', !!currentToneHex && !isPreset);
    if (currentToneHex) toneCustomInput.value = currentToneHex;
  }

  function applyTone(hex, persist) {
    const valid = isValidHex(hex) ? hex.toLowerCase() : null;
    currentToneHex = valid;

    if (!valid) {
      htmlEl.classList.remove('tone-on', 'tone-soft');
      TONE_ACCENT_VARS.forEach((name) => htmlEl.style.removeProperty(name));
      htmlEl.style.removeProperty('--blob-l');
      toneDot.style.background = '';
    } else {
      const [r, g, b] = hexToRgb(valid);
      const { h, s } = rgbToHsl(r, g, b);

      toneHue = toneHue === null ? h : nearestHue(toneHue, h);
      const hue = Math.round(toneHue * 10) / 10;

      // Один оттенок (монохром): без «радуги» соседних цветов
      htmlEl.style.setProperty('--tone-h', String(hue));
      htmlEl.style.setProperty('--tone-h2', String(hue + 6));
      htmlEl.style.setProperty('--tone-h3', String(hue - 6));
      // Слегка приглушаем насыщенность для чистого liquid glass
      htmlEl.style.setProperty('--tone-s', `${Math.round(Math.min(85, Math.max(40, s * 0.95)))}%`);
      htmlEl.style.setProperty('--tone-hex', valid);
      htmlEl.style.setProperty('--tone-hex-hover',
        rgbToHex(r + (255 - r) * 0.18, g + (255 - g) * 0.18, b + (255 - b) * 0.18));
      // тёмный или белый текст на акцентных кнопках — что контрастнее
      const lum = relativeLuminance(r, g, b);
      htmlEl.style.setProperty('--tone-text',
        lum > 0.3 ? '#111114' : '#ffffff');

      // Мягкие пастельные тона (роза и т.п.): светлее и нежнее фон
      if (lum > 0.55) {
        htmlEl.classList.add('tone-soft');
        htmlEl.style.setProperty('--blob-l', '72%');
        htmlEl.style.setProperty('--tone-s', `${Math.round(Math.min(45, Math.max(18, s * 0.55)))}%`);
      } else {
        htmlEl.classList.remove('tone-soft');
        htmlEl.style.removeProperty('--blob-l');
      }

      htmlEl.classList.add('tone-on');
      toneDot.style.background = valid;
    }

    updateToneSwatches();

    const quickDot = document.getElementById('quickToneDot');
    if (quickDot) {
      quickDot.style.background = valid || '';
    }

    if (persist) {
      try {
        localStorage.setItem(TONE_STORAGE_KEY, valid || 'none');
      } catch (err) { /* недоступно — не критично */ }
    }
  }

  // готовые тона
  TONES.forEach((tone, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tone-swatch' + (tone.hex ? '' : ' tone-none');
    btn.style.setProperty('--i', String(i));
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    btn.dataset.i18nAria = tone.key;
    btn.dataset.i18nTitle = tone.key;
    btn.setAttribute('aria-label', t(tone.key));
    btn.title = t(tone.key);
    if (tone.hex) btn.style.setProperty('--swatch', tone.hex);

    let lastPick = 0;
    const pick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - lastPick < 450) return; // на iOS срабатывают и pointerup, и click — берём один
      lastPick = now;
      applyTone(tone.hex, true);
      showToast(tone.hex ? t('toastTone', { name: t(tone.key) }) : t('toastToneOff'));
    };
    btn.addEventListener('click', pick);
    btn.addEventListener('pointerup', (e) => {
      // iOS: иногда click глотается; pointerup надёжнее
      if (e.pointerType === 'touch') pick(e);
    });

    toneGrid.appendChild(btn);
  });

  // свой цвет: живое применение при выборе, сообщение — когда выбор закончен
  let toneInputFrame = 0;
  toneCustomInput.addEventListener('input', () => {
    if (toneInputFrame) return;
    toneInputFrame = requestAnimationFrame(() => {
      toneInputFrame = 0;
      applyTone(toneCustomInput.value, false); // сохраняем в памяти браузера один раз — когда выбор закончен
    });
  });
  toneCustomInput.addEventListener('change', () => {
    applyTone(toneCustomInput.value, true);
    showToast(t('toastToneCustom'));
  });

  // панель выбора: открытие/закрытие и позиция
  function positionTonePopover() {
    const quick = document.getElementById('quickToneBtn');
    const anchor =
      (quick && quick.offsetParent !== null && quick.getBoundingClientRect().width > 0)
        ? quick
        : toneBtn;
    const rect = anchor.getBoundingClientRect();
    const width = tonePopover.offsetWidth || 272;
    tonePopover.style.top = `${rect.bottom + 8}px`;
    tonePopover.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
  }

  const toneCloseBtn = document.getElementById('toneClose');
  if (toneCloseBtn) {
    toneCloseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setToneOpen(false);
    });
  }

  function setToneOpen(open) {
    if (open) positionTonePopover();
    tonePopover.classList.toggle('open', open);
    toneBtn.setAttribute('aria-expanded', String(open));
  }

  toneBtn.addEventListener('click', () => {
    setToneOpen(!tonePopover.classList.contains('open'));
  });

  document.addEventListener('mousedown', (e) => {
    if (e.target.closest('.tone-wrap, #tonePopover, #quickToneBtn')) return;
    setToneOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && tonePopover.classList.contains('open')) {
      setToneOpen(false);
      toneBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (tonePopover.classList.contains('open')) positionTonePopover();
  });

  (function initTone() {
    let saved = null;
    try { saved = localStorage.getItem(TONE_STORAGE_KEY); } catch (err) { /* недоступно — не критично */ }
    applyTone(isValidHex(saved) ? saved : null, false);

  })();

  /* ------------------------------------------------------------------ */
  /* 13. Язык интерфейса (RU / EN / LV) и плавные анимации               */
  /* ------------------------------------------------------------------ */

  // Это язык САМОГО САЙТА (кнопки, подсказки, сообщения). Перевод текста
  // в редакторе — отдельная кнопка «Язык ▾» в панели редактора.
  const SITE_LANGS = { ru: 'Русский', en: 'English', lv: 'Latviešu' };

  const siteLangBtn = document.getElementById('siteLangBtn');
  const siteLangMenu = document.getElementById('siteLangMenu');
  const siteLangName = document.getElementById('siteLangName');
  let langAnimTimer = null;

  SUPPORTED_LANGS.forEach((code) => {
    const li = document.createElement('li');
    li.tabIndex = 0;
    li.dataset.siteLang = code;
    li.setAttribute('role', 'option');
    li.textContent = SITE_LANGS[code];

    li.addEventListener('mousedown', (e) => e.preventDefault());
    li.addEventListener('click', () => setSiteLang(code));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
    });

    siteLangMenu.appendChild(li);
  });

  function positionSiteLangMenu() {
    // На мобиле кнопка в шапке может быть в скрытом chrome — якоримся к quickLangBtn
    const quick = document.getElementById('quickLangBtn');
    const anchor =
      (quick && quick.offsetParent !== null && quick.getBoundingClientRect().width > 0)
        ? quick
        : siteLangBtn;
    const rect = anchor.getBoundingClientRect();
    const width = siteLangMenu.offsetWidth || 190;
    siteLangMenu.style.top = `${rect.bottom + 8}px`;
    siteLangMenu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
  }

  function setSiteLangOpen(open) {
    if (open) positionSiteLangMenu();
    siteLangMenu.classList.toggle('open', open);
    siteLangBtn.setAttribute('aria-expanded', String(open));
  }

  siteLangBtn.addEventListener('click', () => {
    setSiteLangOpen(!siteLangMenu.classList.contains('open'));
  });

  document.addEventListener('mousedown', (e) => {
    // меню языка на телефоне переносится в <body>, поэтому проверяем и сам #siteLangMenu
    if (e.target.closest('.site-lang-wrap') || e.target.closest('#quickLangBtn') || e.target.closest('#siteLangMenu')) return;
    setSiteLangOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && siteLangMenu.classList.contains('open')) {
      setSiteLangOpen(false);
      siteLangBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (siteLangMenu.classList.contains('open')) positionSiteLangMenu();
  });

  // Раскладывает переводы по всем элементам с data-i18n*, обновляет
  // подписи, которые собираются в JS, и (при animate) плавно «проявляет» текст.
  function applyLanguage(animate) {
    htmlEl.lang = siteLang;
    document.title = t('docTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('data-placeholder', t(el.dataset.i18nPlaceholder));
    });
    document.querySelectorAll('.letter-key').forEach((el) => {
      el.setAttribute('aria-label', t('insertLetter', { letter: el.dataset.letter }));
    });
    if (appReady) refreshDynamicLabels();

    siteLangName.textContent = SITE_LANGS[siteLang];
    Array.from(siteLangMenu.children).forEach((li) => {
      const current = li.dataset.siteLang === siteLang;
      li.classList.toggle('is-current', current);
      li.setAttribute('aria-selected', String(current));
    });

    if (animate) {
      htmlEl.classList.remove('lang-changing');
      void htmlEl.offsetWidth; // перезапуск CSS-анимации при быстрой смене
      htmlEl.classList.add('lang-changing');
      clearTimeout(langAnimTimer);
      langAnimTimer = setTimeout(() => htmlEl.classList.remove('lang-changing'), 600);
    }
  }

  // Подписи, которые собираются из JS и не имеют data-i18n: статус сохранения, «стр. N» у линий страниц
  function refreshDynamicLabels() {
    setSaveStatus(currentSaveMode);
    lastGuideCount = -1;
    updatePageGuides();
    scheduleToolbarFit();
  }

  function setSiteLang(code) {
    setSiteLangOpen(false);
    if (!SUPPORTED_LANGS.includes(code) || code === siteLang) return;

    siteLang = code;
    try { localStorage.setItem(SITE_LANG_STORAGE_KEY, code); } catch (err) { /* недоступно — не критично */ }

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const swap = () => {
      applyLanguage(false);
      showToast(t('toastSiteLang', { name: SITE_LANGS[code] }));
    };
    if (document.startViewTransition && !reduce) {
      // как в iOS: весь интерфейс плавно «перетекает» в новый язык, без прыжков
      htmlEl.classList.add('vt-lang');
      let vt;
      try { vt = document.startViewTransition(swap); } catch (err) { vt = null; }
      if (vt) {
        const done = () => htmlEl.classList.remove('vt-lang');
        vt.finished.then(done, done);
        return;
      }
      htmlEl.classList.remove('vt-lang');
    }
    swap();
    htmlEl.classList.remove('lang-changing');
    void htmlEl.offsetWidth;
    htmlEl.classList.add('lang-changing');
    clearTimeout(langAnimTimer);
    langAnimTimer = setTimeout(() => htmlEl.classList.remove('lang-changing'), 600);
  }

  // aria-expanded у кнопок языка всегда соответствует тому, открыто ли меню
  new MutationObserver(() => {
    const open = siteLangMenu.classList.contains('open');
    siteLangBtn.setAttribute('aria-expanded', String(open));
    const q = document.getElementById('quickLangBtn');
    if (q) q.setAttribute('aria-expanded', String(open));
  }).observe(siteLangMenu, { attributes: true, attributeFilter: ['class'] });

  applyLanguage(false);



  /* ------------------------------------------------------------------ */
  /* 15. Счётчик · автосохранение · QR · OCR · экспорт с ударениями      */
  /* ------------------------------------------------------------------ */

  const DRAFT_KEY = 'ritext-draft-v1';
  const PAGE_CHARS_APPROX = 1800; // ~страница A4 при текущем кегле
  const statCharsEl = document.getElementById('statChars');
  const statWordsEl = document.getElementById('statWords');
  const statPagesEl = document.getElementById('statPages');
  const statusSaveEl = document.getElementById('statusSave');

  function getEditorPlain() {
    return ((frameText != null ? frameText : editorRawText()) || '').replace(/\u00A0/g, ' ');
  }

  function updateStats() {
    const text = getEditorPlain();
    // Убираем «пустые» переводы строк-остатки contenteditable
    const normalized = text.replace(/\r/g, '');
    const isEmpty = !normalized.replace(/[\s\u200B\uFEFF]/g, '');
    const chars = isEmpty ? 0 : normalized.length;
    const trimmed = normalized.trim();
    const words = (!isEmpty && trimmed) ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const pages = isEmpty ? 0 : Math.max(1, Math.ceil(chars / PAGE_CHARS_APPROX));
    if (statCharsEl) statCharsEl.textContent = String(chars);
    if (statWordsEl) statWordsEl.textContent = String(words);
    if (statPagesEl) statPagesEl.textContent = String(pages);
  }

  let currentSaveMode = 'idle';
  function setSaveStatus(mode) {
    currentSaveMode = mode || 'idle';
    if (!statusSaveEl) return;
    statusSaveEl.classList.remove('is-saving', 'is-saved');
    if (mode === 'saving') {
      statusSaveEl.classList.add('is-saving');
      statusSaveEl.textContent = t('autosaveSaving');
    } else if (mode === 'saved') {
      statusSaveEl.classList.add('is-saved');
      statusSaveEl.textContent = t('autosaveSaved');
    } else {
      statusSaveEl.textContent = t('autosaveIdle');
    }
  }

  let saveTimer = null;
  let lastSavedHtml = null;
  function scheduleAutosave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const plain = getEditorPlain().replace(/[\s\u200B\uFEFF]/g, '');
        if (!plain) {
          if (localStorage.getItem(DRAFT_KEY)) localStorage.removeItem(DRAFT_KEY);
          lastSavedHtml = '';
          setSaveStatus('idle');
          return;
        }
        const html = editor.innerHTML;
        if (html === lastSavedHtml) {
          setSaveStatus('saved');
          return;
        }
        setSaveStatus('saving');
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ html: html, ts: Date.now() }));
        lastSavedHtml = html;
        setSaveStatus('saved');
      } catch (e) {
        setSaveStatus('idle');
      }
    }, 1200);
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !data.html) return;
      const cur = getEditorPlain().trim();
      if (cur) return;
      // пустой/мусорный черновик — удаляем
      const tmp = document.createElement('div');
      tmp.innerHTML = data.html;
      const draftText = (tmp.innerText || '').replace(/[\s\u200B\uFEFF]/g, '');
      if (!draftText && !tmp.querySelector('img.emo-i, span.emo')) {
        localStorage.removeItem(DRAFT_KEY);
        return;
      }
      if (/font-family/i.test(data.html)) loadEditorFonts();
      editor.innerHTML = data.html;
      migrateLegacyStickers(editor); // стикеры из прошлых версий → обычные картинки
      editor.querySelectorAll('img.emo-i').forEach((im) => { const sid = im.dataset.sid; if (sid && STICKER_MAP[sid]) im.src = STICKER_DIR + sid + '.webp'; });
      updateResult();
      updatePageGuides();
      updateStats();
      setSaveStatus('saved');
      showToast(t('autosaveRestored'));
    } catch (e) { /* */ }
  }


  // --- Экспорт TXT с ударениями ---
  const exportTxtStressBtn = document.getElementById('exportTxtStress');
  if (exportTxtStressBtn) {
    exportTxtStressBtn.addEventListener('click', () => {
      const plain = toPlainOut(getEditorPlain());
      if (!plain.trim()) {
        showToast(t('toastNothingExport'));
        return;
      }
      let out = plain;
      if (isMostlyCyrillic(plain)) {
        out = applyStressToText(removeStressMarks(plain));
      }
      downloadTextFile(out, 'ritext-stress.txt');
      showToast(t('toastExportStress'));
    });
  }

  // --- QR ---
  const qrBtn = document.getElementById('qrBtn');
  const qrModal = document.getElementById('qrModal');
  const qrBox = document.getElementById('qrBox');
  const qrModalClose = document.getElementById('qrModalClose');
  const qrDownload = document.getElementById('qrDownload');

  let modalReturnFocus = null;
  function openModal(el) {
    if (!el) return;
    if (!document.querySelector('.modal-overlay:not([hidden])')) modalReturnFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const target = el.querySelector('.modal-close') || el.querySelector('.modal-card');
      if (target) target.focus({ preventScroll: true });
    });
  }
  function closeModal(el) {
    if (!el) return;
    el.hidden = true;
    const anyOpen = document.querySelector('.modal-overlay:not([hidden])');
    if (!anyOpen) {
      document.body.style.overflow = '';
      if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus({ preventScroll: true });
      modalReturnFocus = null;
    }
  }

  // Возвращает true, если код построен. Чем длиннее текст, тем плотнее код — для длинных
  // текстов увеличиваем картинку, иначе камера телефона не отличит соседние точки.
  function buildQr(text) {
    if (!qrBox || typeof QRCode === 'undefined') return false;
    const make = (px) => {
      qrBox.innerHTML = '';
      // eslint-disable-next-line no-new
      return new QRCode(qrBox, {
        text: text,
        width: px,
        height: px,
        colorDark: '#111111',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
      });
    };
    try {
      const qr = make(220);
      const modules = qr && qr._oQRCode && qr._oQRCode.moduleCount;
      if (modules && modules * 3 > 220) make(Math.min(600, modules * 3 + 24));
      return true;
    } catch (err) {
      qrBox.innerHTML = '';
      return false;
    }
  }

  if (qrBtn) {
    warmLibs(qrBtn, ['qrcode']);
    qrBtn.addEventListener('click', async () => {
      const text = toPlainOut(getEditorPlain()).trim();
      if (!text) {
        showToast(t('qrEmpty'));
        return;
      }
      if (text.length > 1200) {
        showToast(t('qrTooLong'));
        return;
      }
      try { await loadLib('qrcode'); } catch (err) { showToast(t('qrNoLib')); return; }
      if (!buildQr(text)) { showToast(t('qrTooLong')); return; }
      openModal(qrModal);
    });
  }
  if (qrModalClose) qrModalClose.addEventListener('click', () => closeModal(qrModal));
  if (qrModal) qrModal.addEventListener('click', (e) => { if (e.target === qrModal) closeModal(qrModal); });
  if (qrDownload) {
    qrDownload.addEventListener('click', () => {
      const canvas = qrBox && qrBox.querySelector('canvas');
      const img = qrBox && qrBox.querySelector('img');
      let url = null;
      if (canvas) url = canvas.toDataURL('image/png');
      else if (img) url = img.src;
      if (!url) return;
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ritext-qr.png';
      a.click();
    });
  }

  // --- OCR (изображение / PDF) ---
  const ocrBtn = document.getElementById('ocrBtn');
  const ocrFile = document.getElementById('ocrFile');
  const ocrModal = document.getElementById('ocrModal');
  const ocrModalClose = document.getElementById('ocrModalClose');
  const ocrDrop = document.getElementById('ocrDrop');
  const ocrProgress = document.getElementById('ocrProgress');
  const ocrBarFill = document.getElementById('ocrBarFill');
  const ocrProgressText = document.getElementById('ocrProgressText');

  function setOcrProgress(p, label) {
    if (ocrProgress) ocrProgress.classList.remove('is-hidden');
    if (ocrBarFill) ocrBarFill.style.width = Math.round(p * 100) + '%';
    if (ocrProgressText && label) ocrProgressText.textContent = label;
  }


  async function extractTextFromPdf(file) {
    await loadLib('pdfjs');
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const parts = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      setOcrProgress(i / pdf.numPages, t('ocrWorking') + ' (' + i + '/' + pdf.numPages + ')');
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      // Собираем текст с учётом позиций — точнее, чем join через пробел вслепую
      let line = '';
      let lastY = null;
      const lines = [];
      content.items.forEach((item) => {
        const str = item.str || '';
        const y = item.transform ? item.transform[5] : 0;
        if (lastY !== null && Math.abs(y - lastY) > 5) {
          lines.push(line.trimEnd());
          line = '';
        }
        // hasEOL — явный конец строки из PDF
        if (item.hasEOL) {
          line += str;
          lines.push(line.trimEnd());
          line = '';
          lastY = null;
          return;
        }
        // не ставим лишний пробел, если следующий кусок «прилипает»
        const needSpace = line && str && !/\s$/.test(line) && !/^[,.;:!?)\]]/.test(str) && !/-$/.test(line);
        line += (needSpace ? ' ' : '') + str;
        lastY = y;
      });
      if (line.trim()) lines.push(line.trimEnd());
      parts.push(lines.join('\n').replace(/[ \t]+\n/g, '\n').trim());
    }
    return parts.filter(Boolean).join('\n\n');
  }

  function extractTextFromTextFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        let text = String(reader.result || '');
        // грубый HTML → text
        if (/\.html?$/i.test(file.name) || file.type === 'text/html') {
          const doc = new DOMParser().parseFromString(text, 'text/html');
          text = doc.body ? doc.body.innerText : text;
        }
        resolve(text);
      };
      reader.onerror = () => reject(reader.error || new Error('read fail'));
      reader.readAsText(file);
    });
  }

  function isSupportedTextFile(file) {
    const name = (file.name || '').toLowerCase();
    const type = (file.type || '').toLowerCase();
    if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (
      type.startsWith('text/') ||
      name.endsWith('.txt') || name.endsWith('.text') ||
      name.endsWith('.md') || name.endsWith('.csv') ||
      name.endsWith('.html') || name.endsWith('.htm') ||
      name.endsWith('.rtf') || name.endsWith('.json') ||
      name.endsWith('.log') || name.endsWith('.tsv')
    ) return 'text';
    return null;
  }

  let ocrBusy = false;
  async function runOcrOnFile(file) {
    if (!file || ocrBusy) return;
    const kind = isSupportedTextFile(file);
    if (!kind) {
      showToast(t('ocrFail'));
      return;
    }
    ocrBusy = true;
    openModal(ocrModal);
    setOcrProgress(0.08, t('ocrWorking'));
    try {
      let text = '';
      if (kind === 'pdf') {
        text = await extractTextFromPdf(file);
      } else {
        setOcrProgress(0.5, t('ocrWorking'));
        text = await extractTextFromTextFile(file);
      }
      text = (text || '').replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
      if (!text) {
        showToast(t('ocrFail'));
        return;
      }
      pushHistory();
      const holder = document.createElement('div');
      text.split('\n').forEach((line, i, arr) => {
        holder.appendChild(document.createTextNode(line));
        if (i < arr.length - 1) holder.appendChild(document.createElement('br'));
      });
      editor.innerHTML = holder.innerHTML;
      updateResult();
      updatePageGuides();
      updateStats();
      scheduleAutosave();
      closeModal(ocrModal);
      showToast(t('ocrDone'));
    } catch (err) {
      console.error(err);
      showToast(err && String(err.message || err).includes('missing') ? t('ocrNoLib') : t('ocrFail'));
    } finally {
      ocrBusy = false;
      if (ocrProgress) ocrProgress.classList.add('is-hidden');
      if (ocrBarFill) ocrBarFill.style.width = '0%';
      if (ocrFile) ocrFile.value = '';
    }
  }

  warmLibs(ocrBtn, ['pdfjs']);
  if (ocrBtn) ocrBtn.addEventListener('click', () => openModal(ocrModal));
  if (ocrModalClose) ocrModalClose.addEventListener('click', () => closeModal(ocrModal));
  if (ocrModal) ocrModal.addEventListener('click', (e) => { if (e.target === ocrModal) closeModal(ocrModal); });
  if (ocrDrop && ocrFile) {
    ocrDrop.addEventListener('click', () => ocrFile.click());
    ocrDrop.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ocrFile.click(); }
    });
    ocrFile.addEventListener('change', () => {
      const f = ocrFile.files && ocrFile.files[0];
      if (f) runOcrOnFile(f);
    });
    ['dragenter', 'dragover'].forEach((ev) => {
      ocrDrop.addEventListener(ev, (e) => {
        e.preventDefault();
        ocrDrop.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((ev) => {
      ocrDrop.addEventListener(ev, (e) => {
        e.preventDefault();
        ocrDrop.classList.remove('is-dragover');
      });
    });
    ocrDrop.addEventListener('drop', (e) => {
      e.stopPropagation();
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) runOcrOnFile(f);
    });
  }

  // Файл, брошенный на любое место страницы, не должен открываться браузером вместо сайта:
  // текстовые файлы и PDF сразу читаем, остальное игнорируем
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') !== -1) e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f) return;
    e.preventDefault();
    if (isSupportedTextFile(f)) runOcrOnFile(f); else showToast(t('ocrFail'));
  });


  document.addEventListener('keydown', (e) => {
    const openModalEl = document.querySelector('.modal-overlay:not([hidden])');
    if (!openModalEl) return;
    if (e.key === 'Escape') {
      closeModal(openModalEl);
      return;
    }
    if (e.key === 'Tab') {
      // фокус не выходит за пределы окна
      const items = Array.from(openModalEl.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'))
        .filter((n) => !n.disabled && n.offsetParent !== null);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !openModalEl.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });


  /* ------------------------------------------------------------------ */
  /* 16. Стиль: фон изображения + без размытия блоков                     */
  /* ------------------------------------------------------------------ */

  const STYLE_KEY = 'ritext-style-v1';
  const STYLE_BG_MAX = 2.5 * 1024 * 1024; // 2.5 MB — localStorage limit safety
  const styleBtn = document.getElementById('styleBtn');
  const stylePopover = document.getElementById('stylePopover');
  const styleBgPick = document.getElementById('styleBgPick');
  const styleBgClear = document.getElementById('styleBgClear');
  const styleBgFile = document.getElementById('styleBgFile');
  const styleBgPreview = document.getElementById('styleBgPreview');
  const styleNoBlurBtn = document.getElementById('styleNoBlur');

  let styleState = { bg: null, noBlur: false, posX: 50, posY: 50, scale: 100, fit: 'scale', season: 'winter' };

  function loadStyleState() {
    try {
      const raw = localStorage.getItem(STYLE_KEY);
      if (raw) styleState = Object.assign(styleState, JSON.parse(raw));
    } catch (e) { /* */ }
  }

  function saveStyleState() {
    try {
      // bg can be large; still try
      localStorage.setItem(STYLE_KEY, JSON.stringify(styleState));
    } catch (e) {
      // quota — keep in memory only
      try {
        const slim = { bg: null, noBlur: styleState.noBlur, season: styleState.season || 'none' };
        localStorage.setItem(STYLE_KEY, JSON.stringify(slim));
      } catch (e2) { /* */ }
    }
  }


  /** Сжимает фон: меньше память/GPU, быстрее прокрутка */
  function compressBgImage(dataUrl, mime) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const maxW = 1600;
          const maxH = 1200;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) return resolve(dataUrl);
          const scale = Math.min(1, maxW / w, maxH / h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { alpha: false });
          if (!ctx) return resolve(dataUrl);
          ctx.drawImage(img, 0, 0, w, h);
          // JPEG почти всегда меньше PNG для фото
          const out = canvas.toDataURL('image/jpeg', 0.72);
          resolve(out && out.length < dataUrl.length ? out : dataUrl);
        } catch (e) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('img'));
      img.src = dataUrl;
    });
  }

  /** Точный размер фона в px по режиму и пропорциям фото */
  function computeExactBgSize(fit, scale, imgW, imgH) {
    const vw = window.innerWidth || document.documentElement.clientWidth || 1;
    const vh = window.innerHeight || document.documentElement.clientHeight || 1;
    const w = imgW || 0;
    const h = imgH || 0;

    // нет размеров — CSS-fallback
    if (!w || !h) {
      if (fit === 'width') return '100% auto';
      if (fit === 'height') return 'auto 100%';
      if (fit === 'cover') return 'cover';
      return (scale || 100) + '%';
    }

    let s;
    if (fit === 'width') {
      // ровно по ширине экрана, высота по пропорции
      s = vw / w;
    } else if (fit === 'height') {
      s = vh / h;
    } else if (fit === 'cover') {
      s = Math.max(vw / w, vh / h);
    } else if (fit === 'contain') {
      s = Math.min(vw / w, vh / h);
    } else {
      // ручной масштаб: 100% = «по ширине»
      s = (vw / w) * ((scale || 100) / 100);
    }
    return Math.round(w * s) + 'px ' + Math.round(h * s) + 'px';
  }

  function applyStyleState() {
    const layer = document.getElementById('userBgLayer');
    const blurEl = document.getElementById('userBgBlur');
    const photoEl = document.getElementById('userBgPhoto');
    const sliders = document.getElementById('styleSliders');
    const posX = styleState.posX != null ? styleState.posX : 50;
    const posY = styleState.posY != null ? styleState.posY : 50;
    const scale = styleState.scale != null ? styleState.scale : 100;
    const pos = posX + '% ' + posY + '%';
    const fit = styleState.fit || 'scale';
    const exactSize = computeExactBgSize(fit, scale, styleState.imgW, styleState.imgH);

    if (styleState.bg) {
      htmlEl.classList.add('has-user-bg');
      const url = 'url("' + styleState.bg + '")';
      if (blurEl) {
        blurEl.style.backgroundImage = url;
        blurEl.style.backgroundPosition = pos;
        // подложка всегда cover — без пустых краёв
        blurEl.style.backgroundSize = 'cover';
      }
      if (photoEl) {
        photoEl.style.backgroundImage = url;
        photoEl.style.backgroundPosition = pos;
        photoEl.classList.remove('is-fit-width', 'is-fit-height', 'is-fit-cover');
        if (fit === 'width') photoEl.classList.add('is-fit-width');
        else if (fit === 'height') photoEl.classList.add('is-fit-height');
        else if (fit === 'cover') photoEl.classList.add('is-fit-cover');
        photoEl.style.backgroundSize = exactSize;
      }
      if (layer) layer.style.backgroundImage = '';
      if (sliders) sliders.classList.remove('is-disabled');
      if (styleBgPreview) {
        styleBgPreview.classList.remove('is-empty');
        styleBgPreview.style.backgroundImage = url;
        styleBgPreview.style.backgroundPosition = pos;
        styleBgPreview.style.backgroundSize = exactSize;
      }
    } else {
      htmlEl.classList.remove('has-user-bg');
      if (blurEl) blurEl.style.backgroundImage = '';
      if (photoEl) {
        photoEl.style.backgroundImage = '';
        photoEl.style.backgroundSize = '';
        photoEl.style.backgroundPosition = '';
        photoEl.classList.remove('is-fit-width', 'is-fit-height', 'is-fit-cover');
      }
      if (styleBgPreview) {
        styleBgPreview.classList.add('is-empty');
        styleBgPreview.style.backgroundImage = '';
      }
      if (sliders) sliders.classList.add('is-disabled');
    }

    // sync sliders UI
    const sx = document.getElementById('stylePosX');
    const sy = document.getElementById('stylePosY');
    const ss = document.getElementById('styleScale');
    if (sx) sx.value = String(posX);
    if (sy) sy.value = String(posY);
    if (ss) ss.value = String(scale);

    htmlEl.classList.toggle('no-glass-blur', !!styleState.noBlur);
    if (styleNoBlurBtn) {
      styleNoBlurBtn.setAttribute('aria-checked', String(!!styleState.noBlur));
    }
    // fit buttons
    syncFitButtons(fit);

    // сезон
    applySeasonClass(styleState.season || 'none');
  }

  function openStylePopover() {
    if (!stylePopover) return;
    stylePopover.hidden = false;
    if (styleBtn) styleBtn.setAttribute('aria-expanded', 'true');
  }

  function closeStylePopover() {
    if (!stylePopover) return;
    stylePopover.hidden = true;
    if (styleBtn) styleBtn.setAttribute('aria-expanded', 'false');
  }

  if (styleBtn && stylePopover) {
    styleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (stylePopover.hidden) openStylePopover();
      else closeStylePopover();
    });
    const styleCloseBtn = document.getElementById('styleClose');
    if (styleCloseBtn) {
      styleCloseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeStylePopover();
      });
    }
    // клики внутри панели не закрывают её
    stylePopover.addEventListener('mousedown', (e) => e.stopPropagation());
    stylePopover.addEventListener('click', (e) => e.stopPropagation());
    // закрытие только по клику снаружи .style-wrap
    document.addEventListener('mousedown', (e) => {
      if (!stylePopover || stylePopover.hidden) return;
      if (e.target.closest('.style-wrap, #stylePopover, #quickStyleBtn')) return;
      closeStylePopover();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeStylePopover();
    });
  }

  if (styleBgPick && styleBgFile) {
    styleBgPick.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      styleBgFile.click();
    });
    styleBgFile.addEventListener('change', () => {
      const file = styleBgFile.files && styleBgFile.files[0];
      styleBgFile.value = '';
      if (!file) return;
      if (!file.type || !file.type.startsWith('image/')) {
        showToast(t('styleBgBad'));
        return;
      }
      if (file.size > STYLE_BG_MAX) {
        showToast(t('styleBgTooBig'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const raw = String(reader.result || '');
        compressBgImage(raw, file.type).then((dataUrl) => {
          const finalUrl = dataUrl || raw;
          const img = new Image();
          img.onload = () => {
            styleState.bg = finalUrl;
            styleState.imgW = img.naturalWidth || img.width;
            styleState.imgH = img.naturalHeight || img.height;
            // широкое фото → сразу точно по ширине экрана
            if (styleState.imgW >= styleState.imgH) {
              styleState.fit = 'width';
              styleState.posX = 50;
              styleState.posY = 50;
              styleState.scale = 100;
            } else {
              styleState.fit = 'height';
              styleState.posX = 50;
              styleState.posY = 50;
              styleState.scale = 100;
            }
            applyStyleState();
            saveStyleState();
            showToast(t('styleBgSet'));
          };
          img.onerror = () => {
            styleState.bg = finalUrl;
            styleState.fit = 'width';
            applyStyleState();
            saveStyleState();
            showToast(t('styleBgSet'));
          };
          img.src = finalUrl;
        }).catch(() => {
          styleState.bg = raw;
          styleState.fit = 'width';
          applyStyleState();
          saveStyleState();
          showToast(t('styleBgSet'));
        });
      };
      reader.onerror = () => showToast(t('styleBgBad'));
      reader.readAsDataURL(file);
    });
  }

  if (styleBgClear) {
    styleBgClear.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      styleState.bg = null;
      styleState.imgW = null;
      styleState.imgH = null;
      applyStyleState();
      saveStyleState();
      showToast(t('styleBgRemoved'));
    });
  }

  if (styleNoBlurBtn) {
    styleNoBlurBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      styleState.noBlur = !styleState.noBlur;
      applyStyleState();
      saveStyleState();
    });
  }

  function syncFitButtons(fit) {
    document.querySelectorAll('.style-fit-btn').forEach((b) => b.classList.remove('is-active'));
    const fitMap = { width: 'styleFitWidth', height: 'styleFitHeight', cover: 'styleFitCover' };
    if (fitMap[fit]) {
      const btn = document.getElementById(fitMap[fit]);
      if (btn) btn.classList.add('is-active');
    }
  }

  // Лёгкое обновление при движении ползунка: меняем только положение и размер, а сам файл фона
  // (сотни КБ в data-URL) не пересылаем стилям заново — иначе ползунки «залипали».
  let bgGeomFrame = 0;
  function applyBgGeometry() {
    if (bgGeomFrame) return;
    bgGeomFrame = requestAnimationFrame(() => {
      bgGeomFrame = 0;
      if (!styleState.bg) return;
      const pos = styleState.posX + '% ' + styleState.posY + '%';
      const fit = styleState.fit || 'scale';
      const exact = computeExactBgSize(fit, styleState.scale, styleState.imgW, styleState.imgH);
      const blurEl = document.getElementById('userBgBlur');
      const photoEl = document.getElementById('userBgPhoto');
      if (blurEl) blurEl.style.backgroundPosition = pos;
      if (photoEl) {
        photoEl.style.backgroundPosition = pos;
        photoEl.style.backgroundSize = exact;
        photoEl.classList.toggle('is-fit-width', fit === 'width');
        photoEl.classList.toggle('is-fit-height', fit === 'height');
        photoEl.classList.toggle('is-fit-cover', fit === 'cover');
      }
      if (styleBgPreview) {
        styleBgPreview.style.backgroundPosition = pos;
        styleBgPreview.style.backgroundSize = exact;
      }
      syncFitButtons(fit);
    });
  }

  function bindStyleSlider(id, key) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      styleState[key] = parseInt(el.value, 10);
      applyBgGeometry();
    });
    el.addEventListener('change', () => saveStyleState());
  }
  bindStyleSlider('stylePosX', 'posX');
  bindStyleSlider('stylePosY', 'posY');
  // scale slider switches to manual scale mode
  const scaleEl = document.getElementById('styleScale');
  if (scaleEl) {
    scaleEl.addEventListener('input', () => {
      styleState.scale = parseInt(scaleEl.value, 10);
      styleState.fit = 'scale';
      applyBgGeometry();
    });
    scaleEl.addEventListener('change', () => saveStyleState());
  }

  function setBgFit(mode) {
    if (!styleState.bg) {
      showToast(t('styleBgNone'));
      return;
    }
    styleState.fit = mode;
    if (mode === 'cover' || mode === 'width' || mode === 'height') {
      styleState.posX = 50;
      styleState.posY = 50;
    }
    applyStyleState();
    saveStyleState();
  }
  function bindFitBtn(id, mode) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setBgFit(mode);
    });
  }
  bindFitBtn('styleFitWidth', 'width');
  bindFitBtn('styleFitHeight', 'height');
  bindFitBtn('styleFitCover', 'cover');


  /* ---- Сезоны: осень / зима ---- */
  const SEASON_CLASSES = ['season-autumn', 'season-winter'];

  /* ---- Зимний снегопад: один <canvas> вместо сотни анимированных элементов ---- */
  const snowFx = (function () {
    let canvas = null, ctx = null, raf = 0, running = false;
    let w = 0, h = 0, dpr = 1, last = 0;
    let flakes = [], sparks = [], sprites = null;
    let maxFlakes = 0, slowCount = 0, frameCount = 0, resizeTimer = 0;
    const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const TAU = Math.PI * 2;

    function mk(size, draw) {
      const c = document.createElement('canvas');
      c.width = c.height = Math.ceil(size * dpr);
      const g = c.getContext('2d');
      g.scale(dpr, dpr);
      draw(g, size);
      c._s = size;
      return c;
    }

    function buildSprites() {
      // в светлой теме снежинки голубоватые, иначе их не видно на светлом фоне
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      const core = light ? '120,170,235' : '255,255,255';
      const mid = light ? '140,185,240' : '236,247,255';
      const edge = light ? '150,195,245' : '200,228,255';
      const soft = (size) => mk(size, (g, s) => {
        const r = s / 2;
        const gr = g.createRadialGradient(r, r, 0, r, r, r);
        gr.addColorStop(0, 'rgba(' + core + ',1)');
        gr.addColorStop(0.4, 'rgba(' + mid + ',0.92)');
        gr.addColorStop(0.75, 'rgba(' + edge + ',0.32)');
        gr.addColorStop(1, 'rgba(' + edge + ',0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill();
      });
      const crystal = (size) => mk(size, (g, s) => {
        const r = s / 2;
        g.translate(r, r);
        g.strokeStyle = light ? 'rgba(90,145,215,0.95)' : 'rgba(255,255,255,0.95)';
        g.lineCap = 'round';
        g.lineWidth = Math.max(1, s / 11);
        for (let i = 0; i < 6; i++) {
          g.rotate(Math.PI / 3);
          g.beginPath();
          g.moveTo(0, 0); g.lineTo(0, -r * 0.9);
          g.moveTo(0, -r * 0.5); g.lineTo(r * 0.27, -r * 0.75);
          g.moveTo(0, -r * 0.5); g.lineTo(-r * 0.27, -r * 0.75);
          g.stroke();
        }
      });
      const star = (size) => mk(size, (g, s) => {
        const r = s / 2;
        g.translate(r, r);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
        gr.addColorStop(0, 'rgba(255,240,190,0.55)');
        gr.addColorStop(1, 'rgba(255,240,190,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,248,215,1)';
        g.beginPath();
        g.moveTo(0, -r * 0.95);
        g.quadraticCurveTo(0, 0, r * 0.95, 0);
        g.quadraticCurveTo(0, 0, 0, r * 0.95);
        g.quadraticCurveTo(0, 0, -r * 0.95, 0);
        g.quadraticCurveTo(0, 0, 0, -r * 0.95);
        g.fill();
      });
      sprites = { soft: [soft(6), soft(10), soft(16)], crystal: [crystal(14), crystal(20)], star: star(16) };
    }

    function spawn(f, initial) {
      const r = Math.random();
      f.rot = false;
      if (r < 0.14) { f.kind = 'crystal'; f.idx = Math.random() < 0.5 ? 0 : 1; f.rot = true; }
      else if (r < 0.4) { f.kind = 'soft'; f.idx = 2; }
      else if (r < 0.75) { f.kind = 'soft'; f.idx = 1; }
      else { f.kind = 'soft'; f.idx = 0; }
      f.s = sprites[f.kind][f.idx]._s * (0.8 + Math.random() * 0.45);
      f.x = Math.random() * w;
      f.y = initial ? Math.random() * h : -f.s - Math.random() * h * 0.15;
      f.vy = 20 + f.s * 2.1 + Math.random() * 20;
      f.amp = 6 + Math.random() * 22;
      f.sf = 0.35 + Math.random() * 0.7;
      f.ph = Math.random() * TAU;
      f.a = f.rot ? 0.55 + Math.random() * 0.3 : 0.45 + Math.random() * 0.5;
      f.ang = Math.random() * TAU;
      f.va = (Math.random() - 0.5) * 0.9;
      return f;
    }

    function targetCount() {
      let n = Math.round((w * h) / 24000);
      n = Math.max(16, Math.min(34, Math.round(n * 0.5)));
      if (w < 720) n = Math.round(n * 0.6);
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) n = Math.round(n * 0.75);
      return n;
    }

    function fit() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = 1; // снег мягкий: рисуем в CSS-пикселях — нагрузка на 60% ниже, чем при 1.5× от экрана
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSprites();
      maxFlakes = targetCount();
      flakes = [];
      for (let i = 0; i < maxFlakes; i++) flakes.push(spawn({}, true));
      sparks = [];
      const sc = w < 720 ? 0 : 3;
      for (let i = 0; i < sc; i++) {
        sparks.push({ x: Math.random() * w, y: Math.random() * h * 0.7, ph: Math.random() * TAU, sp: 1.1 + Math.random() * 1.4, s: 9 + Math.random() * 8 });
      }
    }

    function drawStatic() {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.globalAlpha = f.a * 0.6;
        ctx.drawImage(sprites[f.kind][f.idx], f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      ctx.globalAlpha = 1;
    }

    function frame(ts) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const raw = ts - last;
      if (raw < 28) return; // для снега хватает ~30 кадров/с — вдвое меньше работы
      last = ts;
      if (raw > 250) return; // возврат из фона — пропускаем скачок
      const dt = Math.min(raw, 50) / 1000;

      // авто-снижение нагрузки на слабых устройствах
      frameCount++;
      if (raw > 55) slowCount++;
      if (frameCount >= 120) {
        if (slowCount > 30 && flakes.length > 14) flakes.length = Math.max(14, Math.floor(flakes.length * 0.7));
        frameCount = 0; slowCount = 0;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const rotated = [];
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.ph += f.sf * dt;
        if (f.y - f.s > h) { spawn(f, false); }
        const x = f.x + Math.sin(f.ph) * f.amp;
        if (f.rot) { f.ang += f.va * dt; rotated.push(f, x); continue; }
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprites[f.kind][f.idx], x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      for (let i = 0; i < rotated.length; i += 2) {
        const f = rotated[i], x = rotated[i + 1];
        const c = Math.cos(f.ang) * dpr, sn = Math.sin(f.ang) * dpr;
        ctx.setTransform(c, sn, -sn, c, x * dpr, f.y * dpr);
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprites[f.kind][f.idx], -f.s / 2, -f.s / 2, f.s, f.s);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (let i = 0; i < sparks.length; i++) {
        const sk = sparks[i];
        sk.ph += sk.sp * dt;
        if (sk.ph > TAU) {
          sk.ph -= TAU;
          sk.x = Math.random() * w;
          sk.y = Math.random() * h * 0.7;
        }
        const a = Math.sin(sk.ph);
        if (a <= 0.02) continue;
        const sz = sk.s * (0.55 + 0.5 * a);
        ctx.globalAlpha = a * a;
        ctx.drawImage(sprites.star, sk.x - sz / 2, sk.y - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    function ensure() {
      if (canvas) return true;
      const root = document.getElementById('seasonDecor');
      if (!root) return false;
      canvas = document.createElement('canvas');
      canvas.className = 'season-snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      root.appendChild(canvas);
      ctx = canvas.getContext('2d');
      fit();
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (!canvas) return;
          fit();
          if (!running) drawStatic();
        }, 200);
      });
      return true;
    }

    function start() {
      if (!ensure()) return;
      if (mqReduce && mqReduce.matches) { drawStatic(); return; }
      if (running || document.hidden) return;
      // в полноэкранном режиме снег скрыт за размытым стеклом, а перерисовка размытия на весь экран
      // каждый кадр — самое дорогое, что есть на странице: пока режим включён, снег стоит
      if (document.documentElement.classList.contains('is-editor-expanded')) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
      if (ctx) ctx.clearRect(0, 0, w, h);
    }

    function pause() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function recolor() {
      if (!canvas) return;
      buildSprites();
      if (!running) drawStatic();
    }

    return { start, stop, pause, recolor, isReady: () => !!canvas };
  })();

  function buildSeasonDecor() {
    const root = document.getElementById('seasonDecor');
    if (!root || root.dataset.ready === '1') return;
    root.dataset.ready = '1';
  }

  // Листья (осень) создаём только когда они нужны — в зиме их нет вообще
  function buildLeaves() {
    const root = document.getElementById('seasonDecor');
    if (!root || root.querySelector('.season-leaves')) return;
    const leaves = document.createElement('div');
    leaves.className = 'season-leaves';
    const leafChars = ['🍂', '🍁', '🍃'];
    for (let i = 0; i < 10; i++) {
      const L = document.createElement('span');
      L.className = 'leaf';
      L.textContent = leafChars[i % leafChars.length];
      L.style.setProperty('--x', (Math.random() * 100).toFixed(2) + 'vw');
      L.style.setProperty('--d', (12 + Math.random() * 16).toFixed(1) + 's');
      L.style.setProperty('--delay', (-Math.random() * 18).toFixed(1) + 's');
      L.style.setProperty('--rot', (Math.random() * 360).toFixed(0) + 'deg');
      L.style.setProperty('--scale', (0.55 + Math.random() * 0.7).toFixed(2));
      L.style.setProperty('--drift', ((Math.random() * 80) - 40).toFixed(0) + 'px');
      leaves.appendChild(L);
    }
    root.appendChild(leaves);
  }

  function applySeasonClass(season) {
    const s = (season === 'autumn' || season === 'winter') ? season : 'none';
    styleState.season = s;
    htmlEl.classList.remove(...SEASON_CLASSES);
    if (s === 'autumn') htmlEl.classList.add('season-autumn');
    if (s === 'winter') htmlEl.classList.add('season-winter');

    document.querySelectorAll('.season-card').forEach((btn) => {
      const active = btn.getAttribute('data-season') === s;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-checked', String(active));
    });

    if (s === 'autumn' || s === 'winter') buildSeasonDecor();
    if (s === 'winter') snowFx.start(); else snowFx.stop();
    if (s === 'autumn') buildLeaves();
  }

  function setSeason(season, persist, toast) {
    applySeasonClass(season);
    if (persist !== false) saveStyleState();
    if (toast) {
      const key = season === 'autumn' ? 'toastSeasonAutumn'
        : season === 'winter' ? 'toastSeasonWinter'
        : 'toastSeasonNone';
      showToast(t(key));
    }
  }

  new MutationObserver(() => snowFx.recolor())
    .observe(htmlEl, { attributes: true, attributeFilter: ['data-theme'] });

  document.addEventListener('visibilitychange', () => {
    htmlEl.classList.toggle('page-hidden', document.hidden);
    if (document.hidden) snowFx.pause();
    else if (htmlEl.classList.contains('season-winter')) snowFx.start();
  });

  const seasonGrid = document.getElementById('seasonGrid');
  if (seasonGrid) {
    seasonGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.season-card');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      setSeason(btn.getAttribute('data-season') || 'none', true, true);
    });
  }

  loadStyleState();
  // defaults for older saves
  if (styleState.posX == null) styleState.posX = 50;
  if (styleState.posY == null) styleState.posY = 50;
  if (styleState.scale == null) styleState.scale = 100;
  if (!styleState.fit) styleState.fit = 'scale';
  if (!styleState.season) styleState.season = 'winter';

  // восстановить размеры фото после перезагрузки
  if (styleState.bg && (!styleState.imgW || !styleState.imgH)) {
    const probe = new Image();
    probe.onload = () => {
      styleState.imgW = probe.naturalWidth || probe.width;
      styleState.imgH = probe.naturalHeight || probe.height;
      if (styleState.imgW >= styleState.imgH && styleState.fit === 'scale') {
        styleState.fit = 'width';
      }
      applyStyleState();
    };
    probe.src = styleState.bg;
  }
  applyStyleState();

  // при ресайзе окна пересчитываем точный размер (особенно для широких фото)
  let styleBgResizeTimer = null;
  window.addEventListener('resize', () => {
    if (!styleState.bg) return;
    clearTimeout(styleBgResizeTimer);
    styleBgResizeTimer = setTimeout(applyBgGeometry, 120);
  });


  // Инициализация
  updateStats();
  restoreDraft();




  /* Quick top buttons (mobile header mid) */
  function moveToBody(el) {
    if (el && el.parentElement !== document.body) {
      document.body.appendChild(el);
    }
  }

  function setupQuickTop() {
    const quickLang = document.getElementById('quickLangBtn');
    const quickStyle = document.getElementById('quickStyleBtn');
    const quickTone = document.getElementById('quickToneBtn');

    if (quickLang) {
      quickLang.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const menu = document.getElementById('siteLangMenu');
        if (!menu) return;
        moveToBody(menu);
        menu.classList.add('dropdown-menu');
        const isOpen = menu.classList.contains('open');
        if (isOpen) {
          menu.classList.remove('open');
          return;
        }
        // close others
        document.getElementById('tonePopover')?.classList.remove('open');
        const sp = document.getElementById('stylePopover');
        if (sp) sp.hidden = true;

        const rect = quickLang.getBoundingClientRect();
        menu.style.position = 'fixed';
        menu.style.zIndex = '200';
        menu.style.top = (rect.bottom + 8) + 'px';
        menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 200)) + 'px';
        menu.classList.add('open');
      });
    }

    if (quickStyle) {
      quickStyle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pop = document.getElementById('stylePopover');
        if (!pop) return;
        moveToBody(pop);
        if (!pop.hidden) {
          pop.hidden = true;
          return;
        }
        document.getElementById('siteLangMenu')?.classList.remove('open');
        document.getElementById('tonePopover')?.classList.remove('open');
        pop.hidden = false;
        pop.style.zIndex = '200';
        pop.style.position = 'fixed';
        pop.style.left = '12px';
        pop.style.right = '12px';
        pop.style.top = 'calc(env(safe-area-inset-top, 0px) + 12px)';
        pop.style.bottom = 'auto';
        pop.style.width = 'auto';
        pop.style.removeProperty('bottom');
      });
    }

    if (quickTone) {
      quickTone.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pop = document.getElementById('tonePopover');
        if (!pop) return;
        moveToBody(pop);
        const isOpen = pop.classList.contains('open');
        if (isOpen) {
          pop.classList.remove('open');
          return;
        }
        document.getElementById('siteLangMenu')?.classList.remove('open');
        const sp = document.getElementById('stylePopover');
        if (sp) sp.hidden = true;

        pop.style.position = 'fixed';
        pop.style.zIndex = '200';
        pop.style.left = '12px';
        pop.style.right = '12px';
        pop.style.width = 'auto';
        pop.style.top = 'calc(env(safe-area-inset-top, 0px) + 12px)';
        pop.style.bottom = 'auto';
        pop.classList.add('open');
      });
    }

    // close when tapping outside (не закрывать при тапе внутри панелей)
    document.addEventListener('mousedown', (e) => {
      if (e.target.closest('#quickLangBtn, #quickStyleBtn, #quickToneBtn, #siteLangMenu, #stylePopover, #tonePopover, .tone-wrap, .style-wrap, .site-lang-wrap')) return;
      document.getElementById('siteLangMenu')?.classList.remove('open');
      document.getElementById('tonePopover')?.classList.remove('open');
    });


    const quickName = document.getElementById('quickLangName');
    const mainName = document.getElementById('siteLangName');
    if (quickName && mainName) {
      const sync = () => { quickName.textContent = mainName.textContent; };
      sync();
      new MutationObserver(sync).observe(mainName, { childList: true, characterData: true, subtree: true });
    }
    const quickDot = document.getElementById('quickToneDot');
    const mainDot = document.getElementById('toneDot');
    if (quickDot && mainDot) {
      const syncDot = () => {
        const bg = mainDot.style.background || getComputedStyle(mainDot).background;
        if (bg) quickDot.style.background = bg;
      };
      syncDot();
      new MutationObserver(syncDot).observe(mainDot, { attributes: true, attributeFilter: ['style', 'class'] });
    }
  }
  setupQuickTop();

  (function setupChromeToggle() {
    const header = document.getElementById('appHeader');
    const toggle = document.getElementById('chromeToggle');
    const chrome = document.getElementById('headerChrome');
    if (!header || !toggle || !chrome) return;

    function setOpen(open) {
      header.classList.toggle('is-chrome-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.dataset.i18nAria = open ? 'menuHide' : 'menuShow';
      toggle.setAttribute('aria-label', t(toggle.dataset.i18nAria));
    }

    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!header.classList.contains('is-chrome-open'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
  })();


  // включаем плавные переходы только после первой отрисовки
  requestAnimationFrame(() => requestAnimationFrame(() => {
    htmlEl.classList.remove('is-booting');
  }));

  updatePageGuides();

  /* ------------------------------------------------------------------ */
  /* Информация: маленькое меню у кнопки рядом с «Во весь экран»          */
  /* ------------------------------------------------------------------ */
  (function initInfo() {
    const btn = document.getElementById('infoBtn');
    const pop = document.getElementById('infoPopover');
    if (!btn || !pop) return;
    document.body.appendChild(pop); // не зависит от размытия и обрезки шапки

    function position() {
      const r = btn.getBoundingClientRect();
      const w = pop.offsetWidth || 260;
      pop.style.top = (r.bottom + 10) + 'px';
      pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
    }
    function setOpen(open) {
      if (open) position();
      pop.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!pop.classList.contains('open'));
    });
    document.addEventListener('mousedown', (e) => {
      if (pop.classList.contains('open') && !pop.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('touchstart', (e) => {
      if (pop.classList.contains('open') && !pop.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    }, { passive: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && pop.classList.contains('open')) { setOpen(false); btn.focus({ preventScroll: true }); }
    });
    window.addEventListener('resize', () => { if (pop.classList.contains('open')) position(); });
    window.addEventListener('scroll', () => { if (pop.classList.contains('open')) position(); }, { passive: true });
  })();

  appReady = true;

})();
