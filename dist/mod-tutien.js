// 斗罗远程正文 mod-tutien.js 1.0.7
(() => {
"use strict";
function makeTrainingTypes(z) {
  const finite = z.number().finite();
  const stamp = z.string().regex(/^-?\d{1,9}-\d{2}-\d{2} (?:[01]\d|2[0-3]):[0-5]\d$/);
  const subject = z.string().min(1).max(100);
  const activity = z.enum(['học thường','khổ tu','thầy truyền','thực chiến','mô phỏng','thần huấn']);
  const row = z.tuple([subject, stamp, stamp, finite.positive(), activity]);
  const recent = z.object({ start: stamp, end: stamp, hours: finite.positive(), act: activity, points: finite.nonnegative() });
  const record = z.object({
    points: finite.min(0).max(100.0000001), minutes: finite.nonnegative(),
    until: z.number().int().nullable(), recent: z.array(recent).max(5),
  });
  return {
    ticket: z.array(row).max(128),
    book: z.object({ version: z.literal(1), actors: z.record(z.string().startsWith('Người:'), record), notices: z.array(z.string()).max(5) }),
  };
}
const ticketType = makeTrainingTypes(z).ticket;
const BOOK = 'Sổ_tu_hành_chu_thiên', TICKET = 'Giờ_tu_luyện_chu_thiên';
const ACTIVITY = Object.freeze({'học thường':1, 'khổ tu':1.25, 'thầy truyền':1.5, 'thực chiến':1.75, 'mô phỏng':2, 'thần huấn':3});
const QUALITY = Object.freeze({phế:0.6,'bình thường':0.8,'ưu tú':0.9,'đỉnh cấp':1,Thần_cấp:1.2,'siêu thần cấp':1.5});
const own = (o,k) => o != null && Object.hasOwn(o,k);
const number = n => Number.isFinite(n);
const blank = () => ({points:0, minutes:0, until:null, recent:[]});
function day(year,month,date) {
  const leap=year%4===0&&(year%100!==0||year%400===0);
  if(month<1||month>12||date<1||date>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][month-1])return null;
  const y=year-(month<3?1:0);
  return 365*y+Math.floor(y/4)-Math.floor(y/100)+Math.floor(y/400)+Math.floor((153*((month+9)%12)+2)/5)+date-1;
}
function worldDay(s){
  const t=String(s||'').trim();
  const m=/^(?:斗罗历)?(前)?(\d{1,9})年(\d{1,2})月(\d{1,2})日$/.exec(t);
  if(m)return day((m[1]?-1:1)*Number(m[2]),+m[3],+m[4]);
  const v=/ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{1,9})(\s*trước)?/iu.exec(t);
  return v?day((v[4]?-1:1)*Number(v[3]),+v[2],+v[1]):null;
}
function minute(s){
  const m=/^(-?\d{1,9})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(String(s));
  if(!m||+m[4]>23||+m[5]>59)return null;
  const n=day(+m[1],+m[2],+m[3]);
  return n===null?null:n*1440+Number(m[4])*60+Number(m[5]);
}
function eligible(p){
  return !!p && p.Hình_thái==='nhân hình'&&!p.Thần_đồ?.Thần_vị&&!p.Thần_giai&&Number.isInteger(p.Cấp_hồn_lực)&&p.Cấp_hồn_lực>0&&p.Cấp_hồn_lực<99;
}
function souls(p){return Object.values(p.Võ_hồn||{}).filter(w=>w&&w.Hình_thái!=='Huyết_mạch');}
function ceiling(p){
  const rings=souls(p).map(w=>Array.isArray(w.Hồn_hoàn)?w.Hồn_hoàn.filter(r=>r&&!r.Thần_cấp).length:0);
  return Math.min(99,10*(1+Math.max(0,...rings)));
}
function annual(l){return l<=20?3:l<=40?2:l<=60?1.5:l<=80?1:l<=90?0.5:0.25;}
function factors(p){
  const innate=p.Hồn_lực_tiên_thiên;
  const talent=innate==null?1:innate===0?0:innate<=3?0.5:innate<=6?0.8:innate<=9?0.9:1;
  const qs=souls(p).filter(w=>own(QUALITY,w.Phẩm_chất)).map(w=>QUALITY[w.Phẩm_chất]);
  return {talent,quality:qs.length?Math.max(...qs):0.8};
}
function gain(record,p,level,minutes,activity,hold){
  const {talent,quality}=factors(p);
  const cap=ceiling(p);
  let left=minutes,added=0;
  while(level<99){
    if(record.points>=100-1e-9 && level<cap && !hold){
      record.points=Math.max(0,record.points-100);level++;continue;
    }
    const rate=100*annual(level)*talent*quality*ACTIVITY[activity]/(365*8*60);
    if(left<=0||rate<=0)break;
    const space=Math.max(0,100-record.points);
    const increment=Math.min(space,left*rate);
    added+=increment;record.points+=increment;left=Math.max(0,left-increment/rate);
    if(level>=cap||hold||increment===0||record.points<100-1e-9)break;
  }
  return {level,added};
}
function actor(state,key){return key==='Nhân_vật_chính'?state.Nhân_vật_chính:own(state.Nhân_vật,key)?state.Nhân_vật[key]:null;}
function readValue(value){if(typeof value!=='string')return value;try{return JSON.parse(value)}catch{return value}}
function commandInfo(c){
  const path=_.toPath(c.args?.[0]||'');
  if(c.type==='insert'&&c.args.length===3)path.push(String(readValue(c.args[1])));
  return {path,type:c.type,value:readValue(c.args?.at(-1))};
}
function conflicts(info,key){
  const prefix=key==='Nhân_vật_chính'?['Nhân_vật_chính']:['Nhân_vật',key];
  return info.some(({path,type})=>{
    if(type==='move')return true;
    if(!path.every((v,i)=>i>=prefix.length||v===prefix[i]))return false;
    return path.length<=prefix.length||['Cấp_hồn_lực','Võ_hồn','Hình_thái','Thần_giai','Thần_đồ','Hồn_lực_tiên_thiên','Họ_tên'].includes(path[prefix.length]);
  });
}
function onCommands(vars,commands){
  const state=vars?.stat_data;
  if(!state?.Thời_không||!state.Nhân_vật_chính||!state.Nhân_vật||!Array.isArray(commands))return;
  let rows=[],messages=[];
  for(let i=commands.length-1;i>=0;i--){
    const c=commandInfo(commands[i]),root=c.path[0];
    if(root!==TICKET&&root!==BOOK)continue;
    if(root===TICKET && c.path.length===1 && ['insert','set'].includes(c.type)){
      // 原命令留给主卡 Zod 校验并保存；仅以本批更新里的新命令触发结算。
      if(ticketType.safeParse(c.value).success) rows.unshift(...c.value);
      else messages.push('Phiếu giờ tu luyện sai định dạng, không ghi sổ');
      continue;
    }
    commands.splice(i,1);
    messages.push('Sổ do script quản lý; hãy nộp nguyên phiếu Giờ_tu_luyện_chu_thiên');
  }
  const old=state[BOOK];
  if(!rows.length&&!old&&!messages.length)return;
  if(old&&old.version!==1)return;
  const data=JSON.parse(JSON.stringify(old||{version:1,actors:{},notices:[]}));
  const info=commands.map(commandInfo);
  const dates=info.filter(c=>c.path[0]==='Thời_không'&&(c.path.length===1||c.path[1]==='Ngày_thế_giới'));
  const next=dates.at(-1);
  const a=worldDay(state.Thời_không.Ngày_thế_giới), b=next?worldDay(next.path.length===1?next.value?.Ngày_thế_giới:next.value):a;
  const virtual=new Map(), touched=new Set();
  function getLevel(key){return virtual.get(key)??actor(state,key).Cấp_hồn_lực;}
  const grouped=rows.sort((x,y)=>(minute(x?.[1])??0)-(minute(y?.[1])??0));
  for(const row of grouped){
    if(!Array.isArray(row)||row.length!==5){messages.push('Mỗi dòng phiếu cần đủ năm mục');continue;}
    const [key,start,end,hours,act]=row;
    const who=typeof key==='string'&&key.length<=100?actor(state,key):null;
    if(!eligible(who)||own(Object.prototype,key)||key==='prototype'){messages.push('Đối tượng chưa có hồ sơ hoặc vượt phạm vi tu luyện phàm nhân');continue;}
    const startAt=minute(start),endAt=minute(end);
    if(a===null||b===null||b<a||startAt===null||endAt===null||startAt<a*1440||endAt>=(b+1)*1440||endAt<=startAt){
      messages.push(key+': khoảng thời gian vượt ngoài ngày thế giới của lượt này, không ghi sổ');continue;
    }
    if(!own(ACTIVITY,act)||!number(hours)||hours<=0||hours*60>endAt-startAt+1e-8){
      messages.push(key+': thời lượng hiệu quả hoặc môn tu không hợp lệ, không ghi sổ');continue;
    }
    const id='Người:'+key,rec=data.actors[id]??blank();
    if(rec.until!==null&&startAt<rec.until){messages.push(key+': khoảng thời gian đã ghi hoặc chồng lấn, không ghi lại');continue;}
    const hold=conflicts(info,key);
    const result=gain(rec,who,getLevel(key),hours*60,act,hold);
    rec.minutes+=hours*60;rec.until=endAt;
    rec.recent.unshift({start,end,hours,act,points:result.added});
    rec.recent=rec.recent.slice(0,5);
    data.actors[id]=rec;virtual.set(key,result.level);touched.add(key);
    if(hold)messages.push(key+': hồ sơ thay đổi trong cùng lượt, tích trước rồi đối chiếu sau');
  }
  for(const [id,rec] of Object.entries(data.actors)){
    const key=id.slice('Người:'.length),p=actor(state,key);
    if(!p){delete data.actors[id];continue;}
    if(!eligible(p)||a===null||b===null||b<a||conflicts(info,key))continue;
    if(rec.points>=100-1e-9)virtual.set(key,gain(rec,p,getLevel(key),0,'học thường',false).level);
  }
  for(const [key,level] of virtual){
    if(level===actor(state,key).Cấp_hồn_lực)continue;
    const path=key==='Nhân_vật_chính'?['Nhân_vật_chính','Cấp_hồn_lực']:['Nhân_vật',key,'Cấp_hồn_lực'];
    commands.push({type:'set',args:[path.map(k=>'['+JSON.stringify(k)+']').join(''),String(level)],full_match:'Sổ tu hành chu thiên · tự nhiên lên cấp',reason:'Kết toán thời lượng tu luyện'});
  }
  if(rows.length||messages.length)data.notices=[...new Set(messages)].slice(0,5);
  if(old||touched.size||messages.length)state[BOOK]=data;
}
function afterUpdate(vars,prev){
  const s=vars?.stat_data,old=prev?.stat_data,book=s?.[BOOK];
  if(!old||book?.version!==1)return;
  for(const [id,r] of Object.entries(book.actors)){
    const key=id.slice('Người:'.length),p=actor(s,key),prior=actor(old,key);
    if(!p || key==='Nhân_vật_chính'&&prior?.Họ_tên&&p.Họ_tên!==prior.Họ_tên){delete book.actors[id];continue;}
    if(prior&&r.points>=100-1e-9&&prior.Cấp_hồn_lực>=ceiling(prior)&&p.Cấp_hồn_lực>prior.Cấp_hồn_lực&&ceiling(p)>ceiling(prior)){
      r.points=0;
      book.notices=['Đột phá nhờ hấp thu hồn hoàn đã dùng tiến độ một cấp tích đầy',...book.notices].slice(0,5);
    }
  }
}

