const $=s=>document.querySelector(s);
let songs=JSON.parse(localStorage.getItem('cm_songs')||'[]'),category='All',currentSlides=[],slideIndex=0;
let presentationReturnPage='library';
const save=()=>localStorage.setItem('cm_songs',JSON.stringify(songs));
function esc(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(){
 const q=$('#search').value.trim().toLocaleLowerCase();
 const list=songs.filter(s=>(category==='All'||s.category===category)&&[s.title,s.firstline,s.lyrics].join(' ').toLocaleLowerCase().includes(q));
 $('#song-count').textContent=`${songs.length} song${songs.length===1?'':'s'} saved on this device`;
 $('#song-list').innerHTML=list.map(s=>`<article class="song"><div class="song-icon">♫</div><div class="song-info"><b>${esc(s.title)}</b><small>${esc(s.firstline||s.category)} · ${esc(s.category)}</small></div><div class="song-actions"><button data-play="${s.id}">Present</button><button data-delete="${s.id}" aria-label="Delete song">Delete</button></div></article>`).join('');
 $('#song-list').classList.toggle('hidden',list.length===0);
 $('#empty').classList.toggle('hidden',songs.length>0);
}
function openDialog(){$('#song-dialog').showModal()}
$('#add-open').onclick=openDialog;$('#empty-add').onclick=openDialog;$('#search').oninput=render;
$('#filters').onclick=e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('selected',x===b));render()};
$('#song-form').onsubmit=e=>{if(e.submitter?.value==='cancel')return;e.preventDefault();const song={id:Date.now(),title:$('#title').value.trim(),firstline:$('#firstline').value.trim(),category:$('#category').value,lyrics:$('#lyrics').value.trim()};songs.unshift(song);save();$('#song-form').reset();$('#song-dialog').close();render()};
$('#song-list').onclick=e=>{const p=e.target.closest('[data-play]'),d=e.target.closest('[data-delete]');if(p){const s=songs.find(x=>x.id===Number(p.dataset.play));currentSlides=s.lyrics.split(/\n\s*\n/).filter(Boolean);slideIndex=0;presentationReturnPage='library';showSlide();showPage('presentation')}if(d){songs=songs.filter(x=>x.id!==Number(d.dataset.delete));save();render()}};
function showSlide(){$('#slide-text').textContent=currentSlides[slideIndex]||'Select a song or Bible verse to begin.';$('#slide-number').textContent=currentSlides.length?`${slideIndex+1} / ${currentSlides.length}`:'0 / 0'}
$('#prev-slide').onclick=()=>{slideIndex=Math.max(0,slideIndex-1);showSlide()};
$('#next-slide').onclick=()=>{slideIndex=Math.min(currentSlides.length-1,slideIndex+1);showSlide()};
function showPage(p){
 document.querySelectorAll('.page').forEach(x=>x.classList.add('hidden'));
 const page=$(`#${p}-page`);if(!page)return;
 page.classList.remove('hidden');
 document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.page===p));
 const labels={library:['Telugu Song Library','CHURCH MEDIA / SONGS'],bible:['Bible Manager','CHURCH MEDIA / BIBLE'],presentation:['Live Presentation','CHURCH MEDIA / PRESENTATION'],about:['About this project','CHURCH MEDIA / ABOUT']};
 const item=labels[p]||labels.library;
 $('#page-title').textContent=item[0];$('#page-breadcrumb').textContent=item[1];
}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$('#back-library').onclick=()=>showPage(presentationReturnPage);
render();

