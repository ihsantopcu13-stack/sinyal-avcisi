// ============================================================
// HAFIZA — ezber sayfası verisi (sayfa: /hafiza)
// ============================================================
// YENİ İÇERİK EKLEMEK: `bolumler` dizisine bir nesne daha ekle ya da
// var olan bölümün `bloklar` dizisine yeni blok ekle. Sayfa kendini
// bu veriden çizer; HTML'e dokunmak gerekmez.
// `node tests/hafiza.test.mjs` alanların eksiksiz olduğunu kontrol eder.
//
// Sekmeler: `sekmeler` dizisi; her bölümün `sekme` alanı hangi sekmede
// görüneceğini söyler. İlk sekme sayfa açılınca görünür.
//
// Bölüm:  { id, sekme, ust (küçük üst yazı), baslik, alt (isteğe bağlı),
//           kural (isteğe bağlı, başlığın altında tek cümlelik kural kutusu), bloklar: [...] }
// Blok türleri (tur):
//   "tablo"   { baslik?, basliklar: [a, b], satirlar: [[a, b], ...], ingKolon: 0|1 }
//             ingKolon: İngilizce olan sütun (yazı tipi farklı görünür).
//   "formul"  { baslik, formul, aciklama? }
//   "liste"   { baslik, maddeler: [...] }
//   "modal"   { baslik, anlam, ornek, ornekTr, okunus, notBaslik, notlar: [...] }
//             ornek içinde vurgulanacak kısım [[...]] arasına yazılır.
//   "ornekler"{ baslik, ornekler: [{ en, tr, okunus }] }
//   "uyari"   { baslik, metin, alt? }   Tuzak / dikkat kutusu.
//   "test"    { sorular: [{ no?, soru, siklar: [A, B, C, D], dogru (0'dan sıra),
//               mantik: [...], kural?, digerleri?: [...], daraltma?: [...],
//               civi?, okunus?, ek? (Türkçesi) }] }
//             Şıka dokununca doğru/yanlış ve çözüm açılır. soru içinde boşluk ___
//   "madde"   { no?, baslik, etiket?, formul?, yanlis?, yanlisNot?, dogru?,
//               okunus?, kurallar?: [...], ornekler?: [{ en, okunus?, tr?, not? }],
//               notBaslik?, not? }   Kural / tuzak kartı.
//   "cozum"   { no?, soru, cevap, adimlar: [...], tuzaklar?: [...], kural? }
//             "Çözümü göster" ile açılır.
//   "refleks" { no?, soru, tetik?, refleks?, cevap, okunus? }  Şıksız çözüm kartı.
//   "gloss"   { baslik?, en, okunus?, eslesme: [[en, tr], ...], tr, notBaslik?, not? }
//             Kelime kelime eşleştirme.
//   "fiil"    { v: [V1, V2, V3], okunus: [...], ornekler: [{ form, en, okunus, tr }] }
// Emoji kullanma (site kuralı).
// ============================================================

