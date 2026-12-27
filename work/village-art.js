// Drawn in a shared 2:1 axonometric coordinate system. All shops sit on the same baseline.
function paintedHouse(kind,size){
 const [roof,shade,trim,wall,glass]=[
  ['#cc6756','#9f493e','#d98771','#fff0cd','#779b97'],
  ['#739c89','#577d72','#aac8a4','#fff0c4','#9dbeb2'],
  ['#7b83a2','#535972','#a6abc0','#f8e1be','#86a19e'],
  ['#d9a24d','#aa6d38','#f0c276','#ffe9ba','#799489'],
  ['#b9786b','#8b544d','#db9d83','#ffe8cc','#83a3a4'],
  ['#b98063','#895a43','#d6a07b','#f9e0ba','#7d9d99']
 ][kind];
 const berry=kind===0||kind===5,honey=kind===3,glasshouse=kind===1,spire=kind===2||kind===4;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const path=(d,fill,stroke='',sw=1)=>'<path d="'+d+'" fill="'+fill+'" '+(stroke?'stroke="'+stroke+'" stroke-width="'+sw+'"':'')+'/>';
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 function windowPane(x,y,w,h){
  return '<g transform="translate('+x+' '+y+')"><rect width="'+w+'" height="'+h+'" rx="'+w/2+'" fill="'+glass+'" stroke="#ffefd4" stroke-width="3"/>'+
   '<path d="M1 '+h+'h'+(w-2)+'M'+w/2+' 0v'+h+'M0 '+(h*.48)+'h'+w+'" stroke="#ffeacc" stroke-width="2"/>'+
   '<path d="m2 10 5 -5v4l-5 5" fill="#fff8dc" opacity=".33"/><rect y="'+h+'" x="-2" width="'+(w+4)+'" height="3" rx="1" fill="#ae7950"/></g>'
 }
 const back=spire?'<g transform="translate(106 0)">'+path('M-12 65V36H13V73Z','#eccf9f')+path('M-18 40Q-5 24 0 7Q5 25 18 40Q0 50 -18 40',roof)+path('M0 7Q5 27 18 40L6 43Z',shade)+circle(0,7,3.5,'#e7b354')+(kind===4?path('M0 8V-1L17 3L0 7',roof):'')+windowPane(-5,45,9,14)+'</g>':path('M103 54V22L115 18L124 23V65Z','#e3a983')+path('M115 18L124 23V65L115 64Z','#bf7958')+path('M99 20L114 15L128 21L115 27Z','#fff1d5')+path('M99 20L115 27L128 21V28L115 34L99 27Z','#ce8a63');
 const side=path('M98 151V69L144 52V126Z','#d6b185')+
  '<g transform="matrix(1 -.5 0 1 99 89)">'+windowPane(6,6,11,27)+windowPane(26,6,11,27)+'<path d="M1 53H45V61H1" fill="#b28262"/></g>';
 const main=path('M20 114V59L55 31L99 88V151Z',wall)+path('M20 114V107L99 143V151Z','#c08c69');
 const front='<g transform="matrix(1 .455 0 1 20 56)">'+
  '<rect x="30" y="12" width="21" height="47" rx="10" fill="#a46a4d"/><rect x="33" y="15" width="15" height="46" rx="7" fill="'+(honey?'#8e6045':shade)+'"/><rect x="35" y="19" width="11" height="18" rx="5" fill="#ffdf95"/>'+circle(45,43,1.7,'#ffe7a2')+windowPane(6,18,18,24)+windowPane(56,18,17,24)+
  '<path d="M25 60H55L46 68H16Z" fill="#dfb67f"/><path d="M25 58H55L46 65H16Z" fill="#ffeece"/>'+
  repeat(2,i=>'<g transform="translate('+(3+i*51)+' 41)"><path d="M0 1h24l-3 8H3Z" fill="#b76b50"/>'+repeat(5,k=>circle(4+k*4,k%2?-3:-1,4,k%2?'#739768':'#93ae69'))+circle(6,-4,2,'#f9d47a')+circle(15,-5,2,'#ffeabb')+'</g>')+'</g>';
 const canopy='<g transform="matrix(1 .46 0 1 22 65)">'+path('M0 0H74L66 19H-9Z','#a8744d')+
 repeat(9,i=>'<g transform="translate('+(i*8.4)+' 0)">'+path('M0 0H8.6L-.4 14H-9Z',i%2?'#fff4d9':trim)+path('M-9 14H-.4V17Q-4.6 23 -9 17Z',i%2?'#f8e5ba':roof)+'</g>')+'</g>';
 const tiles=path('M52 29L101 8L153 65L99 92Z',glasshouse?'#95b8ac':roof)+
 repeat(5,i=>'<path d="M'+(57+i*9)+' '+(36+i*12)+'l50 -23" stroke="'+(glasshouse?'#f5e6b8':shade)+'" opacity=".55" stroke-width="2"/>')+
 repeat(5,i=>'<path d="M'+(62+i*9)+' '+(24-i*4)+'l47 62" stroke="'+(glasshouse?'#f8edcf':trim)+'" opacity=".75" stroke-width="'+(glasshouse?2:1.6)+'"/>')+
 path('M99 92L153 65V71L99 99Z',shade)+path('M9 57L52 23L105 92L99 97L51 37L14 65Z',shade)+path('M9 55L51 22L102 3L107 9L53 30L14 61Z',trim)+path('M11 61L52 29L103 95','none','#ffefcb',4)+path('M51 22L102 3','none','#ffe6ba',3);

 const badge=berry?path('M42 52Q49 45 55 51Q66 51 61 61Q57 69 51 66Q40 60 42 52','#bb5041')+path('M51 52L45 46L51 48L55 44L55 49L61 49L56 53','#64875a')+circle(48,55,1,'#ffe4a4')+circle(56,59,1,'#ffe4a4')+circle(52,62,1,'#ffe4a4'):
  honey?path('M45 52L53 47L61 52V61L53 66L45 61Z','#eeb244')+path('M46 55L60 59M46 59L58 63','none','#8e5733',2):
  glasshouse?circle(53,56,8,'#f8c746')+path('M53 49Q52 42 61 45Q60 51 53 49','#708c52'):
  kind===2?path('M52 46L55 54L64 56L55 59L52 68L49 59L42 56L49 54Z','#edb45a'):circle(53,56,8,'#b87c54')+path('M53 50V56L59 57','none','#fff1ce',2);
 const sign=circle(53,56,12,'#ffefcc')+badge;
 const tower=kind===4?'<g transform="translate(135 38)">'+path('M-13 14V80L2 89L15 81V14Z','#f9ddb3')+path('M2 89V14H15V81Z','#dcac82')+path('M-18 22L0 -14L20 22Q0 34 -18 22',roof)+path('M0 -14L20 22L9 26Z',shade)+circle(0,-14,3,'#ffcd6a')+windowPane(-7,37,12,24)+'</g>':'';
 const cupola=kind===2?'<g transform="translate(104 46)"><path d="M-27 -10V7L-5 18L28 3V-13" fill="#fbdda3"/><path d="M-5 18V-4L28 -15V3" fill="#d3a76e"/><path d="M-31 -9A31 30 0 0 1 31 -12Q5 3 -31 -9" fill="#5f7196"/><path d="M-22 -11Q-17 -32 0 -40Q-8 -24 -7 -6" fill="#8e9fbc"/><path d="M-32 -9Q5 4 33 -11" stroke="#fff1bd" stroke-width="4"/><circle cy="-42" r="4" fill="#f0bb6d"/><g transform="rotate(-26) translate(13 -10)"><path d="M0 -4H29V5H0Z" fill="#ad764b"/><path d="M6 -7H29V2H6Z" fill="#fab95c"/><path d="M25 -9H30V5H25Z" fill="#6c5b59"/></g></g>':'';
 const keep=kind===4?'<g transform="translate(28 0)">'+path('M-13 92V42H15V94L2 101Z','#f8dcab')+path('M-21 47L0 2L19 48Q-4 58 -21 47',roof)+path('M0 2L19 48L6 52Z',shade)+windowPane(-5,60,10,19)+circle(0,3,3,'#f9cc70')+'</g>':'';
 const conservatory=glasshouse?'<g>'+path('M8 69Q7 32 57 18Q97 1 107 7Q146 18 153 62L102 86Q78 32 52 37Z','#aed1bb','#fff3c8',4)+
  repeat(5,i=>path('M'+(7+i*12)+' '+(67-i*6)+'Q'+(50+i*12)+' '+(4-i*6)+' '+(102+i*12)+' '+(87-i*6),'none','#fcf0c4',3))+
  path('M100 90L156 62M92 72L149 45M71 49L131 20','none','#fff4d6',3)+path('M103 93L146 71V121L103 143Z','#83afa1','#f6eac2',4)+
  repeat(3,i=>path('M'+(112+i*12)+' '+(88-i*6)+'v50','none','#fff3cd',3))+path('M100 111L144 91M100 134L144 114','none','#ffebba',3)+'</g>':'';
 const bee=honey?'<g transform="translate(112 50)">'+repeat(4,k=>'<rect x="'+(-25+k*3)+'" y="'+(-8-k*10)+'" rx="7" width="'+(50-k*6)+'" height="14" fill="'+(k%2?'#ecb75e':'#f4c975')+'" stroke="#b77545" stroke-width="2"/>')+path('M-4 4V-4A5 5 0 0 1 6 -4V4Z','#895537')+'</g>':'';
 return '<svg class="miniature facade"  aria-hidden="true" style="width:'+size+'px;height:'+size+'px" viewBox="0 -2 164 164" stroke-linejoin="round" stroke-linecap="round">'+
  '<ellipse fill="#725e43" opacity=".17" cx="83" cy="124" rx="78" ry="28"/>'+
  '<g transform="'+(kind===1||kind===3?'translate(163 0) scale(-1 1)':'translate(0 0)')+'">'+keep+side+main+front+tiles+(glasshouse||honey||kind===2?'':back)+conservatory+cupola+bee+canopy+sign+tower+'</g></svg>';
}

