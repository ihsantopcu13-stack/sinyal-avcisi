// KLOD öğrenci komutları: /basit /örnek /quiz /kart /tuzak
// YALNIZCA soru bankasından (Sinyal Lab SL_HAVUZ) çözülür: ağ/fetch/model çağrısı YOK, önbellek gereksiz.
// Banka dışında (aktif soru yok ya da soru bankada değil) kısa bir yönlendirme mesajı döner.
(function(root){
'use strict';
var BANKA_DISI='Bu komut Sinyal Lab sorularında çalışır, önce bir soru getir.';
var KOMUTLAR={'/basit':'basit','/örnek':'ornek','/ornek':'ornek','/quiz':'quiz','/kart':'kart','/tuzak':'tuzak'};

// Tam, sabit komut eşleşmesi (fuzzy yok). Komut değilse null.
function coz(metin){
  if(typeof metin!=='string')return null;
  var n=metin.trim().toLocaleLowerCase('tr-TR').replace(/[.!?…]+$/,'').trim();
  return Object.prototype.hasOwnProperty.call(KOMUTLAR,n)?KOMUTLAR[n]:null;
}

function duz(html){return String(html||'').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();}
function harf(i){return String.fromCharCode(65+i);}
function span(sent,sinif){
  var m=new RegExp('<span class="'+sinif+'"(?: data-tip="([^"]*)")?[^>]*>([\\s\\S]*?)</span>').exec(sent||'');
  return m?{ipucu:duz(m[1]||''),metin:duz(m[2])}:null;
}
function bankada(soru,havuz){
  if(!soru||!soru.id||!Array.isArray(havuz))return null;
  for(var i=0;i<havuz.length;i++)if(havuz[i]&&havuz[i].id===soru.id)return havuz[i];
  return null;
}
// Aynı sinyalli başka soru (aktiften sonraki, sona gelince başa dön); yoksa null.
function ayniSinyaldenDiger(soru,havuz){
  var s=String(soru.sinyal||'').trim().toLowerCase();
  if(!s)return null;
  var adaylar=havuz.filter(function(x){return x&&x.id!==soru.id&&String(x.sinyal||'').trim().toLowerCase()===s;});
  if(!adaylar.length)return null;
  var idx=havuz.indexOf(soru);
  return adaylar.find(function(x){return havuz.indexOf(x)>idx;})||adaylar[0];
}

// Döner: {tip:'yok'|'metin'|'quiz', metin?, kart?}
function yanit(komut,aktifSoru,havuz){
  var soru=bankada(aktifSoru,havuz);
  if(!soru)return {tip:'yok',metin:BANKA_DISI};
  var dogru=harf(soru.ans)+') '+soru.opts[soru.ans];
  if(komut==='basit'){
    var t=['Basit anlatım:'];
    if(soru.tr)t.push('Cümle ne diyor: '+soru.tr);
    t.push('Doğru cevap: '+dogru);
    if(soru.fb)t.push('Neden: '+duz(soru.fb));
    return {tip:'metin',metin:t.join('\n')};
  }
  if(komut==='kart'){
    var sg=span(soru.sent,'s-sig'),tz=span(soru.sent,'s-trap'),t2=['Sinyal kartı'];
    t2.push('Sinyal: '+soru.sinyal+(sg&&sg.ipucu?' ('+sg.ipucu+')':''));
    t2.push(tz?'Tuzak: '+tz.metin+(tz.ipucu?' — '+tz.ipucu:''):'Tuzak: bu soruda belirgin bir tuzak yok');
    t2.push('Doğru cevap: '+dogru);
    return {tip:'metin',metin:t2.join('\n')};
  }
  if(komut==='tuzak'){
    var z=span(soru.sent,'s-trap');
    if(!z)return {tip:'metin',metin:'Bu soruda belirgin bir tuzak yok. Sinyale ('+soru.sinyal+') odaklan.'};
    return {tip:'metin',metin:'Tuzak: "'+z.metin+'"'+(z.ipucu?'\n'+z.ipucu:'')+'\nDoğru cevap: '+dogru};
  }
  var diger=ayniSinyaldenDiger(soru,havuz);
  if(komut==='ornek'){
    if(!diger)return {tip:'metin',metin:'Bu sinyal ('+soru.sinyal+') için başka örnek bankada yok.'};
    return {tip:'metin',metin:'Aynı sinyalden örnek ('+soru.sinyal+'):\n'+duz(diger.sent)+(diger.tr?'\n'+diger.tr:'')};
  }
  if(komut==='quiz'){
    var k=diger||(havuz[(havuz.indexOf(soru)+1)%havuz.length]);
    if(!k||k.id===soru.id)return {tip:'metin',metin:'Şu an başka soru bulunamadı.'};
    return {tip:'quiz',kart:{id:k.id,cumle:duz(k.sent),q:k.q,opts:k.opts.slice(),ans:k.ans,fb:duz(k.fb)}};
  }
  return {tip:'yok',metin:BANKA_DISI};
}

// Sohbette mini kart (ağ yok, XP/seri yazmaz). doc: document (testte sahte olabilir).
function kartCiz(doc,kart){
  var kutu=doc.createElement('div');kutu.className='msg k klod-minikart';
  var c=doc.createElement('div');c.textContent=kart.cumle;kutu.appendChild(c);
  var q=doc.createElement('div');q.textContent=kart.q;q.style.fontWeight='700';kutu.appendChild(q);
  var sonuc=doc.createElement('div');
  var dugmeler=[];
  kart.opts.forEach(function(o,i){
    var b=doc.createElement('button');b.type='button';b.className='klod-minikart-sik';
    b.textContent=harf(i)+') '+o;
    b.addEventListener('click',function(){
      dugmeler.forEach(function(d){d.disabled=true;});
      sonuc.textContent=(i===kart.ans?'Doğru. ':'Yanlış. Doğru cevap: '+harf(kart.ans)+'. ')+(kart.fb||'');
    });
    dugmeler.push(b);kutu.appendChild(b);
  });
  kutu.appendChild(sonuc);
  return kutu;
}

root.KlodKomutlar={coz:coz,yanit:yanit,kartCiz:kartCiz,BANKA_DISI:BANKA_DISI};
})(typeof window!=='undefined'?window:globalThis);