window.HAFIZA = {
  sekmeler: [
    { id: 'tek', ad: 'Sınav öncesi' },
    { id: 'ezber', ad: 'Ezber' },
    { id: 'refleks', ad: 'Refleks' },
    { id: 'okuma', ad: 'Kelime kelime' },
    { id: 'sorular', ad: 'Sorular' },
    { id: 'deneme', ad: 'Denemeler' }
  ],
  bolumler: [
    {
      id: 'tek-sayfa',
      sekme: 'tek',
      ust: 'YDS & YÖKDİL son tuzaklar posteri',
      baslik: 'Sınav öncesi tek sayfa',
      kural: 'Sınavdan bir gün önce iki tur oku. Sınav sabahı 5 dakika bak, çık.',
      bloklar: [
        {
          tur: 'madde', no: 1, baslik: 'Zaman ve Perfect',
          kurallar: ['recently / lately → has / have + V3 (okunuş: hev / hev bin)', 'by the time / not until / only after → had + V3 (hed)', 'for / since → Perfect', 'last / ago / yesterday → Past Simple'],
          notBaslik: 'Refleks', not: 'recently gördün mü → Present Perfect.'
        },
        {
          tur: 'madde', no: 2, baslik: 'Modal + geçmiş (en kritik)',
          kurallar: ['must have + V3 → güçlü çıkarım (mast hev)', 'might / could have + V3 → ihtimal (mayt / kud hev)', 'needn’t have + V3 → boşa yapılan iş (niidınt hev)', 'should have + V3 → pişmanlık / eleştiri'],
          notBaslik: 'Refleks', not: 'Modal + have gördün mü → V3 ara.'
        },
        {
          tur: 'madde', no: 3, baslik: 'Passive mi, Perfect mi?',
          kurallar: ['Özne işi yapmıyor → Passive (be + V3)', 'Zaman bağı var (recently, by the time) → Perfect'],
          notBaslik: 'Kombin', not: 'recently + passive → has been V3.'
        },
        {
          tur: 'madde', no: 4, baslik: 'Bağlaç tuzakları',
          kurallar: ['although → cümle + cümle', 'despite / in spite of → isim / V-ing', 'however → nokta ya da noktalı virgülden sonra', 'whereas → karşılaştırmalı zıtlık'],
          notBaslik: 'Refleks', not: 'despite gördün mü → isim / V-ing.'
        },
        {
          tur: 'madde', no: 5, baslik: 'Relative clauses',
          kurallar: ['Virgül varsa → which', 'Sahiplik → whose', 'that virgülden sonra gelmez'],
          notBaslik: 'Refleks', not: 'Virgül → which.'
        },
        {
          tur: 'madde', no: 6, baslik: 'Noun clause',
          kurallar: ['that → kesin bilgi', 'whether / if → belirsizlik, iki ihtimal'],
          notBaslik: 'Refleks', not: 'It is unclear… → whether.'
        },
        {
          tur: 'madde', no: 7, baslik: 'Participle (kısaltma)',
          kurallar: ['Aynı özne, etken → V-ing', 'Edilgen anlam → V3'],
          notBaslik: 'Refleks', not: 'by experts → V3.'
        },
        {
          tur: 'madde', no: 8, baslik: 'If ve mixed conditionals',
          kurallar: ['would + V1 → if + V2', 'would have + V3 → if + had + V3', 'otherwise / without / but for → gizli if'],
          notBaslik: 'Refleks', not: 'would be … now → Mixed.'
        },
        {
          tur: 'madde', no: 9, baslik: 'Inversion',
          kurallar: ['Never / Not until / Only after → yardımcı fiil öne (hez / hed)'],
          notBaslik: 'Refleks', not: 'Cümle olumsuz başlıyorsa → inversion.'
        },
        {
          tur: 'madde', no: 10, baslik: 'False comparison',
          kurallar: ['of + isim → that / those (det / doz)'],
          notBaslik: 'Refleks', not: 'income of… → that.'
        },
        {
          tur: 'madde', no: 11, baslik: 'Gerund mi, infinitive mi?',
          kurallar: ['stop doing = bırakmak, stop to do = yapmak için durmak', 'remember doing = geçmişi hatırlamak, remember to do = yapmayı unutmamak', 'allow + to V, make / let + V1']
        },
        {
          tur: 'madde', no: 12, baslik: 'Preposition (Sosyal)',
          kurallar: ['responsible for', 'interested in', 'capable of', 'dependent on', 'contribute to']
        },
        {
          tur: 'tablo', baslik: 'Beyin haritası: tetikleyici → cevap',
          basliklar: ['Görürsen', 'Ara'],
          ingKolon: 1,
          satirlar: [
            ['first time', 'have / has (been) V3'],
            ['for / since, ever / never', 'Present Perfect'],
            ['recently / lately', 'has / have (been) V3'],
            ['throughout history, over the last decade', 'Present Perfect (Passive)'],
            ['yesterday, last week, ago', 'Simple Past'],
            ['all night, for hours, all day', 'Perfect Continuous'],
            ['before + past, by the time, not until, only after', 'had (been) V3'],
            ['looks / seems + duygu, otherwise', 'must have V3'],
            ['too late, pişmanlık', 'should have V3'],
            ['unnecessary, no need', 'needn’t have V3'],
            ['if + had V3', 'would / could have (been) V3'],
            ['if + had V3 … now', 'would + V1 (Mixed)'],
            ['insist / demand / suggest that', '(be) V1'],
            ['kural + kim belli değil', 'modal + be + V3'],
            ['despite', 'isim / V-ing'],
            ['although', 'cümle'],
            ['unless', 'if not'],
            ['postpone / delay', 'until'],
            ['Hardly / No sooner', 'had … when / than'],
            ['virgül + açıklama', 'which'],
            ['of + isim (karşılaştırma)', 'that / those']
          ]
        },
        {
          tur: 'tablo', baslik: 'Modal + Perfect özeti',
          basliklar: ['Yapı', 'Ne anlatır?'],
          ingKolon: 0,
          satirlar: [
            ['must have V3', 'Büyük ihtimalle oldu'],
            ['might / may have V3', 'Olmuş olabilir'],
            ['could have V3', 'Yapabilirdi ama yapmadı'],
            ['should have V3', 'Yapmalıydı ama yapmadı'],
            ['needn’t have V3', 'Gerek yoktu ama yapıldı'],
            ['modal + be + V3', 'Edilgen: kural, zorunluluk']
          ]
        },
        {
          tur: 'liste', baslik: '20 saniyelik şıksız refleks',
          maddeler: ['recently → present perfect', 'by the time → past perfect', 'despite → isim / V-ing', 'virgül → which', 'must + geçmiş → must have V3']
        }
      ]
    },
    {
      id: 'ipucu-zaman',
      sekme: 'ezber',
      ust: 'Ezber tablosu',
      baslik: 'İpucu → Zaman',
      kural: 'Cümlede ipucu kelimeyi gör, fiili yanındaki zamanla çek.',
      bloklar: [
        {
          tur: 'tablo',
          basliklar: ['İpucu', 'Doğru zaman'],
          ingKolon: 0,
          satirlar: [
            ['yesterday', 'Simple Past'],
            ['now', 'Present Continuous'],
            ['at the moment', 'Present Continuous'],
            ['usually', 'Simple Present'],
            ['already / yet', 'Present Perfect'],
            ['for / since', 'Present Perfect'],
            ['ever / never', 'Present Perfect'],
            ['the first time', 'Present Perfect'],
            ['recently', 'Perfect / Perfect Continuous'],
            ['before', 'Past Perfect'],
            ['must have V3', 'Modal Perfect']
          ]
        }
      ]
    },
    {
      id: 'modal-perfect',
      sekme: 'ezber',
      ust: 'Modal War · Bölüm 3',
      baslik: 'Modal + Perfect',
      kural: 'Geçmişte olmuş ya da olmamış bir şeye yorum yaparken: modal + have + V3.',
      bloklar: [
        {
          tur: 'formul',
          baslik: 'Yapı',
          formul: 'modal + have + V3',
          aciklama: 'Ne için? Geçmişe yorum, tahmin, pişmanlık.'
        },
        {
          tur: 'modal',
          baslik: 'must have + V3',
          anlam: 'Büyük ihtimalle olmuştur (mantıksal çıkarım).',
          ornek: 'She [[must have forgotten]] the meeting.',
          ornekTr: 'Toplantıyı unutmuş olmalı.',
          okunus: 'şi mast hev fırgatın dı miitin',
          notBaslik: 'YDS notu',
          notlar: ['“I’m sure / certainly” → must have V3']
        },
        {
          tur: 'modal',
          baslik: 'might / may have + V3',
          anlam: 'Olmuş olabilir (belirsiz).',
          ornek: 'He [[might have missed]] the bus.',
          ornekTr: 'Otobüsü kaçırmış olabilir.',
          okunus: 'hi mayt hev mist dı bas',
          notBaslik: 'Tuzak',
          notlar: ['must ≠ might', 'must = büyük ihtimalle oldu. might = olmuş olabilir.', 'Kesinlik düşüyorsa might.']
        },
        {
          tur: 'modal',
          baslik: 'could have + V3',
          anlam: 'Yapabilirdi ama yapmadı (kaçırılmış fırsat).',
          ornek: 'I [[could have passed]] the exam.',
          ornekTr: 'Sınavı geçebilirdim.',
          okunus: 'ay kud hev pest di igzem',
          notBaslik: 'YDS',
          notlar: ['“but he didn’t” hissi varsa → could have']
        },
        {
          tur: 'modal',
          baslik: 'should have + V3',
          anlam: 'Yapmalıydı ama yapmadı (pişmanlık).',
          ornek: 'You [[should have studied]] more.',
          ornekTr: 'Daha çok çalışmalıydın.',
          okunus: 'yu şud hev stadid mor',
          notBaslik: 'Tuzak',
          notlar: ['Eleştiri / pişmanlık (regret) → should have']
        },
        {
          tur: 'modal',
          baslik: 'needn’t have + V3',
          anlam: 'Yapmaya gerek yoktu ama yapıldı.',
          ornek: 'You [[needn’t have waited]].',
          ornekTr: 'Beklemene gerek yoktu.',
          okunus: 'yu niidınt hev veytid',
          notBaslik: 'Çok sorulur',
          notlar: ['didn’t need to ≠ needn’t have']
        },
        {
          tur: 'tablo',
          baslik: 'Çivi tablo: Modal + Perfect',
          basliklar: ['Anlam', 'Yapı'],
          ingKolon: 1,
          satirlar: [
            ['Kesin tahmin', 'must have V3'],
            ['Zayıf ihtimal', 'might / may have V3'],
            ['Kaçan fırsat', 'could have V3'],
            ['Pişmanlık', 'should have V3'],
            ['Gereksiz eylem', 'needn’t have V3']
          ]
        }
      ]
    },
    {
      id: 'modal-passive',
      sekme: 'ezber',
      ust: 'Modal War · Bölüm 3',
      baslik: 'Modal + Passive',
      kural: 'Eylemi kimin yaptığı önemli değilse ya da kural anlatılıyorsa: modal + be + V3.',
      bloklar: [
        {
          tur: 'formul',
          baslik: 'Yapı',
          formul: 'modal + be + V3'
        },
        {
          tur: 'liste',
          baslik: 'Ne zaman?',
          maddeler: [
            'Eylemi kimin yaptığı önemli değilse.',
            'Kural ya da zorunluluk anlatılıyorsa.'
          ]
        },
        {
          tur: 'ornekler',
          baslik: 'Örnekler',
          ornekler: [
            { en: 'The report [[must be submitted]] today.', tr: 'Rapor bugün teslim edilmelidir.', okunus: 'mast bi sabsitid' },
            { en: 'The form [[can be filled]] online.', tr: 'Form çevrimiçi doldurulabilir.', okunus: 'ken bi fild' },
            { en: 'The rules [[should be followed]].', tr: 'Kurallara uyulmalı.', okunus: 'şud bi faloud' }
          ]
        },
        {
          tur: 'liste',
          baslik: 'YDS ipucu',
          maddeler: ['“rules, law, regulation” → modal + passive']
        },
        {
          tur: 'uyari',
          baslik: 'Süper tuzak',
          metin: 'must have been V3',
          alt: 'Doğru ama çok ileri seviye. YDS/YÖKDİL’de nadir.'
        }
      ]
    },
    {
      id: 'kendini-dene',
      sekme: 'sorular',
      ust: 'Mini test',
      baslik: 'Kendini dene',
      alt: 'Şıkkı seç. Doğru cevap ve çözüm mantığı hemen açılır.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            {
              soru: 'She looks upset. She ___ the news.',
              siklar: ['may forget', 'must have heard', 'should hear', 'can hear'],
              dogru: 1,
              mantik: [
                'She looks upset → şu anki duruma bakarak geçmişte olmuş bir şey hakkında çıkarım yapıyoruz.',
                'Bu tam olarak Modal + Perfect kullanımıdır.'
              ],
              kural: 'must have + V3 = “Büyük ihtimalle olmuştur” (mantıksal çıkarım)',
              digerleri: [
                'A) may forget → gelecek / genel, geçmiş çıkarım yok',
                'C) should hear → tavsiye / beklenti',
                'D) can hear → şimdiki yetenek'
              ],
              civi: 'Görünen sonuç + geçmiş tahmin = must have V3'
            },
            {
              soru: 'You ___ so fast. There was no hurry.',
              siklar: ['didn’t need to drive', 'needn’t have driven', 'must drive', 'shouldn’t drive'],
              dogru: 1,
              mantik: [
                'There was no hurry → Gerek yoktu.',
                'Ama kişi yine de yaptı → boşuna yapılmış eylem.'
              ],
              kural: 'needn’t have + V3 = “Yapmana gerek yoktu ama yaptın”',
              digerleri: [
                'A) didn’t need to drive → gerek yoktu ve yapmadı',
                'C) must drive → zorunluluk',
                'D) shouldn’t drive → genel tavsiye'
              ],
              civi: '“Gerek yoktu AMA yapıldı” → needn’t have V3'
            },
            {
              soru: 'The documents ___ before Friday.',
              siklar: ['must submit', 'must be submitted', 'must have submitted', 'must submitted'],
              dogru: 1,
              mantik: [
                'documents → işi yapan belli değil.',
                'before Friday → zorunluluk / kural.',
                'Yani: Modal + Passive.'
              ],
              kural: 'modal + be + V3',
              digerleri: [
                'A) must submit → passive yok',
                'C) must have submitted → geçmiş tahmin (anlam uymuyor)',
                'D) must submitted → dilbilgisi hatası'
              ],
              civi: 'Kural + kim belli değil = modal passive'
            }
          ]
        },
        {
          tur: 'tablo', baslik: '3 soru = 3 altın kural',
          basliklar: ['Soru tipi', 'Doğru yapı'],
          ingKolon: 1,
          satirlar: [
            ['Geçmişe güçlü tahmin', 'must have V3'],
            ['Gereksiz yapılmış eylem', 'needn’t have V3'],
            ['Zorunluluk + edilgen', 'modal + be + V3']
          ]
        }
      ]
    },
    {
      id: 'perfect-tuzaklar',
      sekme: 'ezber',
      ust: 'Advanced',
      baslik: 'Perfect tense tuzakları',
      kural: 'Önce zaman ipucunu ara. Net zaman varsa Perfect iptal, süre ya da deneyim varsa Perfect.',
      bloklar: [
        {
          tur: 'madde', no: 1, baslik: 'Yesterday tuzağı', etiket: 'Klasik ama hâlâ düşüren',
          yanlis: 'I have finished it yesterday.', dogru: 'I finished it yesterday.',
          kurallar: ['Yesterday / last year / in 2019 → Simple Past.', 'Present Perfect zaman söylemez.'],
          notBaslik: 'Sınav çivisi', not: 'Net zaman varsa → Perfect iptal.'
        },
        {
          tur: 'madde', no: 2, baslik: 'For / since tuzağı', etiket: 'Büyük tuzak',
          yanlis: 'I am living here since 2015.', dogru: 'I have lived here since 2015.',
          okunus: 'ay hev livd hiyır sins tu tausınd fiftiin',
          kurallar: ['for / since → Present Perfect.', 'Hâlâ devam ediyorsa → Perfect şart.']
        },
        {
          tur: 'madde', no: 3, baslik: 'Present Perfect mi, Perfect Continuous mu?',
          ornekler: [
            { en: 'I [[have written]] the report.', not: 'Sonuç önemliyse → Perfect' },
            { en: 'I [[have been writing]] the report for hours.', not: 'Süre / vurgu önemliyse → Perfect Continuous' }
          ],
          notBaslik: 'YDS tuzağı', not: 'for hours / all day / recently → Continuous alarmı.'
        },
        {
          tur: 'madde', no: 4, baslik: 'Just / already / yet üçlüsü',
          ornekler: [
            { en: 'I [[have just finished]].' },
            { en: 'She [[has already left]].' },
            { en: '[[Have]] you [[finished yet]]?' }
          ],
          kurallar: ['Bu üçlü → %90 Present Perfect.'],
          yanlis: 'Did you finish yet?', yanlisNot: 'Sınavda genelde yanlış.'
        },
        {
          tur: 'madde', no: 5, baslik: 'Ever / never + Simple Past tuzağı',
          yanlis: 'Did you ever see such a thing?', dogru: 'Have you ever seen such a thing?',
          kurallar: ['ever / never → Present Perfect.', 'Deneyim sorusu = Perfect.']
        },
        {
          tur: 'madde', no: 6, baslik: 'Past Perfect: before / after tuzağı',
          ornekler: [{ en: 'She [[had left]] before I arrived.' }],
          kurallar: ['Before → önce olan fiil Past Perfect.', 'Sonra olan → Simple Past.'],
          notBaslik: 'YDS', not: 'Cümlede iki geçmiş fiil varsa, önce olanı göstermek için had + V3 aranır.'
        },
        {
          tur: 'madde', no: 7, baslik: 'Past Perfect mi, Past Continuous mu?', etiket: 'Sinsi tuzak',
          ornekler: [
            { en: 'When I arrived, she [[had finished]] the work.', not: 'Öncelik / bitmişlik → Past Perfect' },
            { en: 'When I arrived, she [[was cooking]].', not: 'Devam eden eylem → Past Continuous' }
          ]
        },
        {
          tur: 'madde', no: 8, baslik: 'This is the first time', etiket: 'Çok sorulur',
          yanlis: 'This is the first time I visited Paris.', dogru: 'This is the first time I have visited Paris.',
          kurallar: ['the first time → Present Perfect.']
        },
        {
          tur: 'madde', no: 9, baslik: 'Superlative + Present Perfect',
          ornekler: [{ en: 'It is the best movie I [[have ever seen]].' }],
          kurallar: ['the best / the most / the first → Present Perfect.']
        },
        {
          tur: 'madde', no: 10, baslik: 'Modal + Perfect, Perfect değildir', etiket: 'Karıştırılan',
          ornekler: [{ en: 'She [[must have forgotten]] the meeting.', not: 'Bu Perfect değil, modal yorum.' }],
          kurallar: ['have + V3 her zaman Perfect değildir.', 'Önünde modal varsa → yorum yapısı.']
        }
      ]
    },
    {
      id: 'v1-v2-v3',
      sekme: 'ezber',
      ust: 'Fiilin halleri',
      baslik: 'V1 – V2 – V3',
      kural: 'have / has / had ya da be gördüysen V3, modal gördüysen V1 ara.',
      bloklar: [
        {
          tur: 'madde', baslik: 'V1: fiilin düz hali',
          kurallar: ['Sözlükte gördüğün hal: go → gitmek, eat → yemek, study → çalışmak.', 'Geniş zaman, gelecek ve modal sonrası.'],
          ornekler: [
            { en: 'I [[go]] to school.' },
            { en: 'She [[studies]] every day.' },
            { en: 'I will [[go]] home.' },
            { en: 'You must [[study]].' }
          ],
          yanlis: 'must goes', dogru: 'must go',
          notBaslik: 'Kural', not: 'Modal’dan sonra her zaman V1 gelir.'
        },
        {
          tur: 'madde', baslik: 'V2: geçmiş zaman hali (Past Simple)',
          kurallar: ['Dün, geçen yıl gibi bittiği belli olaylar: go → went, eat → ate, study → studied.'],
          ornekler: [
            { en: 'I [[went]] home yesterday.' },
            { en: 'She [[studied]] last night.' }
          ],
          notBaslik: 'İpucu', not: 'yesterday / last week / in 2020 gibi zaman kelimesi varsa → V2.'
        },
        {
          tur: 'madde', baslik: 'V3: past participle (en kritik hal)',
          kurallar: ['Perfect: have / has / had + V3', 'Passive: be + V3', 'Modal + Perfect: must have + V3, should have + V3'],
          ornekler: [
            { en: 'She [[has studied]] a lot.', not: 'Perfect' },
            { en: 'The report [[was written]].', not: 'Passive' },
            { en: 'The policy [[has been applied]].', not: 'Passive' },
            { en: 'You [[should have studied]].', not: 'Modal + Perfect' }
          ]
        },
        {
          tur: 'liste', baslik: 'Düzenli ve düzensiz fiiller',
          maddeler: ['Düzenli fiilde V2 = V3 = -ed: work → worked → worked, study → studied → studied.', 'Düzensiz fiiller ezberlenir ama sayıları az. YDS/YÖKDİL’de en fazla 30–40 fiil döner.']
        },
        {
          tur: 'tablo', baslik: 'Refleks tablo: hangi yapıda hangi fiil?',
          basliklar: ['Yapı', 'Kullanılan fiil'],
          satirlar: [
            ['Simple Present', 'V1'],
            ['Simple Past', 'V2'],
            ['Perfect (have / has / had)', 'V3'],
            ['Passive (be)', 'V3'],
            ['Modal (can, must, should)', 'V1'],
            ['Modal + have', 'V3']
          ]
        },
        {
          tur: 'fiil', v: ['go', 'went', 'gone'], okunus: ['go', 'vent', 'gon'],
          ornekler: [
            { form: 'V1', en: 'I can [[go]] now.', okunus: 'ay ken go nav', tr: 'Şimdi gidebilirim.' },
            { form: 'V2', en: 'He [[went]] home yesterday.', okunus: 'hi vent hom yester-dey', tr: 'Dün eve gitti.' },
            { form: 'V3', en: 'He [[has gone]] already.', okunus: 'hi hez gon ol-re-di', tr: 'O çoktan gitti.' }
          ]
        },
        {
          tur: 'fiil', v: ['see', 'saw', 'seen'], okunus: ['sii', 'so', 'siin'],
          ornekler: [
            { form: 'V1', en: 'I [[see]] the problem.', okunus: 'ay sii dı prob-lım', tr: 'Sorunu görüyorum.' },
            { form: 'V2', en: 'She [[saw]] him last night.', okunus: 'şii so him last nayt', tr: 'Onu dün gece gördü.' },
            { form: 'V3', en: 'The results [[have been seen]].', okunus: 'dı ri-zalts hev bin siin', tr: 'Sonuçlar görülmüş.' }
          ]
        },
        {
          tur: 'fiil', v: ['take', 'took', 'taken'], okunus: ['teyk', 'tuk', 'tey-kın'],
          ornekler: [
            { form: 'V1', en: 'You must [[take]] notes.', okunus: 'yu mast teyk nots', tr: 'Not almalısın.' },
            { form: 'V2', en: 'He [[took]] the exam.', okunus: 'hi tuk dı ig-zam', tr: 'Sınava girdi.' },
            { form: 'V3', en: 'The decision [[has been taken]].', okunus: 'dı di-si-jın hez bin tey-kın', tr: 'Karar alınmış.' }
          ]
        },
        {
          tur: 'fiil', v: ['make', 'made', 'made'], okunus: ['meyk', 'meyd', 'meyd'],
          ornekler: [
            { form: 'V1', en: 'They [[make]] a plan.', okunus: 'dey meyk ı plen', tr: 'Plan yaparlar.' },
            { form: 'V2', en: 'She [[made]] a mistake.', okunus: 'şii meyd ı mis-teyk', tr: 'Hata yaptı.' },
            { form: 'V3', en: 'A mistake [[has been made]].', okunus: 'ı mis-teyk hez bin meyd', tr: 'Bir hata yapılmış.' }
          ]
        },
        {
          tur: 'fiil', v: ['write', 'wrote', 'written'], okunus: ['rayt', 'rot', 'ri-tın'],
          ornekler: [
            { form: 'V1', en: 'I will [[write]] the report.', okunus: 'ay vil rayt dı ri-port', tr: 'Raporu yazacağım.' },
            { form: 'V2', en: 'He [[wrote]] the article.', okunus: 'hi rot dı ar-ti-kıl', tr: 'Makaleyi yazdı.' },
            { form: 'V3', en: 'The article [[was written]].', okunus: 'dı ar-ti-kıl voz ri-tın', tr: 'Makale yazıldı.' }
          ]
        },
        {
          tur: 'liste', baslik: 'Hızlı şık daraltma (2 saniye)',
          maddeler: ['She must have ___ the truth.', 'must have → V3.', 'Şıkta V1 ya da V2 varsa direkt elenir.']
        },
        {
          tur: 'test',
          sorular: [
            {
              soru: 'The report has been ___ before the meeting.',
              siklar: ['write', 'wrote', 'written', 'writing'],
              dogru: 2,
              mantik: ['has been → V3 (Passive).'],
              okunus: 'dı ri-port hez bin ri-tın bi-for dı mi-ting',
              ek: 'Toplantıdan önce rapor yazılmıştır.'
            }
          ]
        },
        {
          tur: 'tablo', baslik: 'Sınavda en sık çıkan fiiller (ilk 17)',
          basliklar: ['V1', 'V2', 'V3', 'Okunuş'],
          ingKolon: 0, ingKolonlar: [0, 1, 2],
          satirlar: [
            ['go', 'went', 'gone', 'go – vent – gon'],
            ['do', 'did', 'done', 'du – did – dan'],
            ['see', 'saw', 'seen', 'sii – so – siin'],
            ['take', 'took', 'taken', 'teyk – tuk – tey-kın'],
            ['make', 'made', 'made', 'meyk – meyd'],
            ['come', 'came', 'come', 'kam – keym'],
            ['give', 'gave', 'given', 'giv – geyv – gi-vın'],
            ['find', 'found', 'found', 'faynd – faund'],
            ['think', 'thought', 'thought', 'tink – tot'],
            ['know', 'knew', 'known', 'no – nyu – non'],
            ['become', 'became', 'become', 'bi-kam – bi-keym'],
            ['show', 'showed', 'shown', 'şo – şoud – şon'],
            ['leave', 'left', 'left', 'liiv – left'],
            ['feel', 'felt', 'felt', 'fiil – felt'],
            ['bring', 'brought', 'brought', 'bring – brot'],
            ['build', 'built', 'built', 'bild – bilt'],
            ['write', 'wrote', 'written', 'rayt – rot – ri-tın']
          ]
        }
      ]
    },
    {
      id: 'refleks-sistemi',
      sekme: 'refleks',
      ust: 'Şıksız çözüm',
      baslik: 'Refleks sistemi',
      kural: 'Cümlede ilk gördüğün tetikleyici = cevap türü.',
      bloklar: [
        {
          tur: 'liste', baslik: 'Temel fikir',
          maddeler: [
            'Uzun uzun cümleyi anlamaya çalışma.',
            'Şıkları tek tek okuma.',
            'Cümledeki ana işareti gör.',
            'O işaret sana zamanı, yapıyı, cevabı söyler.',
            'Soruyu “ne anlatıyor?” diye değil, “hangi sinyali veriyor?” diye çöz.'
          ]
        },
        {
          tur: 'refleks', no: 1, soru: 'This is the first time such a mistake ___ in the report.',
          tetik: 'first time', refleks: 'Present Perfect Passive', cevap: 'has been made', okunus: 'hez bin meyd'
        },
        {
          tur: 'refleks', no: 2, soru: 'She looks worried. She ___ the deadline.',
          tetik: 'looks + duygu', refleks: 'must have V3', cevap: 'must have missed', okunus: 'mast hev mist'
        },
        {
          tur: 'refleks', no: 3, soru: 'If the warnings had been followed, the accident ___.',
          tetik: 'if had been', refleks: 'would have been V3', cevap: 'would have been prevented', okunus: 'vud hev bin priventıd'
        },
        {
          tur: 'refleks', no: 4, soru: 'The documents ___ by the manager before the meeting.',
          tetik: 'before + geçmiş an', refleks: 'Past Perfect Passive', cevap: 'had been reviewed', okunus: 'hed bin rivyud'
        },
        {
          tur: 'refleks', no: 5, soru: 'You ___ so much money. It was unnecessary.',
          tetik: 'gereksiz yapılan iş', refleks: 'needn’t have V3', cevap: 'needn’t have spent', okunus: 'niidınt hev spent'
        },
        {
          tur: 'refleks', no: 6, soru: 'Hardly ___ the speech finished when the audience applauded.',
          tetik: 'Hardly', refleks: 'had + özne + V3', cevap: 'had', okunus: 'hed'
        },
        {
          tur: 'refleks', no: 7, soru: 'The results ___ by the time the announcement was made.',
          tetik: 'by the time + past', refleks: 'Past Perfect Passive', cevap: 'had been announced', okunus: 'hed bin enaunst'
        },
        {
          tur: 'refleks', no: 8, soru: 'He ___ the truth; otherwise, he wouldn’t be so calm.',
          tetik: 'otherwise + calm', refleks: 'must have V3', cevap: 'must have known', okunus: 'mast hev novn'
        },
        {
          tur: 'refleks', no: 9, soru: 'Many important discoveries ___ accidentally throughout history.',
          tetik: 'throughout history', refleks: 'Present Perfect Passive', cevap: 'have been made', okunus: 'hev bin meyd'
        },
        {
          tur: 'refleks', no: 10, soru: 'I ___ earlier if I had realized the danger.',
          tetik: 'if had realized', refleks: 'would have V3', cevap: 'would have acted', okunus: 'vud hev aktıd'
        },
        {
          tur: 'liste', baslik: 'Zaman tetikleyicileri',
          maddeler: [
            'first time → Present Perfect. This is the first time I ___ here. → have been',
            'by the time + past → Past Perfect. By the time he arrived… → had left',
            'since / for → Present Perfect',
            'last / yesterday / ago → Past Simple'
          ]
        },
        {
          tur: 'madde', baslik: 'must have V3',
          kurallar: ['Anlam: güçlü tahmin (geçmiş).', 'Tetikleyici: looks tired, seems happy, otherwise / so.'],
          ornekler: [{ en: 'She looks exhausted.', not: '→ must have worked' }]
        },
        {
          tur: 'madde', baslik: 'needn’t have V3',
          kurallar: ['Anlam: yapılmış ama gereksiz.', 'Tetikleyici kelimeler: unnecessary, no need, wasted effort.']
        },
        {
          tur: 'madde', baslik: 'could have V3',
          kurallar: ['Anlam: olabilirdi ama olmadı.']
        },
        {
          tur: 'tablo', baslik: 'Modal refleks tablo',
          basliklar: ['Gördün mü?', 'Düşün'],
          ingKolon: 1,
          satirlar: [
            ['looks / seems', 'must have'],
            ['unnecessary', 'needn’t have'],
            ['regret / if', 'could / would have']
          ]
        },
        {
          tur: 'uyari', baslik: 'Beyne çivi', metin: 'Tetikleyiciyi yakala.',
          alt: 'Cümleyi anlamaya çalışma. Bu seviyede şık okumak zaman kaybıdır.'
        }
      ]
    },
    {
      id: 'baglac-refleksi',
      sekme: 'refleks',
      ust: 'Refleks + bağlaç',
      baslik: 'however / although / whereas',
      kural: 'Bu bağlaçlar anlamı değiştirir, zamanı değiştirmez. Zaman fiilden, bağlaç ilişkiden okunur.',
      bloklar: [
        {
          tur: 'madde', baslik: 'however (ama / buna rağmen)',
          kurallar: ['Önce olumlu bir beklenti, sonra ters sonuç.', 'however gördün mü? İkinci cümlede ters durum var.'],
          ornekler: [{ en: 'He studied hard. [[However]], he failed the exam.', not: 'studied / failed → Past Simple. Zıtlık var, Perfect arama.' }]
        },
        {
          tur: 'madde', baslik: 'although (-e rağmen)',
          kurallar: ['İki durum aynı anda doğru ama mantıken zıt.', 'İki fiil aynı zaman bandında.'],
          ornekler: [{ en: '[[Although]] she was tired, she continued working.', not: 'was / continued → past – past' }]
        },
        {
          tur: 'madde', baslik: 'whereas (-iken / karşılaştırma)',
          kurallar: ['Aynı anda iki farklı durum, karşılaştırma var.'],
          ornekler: [{ en: 'He prefers tea, [[whereas]] his brother likes coffee.', not: 'prefers / likes → Simple Present, genel durum' }]
        },
        {
          tur: 'tablo', baslik: 'Bağlaç refleks özeti',
          basliklar: ['Bağlaç', 'Ne yapar?', 'Zamanı kim belirler?'],
          ingKolon: 0,
          satirlar: [
            ['however', 'zıt sonuç', 'fiil'],
            ['although', 'zıt ama birlikte', 'fiil'],
            ['whereas', 'karşılaştırma', 'fiil']
          ]
        }
      ]
    },
    {
      id: 'sik-daraltma',
      sekme: 'refleks',
      ust: 'YDS / YÖKDİL',
      baslik: 'Şık daraltma sistemi',
      kural: 'Soru kökünü okumadan önce şıklara bak. Zaman, yapı ve modal uyuşmayanları anında sil.',
      bloklar: [
        {
          tur: 'liste', baslik: '3 aşamalı daraltma',
          maddeler: ['1. Zaman daraltma', '2. Yapı (active / passive)', '3. Modal / anlam tetiği', 'Bu üçüyle şıklar 4 → 2 → 1 düşer.']
        },
        {
          tur: 'liste', baslik: 'İlk bakışta ne elenir?',
          maddeler: [
            'Bağlaç var → anlam ilişkisine bak.',
            'Geçmiş zaman kelimesi var → present elenir.',
            'Passive gerekiyorsa → active elenir.',
            'Genelde 4 şıktan 2’si ilk bakışta elenir.'
          ]
        },
        {
          tur: 'tablo', baslik: 'Daraltma çivileri',
          basliklar: ['Görürsen', 'Ara'],
          ingKolon: 1,
          satirlar: [
            ['first time', 'have / has been V3'],
            ['if + had V3', 'would / could have (been) V3'],
            ['looks / seems + duygu', 'must have V3'],
            ['by Friday / kural', 'must be V3'],
            ['Hardly / No sooner', 'had / was'],
            ['Özne işi yapmıyorsa', 'PASSIVE']
          ]
        },
        {
          tur: 'uyari', baslik: 'Son seviye taktik', metin: 'zaman + yapı + modal',
          alt: 'Bir şık bu üçlüyü aynı anda karşılıyorsa %90 doğru odur.'
        }
      ]
    },
    {
      id: 'kelime-kelime',
      sekme: 'okuma',
      ust: 'Kelime kelime eşleştirme',
      baslik: 'Cümleyi harita gibi oku',
      kural: 'Her kelimenin Türkçede bire bir karşılığı olmayabilir. Ama özne, fiil, modal ve zaman mutlaka karşılık bulur.',
      bloklar: [
        {
          tur: 'gloss', baslik: 'Örnek 1',
          en: 'She looks pale.',
          eslesme: [['She', 'o (kadın)'], ['looks', 'görünüyor'], ['pale', 'solgun']],
          tr: 'O solgun görünüyor.'
        },
        {
          tur: 'gloss',
          en: 'She must be ill.',
          eslesme: [['She', 'o (kadın)'], ['must', '-malı / olmalı (güçlü tahmin)'], ['be', 'olmak'], ['ill', 'hasta']],
          tr: 'O hasta olmalı.'
        },
        {
          tur: 'gloss', baslik: 'Örnek 2',
          en: 'He had little experience.',
          eslesme: [['He', 'o (erkek)'], ['had', 'vardı / sahipti'], ['little', 'az'], ['experience', 'deneyim']],
          tr: 'Onun az deneyimi vardı.'
        },
        {
          tur: 'gloss',
          en: 'However, he completed the task successfully.',
          eslesme: [['However', 'ancak / buna rağmen'], ['he', 'o'], ['completed', 'tamamladı'], ['the', '(belirli artikel, Türkçede yok)'], ['task', 'görev'], ['successfully', 'başarıyla']],
          tr: 'Buna rağmen o görevi başarıyla tamamladı.'
        },
        {
          tur: 'gloss', baslik: 'Örnek 3 (bağlaçlı)',
          en: 'Although she was very tired, she continued working.',
          eslesme: [['Although', '-e rağmen'], ['she', 'o'], ['was', 'idi / oldu'], ['very', 'çok'], ['tired', 'yorgun'], ['she', 'o'], ['continued', 'devam etti'], ['working', 'çalışmaya']],
          tr: 'Çok yorgun olmasına rağmen çalışmaya devam etti.'
        },
        {
          tur: 'gloss', baslik: 'Örnek 4 (Modal + Perfect)',
          en: 'She must have heard the news.',
          eslesme: [['She', 'o'], ['must', 'kesinlikle / olmalı'], ['have', '(perfect yapısı, Türkçede direkt karşılığı yok)'], ['heard', 'duymuş'], ['the', '(yok)'], ['news', 'haberi']],
          tr: 'O haberi duymuş olmalı.'
        },
        {
          tur: 'gloss', baslik: 'Set 1 · Perfect + Passive',
          en: 'This is the first time such a policy has been applied in the company.',
          okunus: 'dis iz dı först taym saç ı po-li-si hez bin ı-PLAYD in dı kam-pı-ni',
          eslesme: [['This', 'bu'], ['is', '-dır'], ['the first time', 'ilk kez'], ['such', 'böyle'], ['a policy', 'bir politika'], ['has been applied', 'uygulanmıştır'], ['in the company', 'şirkette']],
          tr: 'Bu, şirkette böyle bir politikanın ilk kez uygulanmasıdır.',
          notBaslik: 'Tuzak', not: 'first time → Present Perfect. policy işi yapan değil → Passive. Past ve Present Simple elenir.'
        },
        {
          tur: 'gloss', baslik: 'Set 2 · for + süre',
          en: 'She has lived here for ten years.',
          okunus: 'şi hez livd hiır for ten yirs',
          eslesme: [['She', 'o'], ['has lived', 'yaşamıştır / yaşıyor'], ['here', 'burada'], ['for', 'boyunca'], ['ten years', 'on yıl']],
          tr: 'O, on yıldır burada yaşıyor.',
          notBaslik: 'Tuzak', not: 'for + süre → Present Perfect. Türkçede “yaşıyor” desek bile İngilizcede Perfect.'
        },
        {
          tur: 'gloss', baslik: 'Set 3 · before + past',
          en: 'The report had been completed before the meeting started.',
          okunus: 'dı ri-port hed bin kım-PLI-tıd bi-for dı mi-ting STAR-tıd',
          eslesme: [['The report', 'rapor'], ['had been completed', 'tamamlanmıştı'], ['before', '-meden önce'], ['the meeting', 'toplantı'], ['started', 'başladı']],
          tr: 'Toplantı başlamadan önce rapor tamamlanmıştı.',
          notBaslik: 'Tuzak', not: 'before + past → Past Perfect. report işi yapmıyor → Passive.'
        },
        {
          tur: 'gloss', baslik: 'Set 4 · looks + must have',
          en: 'She looks tired; she must have worked all night.',
          okunus: 'şi luks tayırd; şi mast hev vörkt ol nayt',
          eslesme: [['She', 'o'], ['looks', 'görünüyor'], ['tired', 'yorgun'], ['must have worked', 'çalışmış olmalı'], ['all night', 'bütün gece']],
          tr: 'Yorgun görünüyor; bütün gece çalışmış olmalı.',
          notBaslik: 'Refleks', not: 'looks (şimdiki kanıt) + geçmişte sebep → must have V3.'
        },
        {
          tur: 'gloss', baslik: 'Set 5 · although',
          en: 'Although he was inexperienced, he could solve the problem.',
          okunus: 'ol-dou hi voz in-iks-PI-riyınst, hi kud solv dı PROB-lım',
          eslesme: [['Although', '-e rağmen'], ['he', 'o'], ['was', 'idi'], ['inexperienced', 'deneyimsiz'], ['could solve', 'çözebildi'], ['the problem', 'problemi']],
          tr: 'Deneyimsiz olmasına rağmen problemi çözebildi.',
          notBaslik: 'Tuzak', not: 'although → zıtlık. was (geçmiş) → could.'
        },
        {
          tur: 'gloss', baslik: 'Set 6 · Present Perfect Passive',
          en: 'Many important discoveries have been made accidentally.',
          okunus: 'me-ni im-POR-tınt dis-KA-vı-riz hev bin meyd ek-sı-DEN-tı-li',
          eslesme: [['Many', 'birçok'], ['important', 'önemli'], ['discoveries', 'keşifler'], ['have been made', 'yapılmıştır'], ['accidentally', 'tesadüfen']],
          tr: 'Birçok önemli keşif tesadüfen yapılmıştır.',
          notBaslik: 'Refleks', not: 'Genel gerçek + sonucu bugün etkiliyor → Present Perfect Passive.'
        },
        {
          tur: 'gloss', baslik: 'Set 7 · should have',
          en: 'He shouldn’t have spent so much money.',
          okunus: 'hi şudınt hev spent so maç MA-ni',
          eslesme: [['He', 'o'], ['shouldn’t have spent', 'harcamamalıydı'], ['so much money', 'bu kadar çok para']],
          tr: 'Bu kadar çok para harcamamalıydı.',
          notBaslik: 'Tuzak', not: 'Geçmiş pişmanlık → should have V3.'
        },
        {
          tur: 'gloss', baslik: 'Set 8 · already + Past Perfect',
          en: 'The results had already been announced when we arrived.',
          okunus: 'dı ri-ZALTS hed ol-RE-di bin ı-NAUNST wen vi ı-RAYVD',
          eslesme: [['The results', 'sonuçlar'], ['had already been announced', 'zaten açıklanmıştı'], ['when', '-dığında'], ['we arrived', 'biz vardık']],
          tr: 'Biz vardığımızda sonuçlar zaten açıklanmıştı.'
        },
        {
          tur: 'liste', baslik: 'Bu dersin özeti',
          maddeler: [
            'first time / for / since → Present Perfect',
            'before / already + past → Past Perfect',
            'looks / sounds + geçmiş sebep → must have V3',
            'pişmanlık → should have V3',
            'nesne öznedeyse → Passive'
          ]
        }
      ]
    },
    {
      id: 'yokdil-sosyal',
      sekme: 'okuma',
      ust: 'YÖKDİL Sosyal Bilimler',
      baslik: 'Akademik refleks seti',
      kural: 'Akademik cümlede önce özneye bak: işi yapan değilse Passive, sonra zaman ve modal.',
      bloklar: [
        {
          tur: 'gloss', baslik: '1 · Akademik passive (en sık çıkan)',
          en: 'Social behavior is influenced by cultural norms.',
          okunus: 'so-şıl bi-HEY-vyır iz in-flu-insd bay kal-çı-rıl norms',
          eslesme: [['Social', 'sosyal'], ['behavior', 'davranış'], ['is influenced', 'etkilenir'], ['by', 'tarafından'], ['cultural norms', 'kültürel normlar']],
          tr: 'Sosyal davranış kültürel normlar tarafından etkilenir.',
          notBaslik: 'YÖKDİL refleksi', not: 'Genel akademik ifade + özne işi yapmıyor → Present Passive.'
        },
        {
          tur: 'gloss', baslik: '2 · Present Perfect Passive (sonuç vurgusu)',
          en: 'Economic inequality has been associated with social unrest.',
          okunus: 'i-ko-no-mik in-i-KWO-lı-ti hez bin ı-so-şi-ey-tıd wid so-şıl an-rest',
          eslesme: [['Economic inequality', 'ekonomik eşitsizlik'], ['has been associated', 'ilişkilendirilmiştir'], ['with', 'ile'], ['social unrest', 'toplumsal huzursuzluk']],
          tr: 'Ekonomik eşitsizlik toplumsal huzursuzlukla ilişkilendirilmiştir.',
          notBaslik: 'YÖKDİL tuzağı', not: '“sonuç + günümüze etkisi” → Present Perfect Passive.'
        },
        {
          tur: 'gloss', baslik: '3 · Modal + Passive (olası akademik çıkarım)',
          en: 'These findings may be explained by environmental factors.',
          okunus: 'diiz FAY-dings mey bii iks-PLEYND bay en-vay-rın-MEN-tıl fak-tırs',
          eslesme: [['These findings', 'bu bulgular'], ['may be explained', 'açıklanabilir'], ['by', 'tarafından'], ['environmental factors', 'çevresel faktörler']],
          tr: 'Bu bulgular çevresel faktörlerle açıklanabilir.',
          notBaslik: 'Refleks', not: 'Akademik ihtimal → may + passive.'
        },
        {
          tur: 'gloss', baslik: '4 · Bağlaç: whereas (karşılaştırma)',
          en: 'Urban areas have better access to education, whereas rural regions face limitations.',
          okunus: 'ör-bın E-ri-yız hev BET-ır ek-ses tu e-cu-KEY-şın, wer-ez RU-rıl ri-cınz feys li-mi-TEY-şınz',
          eslesme: [['Urban areas', 'kentsel alanlar'], ['have better access', 'daha iyi erişime sahiptir'], ['to education', 'eğitime'], ['whereas', 'oysa / -iken'], ['rural regions', 'kırsal bölgeler'], ['face limitations', 'sınırlamalarla karşılaşır']],
          tr: 'Kentsel alanlar eğitime daha iyi erişime sahipken, kırsal bölgeler sınırlamalarla karşılaşır.',
          notBaslik: 'YÖKDİL refleksi', not: 'whereas → aynı anda iki zıt durum.'
        },
        {
          tur: 'gloss', baslik: '5 · Perfect + Passive (önce olan süreç)',
          en: 'The theory had been widely accepted before new evidence emerged.',
          okunus: 'dı TİY-ri hed bin WAYD-li ek-SEP-tıd bi-FOR nyu E-vi-dıns i-MÖRJD',
          eslesme: [['The theory', 'teori'], ['had been accepted', 'kabul edilmişti'], ['widely', 'yaygın olarak'], ['before', '-meden önce'], ['new evidence', 'yeni kanıt'], ['emerged', 'ortaya çıktı']],
          tr: 'Yeni kanıtlar ortaya çıkmadan önce teori yaygın olarak kabul edilmişti.',
          notBaslik: 'Refleks', not: 'before + past → Past Perfect Passive.'
        },
        {
          tur: 'gloss', baslik: '6 · Modal + Perfect (geçmişe çıkarım)',
          en: 'The researchers must have overlooked some variables.',
          okunus: 'dı ri-SÖR-çırz mast hev ovır-LUKT sam VER-i-yıbılz',
          eslesme: [['The researchers', 'araştırmacılar'], ['must have overlooked', 'gözden kaçırmış olmalı'], ['some variables', 'bazı değişkenleri']],
          tr: 'Araştırmacılar bazı değişkenleri gözden kaçırmış olmalı.',
          notBaslik: 'YÖKDİL tuzağı', not: 'Geçmişte güçlü çıkarım → must have V3.'
        }
      ]
    },
    {
      id: 'perfect-test',
      sekme: 'sorular',
      ust: 'Advanced',
      baslik: 'Perfect mini test',
      alt: 'Perfect tuzaklarını okuduysan iki saniyede çözülür.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            {
              soru: 'This is the first time she ___ abroad.',
              siklar: ['traveled', 'has traveled', 'travels', 'had traveled'],
              dogru: 1,
              mantik: ['This is the first time → Present Perfect.'],
              civi: 'the first time → Present Perfect'
            },
            {
              soru: 'I ___ this book for hours.',
              siklar: ['have read', 'read', 'have been reading', 'am reading'],
              dogru: 2,
              mantik: ['for hours → süre vurgusu.', 'Süre önemliyse → Perfect Continuous.'],
              civi: 'for hours / all day / recently → Continuous alarmı'
            }
          ]
        }
      ]
    },
    {
      id: 'cozum-mantigi',
      sekme: 'sorular',
      ust: 'Perfect + Passive + Modal',
      baslik: 'Çözüm mantığı: adım adım',
      alt: 'Önce kendin düşün, sonra “Çözümü göster”e dokun.',
      bloklar: [
        {
          tur: 'cozum', no: 1, soru: 'This is the first time such a policy ___ in the company.',
          cevap: 'has been applied',
          adimlar: ['This is the first time → Present Perfect alarmı.', 'Özne policy → işi yapan belli değil → Passive şart.', 'Present Perfect Passive: has / have + been + V3.'],
          tuzaklar: ['was applied → past, olmaz.', 'is applied → genel, olmaz.', 'had applied → aktif + yanlış zaman.'],
          kural: '“This is the first time” gördün mü → has / have + V3'
        },
        {
          tur: 'cozum', no: 2, soru: 'The project ___ before the deadline if the team had worked harder.',
          cevap: 'could have finished',
          adimlar: ['if the team had worked harder → if + had + V3 = karşıt geçmiş.', 'Karşıt geçmişin ana cümlesi: would / could / might + have + V3.', 'Kaçırılmış fırsat → could have.'],
          tuzaklar: ['could finish → şimdi / gelecek.', 'must have finished → kesinlik yok.', 'should finish → tavsiye.'],
          kural: 'if + had + V3 → would / could have + V3'
        },
        {
          tur: 'cozum', no: 3, soru: 'Several mistakes ___ during the inspection last week.',
          cevap: 'were found',
          adimlar: ['last week → net zaman.', 'Net zaman varsa → Perfect yasak.', 'Özne mistakes → Passive.', 'Simple Past Passive: were + V3.'],
          tuzaklar: ['have been found → Perfect.', 'had been found → before / after yok.'],
          kural: 'Net zaman (yesterday, last week) → Simple Past'
        },
        {
          tur: 'cozum', no: 4, soru: 'She looks exhausted. She ___ all night.',
          cevap: 'has been working',
          adimlar: ['looks exhausted → sonucu şimdi görüyoruz.', 'all night → süre vurgusu.', 'Süre + şimdiye etkisi → Perfect Continuous: has been + V-ing.'],
          tuzaklar: ['has worked → sonuç var ama süre vurgusu zayıf.', 'had worked → geçmişin geçmişi.'],
          kural: 'for / all night / all day → Perfect Continuous'
        },
        {
          tur: 'cozum', no: 5, soru: 'The report ___ by the committee before it was published.',
          cevap: 'had been reviewed',
          adimlar: ['before it was published → önce olan eylem = Past Perfect.', 'Özne işi yapmıyor → Passive: had been + V3.'],
          tuzaklar: ['was reviewed → sıralama eksik.', 'has reviewed → aktif + yanlış.'],
          kural: 'before → önceki fiil had + V3'
        },
        {
          tur: 'cozum', no: 6, soru: 'You ___ so much money on unnecessary items.',
          cevap: 'needn’t have spent',
          adimlar: ['Anlam: gerek yoktu ama yaptın.', 'Bu anlamın tek karşılığı: needn’t have + V3.'],
          tuzaklar: ['didn’t need to → gerek yoktu ve yapmadı.', 'shouldn’t spend → tavsiye.'],
          kural: '“Gerek yoktu AMA oldu” → needn’t have V3. YDS’nin favorisi.'
        },
        {
          tur: 'cozum', no: 7, soru: 'The results ___ by the time the announcement was made.',
          cevap: 'had been announced',
          adimlar: ['by the time → Past Perfect alarmı.', 'Özne işi yapmıyor → Passive: had been + V3.'],
          kural: 'by the time → Past Perfect'
        },
        {
          tur: 'cozum', no: 8, soru: 'He ___ the truth, otherwise he wouldn’t be so calm.',
          cevap: 'must have known',
          adimlar: ['Şu anki durumdan (calm) → geçmiş hakkında çıkarım.', 'Güçlü çıkarım = must.', 'Geçmiş → have + V3.'],
          kural: 'Şimdiki sonuç + geçmiş tahmin → must have V3'
        },
        {
          tur: 'cozum', no: 9, soru: 'Many important discoveries ___ accidentally throughout history.',
          cevap: 'have been made',
          adimlar: ['throughout history → zaman aralığı.', 'Zaman aralığı → Present Perfect.', 'Özne pasif → Passive: have been + V3.'],
          kural: 'Zaman aralığı + sonuç → Present Perfect Passive'
        },
        {
          tur: 'cozum', no: 10, soru: 'I ___ this issue earlier if I had known its importance.',
          cevap: 'would have solved',
          adimlar: ['if I had known → karşıt geçmiş.', 'Ana cümle: would have + V3.'],
          kural: 'if + had + V3 → would have + V3'
        }
      ]
    },
    {
      id: 'zor-set',
      sekme: 'sorular',
      ust: 'Bölüm 1',
      baslik: 'Bağlaç + zaman + modal: zor set',
      alt: 'Önce ipucu kelimeyi yakala, sonra yapıyı kur.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            {
              no: 1, soru: 'She decided to resign, ___ she had been warned about the consequences.',
              siklar: ['because', 'although', 'therefore', 'unless'], dogru: 1,
              mantik: ['İki parça var: resign (istifa ediyor) ve warned about consequences (sonuçlar konusunda uyarılmış).', 'Mantık: uyarılmış olmasına rağmen istifa etti → zıtlık.'],
              digerleri: ['because → sebep verir (uyarıldığı için istifa etti), anlam kayar.', 'therefore → sonuç bağlacı; virgül ve anlam uymaz.', 'unless → şart, olmaz.'],
              civi: '“Olmasına rağmen” = although / even though'
            },
            {
              no: 2, soru: 'He ___ the report earlier, but he underestimated the workload.',
              siklar: ['finishes', 'could finish', 'could have finished', 'must have finished'], dogru: 2,
              mantik: ['but = zıtlık → “yapabilirdi ama yapamadı”.', 'underestimated → geçmişte hata, fırsat kaçmış.'],
              kural: 'could have + V3 = yapabilirdi (ama olmadı)',
              digerleri: ['must have finished → “kesin bitirmiştir”, tam tersi.', 'could finish → şimdi / gelecek potansiyel, geçmiş değil.'],
              civi: '“…but…” + geçmiş pişmanlık → could have V3'
            },
            {
              no: 3, soru: 'The experiment was postponed ___ the equipment had been properly tested.',
              siklar: ['unless', 'because', 'until', 'although'], dogru: 2,
              mantik: ['postponed = ertelendi.', 'Erteleme mantığı: “…olana kadar ertelendi.”'],
              kural: 'postponed until + cümle',
              digerleri: ['because → sebep verir (ertelendi çünkü test edildi), yanlış.', 'although → zıtlık.', 'unless → şart.'],
              civi: 'postpone / delay → until'
            },
            {
              no: 4, soru: 'She speaks as if she ___ the answer already.',
              siklar: ['knows', 'knew', 'has known', 'had known'], dogru: 3,
              mantik: ['as if (sanki / -miş gibi) kalıbı.', 'Şimdi konuşuyor ama “sanki önceden biliyormuş gibi” → geçmişe kayar.', 'already burada “çoktan” hissi verir.'],
              kural: 'as if + Past Perfect (had + V3) = “sanki daha önceden biliyormuş gibi” (ileri seviye)',
              digerleri: ['knows → düz şimdi; as if ile sınavda tuzak.', 'knew → olabilir gibi görünür ama already + as if ile sınav dili çoğunlukla had known ister.', 'has known → bu kalıpta tercih edilmez.'],
              civi: 'as if + had V3 = “sanki önceden … yapmış gibi”'
            },
            {
              no: 5, soru: 'The manager insisted that the policy ___ immediately.',
              siklar: ['is implemented', 'was implemented', 'be implemented', 'has been implemented'], dogru: 2,
              mantik: ['insist that → subjunctive tetikler.', 'Emir / ısrar → fiilin yalın hali gelir.'],
              kural: 'insist that + özne + V1 (yalın). Passive gerekiyorsa: be + V3 → be implemented',
              digerleri: ['is / was / has been implemented → normal zaman; insisted burada tetikleyici olduğu için tuzak.'],
              civi: 'insist / demand / suggest / recommend → V1 (be + V3)'
            },
            {
              no: 6, soru: '___ the heavy rain, the match continued as scheduled.',
              siklar: ['Because', 'Although', 'Despite', 'Unless'], dogru: 2,
              mantik: ['rain isim, cümle değil.', 'Zıtlık: şiddetli yağmura rağmen maç devam etti.'],
              kural: 'Despite + isim / V-ing. Although + cümle.',
              digerleri: ['Although → cümle ister (it was raining gibi).', 'Because → sebep verir.', 'Unless → şart.'],
              civi: 'Despite + isim / Although + cümle'
            },
            {
              no: 7, soru: 'You ___ informed us earlier; now it’s too late.',
              siklar: ['must', 'should', 'should have', 'would'], dogru: 2,
              mantik: ['now it’s too late → geçmişte yapılması gereken yapılmamış → pişmanlık / eleştiri.'],
              kural: 'should have + V3 = yapmalıydın ama yapmadın. You should have informed us earlier.',
              digerleri: ['must → zorunluluk, geçmiş eleştiri değil.', 'should → şimdi tavsiye.', 'would → şart / alışkanlık.'],
              civi: '“too late” → should have V3'
            },
            {
              no: 8, soru: 'The data ___ by the time the final decision was made.',
              siklar: ['analyzed', 'had analyzed', 'had been analyzed', 'has been analyzed'], dogru: 2,
              mantik: ['by the time → Past Perfect alarmı.', 'data işi yapmıyor → Passive.'],
              kural: 'had been + V3',
              digerleri: ['has been analyzed → Present Perfect, zaman uymaz.', 'had analyzed → aktif; data analiz etmez.'],
              civi: 'by the time + past → had (been) V3'
            },
            {
              no: 9, soru: 'He behaves ___ he were the owner of the company.',
              siklar: ['as', 'like', 'as if', 'unless'], dogru: 2,
              mantik: ['“-miş gibi” yapısı arıyoruz.', 'as if en doğru bağlaç.', 'he were = subjunctive (gerçek değil, hayali).'],
              digerleri: ['like → konuşmada olur ama sınav dili as if tercih eder.', 'as → tek başına eksik.'],
              civi: '“-miş gibi” = as if / as though'
            },
            {
              no: 10, soru: 'The project will fail ___ additional funding is provided.',
              siklar: ['although', 'unless', 'because', 'while'], dogru: 1,
              mantik: ['Anlam: ek fon sağlanmazsa proje başarısız olacak.', 'Bu tam olarak unless = if not.'],
              digerleri: ['although / because / while → anlamı bozar.'],
              civi: 'unless = if not'
            }
          ]
        },
        {
          tur: 'liste', baslik: '1–10 süper tuzak haritası',
          maddeler: [
            'insist that → be + V3',
            'despite + isim / although + cümle',
            'by the time → had been V3',
            'too late → should have V3',
            'unless = if not',
            'postpone / delay → until'
          ]
        }
      ]
    },
    {
      id: 'mini-yds',
      sekme: 'sorular',
      ust: 'Bölüm 2',
      baslik: 'Mini YDS denemesi',
      alt: 'Her sorudan sonra çözüm, şık daraltma ve okunuş açılır.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            {
              no: 11, soru: 'This is the first time such measures ___ to reduce inflation.',
              siklar: ['take', 'are taken', 'have been taken', 'were taken'], dogru: 2,
              mantik: ['This is the first time → Present Perfect tetikler.', 'measures işi yapan değil → Passive gerekir.', 'Yapı: have / has + been + V3.'],
              daraltma: ['first time → Present Perfect.', 'measures çoğul → have.', 'Passive gerekir → been V3.'],
              civi: 'first time → have / has + V3 (passive ise been + V3)',
              okunus: 'dis iz dı first taym saç mejarz hev bin teykin tu rıdus inflayşın'
            },
            {
              no: 12, soru: 'She ___ the meeting if she had known about it earlier.',
              siklar: ['attends', 'would attend', 'would have attended', 'has attended'], dogru: 2,
              mantik: ['if she had known → karşıt geçmiş (3. şart).', 'Ana cümle: would have + V3.'],
              daraltma: ['if had known gördün mü? → would have V3 ararsın.'],
              civi: 'if + had V3 → would have V3',
              okunus: 'şi vud hev ıtendid dı miitin if şi hed nown ıbaut it örliyır'
            },
            {
              no: 13, soru: '___ the fact that he was inexperienced, he managed the project successfully.',
              siklar: ['Because', 'Despite', 'Due to', 'Unless'], dogru: 1,
              ek: 'Deneyimsiz olmasına rağmen projeyi başarıyla yönetti.',
              mantik: ['Deneyimsiz ama başardı → zıtlık.', 'Boşluktan sonra "the fact that" geliyor → isim yapısı ister.', 'Zıtlık + isim yapısı = Despite (the fact that).'],
              daraltma: ['Because ve Due to → sebep, zıtlık değil.', 'Unless → koşul, anlam tutmaz.', 'Although olsaydı "the fact that" olmadan cümle alırdı: Although he was inexperienced.'],
              civi: 'Despite + the fact that + cümle = Although + cümle',
              okunus: 'dispayt dı fekt det hi voz inıkspiriyınst, hi menıcd dı procekt səksesfıli'
            },
            {
              no: 14, soru: 'The application ___ by Friday, otherwise it will be rejected.',
              siklar: ['submits', 'must submit', 'must be submitted', 'has submitted'], dogru: 2,
              mantik: ['by Friday + kural / şart → zorunluluk.', 'application işi yapmıyor → Passive.', 'Yapı: must + be + V3.'],
              daraltma: ['Özne application → iş yapan değil → PASSIVE.', 'must + passive = must be V3.'],
              civi: 'must + passive = must be V3',
              okunus: 'dı aplıkeyşın mast bi səbmitıd bay fraydey'
            },
            {
              no: 15, soru: 'He looks relieved. He ___ the exam.',
              siklar: ['passes', 'has passed', 'must have passed', 'had passed'], dogru: 2,
              mantik: ['looks relieved → şu anki halden geçmişe güçlü çıkarım.', 'Yapı: must have + V3.'],
              digerleri: ['has passed → mümkün gibi görünür ama “çıkarım” vurgusu en net must have passed’te.'],
              daraltma: ['looks + duygu → çıkarım = must have V3.'],
              okunus: 'hi luks rilivd. hi mast hev pest di igzem'
            },
            {
              no: 16, soru: 'No sooner ___ the announcement made than the stock prices fell.',
              siklar: ['was', 'were', 'had', 'has'], dogru: 0,
              mantik: ['Kalıp: No sooner was + isim + V3 + than… (passive yapı).', 'Burada: “the announcement was made”.'],
              civi: 'No sooner was + isim + V3 than…',
              okunus: 'nou sunır voz ði enaunsmınt meyd ðen ðı stok prayzız fel'
            },
            {
              no: 17, soru: 'She has been working here ___ she graduated from university.',
              siklar: ['for', 'since', 'during', 'while'], dogru: 1,
              mantik: ['Mezun olduğu tarih = başlangıç noktası.', 'Başlangıç noktası → since. Süre → for.'],
              okunus: 'şi hez bin vörking hiyır sins şi gradjueytıd from yunıvörsıti'
            },
            {
              no: 18, soru: 'The problem ___ easily if proper precautions had been taken.',
              siklar: ['solves', 'solved', 'could solve', 'could have been solved'], dogru: 3,
              mantik: ['if … had been taken → 3. şart (karşıt geçmiş).', 'Ana cümle: could have + V3.', 'problem işi yapmıyor → Passive.', 'Birleşince: could have been solved.'],
              daraltma: ['if had been taken → 3. şart.', 'Ana cümle = could have.', 'Passive şart → tek kalan D.'],
              civi: 'if + had V3 → could / would have V3 (passive: been V3)',
              okunus: 'dı prablım kud hev bin solv(d) iizıli'
            },
            {
              no: 19, soru: '___ carefully, the instructions would not have been misunderstood.',
              siklar: ['If followed', 'Unless followed', 'When following', 'Because followed'], dogru: 0,
              mantik: ['Bu kısaltılmış if (reduction).', 'Tam hali: If the instructions had been followed carefully…', 'would not have been misunderstood zaten 3. şartın ana cümlesi.'],
              digerleri: ['Unless followed → “takip edilmezse”, anlam ters.', 'When / because yapıları burada oturmuyor.'],
              daraltma: ['would not have been → 3. şart.', 'Başta If + passive kısaltma aranır.'],
              okunus: 'if faloud kerfıli, ði instrakşınz vud nat hev bin misındırstud'
            },
            {
              no: 20, soru: 'Hardly ___ the discussion started when an agreement was reached.',
              siklar: ['has', 'had', 'was', 'did'], dogru: 1,
              mantik: ['Kalıp: Hardly had + özne + V3 when…', 'Yani: “Hardly had the discussion started when…”'],
              daraltma: ['Hardly had + özne + V3, ezber kalıp.'],
              civi: 'Hardly had + özne + V3 when… / No sooner had + özne + V3 than…',
              okunus: 'hardli hed ðı diskashın startıd ven ın ıgriimınt voz riçt'
            }
          ]
        },
        {
          tur: 'liste', baslik: '11–20 kısa çivi özeti',
          maddeler: [
            'first time → have / has been V3',
            'if had V3 → would / could have (been) V3',
            'must be V3 → zorunluluk + passive',
            'looks + duygu → must have V3',
            'No sooner was… than…',
            'Hardly had… when…',
            'since = başlangıç noktası',
            'If followed = if kısaltması'
          ]
        }
      ]
    },
    {
      id: 'if-clauses',
      sekme: 'ezber',
      ust: 'Koşul cümleleri',
      baslik: 'If clauses',
      kural: 'Ana cümleye bak: would + V1 varsa if tarafında V2, would have + V3 varsa if tarafında had + V3.',
      bloklar: [
        {
          tur: 'tablo', baslik: '4 tip, ama sınavda 2’si çok gelir',
          basliklar: ['Tip', 'Anlam', 'Sınav önemi'],
          satirlar: [
            ['Type 0', 'Genel gerçek', '1 / 5'],
            ['Type 1', 'Gerçek gelecek', '2 / 5'],
            ['Type 2', 'Şu an / gelecek hayal', '4 / 5'],
            ['Type 3', 'Geçmiş pişmanlık', '5 / 5']
          ]
        },
        {
          tur: 'madde', baslik: 'Type 0: genel gerçek', formul: 'If + V1, V1',
          ornekler: [{ en: 'If people [[exercise]] regularly, they [[stay]] healthy.', okunus: 'if pii-pıl ek-sır-sayz reg-yu-lır-li, dey steey hel-ti', tr: 'İnsanlar düzenli egzersiz yaparsa sağlıklı kalırlar.' }],
          kurallar: ['Bilimsel / genel gerçek.', 'Zaman yok → V1.']
        },
        {
          tur: 'madde', baslik: 'Type 1: gerçek gelecek', formul: 'If + V1, will + V1',
          ornekler: [{ en: 'If the policy [[changes]], unemployment [[will decrease]].', okunus: 'if dı po-li-si çeyn-cız, an-emp-loy-mınt vil di-kriis', tr: 'Politika değişirse işsizlik azalacak.' }],
          kurallar: ['Gelecek mümkün → will.']
        },
        {
          tur: 'madde', baslik: 'Type 2: şu an / gelecek, ama gerçek değil', etiket: 'YDS favori', formul: 'If + V2, would + V1',
          ornekler: [{ en: 'If the government [[invested]] more, inequality [[would decrease]].', okunus: 'if dı gav-ırn-mınt in-ves-tıd mor, in-i-kua-li-ti vud di-kriis', tr: 'Hükümet daha fazla yatırım yapsaydı eşitsizlik azalırdı. (Ama yapmıyor.)' }],
          kurallar: ['would + V1 gördün mü → if tarafında V2 ara.', 'Zaman geçmiş gibi ama şu anla ilgili.'],
          notBaslik: 'Tuzak', not: 'Type 2’de if tarafında V2 şart.'
        },
        {
          tur: 'madde', baslik: 'Type 3: geçmiş pişmanlık', etiket: 'En büyük tuzak', formul: 'If + had + V3, would have + V3',
          ornekler: [{ en: 'If the team [[had worked]] harder, the project [[would have finished]] earlier.', okunus: 'if dı tiim hed vörkt har-dır, dı pro-djekt vud hev fi-nişt ör-li-ır', tr: 'Ekip daha çok çalışsaydı proje daha erken biterdi. (Ama çalışmadı.)' }],
          kurallar: ['would have + V3 → if tarafında had + V3.', 'Geçmişte kalan pişmanlık.']
        },
        {
          tur: 'madde', baslik: 'Mixed conditional (ileri seviye)', etiket: 'YDS / YÖKDİL ayırt edici', formul: 'If + had + V3, would + V1',
          ornekler: [{ en: 'If the policy [[had been implemented]] earlier, inequality [[would be]] lower now.', okunus: 'if dı po-li-si hed bin im-ple-men-tıd ör-li-ır, in-i-kua-li-ti vud bi lo-ır nau', tr: 'Politika daha önce uygulanmış olsaydı, eşitsizlik şimdi daha düşük olurdu.' }],
          kurallar: ['Geçmiş neden → bugünkü sonuç.'],
          notBaslik: 'Tuzak', not: 'would have olmaz, çünkü sonuç şimdi (now).'
        },
        {
          tur: 'madde', baslik: 'If yok ama if var: otherwise / without / but for', etiket: 'YÖKDİL tuzağı',
          ornekler: [{ en: 'The policy was revised; [[otherwise]], problems would have continued.', okunus: 'ad-ır-vayz', tr: 'Politika revize edildi; aksi halde sorunlar devam ederdi.' }],
          kurallar: ['otherwise = gizli if.'],
          yanlis: 'If + will', yanlisNot: 'Yanlış. Sadece teklif / ısrar anlamında istisna var.'
        },
        {
          tur: 'refleks', soru: 'If the data ___ more carefully, the error could have been avoided.',
          tetik: 'could have → geçmiş', refleks: 'if tarafında had + V3', cevap: 'had been analyzed'
        },
        {
          tur: 'liste', baslik: 'Sınav formülü',
          maddeler: ['would + V1 → if + V2', 'would have + V3 → if + had + V3', 'would + V1 + now, if + had V3 → Mixed', 'otherwise / without / but for → gizli if', 'if + will → yanlış']
        }
      ]
    },
    {
      id: 'gerund-infinitive',
      sekme: 'ezber',
      ust: 'YÖKDİL favori tuzaklar',
      baslik: 'Gerund mi, infinitive mi?',
      kural: 'V-ing: deneyim, süreç. to V: amaç, niyet.',
      bloklar: [
        {
          tur: 'madde', no: 1, baslik: 'stop',
          kurallar: ['stop doing = bırakmak', 'stop to do = yapmak için durmak'],
          ornekler: [
            { en: 'He stopped [[smoking]].', okunus: 'hi stap-t smo-king', tr: 'Sigara içmeyi bıraktı.' },
            { en: 'He stopped [[to smoke]].', okunus: 'hi stap-t tu smo-uk', tr: 'Sigara içmek için durdu.' }
          ]
        },
        {
          tur: 'madde', no: 2, baslik: 'remember / forget',
          kurallar: ['remember doing = geçmişi hatırlamak', 'remember to do = yapmayı unutmamak'],
          ornekler: [
            { en: 'I remember [[meeting]] her.', okunus: 'ay ri-mem-bır mi-tiing hör', tr: 'Onunla tanıştığımı hatırlıyorum.' },
            { en: 'Remember [[to lock]] the door.', okunus: 'ri-mem-bır tu lok dı dor', tr: 'Kapıyı kilitlemeyi unutma.' }
          ]
        },
        {
          tur: 'madde', no: 3, baslik: 'allow / make / let',
          kurallar: ['allow + to V', 'make / let + V1 (to yok)'],
          ornekler: [
            { en: 'They allowed him [[to speak]].', okunus: 'dey ı-laud him tu spiik', tr: 'Konuşmasına izin verdiler.' },
            { en: 'They made him [[leave]].', okunus: 'dey meyd him liiv', tr: 'Gitmesini sağladılar.' }
          ]
        }
      ]
    },
    {
      id: 'preposition',
      sekme: 'ezber',
      ust: 'Sosyal Bilimlerde çok çıkar',
      baslik: 'Preposition + fiil / sıfat',
      kural: 'Bu kalıpları ezberle. Edattan sonra fiil gelirse V-ing olur.',
      bloklar: [
        {
          tur: 'tablo', baslik: 'Mini refleks tablosu',
          basliklar: ['Kalıp', 'Türkçesi'],
          ingKolon: 0,
          satirlar: [
            ['responsible for', '-den sorumlu'],
            ['interested in', '-e ilgili'],
            ['capable of', '-e muktedir, -ebilir'],
            ['dependent on', '-e bağımlı'],
            ['contribute to', '-e katkı sağlamak']
          ]
        },
        {
          tur: 'madde', baslik: 'Örnek',
          ornekler: [{ en: 'The government is [[responsible for reducing]] inequality.', okunus: 'rı-spans-bıl for ri-dyu-sing in-i-kua-li-ti', tr: 'Hükümet eşitsizliği azaltmaktan sorumludur.' }],
          yanlis: 'responsible to'
        }
      ]
    },
    {
      id: 'hiz-turu',
      sekme: 'refleks',
      ust: 'YDS / YÖKDİL favori',
      baslik: 'Yapı hız turu',
      kural: 'Her yapının tek bir tetikleyicisi var. Onu gör, cevabı seç.',
      bloklar: [
        {
          tur: 'madde', no: 1, baslik: 'False comparison (yanlış karşılaştırma)',
          kurallar: ['of + isim varsa → that / those.', 'Kişiler ve şeyler doğrudan karşılaştırılmaz → sahiplik gerekir.'],
          ornekler: [
            { en: 'The income of teachers is higher than [[that]] of nurses.', okunus: 'det', tr: 'Öğretmenlerin geliri hemşirelerinkinden daha yüksek.' },
            { en: 'The climate of Ankara is harsher than [[that]] of Izmir.', okunus: 'det', tr: 'Ankara’nın iklimi İzmir’inkinden daha serttir.' }
          ],
          yanlis: 'than nurses'
        },
        {
          tur: 'madde', no: 2, baslik: 'Inversion: never / only / not until',
          kurallar: ['Cümle olumsuz ifade ile başlıyorsa → yardımcı fiil öne.'],
          ornekler: [
            { en: 'Never [[has]] such a rapid change occurred.', okunus: 'hez', tr: 'Hiç bu kadar hızlı bir değişim yaşanmadı.' },
            { en: 'Not until the reform [[was]] implemented did outcomes improve.', okunus: 'voz', tr: 'Reform uygulanana kadar sonuçlar iyileşmedi.' }
          ]
        },
        {
          tur: 'madde', no: 3, baslik: 'Passive mi, Perfect mi? (2 saniyede ayırt et)',
          kurallar: ['Özne işi yapmıyor mu? → Passive.', 'Zaman bağlantısı var mı (recently, by the time)? → Perfect.'],
          ornekler: [{ en: 'The report [[has been reviewed]] by experts recently.', okunus: 'hez bin ri-vyud', tr: 'Rapor son zamanlarda uzmanlarca incelendi.' }],
          notBaslik: 'Kombin', not: 'recently + passive = has been V3.'
        },
        {
          tur: 'madde', no: 4, baslik: 'Relative mi, noun clause mu?',
          kurallar: ['that (noun clause) → “… olduğu gerçeği”.', 'which / that (relative) → ismi açıklıyor.'],
          ornekler: [{ en: 'The fact [[that]] the policy failed was ignored.', okunus: 'det', tr: 'Politikanın başarısız olduğu gerçeği görmezden gelindi.' }]
        },
        {
          tur: 'madde', no: 5, baslik: 'Participle (V-ing / V3) kısaltma',
          kurallar: ['Aynı özne, etken anlam → V-ing.', 'Edilgen anlam → V3.'],
          ornekler: [{ en: '[[Developed]] in the 1990s, the theory gained popularity.', okunus: 'di-ve-lopt', tr: '1990’larda geliştirilen teori popüler oldu.' }]
        },
        {
          tur: 'tablo', baslik: 'Kelimeye dayalı gramer tuzakları (Sosyal Bilimler)',
          basliklar: ['Kelime', 'Refleks'],
          ingKolon: 0,
          satirlar: [
            ['recently / lately', 'has / have'],
            ['by the time', 'had'],
            ['otherwise', 'must have'],
            ['despite', 'isim / V-ing'],
            ['whereas', 'karşılaştırmalı zıtlık']
          ]
        },
        {
          tur: 'liste', baslik: 'Şıksız çözüm: refleks özeti',
          maddeler: [
            'recently / lately → present perfect',
            'by the time / not until / only after → past perfect',
            'must / might + geçmiş → have + V3',
            'despite → isim / V-ing, although → cümle',
            'virgül → which',
            'of + isim → that / those'
          ]
        }
      ]
    },
    {
      id: 'yds-final',
      sekme: 'deneme',
      ust: 'Refleks',
      baslik: 'YDS final mini deneme',
      alt: '10 soru. Şıkkı seç, çözüm açılsın.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            { no: 1, soru: 'Recently, several policies ___ revised.', siklar: ['are', 'were', 'have been', 'had been'], dogru: 2, mantik: ['recently → present perfect.', 'policies işi yapmıyor → passive: have been + V3.'], okunus: 'hev bin', ek: 'Son zamanlarda birkaç politika revize edildi.' },
            { no: 2, soru: 'Only after the data ___ analyzed did the theory gain support.', siklar: ['is', 'was', 'had been', 'has been'], dogru: 2, mantik: ['only after → past perfect.', 'data işi yapmıyor → had been + V3.'], okunus: 'hed bin', ek: 'Veriler analiz edildikten sonra teori destek buldu.' },
            { no: 3, soru: 'The proposal, ___ aims to reduce inequality, was approved.', siklar: ['that', 'whose', 'which', 'where'], dogru: 2, mantik: ['Virgül → which.', 'that virgülden sonra gelmez.'], okunus: 'uiç', ek: 'Eşitsizliği azaltmayı amaçlayan teklif onaylandı.' },
            { no: 4, soru: 'He must ___ the warning; he changed his behavior.', siklar: ['receive', 'have received', 'receives', 'receiving'], dogru: 1, mantik: ['must + geçmiş → must have V3.'], okunus: 'hev ri-siıvd', ek: 'Uyarıyı almış olmalı; davranışını değiştirdi.' },
            { no: 5, soru: 'Despite ___ limited resources, the program succeeded.', siklar: ['were', 'having', 'had', 'have'], dogru: 1, mantik: ['despite → isim / V-ing.'], okunus: 'hev-ing', ek: 'Sınırlı kaynaklara rağmen program başarılı oldu.' },
            { no: 6, soru: 'The results were more convincing than ___ of previous studies.', siklar: ['those', 'that', 'them', 'their'], dogru: 0, mantik: ['of + isim → that / those.', 'results çoğul → those.'], okunus: 'doz', ek: 'Sonuçlar önceki çalışmalarınkinden daha ikna ediciydi.' },
            { no: 7, soru: 'Not until the meeting ___ ended were decisions announced.', siklar: ['has', 'had', 'was', 'is'], dogru: 1, mantik: ['not until → past perfect.', 'Cümle olumsuz başladığı için ana cümlede inversion var: were decisions announced.'], okunus: 'hed', ek: 'Toplantı bitene kadar kararlar açıklanmadı.' },
            { no: 8, soru: 'Many social changes ___ over the last century.', siklar: ['occur', 'have occurred', 'had occurred', 'are occurring'], dogru: 1, mantik: ['over the last century → zaman aralığı → present perfect.'], okunus: 'hev okörd', ek: 'Son yüzyılda birçok sosyal değişim oldu.' },
            { no: 9, soru: 'The committee decided ___ the report should be revised.', siklar: ['whether', 'if', 'that', 'which'], dogru: 2, mantik: ['that → kesin bilgi (karar verildi).', 'whether / if → belirsizlik, iki ihtimal.'], okunus: 'det', ek: 'Komite raporun revize edilmesine karar verdi.' },
            { no: 10, soru: 'She might ___ the implications of the policy.', siklar: ['ignore', 'ignores', 'have ignored', 'ignoring'], dogru: 2, mantik: ['might + geçmiş → might have V3.'], okunus: 'hev ig-nord', ek: 'Politikanın sonuçlarını göz ardı etmiş olabilir.' }
          ]
        }
      ]
    },
    {
      id: 'yokdil-final',
      sekme: 'deneme',
      ust: 'YÖKDİL Sosyal',
      baslik: 'YÖKDİL Sosyal final deneme',
      alt: 'Tekrar eden sorular çıkarıldı. Şıkkı seç, çözüm açılsın.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            { no: 1, soru: 'Recently, social norms ___ significantly.', siklar: ['change', 'changed', 'have changed', 'had changed'], dogru: 2, mantik: ['recently → present perfect.'], okunus: 'hev çeynct', ek: 'Son zamanlarda sosyal normlar önemli ölçüde değişti.' },
            { no: 2, soru: 'Not until the data ___ analyzed did conclusions emerge.', siklar: ['is', 'was', 'had been', 'has been'], dogru: 2, mantik: ['not until → past perfect.', 'data işi yapmıyor → had been + V3.'], okunus: 'hed bin' },
            { no: 3, soru: 'The study, ___ focuses on inequality, was cited widely.', siklar: ['that', 'whose', 'which', 'where'], dogru: 2, mantik: ['Virgül → which.'], okunus: 'uiç' },
            { no: 4, soru: 'She must ___ the implications of the reform.', siklar: ['understand', 'have understood', 'understands', 'understanding'], dogru: 1, mantik: ['must + geçmiş → must have V3.'], okunus: 'hev an-dır-stud' },
            { no: 5, soru: 'Despite ___ limited funding, the program expanded.', siklar: ['was', 'having', 'had', 'have'], dogru: 1, mantik: ['despite → isim / V-ing.'], okunus: 'hev-ing' },
            { no: 6, soru: 'The income of urban residents is higher than ___ of rural ones.', siklar: ['them', 'their', 'that', 'those'], dogru: 2, mantik: ['of + isim → that / those.', 'income tekil → that.'], okunus: 'det' },
            { no: 7, soru: 'By the time the law was passed, debates ___.', siklar: ['are ended', 'had ended', 'have ended', 'ended'], dogru: 1, mantik: ['by the time + past → past perfect.'], okunus: 'hed en-dıd' },
            { no: 9, soru: 'Only after the survey ___ completed were results released.', siklar: ['is', 'was', 'had been', 'has been'], dogru: 2, mantik: ['only after → past perfect.', 'survey işi yapmıyor → had been + V3.'], okunus: 'hed bin' },
            { no: 10, soru: 'Many reforms ___ over the last decade.', siklar: ['are implemented', 'were implementing', 'have been implemented', 'had implemented'], dogru: 2, mantik: ['over the last decade → present perfect.', 'reforms işi yapmıyor → have been + V3.'], okunus: 'hev bin im-ple-men-tıd', ek: 'Son on yılda birçok reform uygulandı.' },
            { no: 11, soru: 'Urban areas have higher inequality ___ rural ones.', siklar: ['as', 'whereas', 'than', 'despite'], dogru: 2, mantik: ['higher → karşılaştırma → than.'], okunus: 'den', ek: 'Kentsel alanlarda eşitsizlik kırsala göre daha yüksek.' },
            { no: 12, soru: 'The findings must ___ misinterpreted.', siklar: ['be', 'have been', 'being', 'was'], dogru: 1, mantik: ['must + geçmiş → must have V3.', 'findings işi yapmıyor → must have been + V3.'], okunus: 'hev bin', ek: 'Bulgular yanlış yorumlanmış olmalı.' },
            { no: 13, soru: 'Only after the survey ___ completed did they publish the results.', siklar: ['is', 'was', 'had been', 'has been'], dogru: 2, mantik: ['only after → past perfect.'], okunus: 'hed bin', ek: 'Anket tamamlandıktan sonra sonuçları yayımladılar.' }
          ]
        },
        {
          tur: 'liste', baslik: 'Şıksız çözüm: son refleks',
          maddeler: ['recently / lately → present perfect', 'by the time / not until / only after → past perfect', 'despite → isim / V-ing', 'virgül → which', 'must + geçmiş → must have V3']
        }
      ]
    },
    {
      id: 'if-deneme',
      sekme: 'deneme',
      ust: 'YÖKDİL Sosyal',
      baslik: 'If, gerund ve edat mini deneme',
      alt: '11 soru. If clauses, gerund / infinitive ve preposition.',
      bloklar: [
        {
          tur: 'test',
          sorular: [
            { no: 1, soru: 'If the reform ___ earlier, public trust would have increased.', siklar: ['implemented', 'had been implemented', 'was implemented', 'has implemented'], dogru: 1, mantik: ['would have + V3 → if tarafında had + V3.', 'reform işi yapmıyor → had been + V3.'], okunus: 'hed bin im-ple-men-tıd', ek: 'Reform daha önce uygulanmış olsaydı kamu güveni artardı.' },
            { no: 2, soru: 'If the data had been analyzed earlier, the problem ___ solved now.', siklar: ['would have been', 'would be', 'is', 'was'], dogru: 1, mantik: ['Geçmiş neden, bugünkü sonuç (now) → Mixed.', 'would + V1: would be.'], okunus: 'vud bi', ek: 'Veri daha önce analiz edilseydi sorun şimdi çözülmüş olurdu.' },
            { no: 3, soru: 'She stopped ___ because of health concerns.', siklar: ['to smoke', 'smoking', 'smoke', 'smoked'], dogru: 1, mantik: ['stop doing = bırakmak.'], okunus: 'smo-king', ek: 'Sağlık endişeleri nedeniyle sigarayı bıraktı.' },
            { no: 4, soru: 'The researcher is interested ___ social inequality.', siklar: ['on', 'in', 'at', 'for'], dogru: 1, mantik: ['interested in.'], okunus: 'in', ek: 'Araştırmacı sosyal eşitsizlikle ilgileniyor.' },
            { no: 5, soru: 'He remembered ___ the report before the meeting.', siklar: ['submitting', 'to submit', 'submitted', 'submit'], dogru: 1, mantik: ['remember to do = yapmayı unutmamak.'], okunus: 'tu sıb-mit', ek: 'Toplantıdan önce raporu sunmayı hatırladı.' },
            { no: 6, soru: 'If the policy had been effective, unemployment ___ lower today.', siklar: ['would have been', 'would be', 'is', 'was'], dogru: 1, mantik: ['today → sonuç şimdi → Mixed: would + V1.'], okunus: 'vud bi', ek: 'Politika etkili olsaydı işsizlik bugün daha düşük olurdu.' },
            { no: 7, soru: 'The committee allowed the proposal ___ revised.', siklar: ['be', 'to be', 'being', 'been'], dogru: 1, mantik: ['allow + to V.', 'proposal işi yapmıyor → to be + V3.'], okunus: 'tu bi', ek: 'Komite teklifin revize edilmesine izin verdi.' },
            { no: 8, soru: 'The country depends ___ foreign investment.', siklar: ['for', 'at', 'on', 'with'], dogru: 2, mantik: ['depend on / dependent on.'], okunus: 'on', ek: 'Ülke yabancı yatırıma bağımlıdır.' },
            { no: 9, soru: 'He forgot ___ the participants about the change.', siklar: ['informing', 'to inform', 'informed', 'inform'], dogru: 1, mantik: ['forget to do = yapmayı unutmak.'], okunus: 'tu in-form', ek: 'Katılımcıları değişiklik hakkında bilgilendirmeyi unuttu.' },
            { no: 10, soru: 'If education had been prioritized, inequality ___ decreasing now.', siklar: ['would have been', 'would be', 'is', 'was'], dogru: 1, mantik: ['now → Mixed: would + V1.'], okunus: 'vud bi', ek: 'Eğitim önceliklendirilseydi eşitsizlik şimdi azalıyor olurdu.' },
            { no: 11, soru: 'The policy aims to contribute ___ social stability.', siklar: ['for', 'at', 'to', 'on'], dogru: 2, mantik: ['contribute to.'], okunus: 'tu', ek: 'Politika sosyal istikrara katkı sağlamayı amaçlar.' }
          ]
        }
      ]
    }
  ]
};