function paintedProp(id,size){
 const props={
  6:'<ellipse cx="50" cy="71" rx="47" ry="22" fill="#b29c7c"/><ellipse cx="50" cy="66" rx="47" ry="22" fill="#fff2cf"/><ellipse cx="50" cy="66" rx="39" ry="17" fill="#79baba"/><ellipse cx="50" cy="69" rx="35" ry="13" fill="#96d6d2"/><path d="M35 70Q47 64 45 39H55Q54 61 67 71Q52 81 35 70" fill="#cfb693"/><path d="M24 34Q50 19 76 34Q54 74 24 34" fill="#dcc39c"/><ellipse cx="50" cy="34" rx="26" ry="9" fill="#fff5d8"/><ellipse cx="50" cy="34" rx="20" ry="6" fill="#99cfcb"/><path d="M44 35L47 17H53L57 35Z" fill="#f1dbb0"/><circle cx="50" cy="14" r="7" fill="#e3aa50"/><path d="M49 22Q24 10 22 54M52 22Q76 10 79 54M18 66H29M65 65H76" fill="none" stroke="#ebfcf2" stroke-width="3" stroke-linecap="round"/>',
  7:'<path d="M4 62H80V86H4Z" fill="#c07857"/><path d="M7 32V62H76V31M80 67l16-9" stroke="#875b44" stroke-width="5"/><path d="M1 36L12 15H72L84 36V43Q76 50 67 42Q59 52 51 42Q42 52 34 42Q25 52 17 42Q9 50 1 43Z" fill="#be6052"/><path d="M24 15L17 36V42Q25 52 34 42V36L36 15ZM48 15L51 36V42Q59 52 67 42V36L60 15Z" fill="#fff1cd"/><path d="M0 62H81" stroke="#f1cf99" stroke-width="6"/><g fill="#eed2a5" stroke="#8a5e48" stroke-width="5"><circle cx="16" cy="85" r="11"/><circle cx="67" cy="85" r="11"/></g><path d="M17 58a8 7 0 0 1 16 0M40 58a8 8 0 0 1 16 0" fill="#de9b57"/>',
  14:'<ellipse cx="50" cy="83" rx="43" ry="13" fill="#779769" opacity=".4"/><path d="M50 31V83M16 70V84M83 70V84" stroke="#8a654d" stroke-width="7"/><ellipse cx="50" cy="63" rx="26" ry="12" fill="#fff0c8"/><ellipse cx="15" cy="69" rx="12" ry="6" fill="#bf855b"/><ellipse cx="84" cy="69" rx="12" ry="6" fill="#bf855b"/><path d="M5 37Q50 -18 95 37Q50 63 5 37" fill="#cb6c5a"/><path d="M23 44L50 9L76 44L60 48L50 15L41 48Z" fill="#fff0ce"/>',
  15:'<path d="M2 50L50 25L98 50V64L50 90L2 65Z" fill="#b18358"/><path d="M4 49L50 24L96 49L50 75Z" fill="#d7a766"/>'+Array.from({length:9},(_,i)=>'<ellipse cx="'+(50+(i%3-Math.floor(i/3))*14)+'" cy="'+(26+(i%3+Math.floor(i/3))*8)+'" rx="15" ry="12" fill="'+['#7a9959','#a3b966','#91b679'][i%3]+'"/>').join('')
 };
 return '<svg class="miniature facade" aria-hidden="true" style="width:'+size+'px;height:'+size+'px" viewBox="0 0 100 100" stroke="none" fill="none">'+props[id]+'</svg>'
}