function schemaReady(){return window.parent.__dlZhoutianSchema19v11?.version===1;}
function mountPanel(doc,read){
  const el=doc.createElement('aside');
  el.id='dl-zhoutian-practice-v1';
  doc.body.append(el);
  const root=el.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host{all:initial;display:block;position:fixed;z-index:2147482000;left:max(8px,env(safe-area-inset-left));top:42%;font:14px/1.5 "Microsoft YaHei",system-ui,sans-serif;color:#eff6fc;color-scheme:dark}
  *,*:before,*:after{box-sizing:border-box}button,select{font:inherit}button{cursor:pointer}button:focus-visible,select:focus-visible{outline:2px solid #ffe49e;outline-offset:2px}[hidden]{display:none!important}
  .open{touch-action:none;cursor:grab;border:1px solid #9bbdc4;border-radius:22px;padding:3px 9px 3px 5px;min-height:44px;background:#142e40;color:#edf7f6;display:flex;align-items:center;gap:5px;box-shadow:0 3px 14px #0c162755}
  .seal{display:grid;place-items:center;border:1px solid #d4b778;border-radius:50%;width:29px;height:29px;color:#ffe2a1;box-shadow:inset 0 0 0 3px #233747,inset 0 0 0 4px #9d916b;font:16px Georgia,serif}
  .pane{position:fixed;left:max(10px,env(safe-area-inset-left));top:50%;transform:translateY(-50%);width:min(352px,calc(100vw - 20px));max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overflow:auto;border:1px solid #718990;border-radius:16px;background:linear-gradient(140deg,#103549,#12232f 55%,#182635);box-shadow:0 18px 55px #040b15a1;padding:19px}
  header,.line,.foot{display:flex;align-items:center;justify-content:space-between;gap:10px}header{border-bottom:1px solid #82919c59;padding-bottom:10px;cursor:move;touch-action:none;user-select:none}h2,h3,p,ol{margin:0}h2{font:600 19px/1.3 "STKaiti","KaiTi",serif;color:#fff1c9;letter-spacing:2px}small,.sub{color:#b5cbd1;font-size:12px}.close{border:0;color:#ddedf0;background:transparent;font-size:23px;width:44px;height:44px}
  label{display:block;margin:15px 0 5px;color:#d4dedf;font-size:12px}select{background:#142d3a;border:1px solid #58727d;padding:7px;width:100%;border-radius:7px;color:#edf6ff;min-height:44px}.main{margin:16px 0;display:grid;grid-template-columns:96px 1fr;align-items:center;gap:17px}
  .ring{height:94px;width:94px;border:1px solid #a79b74;padding:5px;border-radius:50%;display:grid}.dial{border-radius:50%;padding:4px;background:conic-gradient(from 225deg,#eec982 var(--angle,0deg),#39515e 0)}.core{height:100%;border-radius:50%;display:grid;align-content:center;justify-items:center;background:#142c39;color:#ffe2a5}.core b{font:36px/1 Georgia,serif}.core small{color:#d2dad8}.pct{font:25px/1.3 Georgia,serif;color:#acf2e4}.track{display:block;width:100%;margin:6px 0 7px;height:4px;border:0;appearance:none;background:#384b58}.track::-webkit-meter-bar{background:#384b58;border:0}.track::-webkit-meter-optimum-value{background:#9addcd}.track::-moz-meter-bar{background:#9addcd}h3{font-size:14px;font-weight:600;color:#f6e9c2}
  .foot{padding:10px 0;border-top:1px solid #82919c59}.log{list-style:none;padding:0}.log li{padding:8px 0;border-top:1px solid #677c882e}.log strong{color:#a8ebd8;font-weight:500}.sub{display:block;overflow-wrap:anywhere}.note{color:#ffdc99;font-size:12px;white-space:pre-line;margin-top:5px}.empty{color:#bbced7;padding:13px 0}
  .arts{border-top:1px solid #82919c59;margin-top:8px}.arts summary{cursor:pointer;color:#f6e9c2;padding:12px 0;font-weight:600}.artlist article{padding:7px 0;border-top:1px solid #677c882e;overflow-wrap:anywhere}.artlist p{margin-top:5px;white-space:pre-wrap}.artlist b{color:#acf2e4}@media(max-height:400px){.pane{top:6px;transform:none;max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px)}} </style>
  <button class="open" aria-expanded="false" aria-controls="ledger"><span class="seal" aria-hidden="true">✧</span>Tu hành</button>
  <section class="pane" id="ledger" role="dialog" aria-labelledby="zt-title" hidden><header><div><h2 id="zt-title">Sổ tu hành chu thiên</h2><small class="date"></small></div><button class="close" aria-label="Đóng sổ tu hành">×</button></header>
  <p class="empty" role="status"></p><div class="body"><label for="who">Người tu hành</label><select id="who"></select>
  <div class="main"><div class="ring"><div class="dial"><div class="core"><b class="lvl"></b><small>Cấp hồn lực</small></div></div></div><div><span class="pct"></span><meter min="0" max="100" class="track" aria-label="Tiến độ tu luyện cấp này"></meter><span class="sub gate"></span></div></div>
  <div class="foot"><h3>Tu luyện gần đây</h3><small class="hours"></small></div><ol class="log"></ol><details class="arts"><summary>Công pháp đang tu</summary><div class="artlist"></div></details><p class="note" role="status"></p></div></section>`;
  const q=s=>root.querySelector(s),op=q('.open'),pane=q('.pane'),sel=q('select');
  // Bản Việt: kéo nút nổi (di chuyển cả khối) và kéo thanh tiêu đề để di chuyển cửa sổ; nhớ vị trí trong trình duyệt này
  const POS_KEY='dl-zhoutian-pos-v1';let dragMoved=false;
  const loadPos=()=>{try{return JSON.parse(localStorage.getItem(POS_KEY)||'{}')||{};}catch{return {};}};
  const savePos=p=>{try{localStorage.setItem(POS_KEY,JSON.stringify(p));}catch{}};
  const hostWin=()=>doc.defaultView||window;
  // real visible size: visualViewport on phones (address bar, keyboard), else the window
  const vp=()=>{const v=hostWin(),q2=v.visualViewport;return q2&&q2.height>0?[q2.width,q2.height]:[v.innerWidth,v.innerHeight];};
  const clampXY=(x,y,w,h)=>{const [vw,vh]=vp();return [Math.max(4,Math.min(vw-w-4,x)),Math.max(4,Math.min(vh-h-4,y))];};
  function placeBtn(x,y){const r=op.getBoundingClientRect();[x,y]=clampXY(x,y,r.width||80,r.height||44);el.style.setProperty('left',x+'px','important');el.style.setProperty('top',y+'px','important');return [x,y];}
  function placePane(x,y){const r=pane.getBoundingClientRect();[x,y]=clampXY(x,y,r.width||352,r.height||300);pane.style.left=x+'px';pane.style.top=y+'px';pane.style.transform='none';return [x,y];}
  function drag(handle,start,move,end){
    handle.addEventListener('pointerdown',e=>{
      if(e.button!==0||e.target.closest('button.close,select'))return;
      const s=start(),x0=e.clientX,y0=e.clientY;let moved=false;
      const mv=ev=>{const dx=ev.clientX-x0,dy=ev.clientY-y0;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;move(s[0]+dx,s[1]+dy);};
      const up=()=>{handle.removeEventListener('pointermove',mv);handle.removeEventListener('pointerup',up);handle.removeEventListener('pointercancel',up);if(moved)end();};
      try{handle.setPointerCapture(e.pointerId);}catch{}
      handle.addEventListener('pointermove',mv);handle.addEventListener('pointerup',up);handle.addEventListener('pointercancel',up);
    });
  }
  let btnXY=null,paneXY=null;
  drag(op,()=>{const r=op.getBoundingClientRect();return [r.left,r.top];},(x,y)=>{btnXY=placeBtn(x,y);dragMoved=true;},()=>savePos({...loadPos(),btn:btnXY}));
  drag(q('header'),()=>{const r=pane.getBoundingClientRect();return [r.left,r.top];},(x,y)=>{paneXY=placePane(x,y);},()=>savePos({...loadPos(),pane:paneXY}));
  {const p=loadPos();if(Array.isArray(p.btn))requestAnimationFrame(()=>placeBtn(p.btn[0],p.btn[1]));if(Array.isArray(p.pane))paneXY=p.pane;}
  // keep the window inside the screen: cap its height to the visible height (CSS dvh is missing in some Android
  // WebViews, then the centred window grew past the top edge), and move it back in when it sticks out
  function fitPane(){
    if(pane.hidden)return;
    const [vw,vh]=vp();
    pane.style.maxHeight=Math.max(160,vh-16)+'px';pane.style.maxWidth=Math.max(220,vw-16)+'px';
    if(paneXY){paneXY=placePane(paneXY[0],paneXY[1]);return;}
    const r=pane.getBoundingClientRect();
    if(r.top<4||r.bottom>vh-4||r.left<4||r.right>vw-4){const [x,y]=clampXY(r.left,Math.max(4,(vh-r.height)/2),r.width,r.height);pane.style.left=x+'px';pane.style.top=y+'px';pane.style.transform='none';}
  }
  const reopenPane=()=>{requestAnimationFrame(fitPane);};
  const onResize=()=>{const p=loadPos();if(Array.isArray(p.btn))placeBtn(p.btn[0],p.btn[1]);fitPane();};
  hostWin().addEventListener('resize',onResize);
  if(hostWin().visualViewport)hostWin().visualViewport.addEventListener('resize',onResize);
  const set=(s,v)=>q(s).textContent=v;
  const fmt=n=>Number(n||0).toLocaleString('vi-VN',{maximumFractionDigits:3});
  let options='', view='';
  function refresh(){
    if(pane.hidden)return;
    let state;
    try{state=read();}catch{}
    const ready=schemaReady()&&!!(state?.Nhân_vật_chính&&state?.Thời_không&&state?.Nhân_vật);
    q('.empty').hidden=ready;q('.body').hidden=!ready;
    if(!ready){set('.empty',schemaReady()?'Đang chờ biến Đấu La của tầng hiện tại.':'Đang chờ script "Đấu La ZOD" (bản tương thích cấu trúc 1.9) khởi động. Hãy kiểm tra danh sách script của thẻ.');set('.date','');options='';view='';sel.replaceChildren();return;}
    const keys=['Nhân_vật_chính',...Object.keys(state.Nhân_vật).filter(k=>k!=='Nhân_vật_chính')];
    const identity=JSON.stringify([state.Nhân_vật_chính.Họ_tên,keys]);
    if(options!==identity){const prior=sel.value;options=identity;sel.replaceChildren(...keys.map(k=>{const o=doc.createElement('option');o.value=k;o.textContent=k==='Nhân_vật_chính'?(state.Nhân_vật_chính.Họ_tên||'Nhân vật chính')+' · nhân vật chính':k;return o;}));sel.value=keys.includes(prior)?prior:'Nhân_vật_chính';}
    const key=sel.value,p=actor(state,key),book=state[BOOK],r=book?.actors?.['Người:'+key]||blank();
    const signature=JSON.stringify([key,p?.Cấp_hồn_lực,eligible(p),ceiling(p),state.Thời_không.Ngày_thế_giới,r,book?.notices,p?.Công_pháp]);
    if(signature===view)return;view=signature;
    set('.date',state.Thời_không.Ngày_thế_giới||'Chưa có ngày thế giới');set('.lvl',p.Cấp_hồn_lực??'—');
    const pct=Math.min(100,Math.max(0,r.points||0));
    q('.dial').style.setProperty('--angle',(pct*3.6)+'deg');q('meter').value=pct;
    set('.pct',eligible(p)?fmt(pct)+'%':'—');
    const gate=!eligible(p)?'Tu vi của hồ sơ này do cốt truyện thẻ gốc xử lý':p.Cấp_hồn_lực>=ceiling(p)?'Ngưỡng hồn hoàn · tiến độ tích được tới 100%':pct>=99.999999?'Đã tích đầy · chờ lượt sau đối chiếu':'Còn '+fmt(100-pct)+' điểm nữa tới cấp '+(p.Cấp_hồn_lực+1);
    set('.gate',gate);set('.hours','Tổng cộng '+fmt(r.minutes/60)+' giờ');
    const log=q('.log');log.replaceChildren();
    for(const x of r.recent||[]){
      const li=doc.createElement('li'),top=doc.createElement('div'),title=doc.createElement('span'),val=doc.createElement('strong'),meta=doc.createElement('small');
      top.className='line';title.textContent=x.act+' · '+fmt(x.hours)+' giờ';val.textContent='+'+fmt(x.points)+' điểm';meta.className='sub';meta.textContent=x.start+' → '+x.end;
      top.append(title,val);li.append(top,meta);log.append(li);
    }
    if(!log.childElementCount){const li=doc.createElement('li');li.className='sub';li.textContent='Sau lần tu luyện đầu tiên có thời lượng rõ ràng, nhật ký sẽ hiện ở đây.';log.append(li);}
    const arts=q('.artlist');arts.replaceChildren();
    const techniques=Object.entries(p.Công_pháp||{});
    q('.arts').hidden=!techniques.length;
    for(const [name,art] of techniques){
      const article=doc.createElement('article'),caption=doc.createElement('b');
      caption.textContent=[name,art.Phân_loại,art.Độ_thuần_thục,art.Số_tầng].filter(Boolean).join(' · ');
      article.append(caption);
      for(const field of ['Hiệu_quả','Điều_kiện_kích_hoạt','Tiêu_hao_và_hạn_chế','Nguồn']){
        if(!art[field]&&field!=='Hiệu_quả')continue;
        const line=doc.createElement('p');line.textContent=field.split('_').join(' ')+': '+(art[field]||'chưa ghi');article.append(line);
      }
      arts.append(article);
    }
    set('.note',(book?.notices||[]).join('\n'));
  }
  function toggle(open){pane.hidden=!open;op.hidden=open;op.setAttribute('aria-expanded',String(open));if(open){reopenPane();refresh();q('.close').focus();}else op.focus();}
  op.onclick=()=>{if(dragMoved){dragMoved=false;return;}toggle(true);};q('.close').onclick=()=>toggle(false);sel.onchange=refresh;
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden){toggle(false);e.stopPropagation();}});
  return {el,refresh};
}
async function start(){
  const doc=window.parent.document;
  const slot='__dlZhoutianPracticeV1';
  doc[slot]?.();
  const stops=[];let alive=true, timer;
  function read(){
    const last=getLastMessageId();if(!Number.isInteger(last)||last<0)return null;
    const msg=getChatMessages(last)[0];
    if(!msg)return null;
    if(msg.role==='assistant')return getVariables({type:'message',message_id:last}).stat_data;
    for(let i=last-1;i>=0;i--){
      if(getChatMessages(i)[0]?.role==='assistant')return getVariables({type:'message',message_id:i}).stat_data;
    }
    return null;
  }
  const panel=mountPanel(doc,read);
  function dispose(){alive=false;clearInterval(timer);for(const sub of stops)sub?.stop?.();panel.el.remove();if(doc[slot]===dispose)delete doc[slot];}
  doc[slot]=dispose;window.addEventListener('pagehide',dispose,{once:true});
  timer=setInterval(panel.refresh,1100);
  await waitGlobalInitialized('Mvu');
  if(!alive)return;
  stops.push(eventOn(Mvu.events.COMMAND_PARSED,(v,c)=>{if(schemaReady())onCommands(v,c)}));
  stops.push(eventMakeLast(Mvu.events.VARIABLE_UPDATE_ENDED,(v,b)=>{if(schemaReady())afterUpdate(v,b)}));
}
start().catch(e=>console.error('[Sổ tu hành chu thiên] Khởi tạo thất bại',e));

})();
// 斗罗远程正文结束