// Bible book/chapter selector. Only the sample passages below contain verse text.
const bibleBooks=[['Genesis',50],['Exodus',40],['Leviticus',27],['Numbers',36],['Deuteronomy',34],['Joshua',24],['Judges',21],['Ruth',4],['1 Samuel',31],['2 Samuel',24],['1 Kings',22],['2 Kings',25],['1 Chronicles',29],['2 Chronicles',36],['Ezra',10],['Nehemiah',13],['Esther',10],['Job',42],['Psalms',150],['Proverbs',31],['Ecclesiastes',12],['Song of Solomon',8],['Isaiah',66],['Jeremiah',52],['Lamentations',5],['Ezekiel',48],['Daniel',12],['Hosea',14],['Joel',3],['Amos',9],['Obadiah',1],['Jonah',4],['Micah',7],['Nahum',3],['Habakkuk',3],['Zephaniah',3],['Haggai',2],['Zechariah',14],['Malachi',4],['Matthew',28],['Mark',16],['Luke',24],['John',21],['Acts',28],['Romans',16],['1 Corinthians',16],['2 Corinthians',13],['Galatians',6],['Ephesians',6],['Philippians',4],['Colossians',4],['1 Thessalonians',5],['2 Thessalonians',3],['1 Timothy',6],['2 Timothy',4],['Titus',3],['Philemon',1],['Hebrews',13],['James',5],['1 Peter',5],['2 Peter',3],['1 John',5],['2 John',1],['3 John',1],['Jude',1],['Revelation',22]];
const sampleKJV={
 'John|3':[['16','For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.'],['17','For God sent not his Son into the world to condemn the world; but that the world through him might be saved.']],
 'Psalms|23':[['1','The LORD is my shepherd; I shall not want.'],['2','He maketh me to lie down in green pastures: he leadeth me beside the still waters.'],['3','He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.']],
 'Genesis|1':[['1','In the beginning God created the heaven and the earth.'],['2','And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.']]
};
let bibleSelected=new Set();
function parseBibleReference(raw){
 const q=raw.trim().replace(/\s+/g,' ');
 const m=q.match(/^(.*?)\s+(\d{1,3})(?::|\s+)(\d{1,3})$/i);
 if(!m)return null;
 const typed=m[1].toLowerCase().replace(/\./g,'').trim();
 const book=bibleBooks.find(([name])=>{
   const n=name.toLowerCase();
   return n===typed || n.replace(/\s/g,'')===typed.replace(/\s/g,'') ||
     (typed.length>=3 && n.startsWith(typed));
 });
 if(!book)return null;
 const chapter=Number(m[2]),verse=Number(m[3]);
 if(chapter<1||chapter>book[1]||verse<1)return null;
 return {book:book[0],chapter,verse};
}
function initBible(){
 const b=$('#bible-book');b.innerHTML=bibleBooks.map(([n])=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
 b.value='John';updateBibleChapters();$('#bible-chapter').value='3';renderBible();
}
function updateBibleChapters(){
 const n=$('#bible-book').value,c=bibleBooks.find(x=>x[0]===n)?.[1]||1;
 $('#bible-chapter').innerHTML=Array.from({length:c},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('');
}
function renderBible(){
 const version=$('#bible-version').value,book=$('#bible-book').value,ch=$('#bible-chapter').value;
 const raw=$('#bible-search').value.trim(),ref=parseBibleReference(raw);
 if(ref&&(ref.book!==book||String(ref.chapter)!==ch)){
   $('#bible-book').value=ref.book;updateBibleChapters();$('#bible-chapter').value=String(ref.chapter);
   bibleSelected.clear();
   return renderBible();
 }
 const activeBook=$('#bible-book').value,activeChapter=$('#bible-chapter').value;
 const entries=version==='KJV'?(sampleKJV[`${activeBook}|${activeChapter}`]||[]):[];
 const q=raw.toLowerCase();
 $('#bible-heading').textContent=`${activeBook} ${activeChapter}`;
 $('#bible-subheading').textContent=entries.length?`${entries.length} sample verses available`:'No verse text loaded for this chapter yet.';
 $('#bible-notice').innerHTML=version==='TEL'
  ?'<b>Telugu Bible:</b> The reader is ready, but an authorised Telugu translation file has not yet been added.'
  :'<b>KJV sample reader:</b> Only selected sample passages are included. The complete KJV text is not installed yet.';
 const filtered=entries.filter(([n,t])=>{
   if(!q)return true;
   if(ref)return Number(n)===ref.verse;
   return `${activeBook} ${activeChapter}:${n} ${t}`.toLowerCase().includes(q);
 });
 $('#bible-verses').innerHTML=filtered.length?filtered.map(([n,t])=>{
   const verseRef=`${activeBook} ${activeChapter}:${n}`;
   return `<article class="verse-card ${bibleSelected.has(verseRef)?'selected':''}"><span class="verse-num">${n}</span><div class="verse-text">${esc(t)}</div><button data-verse="${esc(verseRef)}">${bibleSelected.has(verseRef)?'✓ Selected':'☆ Select'}</button></article>`;
 }).join(''):`<div class="empty"><div>✝</div><h3>${raw?'No matching loaded verse':'No loaded verses here yet'}</h3><p>${raw?'Try a reference such as John 3:16 or a word from one of the sample passages.':'The book and chapter selector is ready. Scripture text will be added from authorised Bible sources.'}</p></div>`;
}
$('#bible-book').addEventListener('change',()=>{updateBibleChapters();bibleSelected.clear();renderBible()});
$('#bible-chapter').addEventListener('change',()=>{bibleSelected.clear();renderBible()});
$('#bible-version').addEventListener('change',()=>{bibleSelected.clear();renderBible()});
$('#bible-search').addEventListener('input',renderBible);
$('#bible-verses').addEventListener('click',e=>{
 const b=e.target.closest('[data-verse]');if(!b)return;
 const r=b.dataset.verse;bibleSelected.has(r)?bibleSelected.delete(r):bibleSelected.add(r);renderBible();
});
function changeBibleChapter(d){
 let i=bibleBooks.findIndex(x=>x[0]===$('#bible-book').value),c=Number($('#bible-chapter').value)+d;
 if(c<1&&i>0){i--;c=bibleBooks[i][1]}else if(c>bibleBooks[i][1]&&i<bibleBooks.length-1){i++;c=1}
 c=Math.max(1,Math.min(c,bibleBooks[i][1]));
 $('#bible-book').value=bibleBooks[i][0];updateBibleChapters();$('#bible-chapter').value=String(c);
 $('#bible-search').value='';bibleSelected.clear();renderBible();
}
$('#bible-prev').onclick=()=>changeBibleChapter(-1);
$('#bible-next').onclick=()=>changeBibleChapter(1);
$('#bible-present').onclick=()=>{
 const slides=[];
 for(const ref of bibleSelected){
   const m=ref.match(/^(.*) (\d+):(\d+)$/);if(!m)continue;
   const verse=(sampleKJV[`${m[1]}|${m[2]}`]||[]).find(x=>x[0]===m[3]);
   if(verse)slides.push(`${ref}\n${verse[1]}`);
 }
 if(!slides.length){alert('Select one or more loaded KJV sample verses first.');return}
 currentSlides=slides;slideIndex=0;presentationReturnPage='bible';showSlide();showPage('presentation');
};
initBible();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
