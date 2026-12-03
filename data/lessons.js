// Список уроків. Щоб додати урок — допишіть новий об'єкт у кінець масиву.
// cls — клас; title — тема; plan — файл плану в папці plany/;
// deck — посилання на презентацію; sheet — інтерактивний аркуш у папці arkushi/;
// extra — додаткові посилання [{label, href}].
window.LESSONS = [
  // ---------- 9 клас ----------
  { cls: 9, title: "Генетична (спадкова) інформація. Геном і хромосоми",
    deck: "https://claude.ai/artifact/1qCRngTAeCsbUoVhcKpdx2",
    extra: [{ label: "План (документ)", href: "https://claude.ai/artifact/269UcvDKyTWC1KYb77QY8Q" }] },
  { cls: 9, title: "Каріотип", plan: "9-kariotyp.docx",
    deck: "https://claude.ai/artifact/S4X95rbkBm4LA8g8e2DCWY" },
  { cls: 9, title: "Контрольна робота: інформаційні молекули, генетична інформація",
    plan: "9-kontrolna-informatsiini-molekuly.docx", kind: "Контрольна" },
  { cls: 9, title: "Клітина: поверхневий апарат і цитоплазма", plan: "9-klityna-poverkhnevyi-aparat.docx",
    deck: "https://claude.ai/artifact/UeaJQxCnMza6TAysuZxrfi" },
  { cls: 9, title: "Функціональна організація клітин. Ядро клітини", plan: "9-orhanely-yadro.docx",
    deck: "https://claude.ai/artifact/1pf85k7PiofcTts5iUVYGf" },
  { cls: 9, title: "Організм. Одноклітинні і багатоклітинні організми", plan: "9-orhanizm-odno-bahatoklitynni.docx",
    deck: "https://claude.ai/artifact/NJNeZydbXCu19KdUPa1LSc", sheet: "9-orhanizm.html", hw: "§ 6.1–6.3 · до 10.12" },

  // ---------- 10 клас ----------
  { cls: 10, title: "Білки і нуклеїнові кислоти", deck: "https://claude.ai/artifact/NQhgr2Gz18LuSDggWy9fV6" },
  { cls: 10, title: "Вуглеводи і ліпіди", deck: "https://claude.ai/artifact/F7BvFokQq2yP1VUyi8pJUG" },
  { cls: 10, title: "Структури клітини і метаболізм", plan: "10-struktury-klityny-metabolizm.docx",
    deck: "https://claude.ai/artifact/ECkk2zLNHKCsZ9wxLjwZJ3" },
  { cls: 10, title: "Обмін речовин: автотрофи і гетеротрофи. Фотосинтез", plan: "10-avtotrofy-heterotrofy.docx",
    deck: "https://claude.ai/artifact/JdeHwPjZDKBPio1qBQG7h3" },
  { cls: 10, title: "Енергетичне забезпечення процесів метаболізму", plan: "10-enerhetychne-zabezpechennia.docx",
    deck: "https://claude.ai/artifact/4yHbXFxnTMpgcMpuFV8bKG" },
  { cls: 10, title: "Практична робота № 1. Обмін речовин у клітині (2 варіанти)",
    plan: "10-praktychna-1-obmin-u-klityni.docx", kind: "Практична" },
  { cls: 10, title: "Ферменти. Вітаміни. Обмін речовин", plan: "10-fermenty-vitaminy.docx",
    deck: "https://claude.ai/artifact/7UkibiXken37e6Ro9KjrCX" },
  { cls: 10, title: "Раціональне харчування. Якість питної води", plan: "10-ratsionalne-kharchuvannia.docx",
    deck: "https://claude.ai/artifact/6kmsbKd6gMTHherA5si6dN", hw: "§ 30–31, меню на день · до 07.12" },

  // ---------- 11 клас ----------
  { cls: 11, title: "Практична робота № 1. Адаптації", plan: "11-praktychna-1-adaptatsii.docx", kind: "Практична" },
  { cls: 11, title: "Паразит і хазяїн", deck: "https://claude.ai/artifact/UfmQRMAN6d4MYfztrm6vB6" },
  { cls: 11, title: "Адаптивні біологічні ритми", deck: "https://claude.ai/artifact/RNgxiNS4gdR7bbfEwwjkby" },
  { cls: 11, title: "Здоровий спосіб життя", plan: "11-zdorovyi-sposib-zhyttia.docx",
    deck: "https://claude.ai/artifact/YChiYnH2LqS1WYidLdJmrF" },
  { cls: 11, title: "Безпека і статева культура", plan: "11-bezpeka-stateva-kultura.docx",
    deck: "https://claude.ai/artifact/SKJwWNt3MeX3jCZjBRZNdo" },
  { cls: 11, title: "Алкоголь, куріння, наркотики", plan: "11-alkohol-kurinnia-narkotyky.docx",
    deck: "https://claude.ai/artifact/XyN7oRq5b6gV8UtEAq5qvP" },
  { cls: 11, title: "Навчальний проєкт «Особиста програма зміцнення здоров’я»", plan: "11-proiekt-prohrama-zdorovia.docx", kind: "Проєкт" },
  { cls: 11, title: "Захист проєкту «Особиста програма зміцнення здоров’я»", plan: "11-zakhyst-proiektu.docx" },
  { cls: 11, title: "Імунна система людини", plan: "11-imunna-systema.docx",
    deck: "https://claude.ai/artifact/482FZ4cWxuKWn6gnZH3W3Y" },
  { cls: 11, title: "Порушення обміну речовин: нестача і надлишок елементів", plan: "11-porushennia-obminu-elementy.docx",
    deck: "https://claude.ai/artifact/JyXcsvRrHMFdxUN5AvKSrd" },
  { cls: 11, title: "Імунокорекція. Імунотерапія", plan: "11-imunokorektsiia.docx",
    deck: "https://claude.ai/artifact/HwUmQd3CUfvrrNuN8o6QQ3", hw: "§ 28, с. 106" },
  { cls: 11, title: "Пробний НМТ з біології (ускладнений варіант)", kind: "НМТ",
    extra: [{ label: "Тест (документ)", href: "https://claude.ai/artifact/JcGS4PKqgd3vVvotTQgMpF" }] },
];
