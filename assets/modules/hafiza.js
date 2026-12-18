// HAFIZA sayfası (/hafiza) çizici. Veri: assets/data/hafiza.js (window.HAFIZA).
// Yalnız DOM üretir; ağ çağrısı yok. Son açılan sekme bu cihazda hatırlanır.
(function () {
  'use strict';

  var HARF = ['A', 'B', 'C', 'D', 'E'];

  function el(etiket, sinif, metin) {
    var e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin != null) e.textContent = metin;
    return e;
  }

  // "She [[must have forgotten]] the meeting." → vurgulu <mark>
  function ingilizce(etiket, sinif, metin) {
    var e = el(etiket, sinif);
    e.setAttribute('lang', 'en');
    String(metin).split(/(\[\[[^\]]+\]\])/).forEach(function (p) {
      if (!p) return;
      var m = p.match(/^\[\[([^\]]+)\]\]$/);
      e.appendChild(m ? el('mark', null, m[1]) : document.createTextNode(p));
    });
    return e;
  }

  function etiketli(sinif, etiket, metin, ing) {
    var p = el('p', sinif);
    p.appendChild(el('span', 'hz-etiket', etiket));
    var t = el('span', null, metin);
    if (ing) t.setAttribute('lang', 'en');
    p.appendChild(t);
    return p;
  }
  function okunus(metin) { return etiketli('hz-okunus', 'Okunuş', metin); }

  function liste(maddeler, sinif) {
    var ul = el('ul', sinif || 'hz-liste');
    maddeler.forEach(function (m) { ul.appendChild(el('li', null, m)); });
    return ul;
  }

  function adim(baslik) {
    var d = el('div', 'hz-adim');
    d.appendChild(el('span', 'hz-adim-no', baslik));
    return d;
  }

  function notKutusu(baslik, metinler) {
    var not = el('div', 'hz-not');
    not.appendChild(el('h4', null, baslik));
    (Array.isArray(metinler) ? metinler : [metinler]).forEach(function (n) { not.appendChild(el('p', null, n)); });
    return not;
  }

  function kuralKutusu(metin) {
    var k = el('p', 'hz-kural');
    k.appendChild(el('span', 'hz-etiket', 'Kural'));
    k.appendChild(document.createTextNode(metin));
    return k;
  }

  function ornekKutusu(o) {
    var orn = el('div', 'hz-ornek');
    orn.appendChild(ingilizce('p', 'hz-en', o.en));
    if (o.tr) orn.appendChild(el('p', 'hz-tr', o.tr));
    if (o.okunus) orn.appendChild(okunus(o.okunus));
    if (o.not) orn.appendChild(el('p', 'hz-ornek-not', o.not));
    return orn;
  }

  var CIZ = {
    tablo: function (b) {
      var kutu = el('div', 'hz-kutu');
      if (b.baslik) kutu.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      var ing = b.ingKolonlar || (b.ingKolon != null ? [b.ingKolon] : []);
      var sar = el('div', 'hz-tablo-sar');
      var t = el('table', 'hz-tablo');
      var thead = el('thead'), tr = el('tr');
      b.basliklar.forEach(function (h) { var th = el('th', null, h); th.scope = 'col'; tr.appendChild(th); });
      thead.appendChild(tr); t.appendChild(thead);
      var tbody = el('tbody');
      b.satirlar.forEach(function (s) {
        var r = el('tr');
        s.forEach(function (h, i) {
          var ingMi = ing.indexOf(i) !== -1;
          var td = el('td', ingMi ? 'hz-ing' : null, h);
          if (ingMi) td.setAttribute('lang', 'en');
          r.appendChild(td);
        });
        tbody.appendChild(r);
      });
      t.appendChild(tbody); sar.appendChild(t); kutu.appendChild(sar);
      return kutu;
    },
    formul: function (b) {
      var kutu = el('div', 'hz-kutu hz-formul');
      kutu.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      var f = el('p', 'hz-formul-metin', b.formul); f.setAttribute('lang', 'en');
      kutu.appendChild(f);
      if (b.aciklama) kutu.appendChild(el('p', 'hz-aciklama', b.aciklama));
      return kutu;
    },
    liste: function (b) {
      var kutu = el('div', 'hz-kutu');
      kutu.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      kutu.appendChild(liste(b.maddeler));
      return kutu;
    },
    modal: function (b) {
      var kart = el('article', 'hz-kutu hz-modal');
      var h = el('h3', 'hz-modal-baslik', b.baslik); h.setAttribute('lang', 'en');
      kart.appendChild(h);
      var a = adim('1 · Anlam');
      a.appendChild(el('p', 'hz-anlam', b.anlam));
      kart.appendChild(a);
      var a2 = adim('2 · Örnek');
      a2.appendChild(ornekKutusu({ en: b.ornek, tr: b.ornekTr, okunus: b.okunus }));
      kart.appendChild(a2);
      kart.appendChild(notKutusu('3 · ' + b.notBaslik, b.notlar));
      return kart;
    },
    ornekler: function (b) {
      var kutu = el('div', 'hz-kutu');
      kutu.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      b.ornekler.forEach(function (o) { kutu.appendChild(ornekKutusu(o)); });
      return kutu;
    },
    uyari: function (b) {
      var kutu = el('div', 'hz-kutu hz-uyari');
      kutu.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      kutu.appendChild(el('p', 'hz-uyari-metin', b.metin));
      if (b.alt) kutu.appendChild(el('p', 'hz-aciklama', b.alt));
      return kutu;
    },
    madde: function (b) {
      var kart = el('article', 'hz-kutu hz-madde');
      var ust = el('div', 'hz-madde-ust');
      if (b.no != null) ust.appendChild(el('span', 'hz-no', String(b.no)));
      ust.appendChild(el('h3', 'hz-madde-baslik', b.baslik));
      kart.appendChild(ust);
      if (b.etiket) kart.appendChild(el('span', 'hz-rozet', b.etiket));
      if (b.formul) { var f = el('p', 'hz-formul-kucuk', b.formul); f.setAttribute('lang', 'en'); kart.appendChild(f); }
      if (b.kurallar) { var k = adim('Kural'); k.appendChild(liste(b.kurallar)); kart.appendChild(k); }
      if (b.ornekler) {
        var o = adim(b.ornekler.length > 1 ? 'Örnekler' : 'Örnek');
        b.ornekler.forEach(function (x) { o.appendChild(ornekKutusu(x)); });
        kart.appendChild(o);
      }
      if (b.yanlis || b.dogru) {
        var kar = el('div', 'hz-karsilastir');
        if (b.yanlis) {
          var y = etiketli('hz-yanlis', 'Yanlış', b.yanlis, true);
          if (b.yanlisNot) y.appendChild(el('span', 'hz-yanlis-not', ' ' + b.yanlisNot));
          kar.appendChild(y);
        }
        if (b.dogru) kar.appendChild(etiketli('hz-dogru', 'Doğru', b.dogru, true));
        kart.appendChild(kar);
      }
      if (b.okunus) kart.appendChild(okunus(b.okunus));
      if (b.not) kart.appendChild(notKutusu(b.notBaslik || 'Not', b.not));
      return kart;
    },
    cozum: function (b) {
      var kart = el('article', 'hz-kutu hz-cozum-kart');
      if (b.no != null) kart.appendChild(el('span', 'hz-adim-no', 'Soru ' + b.no));
      var sp = el('p', 'hz-soru-metin', b.soru); sp.setAttribute('lang', 'en');
      kart.appendChild(sp);
      var d = el('details', 'hz-ac');
      d.appendChild(el('summary', null, 'Çözümü göster'));
      var ic = el('div', 'hz-cozum');
      var c = adim('Doğru cevap');
      var dc = el('p', 'hz-dogru-cevap', b.cevap); dc.setAttribute('lang', 'en');
      c.appendChild(dc); ic.appendChild(c);
      var a = adim('Adım adım');
      a.appendChild(liste(b.adimlar, 'hz-liste hz-sirali'));
      ic.appendChild(a);
      if (b.tuzaklar) { var t = adim('Tuzaklar'); t.appendChild(liste(b.tuzaklar)); ic.appendChild(t); }
      if (b.kural) ic.appendChild(kuralKutusu(b.kural));
      d.appendChild(ic);
      kart.appendChild(d);
      return kart;
    },
    refleks: function (b) {
      var kart = el('article', 'hz-kutu hz-refleks');
      if (b.no != null) kart.appendChild(el('span', 'hz-adim-no', 'Refleks ' + b.no));
      var sp = el('p', 'hz-soru-metin', b.soru); sp.setAttribute('lang', 'en');
      kart.appendChild(sp);
      var d = el('details', 'hz-ac');
      d.appendChild(el('summary', null, 'Cevabı göster'));
      var ic = el('div', 'hz-cozum');
      if (b.tetik) ic.appendChild(etiketli('hz-satir', 'Tetikleyici', b.tetik));
      if (b.refleks) ic.appendChild(etiketli('hz-satir', 'Refleks', b.refleks));
      ic.appendChild(etiketli('hz-satir hz-dogru-cevap', 'Cevap', b.cevap, true));
      if (b.okunus) ic.appendChild(okunus(b.okunus));
      d.appendChild(ic);
      kart.appendChild(d);
      return kart;
    },
    gloss: function (b) {
      var kart = el('article', 'hz-kutu hz-gloss');
      if (b.baslik) kart.appendChild(el('h3', 'hz-kutu-baslik', b.baslik));
      kart.appendChild(ingilizce('p', 'hz-en hz-gloss-cumle', b.en));
      if (b.okunus) kart.appendChild(okunus(b.okunus));
      var dl = el('dl', 'hz-eslesme');
      b.eslesme.forEach(function (e) {
        var dt = el('dt', null, e[0]); dt.setAttribute('lang', 'en');
        dl.appendChild(dt);
        dl.appendChild(el('dd', null, e[1]));
      });
      kart.appendChild(dl);
      kart.appendChild(etiketli('hz-gloss-tr', 'Türkçesi', b.tr));
      if (b.not) kart.appendChild(notKutusu(b.notBaslik || 'Not', b.not));
      return kart;
    },
    fiil: function (b) {
      var kart = el('article', 'hz-kutu hz-fiil');
      var ust = el('div', 'hz-fiil-ust');
      b.v.forEach(function (v, i) {
        var k = el('div', 'hz-fiil-hal');
        k.appendChild(el('span', 'hz-etiket', 'V' + (i + 1)));
        var vv = el('b', null, v); vv.setAttribute('lang', 'en');
        k.appendChild(vv);
        if (b.okunus && b.okunus[i]) k.appendChild(el('span', 'hz-fiil-okunus', b.okunus[i]));
        ust.appendChild(k);
      });
      kart.appendChild(ust);
      b.ornekler.forEach(function (o) {
        var a = adim(o.form);
        a.appendChild(ornekKutusu(o));
        kart.appendChild(a);
      });
      return kart;
    },
    test: function (b) {
      var kap = el('div', 'hz-test');
      b.sorular.forEach(function (q, qi) {
        var kart = el('article', 'hz-kutu hz-soru');
        kart.appendChild(el('span', 'hz-adim-no', 'Soru ' + (q.no != null ? q.no : qi + 1)));
        var sp = el('p', 'hz-soru-metin', q.soru); sp.setAttribute('lang', 'en');
        kart.appendChild(sp);
        var siklar = el('div', 'hz-siklar');
        var sonuc = el('p', 'hz-sonuc'); sonuc.setAttribute('role', 'status');
        var coz = el('div', 'hz-cozum'); coz.hidden = true;

        var c1 = adim('Doğru cevap');
        var dc = el('p', 'hz-dogru-cevap', HARF[q.dogru] + ') ' + q.siklar[q.dogru]); dc.setAttribute('lang', 'en');
        c1.appendChild(dc); coz.appendChild(c1);
        if (q.ek) coz.appendChild(etiketli('hz-tr', 'Türkçesi', q.ek));
        if (q.okunus) coz.appendChild(okunus(q.okunus));
        var c2 = adim('Mantık');
        c2.appendChild(liste(q.mantik)); coz.appendChild(c2);
        if (q.kural) coz.appendChild(kuralKutusu(q.kural));
        if (q.digerleri && q.digerleri.length) {
          var c3 = adim('Neden diğerleri yanlış?');
          c3.appendChild(liste(q.digerleri)); coz.appendChild(c3);
        }
        if (q.daraltma && q.daraltma.length) {
          var c4 = adim('Şık daraltma');
          c4.appendChild(liste(q.daraltma)); coz.appendChild(c4);
        }
        if (q.civi) coz.appendChild(notKutusu('Sınav çivisi', q.civi));

        q.siklar.forEach(function (sik, i) {
          var btn = el('button', 'hz-sik');
          btn.type = 'button';
          btn.appendChild(el('b', null, HARF[i]));
          var t = el('span', null, sik); t.setAttribute('lang', 'en');
          btn.appendChild(t);
          btn.addEventListener('click', function () {
            Array.prototype.forEach.call(siklar.children, function (d, j) {
              d.disabled = true;
              if (j === q.dogru) d.classList.add('dogru');
            });
            if (i !== q.dogru) btn.classList.add('yanlis');
            sonuc.textContent = i === q.dogru ? 'Doğru.' : 'Yanlış. Doğru cevap ' + HARF[q.dogru] + '.';
            sonuc.className = 'hz-sonuc ' + (i === q.dogru ? 'dogru' : 'yanlis');
            coz.hidden = false;
          });
          siklar.appendChild(btn);
        });
        kart.appendChild(siklar);
        kart.appendChild(sonuc);
        kart.appendChild(coz);
        kap.appendChild(kart);
      });
      return kap;
    }
  };

  function bolumCiz(bol) {
    var s = el('section', 'hz-bolum');
    s.id = bol.id;
    s.setAttribute('aria-labelledby', bol.id + '-baslik');
    if (bol.ust) s.appendChild(el('div', 'eyebrow', bol.ust));
    var h2 = el('h2', null, bol.baslik); h2.id = bol.id + '-baslik';
    s.appendChild(h2);
    if (bol.alt) s.appendChild(el('p', 'hz-bolum-alt', bol.alt));
    if (bol.kural) s.appendChild(kuralKutusu(bol.kural));
    bol.bloklar.forEach(function (b) {
      var f = CIZ[b.tur];
      if (f) s.appendChild(f(b));
    });
    return s;
  }

  function baslat(veri) {
    var hedef = document.getElementById('hz-icerik');
    var sekmeKap = document.getElementById('hz-sekmeler');
    var icindekiler = document.getElementById('hz-icindekiler');
    if (!hedef || !veri || !veri.bolumler) return;
    hedef.textContent = '';
    var sekmeler = veri.sekmeler && veri.sekmeler.length ? veri.sekmeler : [{ id: 'hepsi', ad: 'Hepsi' }];
    var paneller = {}, dugmeler = {}, bolumSekme = {};

    sekmeler.forEach(function (sk) {
      var btn = el('button', 'hz-sekme', sk.ad);
      btn.type = 'button';
      btn.id = 'hz-sekme-' + sk.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', 'hz-panel-' + sk.id);
      btn.addEventListener('click', function () { ac(sk.id, true); });
      if (sekmeKap) sekmeKap.appendChild(btn);
      dugmeler[sk.id] = btn;
      var p = el('div', 'hz-panel');
      p.id = 'hz-panel-' + sk.id;
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', btn.id);
      hedef.appendChild(p);
      paneller[sk.id] = p;
    });

    veri.bolumler.forEach(function (bol) {
      var sk = paneller[bol.sekme] ? bol.sekme : sekmeler[0].id;
      paneller[sk].appendChild(bolumCiz(bol));
      bolumSekme[bol.id] = sk;
    });

    function ac(id, kaydet) {
      if (!paneller[id]) id = sekmeler[0].id;
      Object.keys(paneller).forEach(function (k) {
        var acik = k === id;
        paneller[k].hidden = !acik;
        dugmeler[k].setAttribute('aria-selected', String(acik));
        dugmeler[k].tabIndex = acik ? 0 : -1;
      });
      if (icindekiler) {
        icindekiler.textContent = '';
        veri.bolumler.forEach(function (bol) {
          if (bolumSekme[bol.id] !== id) return;
          var a = el('a', null, bol.baslik); a.href = '#' + bol.id;
          icindekiler.appendChild(a);
        });
        icindekiler.hidden = icindekiler.children.length < 2;
      }
      if (kaydet) { try { localStorage.setItem('sa_hafiza_sekme', id); } catch (e) {} }
    }

    if (sekmeKap) {
      sekmeKap.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var idler = sekmeler.map(function (s) { return s.id; });
        var simdi = idler.indexOf((document.activeElement.id || '').replace('hz-sekme-', ''));
        if (simdi < 0) return;
        var yeni = idler[(simdi + (e.key === 'ArrowRight' ? 1 : idler.length - 1)) % idler.length];
        ac(yeni, true);
        dugmeler[yeni].focus();
      });
    }

    function hashAc() {
      var h = decodeURIComponent((location.hash || '').slice(1));
      if (h && bolumSekme[h]) {
        ac(bolumSekme[h], false);
        var hedefBolum = document.getElementById(h);
        if (hedefBolum) hedefBolum.scrollIntoView();
        return true;
      }
      if (h && paneller[h]) { ac(h, false); return true; }
      return false;
    }
    window.addEventListener('hashchange', hashAc);
    if (!hashAc()) {
      var kayitli = null;
      try { kayitli = localStorage.getItem('sa_hafiza_sekme'); } catch (e) {}
      ac(kayitli || sekmeler[0].id, false);
    }
  }

  window.Hafiza = { baslat: baslat };
})();
