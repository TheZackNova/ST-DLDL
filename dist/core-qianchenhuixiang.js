// 斗罗远程正文 core-qianchenhuixiang.js 4.1.11
function __vnDate(t) {
  if (typeof t !== 'string') return t;
  return t.replace(/(?:ng\u00e0y\s*(\d{1,2})\s*)?(?:th\u00e1ng\s*(\d{1,2})\s*)?n\u0103m\s*(\d{1,9})(\s*tr\u01b0\u1edbc)?(\s*\u0110\u1ea5u\s*La\s*l\u1ecbch)?/giu,
    (m0, d, mo, y, neg, suf) => (suf ? '\u6597\u7f57\u5386' : '') + (neg ? '\u524d' : '') + y + '\u5e74'
      + (mo ? String(mo).padStart(2, '0') + '\u6708' : '') + (d ? String(d).padStart(2, '0') + '\u65e5' : ''))
    .replace(/([\u5e74\u6708\u65e5])\s*\u0111\u1ebfn\s*(?=\u524d?\d)/gu, '$1\u81f3');
}
// 斗罗核心·前尘回响：由 源码/build.py 生成，勿手改。结构见 源码/叙事核心/核心/前尘回响.js，主页面代码见 源码/叙事核心/页面/，接线见 源码/叙事核心/入口.js。
// __DL_INLINE_MVU_ZOD_START__
const registerMvuSchema = (() => {
function _dlToDotPath(path){const out=[];for(const seg of path||[]){const k=typeof seg==="object"&&seg!==null&&"key"in seg?seg.key:seg;if(typeof k==="number"){if(out.length)out[out.length-1]+=`[${k}]`;else out.push(`[${k}]`);}else if(typeof k==="symbol"){out.push(`[${JSON.stringify(String(k))}]`);}else if(/^[A-Za-z_$][\w$]*$/.test(String(k))){out.push(String(k));}else{const q=`[${JSON.stringify(String(k))}]`;if(out.length)out[out.length-1]+=q;else out.push(q);}}return out.join(".");}
function _dlKlona(x){if(typeof x!=="object"||x===null)return x;if(Array.isArray(x)){const a=new Array(x.length);for(let i=0;i<x.length;i+=1)a[i]=_dlKlona(x[i]);return a;}if(x instanceof Date)return new Date(x.getTime());if(x instanceof RegExp)return new RegExp(x.source,x.flags);if(x instanceof Map){const m=new Map();x.forEach((v,k)=>m.set(_dlKlona(k),_dlKlona(v)));return m;}if(x instanceof Set){const s=new Set();x.forEach((v)=>s.add(_dlKlona(v)));return s;}const o={};for(const k of Object.keys(x))o[k]=_dlKlona(x[k]);return o;}
const t=_dlToDotPath;const e=_dlKlona;const r=z;function s(s){const a=()=>{const t='function'==typeof s?s():s,e=t instanceof r.z.ZodObject?r.z.looseObject(t.shape):t;return'function'==typeof registerVariableSchema&&registerVariableSchema(r.z.object({stat_data:e}),{type:'message'}),e};a(),eventOn('mag_variable_initialized',(t,e)=>{const s=a();try{const a=s.safeParse(_.get(t,'stat_data',{}),{reportInput:!0});if(a.success)return void(t.stat_data={...t.stat_data,...a.data});n('error',r.z.prettifyError(a.error),`Khởi tạo biến của mở đầu '${e+1}' thất bại`)}catch(t){const r=t;n('error',r.stack?r.stack:r.name+': '+r.message,`第 ${e+1} lời mở đầu: khởi tạo biến thất bại`)}});eventOn('mag_command_parsed_for_zod',(r,s,c,u)=>{const l=a(),p=Boolean($('#mvu_notification_error').prop('checked')),f=(t,e)=>{const r=`Cập nhật biến bị lỗi, có thể phải sinh lại: ${e.full_match}`;u?u(`${r}\n${t}`):p&&n('warn',t,r)},g=(e,r,s)=>{let n='';try{const r=l.safeParse(e,{reportInput:!0});if(r.success)return r.data;a=r.error,n=_([...a.issues]).sortBy(t=>t.path?.length??0).flatMap(e=>{const r=[`✖ ${e.message}`];return e.path?.length&&r.push(`  → Đường dẫn: ${t(e.path)}`),void 0!==e.input&&r.push(`  → Đầu vào: ${JSON.stringify(e.input)}`),r}).join('\n')}catch(t){const e=t;n=e.stack?e.stack:e.name+': '+e.message}var a;return s&&f(n,r),null},d=t=>('string'==typeof t&&(t=_.toPath(t)),t.some(t=>t.startsWith('_'))),m=(t,r)=>{switch(r.type){case'set':{3===r.args.length&&r.args.splice(1,1);const e=o(r.args[0]);return d(e)?null:(e?_.set(t,e,i(r.args[1])):t=i(r.args[1]),g(t,r,!0))}case'add':{const e=o(r.args[0]);if(!e||d(e))return null;const s=_.get(t,e),n=typeof s;if('number'!==n)return f([`✖ Không thể cộng trừ trên kiểu không phải số '${n}'`,`  → Đường dẫn: ${e}`,`  → Giá trị cũ: ${JSON.stringify(s)}`].join('\n'),r),null;const a=i(r.args[1]);return _.update(t,e,t=>t+Number(a)),g(t,r,!0)}case'insert':{const s=o(r.args[0]);if(d(s))return null;const n=i(r.args[1]),a=i(r.args.at(-1)),c=(t,e)=>{const o=''===s?t:_.get(t,s),i=_.isArray(o);return 2===r.args.length?i?o.push(a):_.assign(o,a):i?o.splice('-'===n?o.length:n,0,a):o[String(n)]=a,g(t,r,e)},u=''===s?t:_.get(t,s),l=_.isNil(u);if(!l&&!_.isArray(u)&&!_.isPlainObject(u))return null;if(!l)return c(t,!0);const p=_(e(t)),f=c(p.set(s,{}).value(),!1);return f||c(p.set(s,[]).value(),!0)}case'delete':{const e=r.args.map(o).join('.'),s=_.toPath(e);if(d(s))return null;const n=_.dropRight(s),a=_.get(t,n);return _.isArray(a)?_.pullAt(a,Number(_(s).last())):_.unset(t,s),g(t,r,!0)}}return null},h=[];s.forEach((t,s)=>{let n=e(r.stat_data);if('move'===t.type){const e=o(t.args[0]);if(!_.has(n,e))return void f(`Đường dẫn nguồn cần chuyển không tồn tại: ${e}`,t);const r=_.get(n,e),s=o(t.args[1]);n=m(n,{...t,type:'delete',args:[e]}),n=m(n,{...t,type:'set',args:[s,r]})}else n=m(n,t);const a='delete'===t.type?[_.toPath(t.args.map(o).join('.'))]:'move'===t.type?[_.toPath(o(t.args[0]))]:[],i=null!==n&&a.some(t=>_.has(r.stat_data,t)&&!_.has(n,t));null===n||!i&&_.isEqual(n,_.pick(r.stat_data,Object.keys(n)))||(a.forEach(t=>{_.has(n,t)||_.unset(r.stat_data,t)}),r.stat_data={...r.stat_data,...n},h.push(s))}),_.pullAt(s,h)}),eventOn('mag_command_parsed_ended_for_zod',(t,e)=>{e.length=0}),eventOn('mag_variable_update_ended_for_zod',t=>{_.set(t,'schema','Không dùng tới, bỏ qua'),_.unset(t,'display_data'),_.unset(t,'delta_data')}),console.info('Đăng ký cấu trúc biến thành công')}function n(t,e,r){toastr['warn'===t?'warning':'error'](e.replaceAll('\n','<br>'),'[MVU zod]'+r,{escapeHtml:!1}),console[t](`${r}\n${e}`)}function a(t){return t.replace(/^[\\"'` ]*(.*?)[\\"'` ]*$/,'$1')}function o(t){return a(t).replace(/^(?:stat_data|status_current_variables)\./,'')}function i(t){if('string'!=typeof t)return t;const e=function(t){const e=t.trim();if('true'===e)return!0;if('false'===e)return!1;if('null'===e)return null;if('undefined'===e)return;try{return JSON.parse(e)}catch(t){if(e.startsWith('{')&&e.endsWith('}')||e.startsWith('[')&&e.endsWith(']'))try{const t=new Function(`return ${e};`)();if(_.isObject(t)||Array.isArray(t))return t}catch(t){}}try{return YAML.parse(e)}catch(t){}return a(t)}(t);return e instanceof Date?e.toISOString():Array.isArray(e)?e.map(t=>t instanceof Date?t.toISOString():t):e}return s;
})();
// __DL_INLINE_MVU_ZOD_END__

const CORE = "Tiền Trần Hồi Hưởng";
// [AUTO-GENERATED BY build.py — DO NOT EDIT MANUALLY]
/* 六部原著人物分档名册：由 源码/build.py 从 人设/人物总表_*.tsv 自动生成，勿手改。 */
const CANON_ROSTER = {"部":{"Đấu La 1":[{"名":"Đường Tam","档":"S","族":"nhân loại","别":["Tam ca","Tiểu Tam","Đường Ngân"]},{"名":"Tiểu Vũ","档":"S","族":"hồn thú","别":["Linh hồn Tiểu Vũ"]},{"名":"Ngọc Tiểu Cương","档":"S","族":"nhân loại","别":["Đại Sư","Tiểu Cương"]},{"名":"Ninh Vinh Vinh","档":"A","族":"nhân loại","别":["Vinh Vinh"]},{"名":"Mã Hồng Tuấn","档":"A","族":"nhân loại","别":["Mập","Hồng Tuấn"]},{"名":"Áo Tư Tạp","档":"A","族":"nhân loại","别":["Tiểu Áo"]},{"名":"Đái Mộc Bạch","档":"A","族":"nhân loại","别":["Mộc Bạch"]},{"名":"Chu Trúc Thanh","档":"A","族":"nhân loại","别":["Trúc Thanh"]},{"名":"Phất Lan Đức","档":"A","族":"nhân loại","别":["Viện trưởng"]},{"名":"Đường Hạo","档":"A","族":"nhân loại","别":["Hạo Thiên Đấu La"]},{"名":"Liễu Nhị Long","档":"A","族":"nhân loại","别":["Nhị Long"]},{"名":"Bỉ Bỉ Đông","档":"A","族":"nhân loại","别":["Giáo hoàng"]},{"名":"Thiên Nhận Tuyết","档":"A","族":"nhân loại","别":["Tuyết Thanh Hà"]},{"名":"Độc Cô Bác","档":"A","族":"nhân loại","别":["Độc Đấu La"]},{"名":"Ninh Phong Trí","档":"A","族":"nhân loại"},{"名":"Bạch Trầm Hương","档":"A","族":"nhân loại","别":["Trầm Hương"]},{"名":"Thiên Đạo Lưu","档":"A","族":"nhân loại","别":["Đại cung phụng"]},{"名":"Hồ Liệt Na","档":"A","族":"nhân loại","别":["Na Na"]},{"名":"A Ngân","档":"A","族":"hồn thú","别":["Lam Ngân Hoàng"]},{"名":"Triệu Vô Cực","档":"B","族":"nhân loại","别":["Bất Động Minh Vương"]},{"名":"Ba Tái Tây","档":"B","族":"nhân loại","别":["Hải Thần Đấu La"]},{"名":"Đường Thần","档":"B","族":"nhân loại","别":["Sát Lục Chi Vương"]},{"名":"Trần Tâm","档":"B","族":"nhân loại","别":["Kiếm Đấu La","Kiếm Trần Tâm"]},{"名":"Cổ Dung","档":"B","族":"nhân loại","别":["Cốt Đấu La","Cốt Đầu gia gia"]},{"名":"Thái Thản","档":"B","族":"nhân loại","别":["Đại Lực Thần"]},{"名":"Tuyết Băng","档":"B","族":"nhân loại","别":["Tứ hoàng tử"]},{"名":"Dương Vô Địch","档":"B","族":"nhân loại"},{"名":"Đường Khiếu","档":"B","族":"nhân loại"},{"名":"Thái Long","档":"B","族":"nhân loại"},{"名":"Tiểu Bạch","档":"B","族":"hồn thú"},{"名":"Bạch Hạc","档":"B","族":"nhân loại"},{"名":"Hỏa Vũ","档":"B","族":"nhân loại"},{"名":"Phong Tiếu Thiên","档":"B","族":"nhân loại"},{"名":"Ngưu Cao","档":"B","族":"nhân loại"},{"名":"Cát Tường","档":"B","族":"nhân loại"},{"名":"Nhị Minh","档":"B","族":"hồn thú","别":["Thái Thản Cự Viên"]},{"名":"Đại Minh","档":"B","族":"hồn thú","别":["Thiên Thanh Ngưu Mãng"]},{"名":"Lâu Cao","档":"B","族":"nhân loại"},{"名":"Tuyết Dạ Đại Đế","档":"B","族":"nhân loại","别":["Tuyết Dạ"]},{"名":"Hỏa Vô Song","档":"B","族":"nhân loại"},{"名":"Tà Nguyệt","档":"B","族":"nhân loại"},{"名":"焱","档":"B","族":"nhân loại"},{"名":"Qua Long","档":"B","族":"nhân loại"},{"名":"Kim Ngạc","档":"B","族":"nhân loại","别":["Kim Ngạc Đấu La"]},{"名":"Nguyệt Quan","档":"B","族":"nhân loại","别":["Cúc Đấu La"]},{"名":"Quỷ Mị","档":"B","族":"nhân loại","别":["Quỷ Đấu La"]},{"名":"Thiên Tầm Tật","档":"B","族":"nhân loại"},{"名":"Thâm Hải Ma Kình Vương","档":"B","族":"hồn thú"},{"名":"Hải Thần","档":"B","族":"Thần_linh","别":["Ba Tắc Đông"]},{"名":"Tu La Thần","档":"B","族":"Thần_linh"},{"名":"Thiên Sứ Thần","档":"C","族":"Thần_linh"},{"名":"Hoàng Viễn","档":"C","族":"nhân loại","别":["Độc Lang"]},{"名":"Kinh Linh","档":"C","族":"nhân loại"},{"名":"Giáng Châu","档":"C","族":"nhân loại"},{"名":"Tần Minh","档":"C","族":"nhân loại"},{"名":"Tử Trân Châu","档":"C","族":"nhân loại"},{"名":"Đường Nguyệt Hoa","档":"C","族":"nhân loại"},{"名":"Tát Lạp Tư","档":"C","族":"nhân loại"},{"名":"Lão Kiệt Khắc","档":"C","族":"nhân loại"},{"名":"Hải Mã Đấu La","档":"C","族":"nhân loại"},{"名":"Hải Nữ Đấu La","档":"C","族":"nhân loại"},{"名":"Thái Nặc","档":"C","族":"nhân loại","别":["Đại Lực Vương"]},{"名":"Xà Long","档":"C","族":"nhân loại","别":["Xà Mâu Đấu La"]},{"名":"Thứ Huyết","档":"C","族":"nhân loại","别":["Thứ Đồn Đấu La"]},{"名":"Tuyết Tinh thân vương","档":"C","族":"nhân loại","别":["Tuyết Tinh"]},{"名":"Vương Thánh","档":"C","族":"nhân loại"},{"名":"Ngọc Thiên Hằng","档":"C","族":"nhân loại"},{"名":"Độc Cô Nhạn","档":"C","族":"nhân loại"},{"名":"Diệp Linh Linh","档":"C","族":"nhân loại"},{"名":"Thuỷ Băng Nhi","档":"C","族":"nhân loại"},{"名":"Triều Thiên Hương","档":"C","族":"nhân loại","别":["Xà Bà"]},{"名":"Mạnh Y Nhiên","档":"C","族":"nhân loại"},{"名":"Hô Diên Chấn","档":"C","族":"nhân loại"},{"名":"Ám Ma Tà Thần Hổ","档":"C","族":"hồn thú"},{"名":"Nhân Diện Ma Chu","档":"C","族":"hồn thú"},{"名":"Tư Long","档":"C","族":"nhân loại"},{"名":"Bất Lạc","档":"C","族":"nhân loại"},{"名":"Thời Niên","档":"C","族":"nhân loại"},{"名":"Ngọc La Miện","档":"C","族":"nhân loại"},{"名":"Đái Duy Tư","档":"C","族":"nhân loại"},{"名":"Chu Trúc Vân","档":"C","族":"nhân loại"},{"名":"Tố Vân Đào","档":"C","族":"nhân loại"}],"Đấu La 2":[{"名":"Hoắc Vũ Hạo","档":"S","族":"nhân loại","别":["Vũ Hạo","Đái Vũ Hạo","Đường Ngũ","Đường Đông"]},{"名":"Vương Đông Nhi","档":"S","族":"nhân loại","别":["Vương Đông","Đông Nhi","Đường Vũ Đồng","Vũ Đồng"]},{"名":"Bối Bối","档":"S","族":"nhân loại"},{"名":"Từ Tam Thạch","档":"S","族":"nhân loại","别":["Tam Thạch"]},{"名":"Hoà Thái Đầu","档":"S","族":"nhân loại","别":["Thái Đầu","Đường Tứ","Từ Hoà"]},{"名":"Huyền lão","档":"S","族":"nhân loại","别":["Huyền Tử"]},{"名":"Tiêu Tiêu","档":"A","族":"nhân loại"},{"名":"Quất Tử","档":"A","族":"nhân loại","别":["橘"]},{"名":"Vương Thu Nhi","档":"A","族":"hồn thú","别":["Thu Nhi","Tam Nhãn Kim Nghê"]},{"名":"Giang Nam Nam","档":"A","族":"nhân loại","别":["Nam Nam"]},{"名":"Vương Ngôn","档":"A","族":"nhân loại"},{"名":"Thiên Mộng Băng Tằm","档":"A","族":"hồn thú","别":["Thiên Mộng"]},{"名":"Tuyết Đế","档":"A","族":"hồn thú","别":["Tuyết Nữ","Tiểu Tuyết Nữ","Băng Thiên Tuyết Nữ"]},{"名":"Băng Đế","档":"A","族":"hồn thú","别":["Băng Bích Đế Hoàng Hạt"]},{"名":"Mã Tiểu Đào","档":"A","族":"nhân loại"},{"名":"Ngôn Thiếu Triết","档":"A","族":"nhân loại"},{"名":"Nam Thu Thu","档":"A","族":"nhân loại"},{"名":"Hiên Tử Văn","档":"A","族":"nhân loại"},{"名":"Từ Thiên Nhiên","档":"A","族":"nhân loại"},{"名":"Quý Tuyệt Trần","档":"A","族":"nhân loại"},{"名":"Diệp Cốt Y","档":"A","族":"nhân loại"},{"名":"Đái Hạo","档":"A","族":"nhân loại"},{"名":"Mục Ân","档":"A","族":"nhân loại","别":["Mục lão"]},{"名":"Đường Nhã","档":"A","族":"nhân loại"},{"名":"Trương Lạc Huyên","档":"A","族":"nhân loại"},{"名":"Đái Thược Hành","档":"A","族":"nhân loại"},{"名":"Phàm Vũ","档":"A","族":"nhân loại"},{"名":"Đế Thiên","档":"A","族":"hồn thú"},{"名":"Hứa Cửu Cửu","档":"A","族":"nhân loại","别":["Cửu Cửu công chúa"]},{"名":"Lăng Lạc Thần","档":"B","族":"nhân loại"},{"名":"Tiên Lâm Nhi","档":"B","族":"nhân loại"},{"名":"Trịnh Chiến","档":"B","族":"nhân loại"},{"名":"Kinh Tử Yên","档":"B","族":"nhân loại"},{"名":"Chu Y","档":"B","族":"nhân loại"},{"名":"Long Tiêu Dao","档":"B","族":"nhân loại"},{"名":"Kính Hồng Trần","档":"B","族":"nhân loại"},{"名":"Chung Ly Ô","档":"B","族":"nhân loại","别":["国师"]},{"名":"Đái Hoa Bân","档":"B","族":"nhân loại","别":["Hoa Bân"]},{"名":"Tiếu Hồng Trần","档":"B","族":"nhân loại"},{"名":"Diệp Tịch Thuỷ","档":"B","族":"nhân loại"},{"名":"Tiểu Bạch","档":"B","族":"hồn thú"},{"名":"Tiền Đa Đa","档":"B","族":"nhân loại"},{"名":"Mộng Hồng Trần","档":"B","族":"nhân loại"},{"名":"Thái Mị Nhi","档":"B","族":"nhân loại"},{"名":"Hàn Nhược Nhược","档":"B","族":"nhân loại"},{"名":"Kha Kha","档":"B","族":"nhân loại"},{"名":"Đái Lạc Lê","档":"B","族":"nhân loại"},{"名":"Y Lai Khắc Tư","档":"B","族":"Thần_linh","别":["Tử Linh Thánh Pháp Thần","Lão nhân màu xám"]},{"名":"Tống lão","档":"B","族":"nhân loại"},{"名":"Nam Cung Oản","档":"B","族":"nhân loại"},{"名":"Hứa Gia Vĩ","档":"B","族":"nhân loại","别":["Tinh La hoàng đế"]},{"名":"Duy Na","档":"B","族":"nhân loại"},{"名":"Na Na","档":"B","族":"nhân loại"},{"名":"Độc Bất Tử","档":"B","族":"nhân loại"},{"名":"Đỗ Duy Luân","档":"B","族":"nhân loại"},{"名":"Nam Thuỷ Thuỷ","档":"B","族":"nhân loại"},{"名":"Bích Cơ","档":"B","族":"hồn thú"},{"名":"Chu Lộ","档":"B","族":"nhân loại"},{"名":"Lệ Nhã","档":"B","族":"nhân loại"},{"名":"Tam trưởng lão","档":"B","族":"nhân loại"},{"名":"Hoàng Tân Tự","档":"B","族":"nhân loại","别":["Thiên Sát Đấu La"]},{"名":"Ngưu Thiên","档":"B","族":"nhân loại"},{"名":"Lâm Giai Nghị","档":"B","族":"nhân loại"},{"名":"Thái Thản","档":"B","族":"nhân loại"},{"名":"Mặc Hiên","档":"B","族":"nhân loại"},{"名":"Mã Như Long","档":"B","族":"nhân loại"},{"名":"Chung Ly Nhân","档":"C","族":"nhân loại","别":["Ba anh em Chung Ly"]},{"名":"Hạ Hiên Thần","档":"B","族":"nhân loại"},{"名":"Chung Ly Thiên","档":"C","族":"nhân loại","别":["Ba anh em Chung Ly"]},{"名":"Chung Ly Địa","档":"C","族":"nhân loại","别":["Ba anh em Chung Ly"]},{"名":"Hứa Vân","档":"B","族":"nhân loại"},{"名":"Từ Vân Hãn","档":"B","族":"nhân loại"},{"名":"Khổng Đức Minh","档":"B","族":"nhân loại"},{"名":"Hải công chúa","档":"C","族":"nhân loại"},{"名":"Thần An","档":"C","族":"nhân loại"},{"名":"Vu Phong","档":"C","族":"nhân loại"},{"名":"Ninh Thiên","档":"C","族":"nhân loại"},{"名":"Cao Đại Lâu","档":"C","族":"nhân loại"},{"名":"Hoắc Vân Nhi","档":"B","族":"nhân loại","别":["Mẹ của Hoắc Vũ Hạo","Hoắc Vân"]},{"名":"Xích Vương","档":"C","族":"hồn thú"},{"名":"Dung Niệm Băng","档":"C","族":"nhân loại"},{"名":"Đường Tam","档":"B","族":"Thần_linh"},{"名":"Diệp Vũ Lâm","档":"C","族":"nhân loại"},{"名":"Phượng Lăng","档":"C","族":"nhân loại"},{"名":"Lệ Tinh","档":"C","族":"nhân loại"},{"名":"Tuyết Linh Huân","档":"C","族":"nhân loại"},{"名":"Thanh Nhã","档":"C","族":"nhân loại"},{"名":"Thời Hưng","档":"C","族":"nhân loại"},{"名":"Trần Tử Phong","档":"C","族":"nhân loại"},{"名":"Hùng Quân","档":"C","族":"hồn thú"},{"名":"Đái Mộc Bạch","档":"C","族":"nhân loại"},{"名":"Trương Bằng","档":"C","族":"nhân loại"},{"名":"Công Dương Mặc","档":"C","族":"nhân loại"},{"名":"Nhị Bạch","档":"C","族":"hồn thú"},{"名":"Vạn Yêu Vương","档":"C","族":"hồn thú"},{"名":"Hoàng Kim Đồi Mồi","档":"C","族":"hồn thú"},{"名":"Tây Tây","档":"C","族":"nhân loại"},{"名":"Sở Khuynh Thiên","档":"C","族":"nhân loại"},{"名":"Chu Trúc Thanh","档":"C","族":"nhân loại"},{"名":"Trang lão","档":"C","族":"nhân loại"},{"名":"U U","档":"C","族":"nhân loại"},{"名":"Diệp Vô Tình","档":"C","族":"nhân loại"},{"名":"Long Ngạo Thiên","档":"C","族":"nhân loại"},{"名":"Phong Lăng","档":"C","族":"nhân loại"},{"名":"Vương Dịch Hành","档":"C","族":"nhân loại"},{"名":"Lý Vĩnh Nguyệt","档":"C","族":"nhân loại"},{"名":"Mộc Cận","档":"C","族":"nhân loại"},{"名":"Tào Cẩn Hiên","档":"C","族":"nhân loại"},{"名":"Cung Trường Long","档":"C","族":"nhân loại"},{"名":"Diêu Hạo Hiên","档":"C","族":"nhân loại"},{"名":"Chu Tư Trần","档":"C","族":"nhân loại"},{"名":"Ngũ Minh","档":"C","族":"nhân loại"},{"名":"Hoàng Chinh","档":"C","族":"nhân loại"},{"名":"Tà Huyễn Nguyệt","档":"C","族":"nhân loại"},{"名":"Lâm Huệ Quần","档":"C","族":"nhân loại","别":["Lâm lão"]},{"名":"Vu Vũ","档":"C","族":"nhân loại"},{"名":"Thôi Nhã Khiết","档":"C","族":"nhân loại"},{"名":"An Lãnh Dạ","档":"C","族":"nhân loại"},{"名":"Thượng Quan Tàn","档":"C","族":"nhân loại"},{"名":"Mặc Khắc","档":"C","族":"nhân loại"},{"名":"米迦","档":"C","族":"nhân loại"},{"名":"Vương Thiếu Kiệt","档":"C","族":"nhân loại"},{"名":"Ngọc Thiên Long","档":"C","族":"nhân loại"},{"名":"Mạn Y","档":"C","族":"nhân loại"},{"名":"Thẩm Sách","档":"C","族":"nhân loại"},{"名":"Mộ Tuyết","档":"C","族":"nhân loại"},{"名":"Từ Thiên Nguyên","档":"C","族":"nhân loại"},{"名":"Dạ Hiểu Thắng","档":"C","族":"nhân loại"},{"名":"A Thái","档":"C","族":"hồn thú","别":["Thái Thản Tuyết Ma Vương"]}],"Thần giới":[{"名":"Đường Tam","档":"S","族":"Thần_linh","别":["Hải Thần","Tu La Thần","Tam ca"]},{"名":"Tiểu Vũ","档":"S","族":"Thần_linh","别":["Tiểu Vũ tỷ"]},{"名":"Hoắc Vũ Hạo","档":"S","族":"Thần_linh","别":["Tình Tự Chi Thần","Đái Vũ Hạo","Vũ Hạo"]},{"名":"Đường Vũ Đồng","档":"S","族":"Thần_linh","别":["Điệp Thần","Vũ Đồng","Tiểu Ma Nữ"]},{"名":"Hủy Diệt Chi Thần","档":"S","族":"Thần_linh","别":["Tiểu Tử","Huỷ diệt"]},{"名":"Sinh Mệnh Nữ Thần","档":"S","族":"Thần_linh","别":["Tiểu Lục"]},{"名":"Dung Niệm Băng","档":"A","族":"Thần_linh","别":["Băng Hỏa Ma Trù","Tiền nhiệm Tình Tự Chi Thần","Niệm Băng"]},{"名":"Thiện Lương Chi Thần","档":"A","族":"Thần_linh","别":["Thiện Lương Chi Thần đời thứ hai"]},{"名":"Tà Ác Chi Thần","档":"A","族":"Thần_linh","别":["Tà Ác Chi Thần đời thứ hai"]},{"名":"Phá Hoại Thần","档":"A","族":"Thần_linh","别":["Cánh tay phải Huỷ Diệt"]},{"名":"Kim Long Vương","档":"A","族":"Thần_linh","别":["Bán thân Long Thần"]},{"名":"Đái Mộc Bạch","档":"A","族":"Thần_linh","别":["Chiến Thần","Mộc Bạch"]},{"名":"Chu Trúc Thanh","档":"A","族":"Thần_linh","别":["Tốc Độ Chi Thần","Trúc Thanh"]},{"名":"Áo Tư Tạp","档":"A","族":"Thần_linh","别":["Thực Thần","Tiểu Áo"]},{"名":"Ninh Vinh Vinh","档":"A","族":"Thần_linh","别":["Cửu Thải Thần Nữ","Vinh Vinh"]},{"名":"Mã Hồng Tuấn","档":"A","族":"Thần_linh","别":["Phượng Hoàng Chi Thần","Hồng Tuấn"]},{"名":"Tham Lam Chi Thần","档":"B","族":"Thần_linh","别":["Đứng đầu nguyên tội"]},{"名":"Ngạo Mạn Chi Thần","档":"B","族":"Thần_linh"},{"名":"Đố Kỵ Chi Thần","档":"B","族":"Thần_linh","别":["Đố Kỵ Chi Thần"]},{"名":"Sắc Dục Chi Thần","档":"B","族":"Thần_linh"},{"名":"Tham Thực Chi Thần","档":"B","族":"Thần_linh"},{"名":"Lãn Đọa Chi Thần","档":"B","族":"Thần_linh"},{"名":"Phẫn Nộ Chi Thần","档":"B","族":"Thần_linh"},{"名":"Hỏa Thần","档":"B","族":"Thần_linh"},{"名":"Thủy Thần","档":"B","族":"Thần_linh"},{"名":"Quang Thần","档":"B","族":"Thần_linh","别":["Quang Minh Chi Thần"]},{"名":"Hắc Ám Chi Thần","档":"B","族":"Thần_linh"},{"名":"Thổ Thần","档":"B","族":"Thần_linh"},{"名":"Phong Thần","档":"B","族":"Thần_linh"},{"名":"Không Gian Chi Thần","档":"B","族":"Thần_linh"},{"名":"Đái Hạo","档":"C","族":"Thần_linh","别":["Bạch Hổ công tước"]},{"名":"Đường Vũ Lân","档":"C","族":"Thần_linh","别":["Tiểu Vũ Lân"]},{"名":"Tuyết Đế","档":"C","族":"Thần_linh","别":["Băng Thiên Tuyết Nữ"]},{"名":"Băng Đế","档":"C","族":"Thần_linh","别":["Băng Bích Đế Hoàng Hạt"]},{"名":"Nê Đàm Quái","档":"C","族":"Thần_linh"},{"名":"Lôi Long","档":"C","族":"Thần_linh"},{"名":"Ngân Long Vương","档":"C","族":"Thần_linh","别":["Cổ Nguyệt Na"]}],"Anh hùng truyện":[{"名":"Đường Tam","档":"S","族":"Thần_linh","别":["Hải Thần","Tu La Thần","Tam ca"]},{"名":"Hoắc Vũ Hạo","档":"S","族":"Thần_linh","别":["Tình Tự Chi Thần","Đái Vũ Hạo","Vũ Hạo","Vĩnh Hằng Chi Nhãn"]},{"名":"Trường Cung Uy","档":"S","族":"Thần_linh","别":["Quang Minh Thần Vương","Trường Cung","Quang Chi Tử"]},{"名":"Diệp Âm Trúc","档":"S","族":"Thần_linh","别":["Cầm Đế","Âm Trúc"]},{"名":"Hải Long","档":"S","族":"Thần_linh","别":["Tiên Đế"]},{"名":"Lôi Tường","档":"S","族":"Thần_linh","别":["Cuồng Thần"]},{"名":"A Ngốc","档":"S","族":"Thần_linh","别":["Tử Thần","Mạn Đa Ân"]},{"名":"Thiên Ngân","档":"S","族":"Thần_linh","别":["Thiên Đế","Không Tốc Tinh Ngân"]},{"名":"Dung Niệm Băng","档":"S","族":"Thần_linh","别":["Băng Hỏa Ma Trù","Niệm Băng"]},{"名":"Cơ Động","档":"S","族":"Thần_linh","别":["Tà Ác Chi Thần","Tà Ác Chi Thần đời thứ hai"]},{"名":"Liệt Diễm","档":"S","族":"Thần_linh","别":["Thiện Lương Chi Thần","Thiện Lương Chi Thần đời thứ hai","Trần Tư Toàn"]},{"名":"Chu Duy Thanh","档":"S","族":"Thần_linh","别":["Đại Lực Thần","Duy Thanh","Phá Hoại Thần"]},{"名":"Tiểu Vũ","档":"A","族":"Thần_linh","别":["Tiểu Vũ tỷ"]},{"名":"Đường Vũ Đồng","档":"A","族":"Thần_linh","别":["Điệp Thần","Vũ Đồng"]},{"名":"Tử Đế","档":"A","族":"Thần_linh","别":["Tử","Tử Tinh Bỉ Mông"]},{"名":"Huyền Nguyệt","档":"A","族":"Thần_linh","别":["Nguyệt Nguyệt"]},{"名":"Minh Vương","档":"B","族":"Thần_linh","别":["Hades"]},{"名":"Mộc Tử Mặc","档":"B","族":"Thần_linh","别":["Mộc Tử"]},{"名":"Tô Lạp","档":"B","族":"Thần_linh"},{"名":"Thiên Cầm","档":"B","族":"Thần_linh"},{"名":"Mộng Vân","档":"B","族":"Thần_linh"},{"名":"影","档":"B","族":"Thần_linh"},{"名":"Mặc Nguyệt","档":"B","族":"Thần_linh"},{"名":"Tử Yên","档":"B","族":"Thần_linh"},{"名":"Bách Hợp","档":"B","族":"Thần_linh"},{"名":"Phượng Nữ","档":"B","族":"Thần_linh"},{"名":"Miêu Miêu","档":"B","族":"Thần_linh","别":["Hy Vân"]},{"名":"Phiêu Miểu","档":"C","族":"Thần_linh","别":["Phiêu Miểu","Phiêu Miểu Tiên Tôn","Phiêu Miểu Đạo Tôn"]},{"名":"Tử Tuyết","档":"C","族":"Thần_linh","别":["Tiểu Tuyết"]},{"名":"An Nhã","档":"C","族":"Thần_linh"},{"名":"Hương Loan","档":"C","族":"Thần_linh"},{"名":"Hải Dương","档":"C","族":"Thần_linh"},{"名":"Thượng Quan Băng Nhi","档":"C","族":"Thần_linh"},{"名":"Thượng Quan Phỉ Nhi","档":"C","族":"Thần_linh"},{"名":"Thượng Quan Tuyết Nhi","档":"C","族":"Thần_linh"},{"名":"Thiên Nhi","档":"C","族":"Thần_linh"},{"名":"Tạp Áo","档":"C","族":"Thần_linh"},{"名":"Thiên Hương","档":"C","族":"Thần_linh"},{"名":"Lạc Nhu","档":"C","族":"Thần_linh"},{"名":"Đái Mộc Bạch","档":"C","族":"Thần_linh","别":["Mộc Bạch","Chiến Thần"]},{"名":"Chu Trúc Thanh","档":"C","族":"Thần_linh","别":["Trúc Thanh","Tốc Độ Chi Thần"]},{"名":"Áo Tư Tạp","档":"C","族":"Thần_linh","别":["Tiểu Áo","Thực Thần"]},{"名":"Ninh Vinh Vinh","档":"C","族":"Thần_linh","别":["Vinh Vinh","Cửu Thải Thần Nữ"]},{"名":"Mã Hồng Tuấn","档":"C","族":"Thần_linh","别":["Hồng Tuấn","Phượng Hoàng Chi Thần"]},{"名":"Thất Đại Nguyên Tội Thần","档":"C","族":"Thần_linh","别":["Nguyên Tội Thần","Tham Lam Chi Thần","Ngạo Mạn Chi Thần","Đố Kỵ Chi Thần","Sắc Dục Chi Thần","Tham Thực Chi Thần","Lãn Đọa Chi Thần","Phẫn Nộ Chi Thần"]},{"名":"Phong Thần","档":"C","族":"Thần_linh"},{"名":"Quang Thần","档":"C","族":"Thần_linh","别":["Quang Minh Chi Thần"]},{"名":"Hắc Ám Chi Thần","档":"C","族":"Thần_linh"},{"名":"Không Gian Chi Thần","档":"C","族":"Thần_linh"},{"名":"Tuyết Đế","档":"C","族":"Thần_linh","别":["Tuyết Nữ","Băng Thiên Tuyết Nữ"]},{"名":"Đường Vũ Lân","档":"C","族":"Thần_linh","别":["Vũ Lân","Lân Lân"]},{"名":"Đường Tư Nhiên","档":"C","族":"Thần_linh"},{"名":"Lang Nguyệt","档":"C","族":"Thần_linh"}],"Đấu La 3":[{"名":"Đường Vũ Lân","档":"S","族":"nhân loại","别":["Vũ Lân","Ngọc Long Nguyệt"]},{"名":"Cổ Nguyệt Na","档":"S","族":"hồn thú","别":["Cổ Nguyệt","Na Nhi","Ngân Long Vương"]},{"名":"Tạ Giải","档":"S","族":"nhân loại"},{"名":"Hứa Tiểu Ngôn","档":"S","族":"nhân loại","别":["Tiểu Ngôn"]},{"名":"Vũ Trường Không","档":"S","族":"nhân loại","别":["cha Vũ"]},{"名":"Nguyên Ân Dạ Huy","档":"S","族":"nhân loại","别":["Dạ Huy","Nguyên Ân"]},{"名":"Từ Lạp Trí","档":"A","族":"nhân loại"},{"名":"Nhã Lỵ","档":"A","族":"nhân loại","别":["Thánh Linh Đấu La"]},{"名":"Diệp Tinh Lan","档":"A","族":"nhân loại","别":["Tinh Lan"]},{"名":"Nhạc Chính Vũ","档":"A","族":"nhân loại"},{"名":"Tang Hâm","档":"A","族":"nhân loại"},{"名":"A Như Hằng","档":"A","族":"nhân loại"},{"名":"Long Dạ Nguyệt","档":"A","族":"nhân loại"},{"名":"Thiên Cổ Đông Phong","档":"A","族":"nhân loại"},{"名":"Tào Đức Trí","档":"A","族":"nhân loại","别":["Huyết Nhất"]},{"名":"Trần Tân Kiệt","档":"A","族":"nhân loại"},{"名":"Tư Mã Kim Trì","档":"A","族":"nhân loại"},{"名":"Long Vũ Tuyết","档":"A","族":"nhân loại"},{"名":"Thẩm Dập","档":"A","族":"nhân loại"},{"名":"Chấn Hoa","档":"A","族":"nhân loại"},{"名":"Đái Vân Nhi","档":"A","族":"nhân loại","别":["Bạch Thất"]},{"名":"Long Dược","档":"A","族":"nhân loại"},{"名":"Thái Nguyệt Nhi","档":"A","族":"nhân loại"},{"名":"Đái Thiên Linh","档":"A","族":"nhân loại"},{"名":"Thâm Uyên Thánh Quân","档":"A","族":"nhân loại"},{"名":"Ma Hoàng","档":"A","族":"hồn thú"},{"名":"Ân Từ","档":"B","族":"nhân loại"},{"名":"Lăng Tử Thần","档":"B","族":"nhân loại"},{"名":"Hồ Kiệt","档":"B","族":"nhân loại"},{"名":"Thiên Cổ Trượng Đình","档":"B","族":"nhân loại"},{"名":"Mục Dã","档":"B","族":"nhân loại"},{"名":"Nguyên Ân Chấn Thiên","档":"B","族":"nhân loại"},{"名":"Mộ Thần","档":"B","族":"nhân loại"},{"名":"Trương Huyễn Vân","档":"B","族":"nhân loại"},{"名":"Đái Nguyệt Viêm","档":"B","族":"nhân loại"},{"名":"Đường Tam","档":"B","族":"Thần_linh","别":["老唐"]},{"名":"Nhị Minh","档":"B","族":"hồn thú","别":["A Thái"]},{"名":"Mặc Lam","档":"B","族":"nhân loại"},{"名":"Dư Quan Chí","档":"B","族":"nhân loại"},{"名":"Quan Nguyệt","档":"B","族":"nhân loại"},{"名":"Vân Minh","档":"B","族":"nhân loại"},{"名":"Kim Ngữ","档":"B","族":"nhân loại","别":["Kim Quang"]},{"名":"Vũ Ti Đoá","档":"B","族":"nhân loại"},{"名":"Khỉ La Uất Kim Hương","档":"B","族":"nhân loại","别":["绮罗"]},{"名":"Nguyên Ân Thiên Đãng","档":"B","族":"nhân loại","别":["Thiên Đãng"]},{"名":"Đồng Vũ","档":"B","族":"nhân loại"},{"名":"Mộ Hi","档":"B","族":"nhân loại"},{"名":"Lạc Quế Tinh","档":"B","族":"nhân loại"},{"名":"Vương Kim Tỉ","档":"B","族":"nhân loại"},{"名":"Trọc Thế","档":"B","族":"nhân loại"},{"名":"Phong Vô Vũ","档":"B","族":"nhân loại"},{"名":"Đường Tư Nhiên","档":"B","族":"nhân loại"},{"名":"Lãnh Dao Thù","档":"B","族":"nhân loại"},{"名":"Lam Phật Tử","档":"B","族":"hồn thú"},{"名":"Giang Ngũ Nguyệt","档":"B","族":"nhân loại"},{"名":"Trương Dương Tử","档":"B","族":"nhân loại"},{"名":"Long Hằng Húc","档":"B","族":"nhân loại"},{"名":"Mang Thiên","档":"B","族":"nhân loại"},{"名":"Lam Mộc Tử","档":"B","族":"nhân loại"},{"名":"Lang Nguyệt","档":"B","族":"nhân loại"},{"名":"Hạt giống Sinh Mệnh","档":"B","族":"nhân loại","别":["Sinh Mệnh Cổ Thụ"]},{"名":"Dương Niệm Hạ","档":"B","族":"nhân loại"},{"名":"Đường Âm Mộng","档":"B","族":"nhân loại"},{"名":"Thiên Cổ Điệt Đình","档":"B","族":"nhân loại","别":["Thiên Cổ Điệt Đình"]},{"名":"Quỷ Đế","档":"B","族":"nhân loại"},{"名":"Cáp Lạc Tát","档":"B","族":"nhân loại"},{"名":"Bá Vương Long","档":"B","族":"nhân loại","别":["Hồn linh Bá Vương Long","Hồn linh Bá Vương Long bất khuất"]},{"名":"Thẩm Tinh","档":"B","族":"nhân loại"},{"名":"Đế Thiên","档":"B","族":"hồn thú"},{"名":"Trịnh Di Nhiên","档":"B","族":"nhân loại"},{"名":"Đổng Tử An","档":"B","族":"nhân loại"},{"名":"Hắc Đế","档":"B","族":"nhân loại"},{"名":"Đại Minh","档":"B","族":"hồn thú"},{"名":"Từ Du Trình","档":"C","族":"nhân loại"},{"名":"Lôi Minh Diêm Ngục Đằng","档":"C","族":"hồn thú"},{"名":"Thẩm Nguyệt","档":"C","族":"nhân loại"},{"名":"Lâm Dục Hàm","档":"C","族":"nhân loại"},{"名":"Lý Vân Triết","档":"C","族":"nhân loại"},{"名":"Hắc Nhất","档":"C","族":"nhân loại"},{"名":"Hứa Mễ Nhi","档":"C","族":"nhân loại"},{"名":"Sầm Nhạc","档":"C","族":"nhân loại"},{"名":"Chu Trường Khê","档":"C","族":"nhân loại"},{"名":"Thiên Cổ Thanh Phong","档":"C","族":"nhân loại"},{"名":"Trường Cung Diễn","档":"C","族":"nhân loại"},{"名":"Huyết Nhị","档":"C","族":"nhân loại"},{"名":"Phương Nhi","档":"C","族":"nhân loại"},{"名":"Trương Qua Dương","档":"C","族":"nhân loại"},{"名":"Lăng Vũ Nguyệt","档":"C","族":"nhân loại"},{"名":"Vân Tiểu","档":"C","族":"nhân loại"},{"名":"Mã Sơn","档":"C","族":"nhân loại"},{"名":"Quách Trấn Phong","档":"C","族":"nhân loại"},{"名":"Quách Tiêu Nhứ","档":"C","族":"nhân loại"},{"名":"Huyết Tam","档":"C","族":"nhân loại"},{"名":"Tô Mộc","档":"C","族":"nhân loại"},{"名":"Thạch Mộng San","档":"C","族":"nhân loại"},{"名":"Hùng Quân","档":"C","族":"hồn thú"},{"名":"Linh Đế","档":"C","族":"nhân loại"},{"名":"Lý lão","档":"C","族":"nhân loại","别":["Thầy Lý"]},{"名":"Ác Mộng lão ma","档":"C","族":"nhân loại"},{"名":"Y Tử Trần","档":"C","族":"nhân loại"},{"名":"Long Thiên Võ","档":"C","族":"nhân loại"},{"名":"A Nhĩ Ba","档":"C","族":"nhân loại"},{"名":"Tham Lam lão ma","档":"C","族":"nhân loại"},{"名":"Huyết Bát","档":"C","族":"nhân loại"},{"名":"Huyết Cửu","档":"C","族":"nhân loại"},{"名":"Phá Diệt lão ma","档":"C","族":"nhân loại"},{"名":"Trí Đế","档":"C","族":"nhân loại"},{"名":"Lãnh Vũ Lai","档":"C","族":"nhân loại"},{"名":"Hoàng Chính Dương","档":"C","族":"nhân loại"},{"名":"Trần Trạch Vũ","档":"C","族":"nhân loại"},{"名":"郁朕","档":"C","族":"nhân loại"},{"名":"Hùng Hiểu Linh","档":"C","族":"nhân loại"},{"名":"Giang Thất Nguyệt","档":"C","族":"nhân loại"},{"名":"Âu Dương Tử Hinh","档":"C","族":"nhân loại"},{"名":"Tiểu Hồng","档":"C","族":"nhân loại"},{"名":"Na Na Lỵ","档":"C","族":"nhân loại"},{"名":"Lư Vũ Tinh","档":"C","族":"nhân loại"},{"名":"Lăng Vô Tà","档":"C","族":"nhân loại"},{"名":"Vân Thiên Hằng","档":"C","族":"nhân loại"}],"Đấu La 4":[{"名":"Lam Hiên Vũ","档":"S","族":"nhân loại","别":["蓝","轩","Hiên Vũ","Đường Hiên Vũ"]},{"名":"Bạch Tú Tú","档":"S","族":"hồn thú","别":["秀","Tú Tú","Đống Thiên Thu","Thiên Thu"]},{"名":"Tiền Lỗi","档":"S","族":"nhân loại","别":["Tiền"]},{"名":"Lưu Phong","档":"S","族":"nhân loại","别":["刘"]},{"名":"Cổ Nguyệt Na","档":"S","族":"hồn thú","别":["Na Na"]},{"名":"Đường Vũ Lân","档":"S","族":"nhân loại","别":["Đường Lạc"]},{"名":"Đường Vũ Cách","档":"A","族":"nhân loại","别":["Vũ Cách","雨"]},{"名":"Lam Mộng Cầm","档":"A","族":"nhân loại","别":["Mộng Cầm"]},{"名":"Nguyên Ân Huy Huy","档":"A","族":"nhân loại","别":["Huy Huy","辉"]},{"名":"Tiêu Khải","档":"A","族":"nhân loại"},{"名":"Anh Lạc Hồng","档":"A","族":"nhân loại"},{"名":"Nam Trừng","档":"A","族":"nhân loại"},{"名":"Uông Thiên Vũ","档":"A","族":"nhân loại"},{"名":"Đường Chấn Hoa","档":"A","族":"nhân loại"},{"名":"Chung Chí Xương","档":"A","族":"nhân loại"},{"名":"Thụ lão","档":"A","族":"nhân loại"},{"名":"Lam Tiêu","档":"A","族":"nhân loại"},{"名":"Băng Thiên Lương","档":"A","族":"nhân loại"},{"名":"Lăng Tử Thần","档":"A","族":"nhân loại","别":["阁主","Các chủ Hải Thần Các"]},{"名":"Hoàng Nguyên Lãng","档":"A","族":"nhân loại","别":["Nguyên Lãng"]},{"名":"Quý Hồng Bân","档":"A","族":"nhân loại"},{"名":"Giang Vĩ Cường","档":"B","族":"nhân loại","别":["Thiên Long thủ toạ"]},{"名":"Đinh Trác Hàm","档":"B","族":"nhân loại"},{"名":"Thâm Hồng Chi Mẫu","档":"A","族":"nhân loại"},{"名":"Diệp Linh Đồng","档":"B","族":"nhân loại"},{"名":"Thiên Mã thủ toạ","档":"B","族":"nhân loại"},{"名":"La Lan","档":"B","族":"nhân loại"},{"名":"Vũ Thiên","档":"B","族":"nhân loại"},{"名":"Đường Miểu","档":"B","族":"nhân loại"},{"名":"Hoàng Đạo Kỳ","档":"B","族":"nhân loại"},{"名":"Lâm Đông Huy","档":"B","族":"nhân loại"},{"名":"Nhạc Khanh Linh","档":"B","族":"nhân loại"},{"名":"Long Thiên Dưỡng","档":"B","族":"nhân loại","别":["Thiên Dưỡng"]},{"名":"Nhị Minh","档":"B","族":"hồn thú"},{"名":"Ngân Thiên Phàm","档":"B","族":"nhân loại","别":["Phó viện trưởng lùn béo"]},{"名":"Y Tử Trần","档":"B","族":"nhân loại","别":["Y lão"]},{"名":"Đặng Bác","档":"B","族":"nhân loại"},{"名":"Thiên Hoà thủ tướng","档":"B","族":"nhân loại"},{"名":"Mục Trọng Thiên","档":"B","族":"nhân loại"},{"名":"Đường Tam","档":"B","族":"Thần_linh"},{"名":"Đế Thiên","档":"B","族":"hồn thú"},{"名":"Lăng Y Y","档":"B","族":"nhân loại"},{"名":"Bạch Lăng","档":"B","族":"nhân loại"},{"名":"Gia Lâm","档":"B","族":"nhân loại"},{"名":"Đường Nguyệt","档":"B","族":"nhân loại","别":["Đồng Nguyệt"]},{"名":"Lý Mộng Long","档":"B","族":"nhân loại"},{"名":"Trương Sở Giai","档":"B","族":"nhân loại"},{"名":"Hoàng Lương Vĩ","档":"B","族":"nhân loại"},{"名":"Bích Cơ","档":"B","族":"hồn thú"},{"名":"Mộng Phi","档":"B","族":"nhân loại"},{"名":"Nguyên Ân Quang Quân","档":"B","族":"nhân loại"},{"名":"Lý Tĩnh Di","档":"B","族":"nhân loại"},{"名":"Nhan Tinh Hà","档":"B","族":"nhân loại"},{"名":"Lữ Thiên Tầm","档":"B","族":"nhân loại"},{"名":"Ma Hậu","档":"B","族":"hồn thú"},{"名":"Vũ Mộc Thần","档":"B","族":"nhân loại"},{"名":"Bát Tý Thần Ma Vương","档":"B","族":"Thần_linh"},{"名":"Lam Ba","档":"B","族":"nhân loại"},{"名":"Long Thần","档":"B","族":"nhân loại"},{"名":"Trịnh Long Giang","档":"B","族":"nhân loại"},{"名":"Tư Mã Tiên","档":"B","族":"nhân loại"},{"名":"Đại Minh","档":"B","族":"hồn thú"},{"名":"Tầm Bảo Thú","档":"B","族":"Thần_linh","别":["Tiểu Bảo","A Bảo","Kim Bàn Tử"]},{"名":"Lâm Mạch Hoa","档":"B","族":"nhân loại"},{"名":"An Bội Cửu","档":"B","族":"nhân loại"},{"名":"Nhan Nhược Đình","档":"B","族":"nhân loại"},{"名":"Hầu Đỉnh Trung","档":"C","族":"nhân loại"},{"名":"Từ Ngôn Mạc","档":"C","族":"nhân loại"},{"名":"Diệp Phong","档":"C","族":"nhân loại"},{"名":"Tề Thiên Long","档":"C","族":"nhân loại"},{"名":"Kinh Cức Long","档":"C","族":"hồn thú"},{"名":"Tiểu Vũ","档":"C","族":"Thần_linh"},{"名":"Nguyên Ân Phong Vũ","档":"C","族":"nhân loại"},{"名":"Kim Tường","档":"C","族":"nhân loại"},{"名":"Thường Kiếm Dật","档":"C","族":"nhân loại"},{"名":"Đường Vũ Đồng","档":"C","族":"Thần_linh"},{"名":"Lương Phác","档":"C","族":"nhân loại"},{"名":"Thiên Hoà Hoàng","档":"C","族":"nhân loại"},{"名":"Thâm Hồng Thần Vương","档":"C","族":"Thần_linh"},{"名":"Thiên Cổ Thanh Phong","档":"C","族":"nhân loại"},{"名":"Lôi Quân Trạch","档":"C","族":"nhân loại"},{"名":"La Á Nguyên","档":"C","族":"nhân loại"},{"名":"Hình Hạo Thiên","档":"C","族":"Thần_linh"},{"名":"Đái Vũ Hạo","档":"C","族":"Thần_linh"},{"名":"Sam Uý","档":"C","族":"nhân loại"},{"名":"Thu Vũ Hinh","档":"C","族":"nhân loại"},{"名":"Trần Vũ Chúc","档":"C","族":"nhân loại"},{"名":"Nghiêm Trình","档":"C","族":"nhân loại"},{"名":"Trường Cung Uy","档":"C","族":"Thần_linh"},{"名":"Đường Hi Mộng","档":"C","族":"nhân loại"},{"名":"Vân Diễm","档":"C","族":"nhân loại"},{"名":"Gia Vũ","档":"C","族":"nhân loại"},{"名":"Lý Tư Minh","档":"C","族":"nhân loại"},{"名":"Lý Tư Kỳ","档":"C","族":"nhân loại"},{"名":"Diêu Lý Lâm","档":"C","族":"nhân loại"},{"名":"Thân Tuấn Kiệt","档":"C","族":"nhân loại"},{"名":"Lưu Quế Đinh","档":"C","族":"nhân loại"},{"名":"Thích Duệ Hiên","档":"C","族":"nhân loại"},{"名":"Đường Không Không","档":"C","族":"hồn thú","别":["Không Chi Trùng","Tiểu Lãn Trùng"]},{"名":"Long Triều Dương","档":"C","族":"nhân loại"},{"名":"Quách Tử Phong","档":"C","族":"nhân loại"},{"名":"Tào Nhất Bạc","档":"C","族":"nhân loại"},{"名":"Âm Dương Hỗn Độn Điểu","档":"C","族":"hồn thú"},{"名":"Dư Dĩnh Hân","档":"C","族":"nhân loại"},{"名":"Tần Trường An","档":"C","族":"nhân loại"},{"名":"Lương Thục Thi","档":"C","族":"nhân loại"},{"名":"Trương Thần Vũ","档":"C","族":"nhân loại"},{"名":"Lý Hãn","档":"C","族":"nhân loại"},{"名":"Lý Bân","档":"C","族":"nhân loại"},{"名":"Dương Anh Minh","档":"C","族":"nhân loại"},{"名":"Lâm Thiên Đãi","档":"C","族":"nhân loại"},{"名":"Bạch Lăng Sương","档":"C","族":"nhân loại"},{"名":"Lam Hồ Điệp","档":"C","族":"hồn thú"},{"名":"Trương Lương Duệ Hiểu","档":"C","族":"nhân loại"},{"名":"Diệp Âm Trúc","档":"C","族":"Thần_linh"},{"名":"Lam Băng","档":"C","族":"nhân loại"},{"名":"Tinh Toàn","档":"C","族":"nhân loại"},{"名":"Chiêm Kinh","档":"C","族":"nhân loại"},{"名":"Diêm Khải Luân","档":"C","族":"nhân loại"},{"名":"Dung Ngọc Huyễn","档":"C","族":"nhân loại"},{"名":"Hoa Lâm Hàn","档":"C","族":"nhân loại"},{"名":"Trương Trạch Khải","档":"C","族":"nhân loại"},{"名":"Dương Huy","档":"C","族":"nhân loại"},{"名":"Kim Ni","档":"C","族":"hồn thú"},{"名":"Đặng Hú Đồng","档":"C","族":"nhân loại"},{"名":"Lưu Tấn Nghị","档":"C","族":"nhân loại"},{"名":"Vân Liệu","档":"C","族":"nhân loại"}]}};

/* 斗罗 · 叙事核心的共用规则（纯函数，不碰宿主）
 * 开局、剧情窗口、七个核心脚本都拼进这一段，规则只有一份。术语见 CONTEXT.md“叙事核心”一节，决定见 设计决定.md §22–§23。
 *
 * 世界书里每个核心三条，名字固定、默认关着：
 *   叙事核心·万年黑幕·设定              深度 0、顺序 10
 *   叙事核心·万年黑幕·审查              深度 0、顺序 11
 *   [mvu_update]叙事核心·万年黑幕·变量更新规则   排在原有更新规则之后
 * 当前聊天选了哪个核心，就只开它的那几条，别的核心的条目全关。
 */
const CORES = Object.freeze(['Vạn Niên Hắc Mạc', 'Toàn Viên Gia Hào', 'Thần Giới Ô Nhiễm', 'Tố Giảm Cầu Không', 'Chư Thần Vây Xem', 'Y Quan Tu La', 'Chư Thiên Liệp Trường', 'Tiền Trần Hồi Hưởng']);
const NO_CORE = 'Không hạt nhân';
const CORE_ID_RE = /^(?!\s)[^·/\r\n]{1,40}(?<!\s)$/u;
const CORE_INFO = Object.freeze({
  'Vạn Niên Hắc Mạc': Object.freeze({ 全名: 'Vạn Niên Hắc Mạc · Ngụy Thần Đường Vương', 题: 'Ngụy Thần Đường Vương', 引: 'Đấu La mà bạn biết, là phiên bản do kẻ thắng viết nên.' }),
  'Toàn Viên Gia Hào': Object.freeze({ 全名: 'Toàn Viên Gia Hào · Thể diện chí thượng', 题: 'Thể diện chí thượng', 引: 'Trên đại lục này, mỗi người đều sống dưới ánh đèn sân khấu.' }),
  'Thần Giới Ô Nhiễm': Object.freeze({ 全名: 'Thần Giới Ô Nhiễm · Cú lừa phi thăng', 题: 'Cú lừa phi thăng', 引: 'Khoảnh khắc thành thần, họ mới nhìn rõ bản thân đã đi đến đâu.' }),
  'Tố Giảm Cầu Không': Object.freeze({ 全名: 'Tố Giảm Cầu Không · Chém ta thấy chân', 题: 'chém ta thấy chân', 引: 'Người đời tu hành đều làm phép cộng, duy chỉ có bạn từng đao từng đao chém bỏ chính mình.' }),
  'Chư Thần Vây Xem': Object.freeze({ 全名: 'Chư Thần Vây Xem · Thần toạ ban thưởng', 题: 'Thần toạ ban thưởng', 引: 'Nơi tầng mây ngồi đầy những thần linh buồn chán, niềm vui nỗi buồn của bạn là trò tiêu khiển của họ.' }),
  'Y Quan Tu La': Object.freeze({ 全名: 'Y Quan Tu La · Đều vì lợi mà tới', 题: 'Đều vì lợi mà tới', 引: 'Tình nghĩa là thể diện khi Lợi thế không đủ, người thân thích là hồn hoàn nuôi mãi chưa chín.' }),
  'Chư Thiên Liệp Trường': Object.freeze({ 全名: 'Chư Thiên Liệp Trường · Mê cục đoạt xá', 题: 'Mê cục đoạt xá', 引: 'Dưới lớp vỏ bọc quen thuộc đã bị tráo lõi, mỗi người đều đang đem thế giới này đổi lấy tiền thưởng.' }),
  'Tiền Trần Hồi Hưởng': Object.freeze({ 全名: 'Tiền Trần Hồi Hưởng · Duy Quân Vong Xuyên', 题: 'Duy Quân Vong Xuyên', 引: 'Cố nhân mang theo yêu hận kiếp trước trở về, duy chỉ có bạn uống cạn Vong Xuyên, chẳng còn nhận ra ánh trăng năm cũ.' }),
});
const CORE_ENTRY = /^(?:\[mvu_update\]\s*)?(?:叙事核心|Hạt nhân tự sự)·([^·/\r\n]{1,40}?)·\s*\S[^\r\n]*$/u;

function coreHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return null;
}

const isValidCoreId = (c) => typeof c === 'string' && CORE_ID_RE.test(c) && c !== NO_CORE && c !== 'Không Bàn Tay Vàng';

function extCoreMap(win) {
  const W = coreHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.cores;
  return m && typeof m.get === 'function' ? m : null;
}

function extCoreOf(c, win) {
  if (!isValidCoreId(c) || CORES.includes(c)) return null;
  const m = extCoreMap(win);
  const rec = m ? m.get(c) : null;
  if (!rec) return null;
  if (rec.destroyed) return null;
  return rec.def || rec;
}

const isCore = (c, win) => CORES.includes(c) || !!extCoreOf(c, win);

function allCores(win) {
  const m = extCoreMap(win);
  if (!m) return CORES.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidCoreId(k) && !CORES.includes(k)) extra.push(k);
  }
  return CORES.concat(extra);
}

function coreInfoOf(c, win) {
  if (CORE_INFO[c]) return CORE_INFO[c];
  return extCoreOf(c, win);
}

function coreRequiredEntries(c) {
  if (!isValidCoreId(c)) return [];
  return [`Hạt nhân tự sự·${c}·Thiết lập`, `Hạt nhân tự sự·${c}·Thẩm tra`, `[mvu_update]Hạt nhân tự sự·${c}·Quy tắc cập nhật biến`];
}

/** 条目名属于哪个叙事核心；不是核心条目返回 null */
function coreOfEntry(name) {
  const m = CORE_ENTRY.exec(String(name || '').trim());
  const id = m && m[1];
  return id && id !== NO_CORE && id !== 'Không Bàn Tay Vàng' ? id : null;
}

/** 当前聊天选的核心：开局记录（聊天变量“斗罗开局”）为准，其次是变量里的 叙事核心.核心；无核心返回 null */
function chatCore(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  for (const c of [r && r.Hạt_nhân_tự_sự, r && r.草稿 && r.草稿.Hạt_nhân_tự_sự]) {
    if (c === NO_CORE) return null;
    if (isValidCoreId(c)) return c;
  }
  const s = stat && typeof stat === 'object' && stat.Hạt_nhân_tự_sự;
  return s && isValidCoreId(s.Hạt_nhân) ? s.Hạt_nhân : null;
}

/** 核心条目该怎么开关：选中的核心的条目开，其余核心的条目关；core 为 null 时全关。只列出要改的 */
function corePlan(entries, core) {
  const 改动 = [];
  let 开着 = 0;
  for (const e of entries || []) {
    const c = coreOfEntry(e && e.name);
    if (!c) continue;
    const on = c === core;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

// ── 前尘回响 · 原著名册与前世契约纯函数（开局与核心脚本共用） ──
const PAST_ECHO_SCALES = Object.freeze(['chỉ định người', 'quần tượng trọng yếu', 'toàn bộ có tên']);
const PAST_ECHO_TAGS = Object.freeze(['bạch nguyệt quang tuẫn đạo', 'ơn cứu mạng', 'chí ái phản bội', 'túc địch huyết trái', 'sư đồ phản mục', 'nợ một chiều', 'kề vai tử chiến', 'khúc mắc kiếp cũ']);
const PAST_ECHO_KARMA_MAX = 64;
const PAST_ECHO_ROSTER_MAX = 120;

const cleanCanonName = (s) => String(s == null ? '' : s).replace(/[（(][^）)]*[）)]/gu, '').replace(/\s+/gu, '').trim();

/** 取某一部的原著人物分档名册 [{ 名, 档, 族, 别 }]；未注入名册时返回空数组 */
function pastEchoRosterFor(part) {
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  return (R && part && Array.isArray(R[part])) ? R[part] : [];
}

/** 判断两个角色名是否指向同一位原著人物（兼容雪清河/千仞雪、王冬/王冬儿/唐舞桐、冻千秋/白秀秀等别名） */
function isSameCanonPerson(a, b, part) {
  const ca = cleanCanonName(a), cb = cleanCanonName(b);
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  if (!R) return false;
  const pools = part && Array.isArray(R[part]) ? [R[part]] : Object.values(R);
  for (const list of pools) {
    for (const item of list || []) {
      if (!item || !item.名) continue;
      const names = [cleanCanonName(item.名)].concat(Array.isArray(item.别) ? item.别.map(cleanCanonName) : []);
      if (names.includes(ca) && names.includes(cb)) return true;
    }
  }
  return false;
}

/** 规范化前尘回响的开局契约配置；前世总纲与每条纠葛均不截断字数 */
function normalizePastEcho(raw, opts) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const o = opts && typeof opts === 'object' ? opts : {};
  const part = o.part || null;
  const heroName = o.excludeHero ? String(o.heroName || '').trim() : '';
  const isHero = (n) => !!(heroName && isSameCanonPerson(n, heroName, part));

  const scale = PAST_ECHO_SCALES.includes(src.Quy_mô_trùng_sinh) ? src.Quy_mô_trùng_sinh : 'chỉ định người';
  const summary = typeof src.Tổng_cương_tiền_kiếp === 'string' ? src.Tổng_cương_tiền_kiếp.trim() : '';
  const blind = src.Ẩn_tình_chưa_biết === true || src.Ẩn_tình_chưa_biết === 'true';

  const roster = [];
  const addRoster = (v) => {
    const nm = typeof v === 'string' ? v.trim().slice(0, 90) : '';
    if (!nm || isHero(nm)) return;
    if (!roster.some((x) => isSameCanonPerson(x, nm, part))) roster.push(nm);
  };
  if (Array.isArray(src.Danh_sách_trùng_sinh)) src.Danh_sách_trùng_sinh.forEach(addRoster);

  const karmas = [];
  const rawKarmas = Array.isArray(src.Nhân_quả_tiền_kiếp) ? src.Nhân_quả_tiền_kiếp : [];
  for (const item of rawKarmas) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const who = typeof item.Nhân_vật === 'string' ? item.Nhân_vật.trim().slice(0, 90) : '';
    const tagRaw = typeof item.Tính_chất === 'string' ? item.Tính_chất.trim().slice(0, 60) : '';
    const tag = tagRaw || 'khúc mắc kiếp cũ';
    const text = typeof item.Khúc_mắc === 'string' ? item.Khúc_mắc.trim() : '';
    if (o.keepDraftRows) {
      if (!who && !text && !tagRaw) continue;
      karmas.push({ Nhân_vật: who, Tính_chất: tag, Khúc_mắc: text });
    } else {
      if (!who || !text || isHero(who)) continue;
      karmas.push({ Nhân_vật: who, Tính_chất: tag, Khúc_mắc: text });
      if (scale === 'chỉ định người') addRoster(who);
    }
    if (karmas.length >= PAST_ECHO_KARMA_MAX) break;
  }

  return {
    Quy_mô_trùng_sinh: scale,
    Danh_sách_trùng_sinh: roster.slice(0, PAST_ECHO_ROSTER_MAX),
    Tổng_cương_tiền_kiếp: summary,
    Ẩn_tình_chưa_biết: blind,
    Nhân_quả_tiền_kiếp: karmas,
  };
}

/* 叙事核心 · 外挂变量结构的共用部分（纯函数，不碰宿主；ADR 0008）
 * 每个核心脚本用 mvu_zod 的 registerMvuSchema 登记一份自己的结构，只管 stat_data.叙事核心。斗罗ZOD 一个字不改。
 *
 * mvu_zod 处理一条命令的办法：拿当前变量的副本套上命令 → 过结构 → 结果里的键和当前变量比，有变化才“认领”这条命令并合并（{...当前, ...结果}），
 * 删除类命令则看被删的路径在结果里还在不在。没人认领的命令最后被丢掉。几份结构按注册先后轮流处理同一批命令。
 *
 * 所以这里的结构输出 = 当前变量（命令套上之前那份）＋ 解析过的 叙事核心：
 *   - 主线命令（改主角、删人物……）在输出里看不出变化，被删的路径也还在，不会被认领，留给斗罗ZOD；和谁先注册无关
 *   - 叙事核心.核心 不是本核心时整份原样交回，什么都不认领：别的核心、无核心的聊天都不受影响
 *   - 斗罗ZOD 的结构是 z.object(...).transform(...)，会去掉它不认识的 叙事核心，所以 叙事核心 的命令它也不认领
 * “当前变量”由入口在 mvu_zod 处理器前后紧挨着登记的监听器提供（live()）。拿不到时（变量管理器调用、监听器意外没跑）只输出 叙事核心 那一块：
 *   这时主线的删除命令可能被本结构认领（效果同样是删掉，只是斗罗ZOD 这一条不重算派生字段），但绝不会把主线的改动原样认领走。
 */
const isPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

/** 登记给 registerMvuSchema 的整份结构。coreSchema 是本核心 叙事核心 那一块的 zod 结构 */
function coreRootSchema(z, core, coreSchema, live, isDestroyed) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = isPlainObj(now) ? now : {};
    if (typeof isDestroyed === 'function' && isDestroyed()) return { ...base };
    const c = isPlainObj(input) && isPlainObj(input.Hạt_nhân_tự_sự) ? input.Hạt_nhân_tự_sự : null;
    if (!c || c.Hạt_nhân !== core) return { ...base };
    // 这条命令没碰 叙事核心：原样交回，不认领。否则当前的 叙事核心 还没整理过时（旧存档少了后来加的字段、手改过变量），
    // 解析结果和它不一样，会把核心脚本先登记时轮到的主线命令也认领走，主线命令就丢了
    if (isPlainObj(now) && (c === now.Hạt_nhân_tự_sự || JSON.stringify(c) === JSON.stringify(now.Hạt_nhân_tự_sự))) return { ...base };
    const r = coreSchema.safeParse(c);
    // 解析不了（结构自己有 catch，正常到不了这里）就当这条命令没发生
    return r.success ? { ...base, Hạt_nhân_tự_sự: r.data } : { ...base };
  });
}

/** 一轮变量更新结束后的把关：核心不能被改走、删掉；结局写下后不能撤；本核心的那一块再整理一遍（补默认值、去掉数组里的空洞）。
 *  externalRepair=true 时放行玩家/故事神谕手动修档（不做撤回，仅按结构重算派生档位）。
 *  返回 null 表示不用动；否则返回 { value: 新的 叙事核心, note: 说明 } */
function guardCore(core, coreSchema, after, before, opts) {
  const externalRepair = !!(opts && opts.externalRepair);
  const was = isPlainObj(before) && isPlainObj(before.Hạt_nhân_tự_sự) && before.Hạt_nhân_tự_sự.Hạt_nhân === core;
  const cur = isPlainObj(after) && isPlainObj(after.Hạt_nhân_tự_sự) ? after.Hạt_nhân_tự_sự : null;
  const is = !!cur && cur.Hạt_nhân === core;
  if (!externalRepair && was && !is) return { value: JSON.parse(JSON.stringify(before.Hạt_nhân_tự_sự)), note: cur ? `Hạt nhân tự sự.Hạt nhân bị đổi thành “${cur.Hạt_nhân}”, đã thu hồi` : 'Hạt nhân tự sự bị xóa, đã thu hồi' };
  if (!is) return null;
  let clean = dropHoles(cur);
  const endedBefore = was && isEnded(before.Hạt_nhân_tự_sự.Kết_cục);
  if (!externalRepair && endedBefore && !isEnded(clean.Kết_cục)) clean = { ...clean, Kết_cục: JSON.parse(JSON.stringify(before.Hạt_nhân_tự_sự.Kết_cục)) };
  const r = coreSchema.safeParse(clean);
  if (!r.success) return (!externalRepair && was) ? { value: JSON.parse(JSON.stringify(before.Hạt_nhân_tự_sự)), note: 'Hạt nhân tự sự bị viết hỏng, đã thu hồi về trước lượt này' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

const isEnded = (x) => isPlainObj(x) && x.Đã_kết_thúc === true;

// ───────── 核心结构的小零件（zod 4）─────────
// 和斗罗ZOD 同一个原则：AI 写错类型时退回默认值，不让整轮更新失败；派生字段（档位等）AI 写了也会被重算。
const TIER = (table, v) => (table.find(([lo]) => v >= lo) || table[table.length - 1])[1]; // table 按下限从高到低排
/** 外界日期“斗罗历32648年08月01日”→ 326480801；认不出返回 null（斗罗历前的年份为负） */
function coreDateKey(text) {
  const m = __vnDate(String(text || '')).replace(/\s/gu, '').replace(/^斗罗历/u, '').match(/^(前)?(\d+)年(\d{1,2})月(\d{1,2})日/u);
  return m ? (m[1] ? -1 : 1) * (Number(m[2]) * 10000 + Number(m[3]) * 100 + Number(m[4])) : null;
}
/** 主角原作身份去掉括号注释和空白，便于对照名单 */
const coreWho = (hero) => String((hero && hero.Thân_phận_nguyên_tác) || '').replace(/[（(][^）)]*[）)]/gu, '').replace(/\s/gu, '');
/** 时代先后（斗3 与英雄传同期，算同一代）：跨部折算只在往后走时做，免得来回切换时反复折算 */
const CORE_ERA = Object.freeze({ 'Đấu La 1': 1, 'Đấu La 2': 2, 'Thần giới': 3, 'Đấu La 3': 4, 'Anh hùng truyện': 4, 'Đấu La 4': 5 });

function coreKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  /** 整数，越界夹到 [lo, hi]，认不出用默认值 */
  const int = (def, lo = 0, hi = 100) => pre((v) => { const n = toNum(v); return Number.isFinite(n) ? clampN(Math.round(n), lo, hi) : def; }, z.number());
  /** 字符串；max 给出时按字截断；空串退回默认值 */
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    if (!s) return def;
    return max && [...s].length > max * 3 ? [...s].slice(0, max * 3).join('') : s;
  }, z.string()).catch(def);
  const pick = (list, def) => pre((v) => (v == null || v === '' ? def : ((l, x) => l.includes(x) ? x : l.includes(x.replace(/ /gu, '_')) ? x.replace(/ /gu, '_') : l.includes(x.replace(/_/gu, ' ')) ? x.replace(/_/gu, ' ') : (l.find((y) => y.toLowerCase() === x.toLowerCase().replace(/_/gu, ' ') || y.toLowerCase() === x.toLowerCase().replace(/ /gu, '_')) || x))(list, String(v).trim())), z.enum(list)).catch(def);
  /** 定长列表：只留对象项，超出上限保留最新的 max 条；写成 {键: 项} 也认 */
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : isPlainObj(v) ? Object.values(v) : [];
    return a.filter(isPlainObj).slice(-max);
  }, z.array(z.object(shape)));
  /** 派生字段占位：先置空，finish 里重算（占位是为了固定键的先后） */
  const derived = () => pre(() => null, z.any());
  /** 结局：平时 null；显式设 已终结: false 清空结局（不再被旧死因锁回）；写成对象且有死因（或明写 已终结: true）才算数 */
  const ending = () => pre((v) => {
    if (!isPlainObj(v)) return null;
    if (v.Đã_kết_thúc === false || v.Đã_kết_thúc === 'false') return null;
    const said = v.Đã_kết_thúc === true || v.Đã_kết_thúc === 'true';
    return said || (v.Nguyên_nhân_chết != null && String(v.Nguyên_nhân_chết).trim()) ? { ...v, Đã_kết_thúc: true } : null;
  }, z.object({ Đã_kết_thúc: z.literal(true), Nguyên_nhân_chết: str(), Hung_thủ: str(), Ngày: str() }).nullable()).catch(null);
  /** 本核心那一块：核心 固定，其余按 shape；finish 算派生字段 */
  const block = (core, shape, finish) => pre((v) => (isPlainObj(v) ? v : {}), z.object({ Hạt_nhân: z.literal(core).catch(core), ...shape })).transform(finish);
  return { int, str, pick, list, derived, ending, block };
}

/** 删除命令被别的结构认领时，lodash 的 unset 会在数组里留下空洞；整理前先去掉 */
function dropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(dropHoles);
  if (isPlainObj(x)) { const o = {}; for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = dropHoles(v); return o; }
  return x;
}

/* 前尘回响·唯君忘川 —— 叙事核心变量结构
 * 字段与规则出处：源码/提示词/叙事核心/前尘回响/（设定.md、审查.md、变量更新规则.yaml）及 ADR 0023。
 * CORE_DEF.schema(z)：
 *   开局契约层：记忆截点、初代主角、传承态、重生规模、重生名单、前世总纲（不限字数）、未知隐情、前世因果（上限66条，纠葛不限字数）；
 *   局内动态层：回响、洞明、故人动向、前尘碎片、结局；回响档位、洞明档位由数值自动派生。
 * CORE_DEF.onUpdated(after, before)：
 *   1. 首轮落笔自动锚定 记忆截点（<当前部>终局）与 初代主角，按因果密度校准开局初始 回响；
 *   2. 开局契约不可变守卫：强制锁死玩家开局写入的 重生规模、重生名单、前世总纲、未知隐情 及 来源="开局设定" 的前世因果（零截断防篡改）；
 *      未知隐情=false 时严禁 AI 新增因果；未知隐情=true 时至多放行 2 条 来源="暗藏揭晓" 的因果；
 *   3. 主角失忆铁律守卫：当世本人状态下始终从 重生名单、前世因果、故人动向 中剔除当前主角（兼容原著名册别名）；
 *   4. 单轮幅度钳制：回响 ±40、洞明 ±30；
 *   5. 跨部推进与宗门换代：跨部时 回响 ×0.65 平滑折算并清理未跨代凡间故人；宗门换代为后世传人时置 传承态="故人传人"、回响折半保底 10、洞明置 0、前尘碎片清空。
 */
const CORE_DEF = (() => {
  const 回响档 = [[90, 'vực kiếp kề bên'], [70, 'vòng xoáy Tu La'], [45, 'tiền trần áp sát'], [20, 'bóng cũ thấp thoáng'], [0, 'Vong Xuyên gợn sóng']];
  const 洞明档 = [[90, 'nay ta cầm cờ'], [70, 'cách thế động minh'], [45, 'ghép tàn ảnh'], [20, 'chớm thấy bất thường'], [0, 'mơ hồ sơ kiến']];
  const 规模表 = ['chỉ định người', 'quần tượng trọng yếu', 'toàn bộ có tên'];
  const 传承表 = ['chính người đời này', 'truyền nhân cố nhân'];
  const 来源表 = ['thiết lập khởi đầu', 'ẩn tình hé lộ'];
  const Bảng_tư_thái = ['âm thầm hộ đạo', 'thăm dò tiếp cận', 'tranh đoạt cơ duyên', 'yêu hận đan xen', 'chấp niệm mất kiểm soát', 'cố ý đòi mạng'];
  const 暴露表 = ['chưa lộ sơ hở', 'lời lẽ bất thường', 'nửa tỏ tâm tư', 'đã lật bài'];
  const 进展表 = ['bất thường', 'dư hưởng', 'suy luận', 'thực chứng', 'phán đoán sai'];

  const MAX_ECHO_STEP = 40;
  const MAX_INSIGHT_STEP = 30;
  const MAX_HIDDEN_KARMA = 2;

  function toBool(v) {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return /^(true|1|是|开启|已开启|có|bật|đã bật|mở|đã mở)$/iu.test(v.trim());
    return false;
  }

  function cleanRoster(v) {
    const raw = Array.isArray(v)
      ? v
      : typeof v === 'string' && v.trim()
        ? v.split(/[、，,;；\n]+/u)
        : isPlainObj(v) ? Object.values(v) : [];
    const out = [];
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const nm = item.trim().slice(0, 30);
      if (nm && !out.includes(nm)) out.push(nm);
      if (out.length >= 120) break;
    }
    return out;
  }

  function heroIdentity(hero) {
    const canon = coreWho(hero);
    if (canon) return canon;
    return String((hero && hero.Họ_tên) || '').replace(/[（(][^）)]*[）)]/gu, '').replace(/\s/gu, '');
  }

  function samePerson(a, b, part) {
    if (typeof isSameCanonPerson === 'function') return isSameCanonPerson(a, b, part);
    const ca = String(a || '').trim(), cb = String(b || '').trim();
    return !!ca && ca === cb;
  }

  function existsInEra(name, part) {
    if (!name || !part || typeof pastEchoRosterFor !== 'function') return false;
    const list = pastEchoRosterFor(part);
    return list.some((it) => it && samePerson(it.名, name, part));
  }

  const 跨部折算 = (v) => Math.max(Math.round(v * 0.65), v >= 45 ? 20 : 10);
  const hasDynamicList = (o) => ['Động_hướng_cố_nhân', 'Mảnh_tiền_trần'].some((k) => Array.isArray(o[k]) && o[k].length > 0);

  return {
    schema(z) {
      const k = coreKit(z);
      const bool = () => z.preprocess(toBool, z.boolean()).catch(false);
      const roster = z.preprocess(cleanRoster, z.array(z.string())).catch([]);
      return k.block('Tiền Trần Hồi Hưởng', {
        Mốc_ký_ức: k.str('Đấu 1 · Chung cục', 20),
        Nhân_vật_chính_đời_đầu: k.str('', 30),
        Trạng_thái_truyền_thừa: k.pick(传承表, 'chính người đời này'),
        Quy_mô_trùng_sinh: k.pick(规模表, 'chỉ định người'),
        Danh_sách_trùng_sinh: roster,
        Tổng_cương_tiền_kiếp: k.str(''),
        Ẩn_tình_chưa_biết: bool(),
        Nhân_quả_tiền_kiếp: k.list({
          Nhân_vật: k.str('', 90),
          Tính_chất: k.str('khúc mắc kiếp cũ', 60),
          Khúc_mắc: k.str(''),
          Nguồn: k.pick(来源表, 'thiết lập khởi đầu'),
        }, 66),
        Hồi_hưởng: k.int(15), Mức_hồi_hưởng: k.derived(),
        Động_minh: k.int(0), Mức_động_minh: k.derived(),
        Động_hướng_cố_nhân: k.list({
          Nhân_vật: k.str('', 90),
          Chấp_niệm_tiền_kiếp: k.str('', 80),
          Mưu_đồ_kiếp_này: k.str(''),
          Tư_thái: k.pick(Bảng_tư_thái, 'thăm dò tiếp cận'),
          Độ_bại_lộ: k.pick(暴露表, 'chưa lộ sơ hở'),
        }, 8),
        Mảnh_tiền_trần: k.list({
          Tiêu_đề: k.str('', 36),
          Nguồn: k.str('', 30),
          Tiến_triển: k.pick(进展表, 'bất thường'),
          Tóm_lược: k.str(''),
        }, 10),
        Kết_cục: k.ending(),
      }, (c) => ({
        ...c,
        Mức_hồi_hưởng: TIER(回响档, c.Hồi_hưởng),
        Mức_động_minh: TIER(洞明档, c.Động_minh),
      }));
    },

    onUpdated(after, before) {
      const c = after.Hạt_nhân_tự_sự;
      const prev = before && before.Hạt_nhân_tự_sự && before.Hạt_nhân_tự_sự.Hạt_nhân === 'Tiền Trần Hồi Hưởng' ? before.Hạt_nhân_tự_sự : null;
      const t = after.Thời_không || {};
      const part = t.Bộ_hiện_tại || 'Đấu La 1';
      const who = heroIdentity(after.Nhân_vật_chính);

      if (!prev) {
        if (t.Bộ_hiện_tại && (!c.Mốc_ký_ức || c.Mốc_ký_ức === 'Đấu 1 · Chung cục')) c.Mốc_ký_ức = `${t.Bộ_hiện_tại}终局`;
        if (!c.Nhân_vật_chính_đời_đầu && who) c.Nhân_vật_chính_đời_đầu = who;
        c.Nhân_quả_tiền_kiếp = (Array.isArray(c.Nhân_quả_tiền_kiếp) ? c.Nhân_quả_tiền_kiếp : []).filter((x) => x && x.Nhân_vật && x.Khúc_mắc);
      } else {
        // 1. 开局契约不可变守卫：玩家开局设定的规模、名单、总纲、盲盒开关与“开局设定”因果严禁 AI 删改或截断
        if (prev.Mốc_ký_ức) c.Mốc_ký_ức = prev.Mốc_ký_ức;
        if (prev.Nhân_vật_chính_đời_đầu) c.Nhân_vật_chính_đời_đầu = prev.Nhân_vật_chính_đời_đầu;
        if (规模表.includes(prev.Quy_mô_trùng_sinh)) c.Quy_mô_trùng_sinh = prev.Quy_mô_trùng_sinh;
        if (typeof prev.Ẩn_tình_chưa_biết === 'boolean') c.Ẩn_tình_chưa_biết = prev.Ẩn_tình_chưa_biết;
        if (typeof prev.Tổng_cương_tiền_kiếp === 'string') c.Tổng_cương_tiền_kiếp = prev.Tổng_cương_tiền_kiếp;
        if (Array.isArray(prev.Danh_sách_trùng_sinh)) c.Danh_sách_trùng_sinh = prev.Danh_sách_trùng_sinh.slice();

        if (Array.isArray(prev.Nhân_quả_tiền_kiếp)) {
          const prevAll = prev.Nhân_quả_tiền_kiếp;
          const locked = prevAll.filter((x) => x && x.Nhân_vật && x.Khúc_mắc && x.Nguồn !== 'ẩn tình hé lộ').map((x) => ({
            Nhân_vật: x.Nhân_vật,
            Tính_chất: x.Tính_chất || 'khúc mắc kiếp cũ',
            Khúc_mắc: x.Khúc_mắc,
            Nguồn: 'thiết lập khởi đầu',
          }));

          if (!c.Ẩn_tình_chưa_biết) {
            c.Nhân_quả_tiền_kiếp = locked;
          } else {
            const prevHidden = prevAll.filter((x) => x && x.Nhân_vật && x.Khúc_mắc && x.Nguồn === 'ẩn tình hé lộ');
            const curIncoming = (Array.isArray(c.Nhân_quả_tiền_kiếp) ? c.Nhân_quả_tiền_kiếp : []).filter((x) => x && x.Nhân_vật && x.Khúc_mắc);
            const isLockedRow = (x) => locked.some((L) => L.Nhân_vật === x.Nhân_vật && L.Khúc_mắc === x.Khúc_mắc);
            const hiddenMap = new Map();
            for (const h of prevHidden) hiddenMap.set(h.Nhân_vật, { Nhân_vật: h.Nhân_vật, Tính_chất: h.Tính_chất || 'khúc mắc kiếp cũ', Khúc_mắc: h.Khúc_mắc, Nguồn: 'ẩn tình hé lộ' });
            for (const item of curIncoming) {
              if (isLockedRow(item)) continue;
              if (locked.some((L) => samePerson(L.Nhân_vật, item.Nhân_vật, part) && L.Khúc_mắc === item.Khúc_mắc)) continue;
              if (hiddenMap.has(item.Nhân_vật) || hiddenMap.size < MAX_HIDDEN_KARMA) {
                hiddenMap.set(item.Nhân_vật, { Nhân_vật: item.Nhân_vật, Tính_chất: item.Tính_chất || 'khúc mắc kiếp cũ', Khúc_mắc: item.Khúc_mắc, Nguồn: 'ẩn tình hé lộ' });
              }
            }
            c.Nhân_quả_tiền_kiếp = locked.concat([...hiddenMap.values()].slice(0, MAX_HIDDEN_KARMA));
          }
        }
      }

      // 2. 宗门换代识别（传承记录代数递增，或已处于故人传人态）
      const prevGen = (before && before.Tông_môn && before.Tông_môn.Ghi_chép_truyền_thừa && before.Tông_môn.Ghi_chép_truyền_thừa.Số_đời) || 1;
      const curGen = (after.Tông_môn && after.Tông_môn.Ghi_chép_truyền_thừa && after.Tông_môn.Ghi_chép_truyền_thừa.Số_đời) || 1;
      const heired = !!(prev && curGen > prevGen);
      if ((prev && prev.Trạng_thái_truyền_thừa === 'truyền nhân cố nhân') || heired) {
        c.Trạng_thái_truyền_thừa = 'truyền nhân cố nhân';
      }

      // 3. 主角本人无一周目记忆铁律：当世本人状态下始终剔除主角自己
      const anchorPart = String(c.Mốc_ký_ức || '').replace(/终局$/u, '') || part;
      if (c.Trạng_thái_truyền_thừa === 'chính người đời này' && who) {
        c.Danh_sách_trùng_sinh = (Array.isArray(c.Danh_sách_trùng_sinh) ? c.Danh_sách_trùng_sinh : []).filter((n) => !samePerson(n, who, anchorPart));
        c.Nhân_quả_tiền_kiếp = (Array.isArray(c.Nhân_quả_tiền_kiếp) ? c.Nhân_quả_tiền_kiếp : []).filter((x) => x && !samePerson(x.Nhân_vật, who, anchorPart));
        c.Động_hướng_cố_nhân = (Array.isArray(c.Động_hướng_cố_nhân) ? c.Động_hướng_cố_nhân : []).filter((x) => x && !samePerson(x.Nhân_vật, who, part));
      }

      // 4. 数值校准、单轮钳制与换代/跨部折算
      const isReset = prev && hasDynamicList(prev) && !hasDynamicList(c) && !heired;
      const isPartialFixture = prev && !('Quy_mô_trùng_sinh' in prev) && !(typeof prev.Hồi_hưởng === 'number' && typeof prev.Động_minh === 'number') && hasDynamicList(prev);

      if (heired) {
        const baseEcho = typeof prev.Hồi_hưởng === 'number' ? prev.Hồi_hưởng : c.Hồi_hưởng;
        c.Hồi_hưởng = Math.max(10, Math.round(baseEcho * 0.5));
        c.Động_minh = 0;
        c.Mảnh_tiền_trần = [];
      } else if (prev && !isReset && !isPartialFixture) {
        if (typeof prev.Hồi_hưởng === 'number') {
          c.Hồi_hưởng = Math.min(prev.Hồi_hưởng + MAX_ECHO_STEP, Math.max(prev.Hồi_hưởng - MAX_ECHO_STEP, c.Hồi_hưởng));
        }
        if (typeof prev.Động_minh === 'number') {
          c.Động_minh = Math.min(prev.Động_minh + MAX_INSIGHT_STEP, Math.max(prev.Động_minh - MAX_INSIGHT_STEP, c.Động_minh));
        }
      } else if (!prev && c.Hồi_hưởng === 15 && c.Động_minh === 0) {
        if (c.Nhân_quả_tiền_kiếp.length >= 3 || (c.Quy_mô_trùng_sinh === 'toàn bộ có tên' && c.Nhân_quả_tiền_kiếp.length >= 1)) {
          c.Hồi_hưởng = 25;
        } else if (c.Nhân_quả_tiền_kiếp.length >= 1 || c.Quy_mô_trùng_sinh !== 'chỉ định người') {
          c.Hồi_hưởng = 20;
        }
      }

      const from = before && before.Thời_không && CORE_ERA[before.Thời_không.Bộ_hiện_tại];
      const to = t && CORE_ERA[t.Bộ_hiện_tại];
      if (prev && from && to && to > from) {
        if (!heired) c.Hồi_hưởng = 跨部折算(c.Hồi_hưởng);
        c.Động_hướng_cố_nhân = (Array.isArray(c.Động_hướng_cố_nhân) ? c.Động_hướng_cố_nhân : []).filter(
          (g) => g && (g.Độ_bại_lộ === 'đã lật bài' || existsInEra(g.Nhân_vật, t.Bộ_hiện_tại) || /神|龙王|凶兽|银龙|帝天|[Tt]hần|[Ll]ong [Vv]ương|[Hh]ung [Tt]hú|[Nn]gân [Ll]ong|[Đđ]ế [Tt]hiên/u.test(`${g.Nhân_vật}${g.Mưu_đồ_kiếp_này}`))
        );
      }
    },
  };
})();

const CORE_PAGE = "/* 叙事核心 · 主页面代码的共用部分\n * 页面文件都只定义工厂函数，样稿页（样稿/叙事核心样稿.html）能直接用 <script> 加载同一份代码：\n *   DLC_SHARED(CORE, INFO) → 共用工具；DLC_PAGE_<核心>(CORE, INFO, U) → { css, blocks, bar, apply? }\n * build.py 把 本文件 + 页面/<核心>.js 拼起来，末尾加一句 return DLC_PAGE_<核心>(CORE, INFO, DLC_SHARED(CORE, INFO))，\n * 整段由核心脚本在主页面里用 new Function('CORE', 'INFO', 代码) 执行：函数都属于主页面，核心脚本的 iframe 关掉以后正文和状态栏照样能调。\n *   blocks 登记进 window.__DL_PROSE_BLOCKS__：{ 标签: { render(段, 工具) } }。段 = { tag, inner, closed }；\n *          工具有 h / sv（建节点）、sub(文字)（把块里的正文照常画成节点）、env（env.stat 是这一层的变量）、playAt()（入场动画已播几秒，不该播为 null）。\n *          块的外层由正文容器带 data-dlp-motion（full / reduced / off）和 data-dlp-surface（浅色聊天背景时为 light）。\n *   bar    登记进 window.__DL_BAR_EXT__：{ tab, when(数据), page(数据, 工具), dock(数据, 工具), iconPath }；工具里 motion 为 full / reduced / off。\n *   apply(最新变量 | null, 主页面 document)：可选，随最新变量改主页面上的全局状态；撤下时传 null。\n */\nfunction DLC_SHARED(CORE, INFO) {\n  const coreOf = (st) => (st && st.Hạt_nhân_tự_sự && typeof st.Hạt_nhân_tự_sự === 'object' ? st.Hạt_nhân_tự_sự : null);\n  const mine = (st) => { const c = coreOf(st); return !!c && c.Hạt_nhân === CORE; };\n  const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);\n  const tierOf = (table, v) => { for (let i = 0; i < table.length; i += 1) if (v >= table[i][0]) return { i: table.length - 1 - i, name: table[i][1] }; return { i: 0, name: table[table.length - 1][1] }; };\n\n  /** 块里的内容拆成三样：开头的“键｜值”抬头行、行内小标签（<对策>…</对策> 这类，按名字收集）、剩下的正文 */\n  const META = /^[ \\t]*(视角|来源|主角|台词|死因|下手|所斩|类型|代价|所得|神祇|发布者|场面|内容|期限|奖励|惩罚|状态|赏赐|落点|人物|表面|图谋|筹码|利弊|姿态|主谋|目标|面具|对象|标题|本源|违和|判定|代号|职能|前世残影|今生执念|破绽|前世旧账|今生之举|改写|[Gg]óc[ _]nhìn|[Nn]guồn|[Nn]hân[ _]vật[ _]chính|[Ll]ời[ _]thoại|[Nn]guyên[ _]nhân[ _]chết|[Hh]ung[ _]thủ|[Vv]ật[ _]đã[ _]chém|[Đđ]ã[ _]chém|[Ll]oại|[Cc]ái[ _]giá|[Tt]hu[ _]hoạch|[Tt]hần[ _]linh|[Nn]gười[ _]ban|[Kk]hung[ _]cảnh|[Cc]ảnh|[Nn]ội[ _]dung|[Tt]hời[ _]hạn|[Kk]ỳ[ _]hạn|[Pp]hần[ _]thưởng|[Tt]rừng[ _]phạt|[Tt]rạng[ _]thái|[Bb]an[ _]thưởng|[Đđ]iểm[ _]rơi|[Nn]hân[ _]vật|[Bb]ề[ _]mặt|[Mm]ưu[ _]đồ|[Ll]ợi[ _]thế|[Ll]ợi[ _]hại|[Tt]ư[ _]thái|[Cc]hủ[ _]mưu|[Mm]ục[ _]tiêu|[Mm]ặt[ _]nạ|[Đđ]ối[ _]tượng|[Tt]iêu[ _]đề|[Bb]ản[ _]nguyên|[Bb]ất[ _]thường|[Pp]hán[ _]định|[Mm]ật[ _]danh|[Cc]hức[ _]năng|[Tt]àn[ _]ảnh[ _]tiền[ _]kiếp|[Cc]hấp[ _]niệm[ _]kiếp[ _]này|[Ss]ơ[ _]hở|[Nn]ợ[ _]cũ[ _]tiền[ _]kiếp|[Hh]ành[ _]động[ _]kiếp[ _]này|[Cc]ải[ _]biên)[ \\t]*[｜|:：][ \\t]*(.*)$/u;\n  const __META_L = [[String.fromCharCode(0x89c6, 0x89d2), 'góc nhìn', String.fromCharCode(0x89c6, 0x89d2)], [String.fromCharCode(0x6765, 0x6e90), 'nguồn', 'Nguồn'], [String.fromCharCode(0x4e3b, 0x89d2), 'nhân vật chính', 'Nhân_vật_chính'], [String.fromCharCode(0x53f0, 0x8bcd), 'lời thoại', 'Lời_thoại'], [String.fromCharCode(0x6b7b, 0x56e0), 'nguyên nhân chết', 'Nguyên_nhân_chết'], [String.fromCharCode(0x4e0b, 0x624b), 'hung thủ', 'Hung_thủ'], [String.fromCharCode(0x6240, 0x65a9), 'đã chém', String.fromCharCode(0x6240, 0x65a9)], [String.fromCharCode(0x6240, 0x65a9), 'vật đã chém', String.fromCharCode(0x6240, 0x65a9)], [String.fromCharCode(0x7c7b, 0x578b), 'loại', 'Loại'], [String.fromCharCode(0x4ee3, 0x4ef7), 'cái giá', 'Cái_giá'], [String.fromCharCode(0x6240, 0x5f97), 'thu hoạch', 'Thu_hoạch'], [String.fromCharCode(0x795e, 0x7947), 'thần linh', 'Thần_linh'], [String.fromCharCode(0x53d1, 0x5e03, 0x8005), 'người ban', String.fromCharCode(0x53d1, 0x5e03, 0x8005)], [String.fromCharCode(0x573a, 0x9762), 'cảnh', String.fromCharCode(0x573a, 0x9762)], [String.fromCharCode(0x573a, 0x9762), 'khung cảnh', String.fromCharCode(0x573a, 0x9762)], [String.fromCharCode(0x5185, 0x5bb9), 'nội dung', 'Nội_dung'], [String.fromCharCode(0x671f, 0x9650), 'kỳ hạn', 'Kỳ_hạn'], [String.fromCharCode(0x671f, 0x9650), 'thời hạn', 'Kỳ_hạn'], [String.fromCharCode(0x5956, 0x52b1), 'phần thưởng', 'Phần_thưởng'], [String.fromCharCode(0x60e9, 0x7f5a), 'trừng phạt', 'Trừng_phạt'], [String.fromCharCode(0x72b6, 0x6001), 'trạng thái', 'Trạng_thái'], [String.fromCharCode(0x8d4f, 0x8d50), 'ban thưởng', 'Ban_thưởng'], [String.fromCharCode(0x843d, 0x70b9), 'điểm rơi', 'Điểm_rơi'], [String.fromCharCode(0x4eba, 0x7269), 'nhân vật', 'Nhân_vật'], [String.fromCharCode(0x8868, 0x9762), 'bề mặt', 'Bề_mặt'], [String.fromCharCode(0x56fe, 0x8c0b), 'mưu đồ', 'Mưu_đồ'], [String.fromCharCode(0x7b79, 0x7801), 'lợi thế', 'Lợi_thế'], [String.fromCharCode(0x5229, 0x5f0a), 'lợi hại', String.fromCharCode(0x5229, 0x5f0a)], [String.fromCharCode(0x59ff, 0x6001), 'tư thái', 'Tư_thái'], [String.fromCharCode(0x4e3b, 0x8c0b), 'chủ mưu', 'Chủ_mưu'], [String.fromCharCode(0x76ee, 0x6807), 'mục tiêu', 'Mục_tiêu'], [String.fromCharCode(0x9762, 0x5177), 'mặt nạ', 'Mặt_nạ'], [String.fromCharCode(0x5bf9, 0x8c61), 'đối tượng', 'Đối_tượng'], [String.fromCharCode(0x6807, 0x9898), 'tiêu đề', 'Tiêu_đề'], [String.fromCharCode(0x672c, 0x6e90), 'bản nguyên', 'Bản_nguyên'], [String.fromCharCode(0x8fdd, 0x548c), 'bất thường', String.fromCharCode(0x8fdd, 0x548c)], [String.fromCharCode(0x5224, 0x5b9a), 'phán định', 'Phán_định'], [String.fromCharCode(0x4ee3, 0x53f7), 'mật danh', 'Mật_danh'], [String.fromCharCode(0x804c, 0x80fd), 'chức năng', 'Chức_năng'], [String.fromCharCode(0x524d, 0x4e16, 0x6b8b, 0x5f71), 'tàn ảnh tiền kiếp', String.fromCharCode(0x524d, 0x4e16, 0x6b8b, 0x5f71)], [String.fromCharCode(0x4eca, 0x751f, 0x6267, 0x5ff5), 'chấp niệm kiếp này', String.fromCharCode(0x4eca, 0x751f, 0x6267, 0x5ff5)], [String.fromCharCode(0x7834, 0x7efd), 'sơ hở', String.fromCharCode(0x7834, 0x7efd)], [String.fromCharCode(0x524d, 0x4e16, 0x65e7, 0x8d26), 'nợ cũ tiền kiếp', String.fromCharCode(0x524d, 0x4e16, 0x65e7, 0x8d26)], [String.fromCharCode(0x4eca, 0x751f, 0x4e4b, 0x4e3e), 'hành động kiếp này', String.fromCharCode(0x4eca, 0x751f, 0x4e4b, 0x4e3e)], [String.fromCharCode(0x6539, 0x5199), 'cải biên', String.fromCharCode(0x6539, 0x5199)]];\n  const __metaKey = (s) => { const t = String(s).trim(), l = t.replace(/_/gu, ' ').toLowerCase(); for (const [zh, vi, out] of __META_L) if (t === zh || l === vi) return out; return t; };\n  function parseBlock(inner, inlineTags) {\n    const meta = {}, tags = {};\n    let text = String(inner == null ? '' : inner);\n    for (const t of inlineTags || []) {\n      tags[t] = [];\n      text = text.replace(new RegExp(`<${t}>([\\\\s\\\\S]*?)(?:</${t}>|$)`, 'gu'), (_, x) => { tags[t].push(x.trim()); return ''; });\n    }\n    const lines = text.replace(/^\\n+/u, '').split('\\n');\n    while (lines.length) {\n      const m = META.exec(lines[0]);\n      if (m) m[1] = __metaKey(m[1]);\n      if (!m) { if (!lines[0].trim()) { lines.shift(); continue; } break; }\n      if (!(m[1] in meta)) meta[m[1]] = m[2].trim();\n      lines.shift();\n    }\n    return { meta, tags, body: lines.join('\\n').trim() };\n  }\n  /** 入场动画：正文给了“已播几秒”就带 data-play 和负的延迟，重画时接着播，不从头再来 */\n  function play(kit) {\n    const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n    return t == null ? {} : { 'data-play': true, style: { '--dlc-t': `-${t.toFixed(2)}s` } };\n  }\n  const part = (st) => (st && st.Thời_không && st.Thời_không.Bộ_hiện_tại) || null;\n  const date = (st) => String((st && st.Thời_không && st.Thời_không.Ngày_thế_giới) || '').replace(/^斗罗历/u, '');\n  /** 结局块的通用拆法 */\n  const endingOf = (inner) => parseBlock(inner, []);\n  /** 只认结局对象里真写下的 */\n  const ended = (c) => !!(c && c.Kết_cục && c.Kết_cục.Đã_kết_thúc === true);\n\n  return { CORE, INFO, coreOf, mine, num, clamp, list, tierOf, parseBlock, play, part, date, endingOf, ended };\n}\n\n/* 前尘回响·唯君忘川 · 主页面代码（忘川彼岸 × 碎镜月华）\n * 美学体系：「青冥忘川水波 × 银白碎镜叠影 × 朱砂红线宿缘结」\n *   忘川青黛 #09111B/#101C2C/#17283D 为镜渊底，碎镜月华 #DCEAF9/#9AB6D3 为清辉，\n *   忘川幽青 #43D6C8/#A4FFF5 为灵波，朱砂宿缘红线 #EB4F6A/#FFA6B6 为前世血契，彼岸金烬 #E8B968/#FFE6B3 为余温。\n * 正文：<回响>：忘川碎镜双影屏，中央悬浮裂纹月镜与朱砂同心残结，左右映照「前世残影」与「今生执念」，底部点亮局内可察的「破绽」线索条；\n *       <宿缘>：隔世命轨偏转盘，旧世银弧与今生青绯新轨在朱砂宿缘结处分道扬镳，列明前世旧账、今生之举、改写与主线落点；\n *       <结局>：debt 血债今偿（绯刃贯裂月镜沉入忘川暗流）；cage 折翼囚笼（重重银绯禁制合拢成笼锁死孤镜）。\n * 状态栏：页签“前尘回响”（忘川碎镜轮回盘 SVG、回响·洞明双轴刻度、开局前世契约卷［零截断完整展示］、故人动向笺、前尘碎片录）；\n *         底栏微型碎镜红结 SVG + 回响·洞明。\n * apply：回响 ≥ 70 或故人有人“执念失控 / 蓄意索命” → <html data-dlc-echo=\"1\">，回响 ≥ 90 → \"2\"；终结/换核/撤下时移除。\n */\nfunction DLC_PAGE_前尘回响(CORE, INFO, U) {\n  const 回响档 = [[90, 'vực kiếp kề bên'], [70, 'vòng xoáy Tu La'], [45, 'tiền trần áp sát'], [20, 'bóng cũ thấp thoáng'], [0, 'Vong Xuyên gợn sóng']];\n  const 洞明档 = [[90, 'nay ta cầm cờ'], [70, 'cách thế động minh'], [45, 'ghép tàn ảnh'], [20, 'chớm thấy bất thường'], [0, 'mơ hồ sơ kiến']];\n\n  const POSE = {\n    'âm thầm hộ đạo': { k: 'guard', c: '#43D6C8', c2: '#A4FFF5', bg: 'rgba(67,214,200,.16)', tag: 'Ẩn Lân hộ đạo' },\n    'thăm dò tiếp cận': { k: 'probe', c: '#8BB8F0', c2: '#D8EAFF', bg: 'rgba(139,184,240,.16)', tag: 'Cách sương thăm dò' },\n    'tranh đoạt cơ duyên': { k: 'seize', c: '#E8B968', c2: '#FFE6B3', bg: 'rgba(232,185,104,.16)', tag: 'Giành đà đoạt thế' },\n    'yêu hận đan xen': { k: 'tangle', c: '#C688FF', c2: '#EBD4FF', bg: 'rgba(198,136,255,.18)', tag: 'Ân oán khó gỡ' },\n    'chấp niệm mất kiểm soát': { k: 'mania', c: '#EB4F6A', c2: '#FFA6B6', bg: 'rgba(235,79,106,.22)', tag: 'Điên chấp giam cầm' },\n    'cố ý đòi mạng': { k: 'kill', c: '#FF385C', c2: '#FFC2CE', bg: 'rgba(255,56,92,.25)', tag: 'Nợ máu đòi mạng' },\n  };\n  const poseOf = (s) => POSE[s] || POSE['thăm dò tiếp cận'];\n\n  const EXPOSE = {\n    'chưa lộ sơ hở': { k: 'hid', txt: 'chưa lộ sơ hở', c: '#7E98B5' },\n    'lời lẽ bất thường': { k: 'odd', txt: 'lời lẽ bất thường', c: '#E8B968' },\n    'nửa tỏ tâm tư': { k: 'half', txt: 'nửa tỏ tâm tư', c: '#43D6C8' },\n    'đã lật bài': { k: 'open', txt: 'đã lật bài', c: '#FFA6B6' },\n  };\n  const exposeOf = (s) => EXPOSE[s] || EXPOSE['chưa lộ sơ hở'];\n\n  const STEP = {\n    'bất thường': { k: 'odd', txt: 'bất thường', c: '#8BB8F0', c2: '#D8EAFF' },\n    'dư hưởng': { k: 'echo', txt: 'dư hưởng', c: '#C688FF', c2: '#EBD4FF' },\n    'suy luận': { k: 'infer', txt: 'suy luận', c: '#E8B968', c2: '#FFE6B3' },\n    'thực chứng': { k: 'proof', txt: 'thực chứng', c: '#43D6C8', c2: '#A4FFF5' },\n    'phán đoán sai': { k: 'err', txt: 'phán đoán sai', c: '#EB4F6A', c2: '#FFA6B6' },\n  };\n  const stepOf = (s) => STEP[s] || STEP['bất thường'];\n\n  let _uid = 0;\n  const uid = (tag) => `qcc-${tag}-${++_uid}`;\n  const hash = (s) => { let x = 23; for (const ch of String(s || '')) x = (x * 43 + ch.codePointAt(0)) >>> 0; return x || 1; };\n\n  function withPlay(kit, attrs) {\n    const pl = U.play(kit);\n    return { ...attrs, ...pl, style: { ...(attrs.style || {}), ...(pl.style || {}) } };\n  }\n\n  /** 双保险解析 <回响> / <宿缘> / <结局> 抬头键 */\n  const ECHO_META = /^[ \\t]*(人物|前世残影|今生执念|破绽|前世旧账|今生之举|改写|落点|死因|下手)[ \\t]*[｜|][ \\t]*(.*)$/u;\n  function parseEcho(inner) {\n    const b = U.parseBlock(inner, []);\n    if (!b.body) return b;\n    const lines = b.body.split('\\n');\n    while (lines.length) {\n      const m = ECHO_META.exec(lines[0]);\n      if (!m) { if (!lines[0].trim()) { lines.shift(); continue; } break; }\n      if (!(m[1] in b.meta)) b.meta[m[1]] = m[2].trim();\n      lines.shift();\n    }\n    b.body = lines.join('\\n').trim();\n    return b;\n  }\n\n  function corners(h) {\n    return ['tl', 'tr', 'bl', 'br'].map((k) => h('i', { class: 'dlc-qc-corner ' + k, 'aria-hidden': 'true' }));\n  }\n\n  /** 人物碎镜红结印章 SVG */\n  function mirrorCrest(sv, name, pose, cls) {\n    const rot = (hash(name || '故人') % 12) * 30;\n    return sv('svg', {\n      class: 'dlc-qc-crest' + (cls ? ' ' + cls : ''),\n      viewBox: '-18 -18 36 36',\n      'aria-hidden': 'true',\n      style: { '--pc': pose.c, '--pc2': pose.c2 },\n    },\n      sv('circle', { class: 'qcc-cr-ring', cx: 0, cy: 0, r: 15.5 }),\n      sv('g', { transform: `rotate(${rot})` },\n        sv('polygon', { class: 'qcc-cr-shard a', points: '0,-13 8,-3 2,4 -6,-4' }),\n        sv('polygon', { class: 'qcc-cr-shard b', points: '3,5 12,1 6,12 -3,10' }),\n        sv('polygon', { class: 'qcc-cr-shard c', points: '-7,-2 -2,7 -11,8 -13,-4' })),\n      sv('path', { class: 'qcc-cr-knot', d: 'M-6 0 C-2 -5 2 5 6 0 C2 -5 -2 5 -6 0 Z' }),\n      sv('circle', { class: 'qcc-cr-dot', cx: 0, cy: 0, r: 2 }));\n  }\n\n  /** 中央碎镜月华与朱砂红线中枢 SVG（<回响> 用） */\n  function mirrorCenterSvg(sv, pose) {\n    const gId = uid('mir');\n    return sv('svg', { class: 'dlc-qc-mirror-svg', viewBox: '-56 -48 112 96', 'aria-hidden': 'true' },\n      sv('defs', null,\n        sv('radialGradient', { id: gId, cx: '50%', cy: '50%', r: '55%' },\n          sv('stop', { offset: '0%', 'stop-color': pose.c2, 'stop-opacity': '.42' }),\n          sv('stop', { offset: '62%', 'stop-color': '#43D6C8', 'stop-opacity': '.14' }),\n          sv('stop', { offset: '100%', 'stop-color': '#09111B', 'stop-opacity': '0' }))),\n      sv('circle', { cx: 0, cy: 0, r: 44, fill: `url(#${gId})` }),\n      sv('ellipse', { class: 'qcc-m-rip r1', cx: 0, cy: 32, rx: 38, ry: 7 }),\n      sv('ellipse', { class: 'qcc-m-rip r2', cx: 0, cy: 32, rx: 24, ry: 4.2 }),\n      sv('g', { class: 'qcc-m-orbit' },\n        sv('circle', { class: 'qcc-m-halo', cx: 0, cy: -2, r: 30 })),\n      sv('g', { class: 'qcc-m-shards' },\n        sv('polygon', { class: 'qcc-ms s1', points: '-2,-31 19,-18 6,-3 -11,-12' }),\n        sv('polygon', { class: 'qcc-ms s2', points: '-14,-10 4,-1 -4,19 -23,6' }),\n        sv('polygon', { class: 'qcc-ms s3', points: '8,-1 25,-8 20,14 2,21' }),\n        sv('polygon', { class: 'qcc-ms s4', points: '-22,-16 -6,-28 -12,-12 -25,-4' })),\n      sv('path', { class: 'qcc-m-thread', d: 'M-44 -6 C-22 -22 -10 12 0 -2 C10 -16 24 16 44 -4' }),\n      sv('circle', { class: 'qcc-m-core', cx: 0, cy: -2, r: 3.6 }));\n  }\n\n  // ───────── 正文块 1：<回响>（隔世闪回与今生心澜） ─────────\n  function echoBlock(seg, kit) {\n    const { h, sv, sub, env } = kit;\n    const b = parseEcho(seg.inner);\n    const who = b.meta.Nhân_vật || 'Cố nhân';\n    const past = b.meta.前世残影 || '';\n    const vow = b.meta.今生执念 || '';\n    const flaw = b.meta.破绽 || '';\n    const c = U.coreOf(env && env.stat) || {};\n    const hit = U.list(c.Động_hướng_cố_nhân).find((x) => x.Nhân_vật && (x.Nhân_vật === who || who.includes(x.Nhân_vật) || x.Nhân_vật.includes(who)));\n    const pose = poseOf(hit && hit.Tư_thái);\n\n    return h('aside', withPlay(kit, {\n      class: 'dlc-qc dlc-qc-echo',\n      'data-pose': pose.k,\n      'data-writing': !seg.closed ? '1' : null,\n      style: { '--pc': pose.c, '--pc2': pose.c2, '--pbg': pose.bg },\n    }),\n      ...corners(h),\n      h('header', { class: 'dlc-qc-hd' },\n        h('div', { class: 'dlc-qc-mhd' },\n          mirrorCrest(sv, who, pose),\n          h('div', { class: 'dlc-qc-title' },\n            h('span', { class: 'dlc-qc-kicker', text: 'Tiền Trần Hồi Hưởng · Tâm lan cách đời (nhân vật chính chưa hay)' }),\n            h('strong', { class: 'dlc-qc-who', text: who })),\n          h('em', { class: 'dlc-qc-badge', text: (hit && hit.Tư_thái) || pose.tag }))),\n      (past || vow) ? h('div', { class: 'dlc-qc-triptych' },\n        h('div', { class: 'dlc-qc-wing past' },\n          h('span', { class: 'dlc-qc-wk', text: 'Tuần mục một · Tàn ảnh tiền kiếp' }),\n          h('p', { text: past || 'Tiền trần sương nặng, bóng cũ chưa hiện' })),\n        h('div', { class: 'dlc-qc-center' }, mirrorCenterSvg(sv, pose)),\n        h('div', { class: 'dlc-qc-wing now' },\n          h('span', { class: 'dlc-qc-wk', text: 'Tuần mục hai · Chấp niệm kiếp này' }),\n          h('p', { text: vow || 'Thu liễm khí tức dõi nhìn, thầm mưu tính' }))) : null,\n      flaw ? h('div', { class: 'dlc-qc-flaw' },\n        h('i', { text: 'Sơ hở trong cục' }),\n        h('span', { text: flaw })) : null,\n      b.body ? h('div', { class: 'dlc-qc-body' }, sub(b.body)) : null);\n  }\n\n  // ───────── 正文块 2：<宿缘>（先知改命 / 馈赠夺取 / 隔世摊牌） ─────────\n  function karmaBlock(seg, kit) {\n    const { h, sv, sub } = kit;\n    const b = parseEcho(seg.inner);\n    const who = b.meta.Nhân_vật || 'Cố nhân trùng sinh';\n    const debt = b.meta[String.fromCharCode(0x524d, 0x4e16, 0x65e7, 0x8d26)] || '';\n    const act = b.meta[String.fromCharCode(0x4eca, 0x751f, 0x4e4b, 0x4e3e)] || '';\n    const shift = b.meta.改写 || '';\n    const land = b.meta.Điểm_rơi || '';\n\n    return h('aside', withPlay(kit, {\n      class: 'dlc-qc dlc-qc-karma',\n      'data-writing': !seg.closed ? '1' : null,\n    }),\n      ...corners(h),\n      h('header', { class: 'dlc-qc-khd' },\n        sv('svg', { class: 'dlc-qc-knot-svg', viewBox: '0 0 120 34', 'aria-hidden': 'true' },\n          sv('path', { class: 'old-arc', d: 'M6 25 Q44 24 58 17 T114 8' }),\n          sv('path', { class: 'new-arc', d: 'M6 25 Q44 24 58 17 Q82 12 114 26' }),\n          sv('circle', { class: 'knot-pt', cx: 58, cy: 17, r: 4.2 }),\n          sv('circle', { class: 'knot-halo', cx: 58, cy: 17, r: 8.5 })),\n        h('div', { class: 'dlc-qc-ktitle' },\n          h('span', { class: 'dlc-qc-kicker', text: 'Túc duyên hạ cờ · Mệnh quỹ lệch hướng' }),\n          h('strong', { class: 'dlc-qc-who', text: who })),\n        h('em', { class: 'dlc-qc-kseal', text: 'Đối sổ nhân quả' })),\n      h('div', { class: 'dlc-qc-ledger' },\n        debt ? h('div', { class: 'dlc-qc-row' }, h('i', { class: 'k1', text: 'Nợ cũ tiền kiếp' }), h('span', { text: debt })) : null,\n        act ? h('div', { class: 'dlc-qc-row' }, h('i', { class: 'k2', text: 'Hành động kiếp này' }), h('span', { text: act })) : null,\n        shift ? h('div', { class: 'dlc-qc-row' }, h('i', { class: 'k3', text: 'Mệnh quỹ cải biên' }), h('span', { text: shift })) : null,\n        land ? h('div', { class: 'dlc-qc-row land' }, h('i', { class: 'k4', text: 'Điểm rơi tuyến chính' }), h('span', { text: land })) : null),\n      b.body ? h('div', { class: 'dlc-qc-body' }, sub(b.body)) : null);\n  }\n\n  // ───────── 正文块 3：<结局>（血债今偿 / 折翼囚笼） ─────────\n  function endingBlock(seg, kit) {\n    const { h, sv, sub } = kit;\n    const b = parseEcho(seg.inner);\n    const cause = b.meta.Nguyên_nhân_chết || 'Tiền trần kiếp mãn';\n    const killer = b.meta.Hung_thủ || 'Cố nhân thế cũ';\n    const isCage = /囚|禁|笼|折翼|圈养|软禁|锁|[Gg]iam|[Cc]ầm tù|[Tt]ù|[Cc]ấm|[Ll]ồng|[Gg]ãy cánh|[Nn]uôi nhốt|[Kk]hóa|[Kk]hoá|[Xx]iềng/u.test(cause);\n    const kind = isCage ? 'cage' : 'debt';\n\n    return h('aside', withPlay(kit, {\n      class: 'dlc-qc dlc-qc-end',\n      'data-kind': kind,\n    }),\n      ...corners(h),\n      h('div', { class: 'dlc-qc-end-top' },\n        sv('svg', { class: 'dlc-qc-end-svg', viewBox: '-46 -36 92 72', 'aria-hidden': 'true' },\n          isCage\n            ? [\n              sv('circle', { class: 'cage-ring r1', cx: 0, cy: 0, r: 30 }),\n              sv('circle', { class: 'cage-ring r2', cx: 0, cy: 0, r: 22 }),\n              [-16, -8, 0, 8, 16].map((x) => sv('line', { class: 'cage-bar', x1: x, y1: -26, x2: x, y2: 26 })),\n              sv('polygon', { class: 'end-shard', points: '0,-11 7,0 0,11 -7,0' }),\n            ]\n            : [\n              sv('polygon', { class: 'end-shard l', points: '-22,-16 -2,-24 -6,6 -26,10' }),\n              sv('polygon', { class: 'end-shard r', points: '4,-20 24,-10 18,14 0,8' }),\n              sv('path', { class: 'end-slash', d: 'M-34 22 L34 -22' }),\n              sv('ellipse', { class: 'end-pool', cx: 0, cy: 26, rx: 32, ry: 5 }),\n            ]),\n        h('span', { class: 'dlc-qc-end-k', text: isCage ? 'Chung cục · Lồng giam gãy cánh' : 'Chung cục · Nợ máu đền nay' }),\n        h('h4', { class: 'dlc-qc-end-t', text: cause }),\n        h('p', { class: 'dlc-qc-end-by' }, h('i', { text: isCage ? 'Kẻ giam giữ' : 'Hung_thủ' }), killer)),\n      b.body ? h('div', { class: 'dlc-qc-body' }, sub(b.body)) : null);\n  }\n\n  // ───────── 状态栏页签：前尘回响 ─────────\n  function gaugeCard(h, label, val, table, tierName, accent) {\n    const pct = `${U.clamp(val, 0, 100)}%`;\n    const cur = tierName || U.tierOf(table, val).name;\n    return h('div', { class: 'dlc-qcp-gauge', 'data-g': accent },\n      h('div', { class: 'dlc-qcp-ghd' },\n        h('span', { class: 'gk', text: label }),\n        h('strong', { class: 'gv', text: String(val) }),\n        h('em', { class: 'gt', text: cur })),\n      h('div', { class: 'dlc-qcp-bar', style: { '--v': pct } },\n        h('i', { class: 'dlc-qcp-bar-fill' }),\n        h('b', { class: 'dlc-qcp-bar-m' })),\n      h('div', { class: 'dlc-qcp-tiers' },\n        table.slice().reverse().map(([lo, nm]) => h('span', { 'data-on': nm === cur ? '1' : null, text: `${lo}+ ${nm}` }))));\n  }\n\n  function page(st, kit) {\n    const { h, sv } = kit;\n    const c = U.coreOf(st) || {};\n    const Hồi_hưởng = U.num(c.Hồi_hưởng, 15);\n    const Động_minh = U.num(c.Động_minh, 0);\n    const scale = c.Quy_mô_trùng_sinh || 'chỉ định người';\n    const roster = Array.isArray(c.Danh_sách_trùng_sinh) ? c.Danh_sách_trùng_sinh.filter((x) => typeof x === 'string' && x.trim()) : [];\n    const summary = typeof c.Tổng_cương_tiền_kiếp === 'string' ? c.Tổng_cương_tiền_kiếp.trim() : '';\n    const karmas = U.list(c.Nhân_quả_tiền_kiếp);\n    const movers = U.list(c.Động_hướng_cố_nhân);\n    const clues = U.list(c.Mảnh_tiền_trần);\n    const isHeir = c.Trạng_thái_truyền_thừa === 'truyền nhân cố nhân';\n\n    return h('section', { class: 'dlc-qcp', 'data-m': kit.motion || 'full' },\n      h('header', { class: 'dlc-qcp-hd' },\n        sv('svg', { class: 'dlc-qcp-dial', viewBox: '-42 -42 84 84', 'aria-hidden': 'true' },\n          sv('circle', { class: 'd-outer', cx: 0, cy: 0, r: 38 }),\n          sv('g', { class: 'd-rot' },\n            sv('circle', { class: 'd-dash', cx: 0, cy: 0, r: 31 }),\n            [0, 60, 120, 180, 240, 300].map((a) => sv('line', { class: 'd-tick', x1: 0, y1: -31, x2: 0, y2: -36, transform: `rotate(${a})` }))),\n          sv('polygon', { class: 'd-shard a', points: '0,-24 15,-7 4,6 -11,-8' }),\n          sv('polygon', { class: 'd-shard b', points: '-12,-4 3,8 -5,23 -20,9' }),\n          sv('polygon', { class: 'd-shard c', points: '6,7 21,-3 16,18 1,22' }),\n          sv('path', { class: 'd-knot', d: 'M-16 0 C-6 -10 6 10 16 0 C6 -10 -6 10 -16 0 Z' }),\n          sv('circle', { class: 'd-core', cx: 0, cy: 0, r: 3.2 })),\n        h('div', { class: 'dlc-qcp-hmeta' },\n          h('h4', null, 'Tiền Trần Hồi Hưởng', h('small', { text: '· Duy Quân Vong Xuyên' })),\n          h('p', { class: 'dlc-qcp-sub', text: INFO.引 }),\n          h('div', { class: 'dlc-qcp-chips' },\n            h('span', { class: 'chip river', text: `Quy mô:${scale}` }),\n            h('span', { class: 'chip', text: `Mốc:${c.Mốc_ký_ức || ((U.part(st) || 'Đấu La 1') + '终局')}` }),\n            isHeir ? h('span', { class: 'chip amber', text: `Truyền nhân của cố nhân${c.Nhân_vật_chính_đời_đầu ? ' · Sơ đại ' + c.Nhân_vật_chính_đời_đầu : ''}` }) : h('span', { class: 'chip', text: 'Duy nhân vật chính không có ký ức tiền kiếp' }),\n            c.Ẩn_tình_chưa_biết ? h('span', { class: 'chip crimson', text: 'Ẩn giấu uẩn khúc tiền kiếp' }) : null))),\n\n      h('div', { class: 'dlc-qcp-gauges' },\n        gaugeCard(h, 'Hồi Hưởng · Sóng nhân quả cố nhân', Hồi_hưởng, 回响档, c.Mức_hồi_hưởng, 'echo'),\n        gaugeCard(h, 'Động minh · Độ truy nguyên kiếp này', Động_minh, 洞明档, c.Mức_động_minh, 'insight')),\n\n      // 一、开局前世契约卷（零截断完整展示）\n      h('div', { class: 'dlc-qcp-sec' },\n        h('h5', null, 'Quyển khế ước tiền kiếp', h('span', { text: `${scale}${scale === 'chỉ định người' ? ` · ${roster.length}人` : roster.length ? ` + Bổ sung${roster.length}人` : ''} · Nhân quả ${karmas.length} mục` })),\n        h('div', { class: 'dlc-qcp-pact' },\n          h('div', { class: 'dlc-qcp-roster' },\n            h('i', { class: 'pk', text: 'Phạm vi trùng sinh' }),\n            scale === 'toàn bộ có tên'\n              ? h('span', { class: 'ptxt', text: `Toàn bộ nhân vật nguyên tác có tên trong sổ của bộ này mang ký ức trở về (trừ nhân vật chính; dân thường vô danh không có ký ức)${roster.length ? '; chỉ định thêm:' + roster.join('、') : ''}` })\n              : scale === 'quần tượng trọng yếu'\n                ? h('span', { class: 'ptxt', text: `Toàn bộ nhân vật nguyên tác chủ chốt hạng S / A / B của bộ này mang ký ức trở về (trừ nhân vật chính)${roster.length ? '; chỉ định thêm:' + roster.join('、') : ''}` })\n                : roster.length\n                  ? h('div', { class: 'dlc-qcp-names' }, roster.map((n) => h('span', { class: 'nm', text: n })))\n                  : h('span', { class: 'ptxt dim', text: 'Chưa chỉ định người trùng sinh' })),\n          summary ? h('div', { class: 'dlc-qcp-summary' },\n            h('i', { class: 'pk', text: 'Tổng cương tuần mục một' }),\n            h('p', { text: summary })) : null,\n          karmas.length ? h('ul', { class: 'dlc-qcp-karmas' }, karmas.map((x) => h('li', { 'data-hidden': x.Nguồn === 'ẩn tình hé lộ' ? '1' : null },\n            h('div', { class: 'khd' },\n              h('b', { text: x.Nhân_vật || 'Cố nhân vô danh' }),\n              h('em', { class: 'ktag', text: x.Tính_chất || 'khúc mắc kiếp cũ' }),\n              x.Nguồn === 'ẩn tình hé lộ' ? h('span', { class: 'krev', text: 'ẩn tình hé lộ' }) : null),\n            h('p', { class: 'kbody', text: x.Khúc_mắc || '' })))) : (!summary ? h('p', { class: 'dlc-qcp-none', text: 'Chưa định sẵn tư oán, tình nợ tiền kiếp riêng; cố nhân trùng sinh nhập cuộc theo ký ức chung cục nguyên tác tuần mục một.' }) : null))),\n\n      // 二、故人动向\n      h('div', { class: 'dlc-qcp-sec' },\n        h('h5', null, 'Động_hướng_cố_nhân', h('span', { text: `${movers.length}/8` })),\n        movers.length ? h('ul', { class: 'dlc-qcp-movers' }, movers.map((x) => {\n          const p = poseOf(x.Tư_thái);\n          const ex = exposeOf(x.Độ_bại_lộ);\n          return h('li', { class: 'dlc-qcp-mover', 'data-pose': p.k, style: { '--pc': p.c, '--pc2': p.c2, '--pbg': p.bg } },\n            h('div', { class: 'mtop' },\n              mirrorCrest(sv, x.Nhân_vật, p, 'sm'),\n              h('div', { class: 'mid' },\n                h('b', { class: 'mwho', text: x.Nhân_vật || 'Cố nhân vô danh' }),\n                h('span', { class: 'mexp', style: { '--ec': ex.c }, text: ex.txt })),\n              h('em', { class: 'mpose', text: x.Tư_thái || 'thăm dò tiếp cận' })),\n            h('div', { class: 'mbot' },\n              x.Chấp_niệm_tiền_kiếp ? h('p', { class: 'mline past' }, h('i', { text: 'Chấp niệm tiền kiếp' }), x.Chấp_niệm_tiền_kiếp) : null,\n              x.Mưu_đồ_kiếp_này ? h('p', { class: 'mline now' }, h('i', { text: 'Mưu đồ kiếp này' }), x.Mưu_đồ_kiếp_này) : null));\n        })) : h('p', { class: 'dlc-qcp-none', text: 'Nước Vong Xuyên lặng như tờ, cố nhân mang ký ức tỉnh lại vẫn chưa xuất hiện để giao hội.' })),\n\n      // 三、前尘碎片\n      h('div', { class: 'dlc-qcp-sec' },\n        h('h5', null, 'Mảnh_tiền_trần', h('span', { text: `${clues.length}/10` })),\n        clues.length ? h('ul', { class: 'dlc-qcp-clues' }, clues.map((x) => {\n          const stp = stepOf(x.Tiến_triển);\n          return h('li', { style: { '--sc': stp.c, '--sc2': stp.c2 } },\n            h('div', { class: 'chd' },\n              h('b', { text: x.Tiêu_đề || 'Tàn hưởng vô danh' }),\n              x.Nguồn ? h('small', { text: `Nguồn: ${x.Nguồn}` }) : null,\n              h('em', { text: x.Tiến_triển || stp.txt })),\n            x.Tóm_lược ? h('p', { class: 'csum', text: x.Tóm_lược }) : null);\n        })) : h('p', { class: 'dlc-qcp-none', text: 'Nhân vật chính còn ở buổi sơ ngộ, chưa nhặt được Mảnh tiền trần nào từ lời nói hành động của cố nhân.' })));\n  }\n\n  // ───────── 底栏标记 ─────────\n  function dock(st, kit) {\n    const c = U.coreOf(st) || {};\n    const Hồi_hưởng = U.num(c.Hồi_hưởng, 15);\n    const Động_minh = U.num(c.Động_minh, 0);\n    const danger = U.list(c.Động_hướng_cố_nhân).some((x) => x.Tư_thái === 'chấp niệm mất kiểm soát' || x.Tư_thái === 'cố ý đòi mạng');\n    const alert = !U.ended(c) && (Hồi_hưởng >= 70 || danger);\n    return kit.h('span', {\n      class: 'dlc-qcd',\n      'data-m': kit.motion || 'full',\n      'data-alert': alert ? true : null,\n      'data-end': U.ended(c) ? true : null,\n      title: `Tiền Trần Hồi Hưởng · ${c.Quy_mô_trùng_sinh || 'chỉ định người'} · Hồi Hưởng ${Hồi_hưởng}（${c.Mức_hồi_hưởng || U.tierOf(回响档, Hồi_hưởng).name}) · Động minh ${Động_minh}（${c.Mức_động_minh || U.tierOf(洞明档, Động_minh).name}）`,\n    },\n      kit.sv('svg', { class: 'dlc-qcd-ic', viewBox: '-12 -12 24 24', 'aria-hidden': 'true' },\n        kit.sv('circle', { class: 'r', cx: 0, cy: 0, r: 10.2 }),\n        kit.sv('polygon', { class: 's', points: '0,-8.5 6,-1.5 1,4.5 -5.5,-2' }),\n        kit.sv('path', { class: 'k', d: 'M-5.5 2.5 C-2 -1.5 2 5.5 5.5 1.5' })),\n      kit.h('b', { 'data-k': 'e', text: String(Hồi_hưởng) }),\n      kit.h('i', { text: '·' }),\n      kit.h('b', { 'data-k': 'i', text: String(Động_minh) }));\n  }\n\n  // ───────── 最新楼层氛围：回响 ≥ 70 / 失控索命 → \"1\"；回响 ≥ 90 → \"2\" ─────────\n  function apply(st, doc) {\n    const root = doc && doc.documentElement;\n    if (!root) return;\n    const c = st && U.coreOf(st);\n    if (st && U.mine(st) && !U.ended(c)) {\n      const echo = U.num(c && c.Hồi_hưởng, 0);\n      const danger = U.list(c && c.Động_hướng_cố_nhân).some((x) => x.Tư_thái === 'chấp niệm mất kiểm soát' || x.Tư_thái === 'cố ý đòi mạng');\n      if (echo >= 90) { root.setAttribute('data-dlc-echo', '2'); return; }\n      if (echo >= 70 || danger) { root.setAttribute('data-dlc-echo', '1'); return; }\n    }\n    root.removeAttribute('data-dlc-echo');\n  }\n\n  const P = '#chat .last_mes :is(.mes_text[data-dlp-theme],[data-dl-content][data-dlp-theme],[data-dl-zone][data-dlp-theme])';\n  const css = `\n.dlc-qc,.dlc-qcp,.dlc-qcd{\n  --qc-ink:#09111B;--qc-ink2:#101C2C;--qc-ink3:#17283D;\n  --qc-moon:#E6F0FA;--qc-moon2:#9EB8D4;\n  --qc-river:#43D6C8;--qc-river2:#A4FFF5;\n  --qc-crimson:#EB4F6A;--qc-crimson2:#FFA6B6;\n  --qc-amber:#E8B968;--qc-amber2:#FFE6B3}\n.dlc-qc{position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;margin:1.2em 0;color:var(--qc-moon);font-family:var(--dlp-serif,serif);box-sizing:border-box;\n  background:\n    radial-gradient(85% 58% at 15% 0%,rgba(67,214,200,.2),transparent 62%),\n    radial-gradient(75% 55% at 88% 10%,rgba(235,79,106,.18),transparent 62%),\n    linear-gradient(175deg,var(--qc-ink3),var(--qc-ink2) 48%,var(--qc-ink));\n  box-shadow:inset 0 0 0 1px rgba(158,184,212,.34),inset 0 0 26px rgba(6,11,18,.7);\n  --dlp-on:var(--qc-moon);--dlp-on2:var(--qc-moon2);--dlp-on-line:rgba(67,214,200,.28)}\n.dlc-qc::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;z-index:6;\n  background:linear-gradient(90deg,rgba(67,214,200,.5),var(--qc-moon) 28%,var(--qc-crimson) 56%,var(--qc-river2) 84%,rgba(67,214,200,.5))}\n[data-dlp-surface=light] .dlc-qc{box-shadow:0 8px 26px rgba(9,17,27,.26),inset 0 0 0 1px rgba(120,164,204,.62)}\n.dlc-qc-corner{position:absolute;width:11px;height:11px;z-index:6;pointer-events:none;border:1.4px solid rgba(164,255,245,.62)}\n.dlc-qc-corner.tl{left:5px;top:5px;border-right:none;border-bottom:none}\n.dlc-qc-corner.tr{right:5px;top:5px;border-left:none;border-bottom:none}\n.dlc-qc-corner.bl{left:5px;bottom:5px;border-right:none;border-top:none}\n.dlc-qc-corner.br{right:5px;bottom:5px;border-left:none;border-top:none}\n.dlc-qc-body{position:relative;z-index:3;padding:11px 16px 15px;border-top:1px solid rgba(158,184,212,.2);\n  background:linear-gradient(180deg,rgba(9,17,27,.45),rgba(9,17,27,.18));line-height:1.85;color:var(--qc-moon)}\n.dlc-qc-body>:first-child{margin-top:0}.dlc-qc-body>:last-child{margin-bottom:0}\n\n/* 印章与中枢碎镜 SVG */\n.dlc-qc-crest{width:34px;height:34px;display:block;overflow:visible;flex:none}\n.dlc-qc-crest.sm{width:25px;height:25px}\n.qcc-cr-ring{fill:rgba(9,17,27,.66);stroke:rgba(158,184,212,.55);stroke-width:.9;stroke-dasharray:3 2}\n.qcc-cr-shard{fill:rgba(220,234,249,.22);stroke:var(--pc2,#A4FFF5);stroke-width:.75}\n.qcc-cr-shard.b{fill:rgba(67,214,200,.2)}\n.qcc-cr-knot{fill:none;stroke:#EB4F6A;stroke-width:1.25}\n.qcc-cr-dot{fill:#FFE6B3}\n\n/* <回响> */\n.dlc-qc-hd{position:relative;z-index:3;padding:12px 16px 9px;background:linear-gradient(180deg,rgba(67,214,200,.12),transparent)}\n.dlc-qc-mhd{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center}\n.dlc-qc-kicker{display:block;font-size:10.5px;letter-spacing:.22em;color:var(--qc-river2)}\n.dlc-qc-who{display:block;margin-top:2px;font-size:16px;letter-spacing:.08em;color:#FFF}\n.dlc-qc-badge{font-style:normal;font-size:11px;letter-spacing:.12em;padding:3px 9px;color:var(--pc2);background:var(--pbg);\n  border:1px solid color-mix(in srgb,var(--pc) 72%,transparent)}\n.dlc-qc-echo[data-writing] .dlc-qc-mhd::after,.dlc-qc-karma[data-writing] .dlc-qc-khd::after{content:'……';color:var(--qc-river2);font-size:12px}\n.dlc-qc-triptych{position:relative;z-index:3;display:grid;grid-template-columns:minmax(0,1fr) 108px minmax(0,1fr);gap:10px;align-items:center;padding:6px 16px 10px}\n@container (max-width:520px){.dlc-qc-triptych{grid-template-columns:1fr}.dlc-qc-center{order:-1;max-width:110px;margin:0 auto}}\n.dlc-qc-wing{padding:9px 11px;background:rgba(9,17,27,.52);border:1px solid rgba(158,184,212,.22)}\n.dlc-qc-wing.past{border-left:2px solid var(--qc-crimson2)}\n.dlc-qc-wing.now{border-left:2px solid var(--qc-river2)}\n.dlc-qc-wk{display:block;font-size:10.5px;letter-spacing:.16em;margin-bottom:4px;color:var(--qc-moon2)}\n.dlc-qc-wing.past .dlc-qc-wk{color:var(--qc-crimson2)}\n.dlc-qc-wing.now .dlc-qc-wk{color:var(--qc-river2)}\n.dlc-qc-wing p{margin:0;font-size:12.8px;line-height:1.62;color:var(--qc-moon);overflow-wrap:anywhere}\n.dlc-qc-mirror-svg{display:block;width:100%;height:auto;overflow:visible}\n.qcc-m-rip{fill:none;stroke:rgba(67,214,200,.42);stroke-width:.85}\n.qcc-m-halo{fill:none;stroke:rgba(220,234,249,.35);stroke-width:.9;stroke-dasharray:4 3}\n.qcc-ms{fill:rgba(220,234,249,.18);stroke:#E6F0FA;stroke-width:.85}\n.qcc-ms.s2{fill:rgba(67,214,200,.18);stroke:var(--qc-river2)}\n.qcc-ms.s3{fill:rgba(235,79,106,.16);stroke:var(--qc-crimson2)}\n.qcc-m-thread{fill:none;stroke:#EB4F6A;stroke-width:1.45;filter:drop-shadow(0 0 4px rgba(235,79,106,.65))}\n.qcc-m-core{fill:#FFE6B3}\n.dlc-qc-flaw{position:relative;z-index:3;margin:0 16px 11px;padding:7px 11px;display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;\n  background:linear-gradient(90deg,rgba(232,185,104,.16),rgba(67,214,200,.08));border-left:2.5px solid var(--qc-amber2);font-size:12.5px;line-height:1.58}\n.dlc-qc-flaw i{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.12em;padding:1px 6px;color:var(--qc-amber2);border:1px solid rgba(232,185,104,.55);background:rgba(232,185,104,.14)}\n\n/* <宿缘> */\n.dlc-qc-khd{position:relative;z-index:3;display:grid;grid-template-columns:108px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 16px 9px;\n  background:linear-gradient(90deg,rgba(235,79,106,.16),rgba(67,214,200,.1) 65%,transparent)}\n.dlc-qc-knot-svg{width:108px;height:32px;overflow:visible}\n.dlc-qc-knot-svg .old-arc{fill:none;stroke:rgba(158,184,212,.45);stroke-width:1.2;stroke-dasharray:3 3}\n.dlc-qc-knot-svg .new-arc{fill:none;stroke:var(--qc-river2);stroke-width:1.7}\n.dlc-qc-knot-svg .knot-pt{fill:var(--qc-crimson)}\n.dlc-qc-knot-svg .knot-halo{fill:none;stroke:var(--qc-crimson2);stroke-width:.9}\n.dlc-qc-kseal{font-style:normal;font-size:10.5px;letter-spacing:.16em;padding:3px 8px;color:var(--qc-amber2);border:1px solid rgba(232,185,104,.55);background:rgba(232,185,104,.14)}\n.dlc-qc-ledger{position:relative;z-index:3;padding:6px 16px 12px;display:grid;gap:6px}\n.dlc-qc-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px;align-items:baseline;padding:6px 10px;background:rgba(9,17,27,.48);border:1px solid rgba(158,184,212,.18);font-size:12.8px;line-height:1.58}\n.dlc-qc-row.land{border-color:rgba(67,214,200,.42);background:rgba(67,214,200,.1)}\n.dlc-qc-row i{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.1em;padding:1px 6px;border:1px solid currentColor;white-space:nowrap}\n.dlc-qc-row i.k1{color:var(--qc-crimson2)}.dlc-qc-row i.k2{color:var(--qc-moon)}.dlc-qc-row i.k3{color:var(--qc-amber2)}.dlc-qc-row i.k4{color:var(--qc-river2)}\n.dlc-qc-row span{overflow-wrap:anywhere}\n\n/* <结局> */\n.dlc-qc-end{border:1px solid rgba(235,79,106,.55)}\n.dlc-qc-end-top{position:relative;z-index:3;padding:18px 16px 12px;text-align:center;\n  background:radial-gradient(70% 80% at 50% 0%,rgba(235,79,106,.24),transparent 72%)}\n.dlc-qc-end-svg{width:88px;height:68px;margin:0 auto 6px;display:block;overflow:visible}\n.dlc-qc-end-svg .cage-ring{fill:none;stroke:var(--qc-crimson2);stroke-width:1.1;stroke-dasharray:4 2}\n.dlc-qc-end-svg .cage-bar{stroke:rgba(230,240,250,.62);stroke-width:1.15}\n.dlc-qc-end-svg .end-shard{fill:rgba(220,234,249,.22);stroke:#FFF;stroke-width:.95}\n.dlc-qc-end-svg .end-slash{stroke:var(--qc-crimson);stroke-width:2.2}\n.dlc-qc-end-svg .end-pool{fill:none;stroke:var(--qc-river);stroke-width:1}\n.dlc-qc-end-k{display:block;font-size:11px;letter-spacing:.28em;color:var(--qc-crimson2)}\n.dlc-qc-end-t{margin:5px 0 4px;font-size:18px;letter-spacing:.1em;color:#FFF}\n.dlc-qc-end-by{margin:0;font-size:12.5px;color:var(--qc-moon2)}\n.dlc-qc-end-by i{font-style:normal;margin-right:6px;padding:1px 6px;color:var(--qc-crimson2);border:1px solid rgba(235,79,106,.5)}\n\n/* 状态栏页签：前尘回响 */\n.dlc-qcp{color:var(--qc-moon);font-family:var(--dlp-serif,serif)}\n.dlc-qcp-hd{display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px;align-items:center;padding:11px 12px;\n  background:radial-gradient(85% 90% at 0% 0%,rgba(67,214,200,.18),transparent 68%),linear-gradient(160deg,var(--qc-ink3),var(--qc-ink));\n  border:1px solid rgba(158,184,212,.3)}\n.dlc-qcp-dial{width:72px;height:72px;display:block;overflow:visible}\n.dlc-qcp-dial .d-outer{fill:rgba(9,17,27,.72);stroke:rgba(158,184,212,.45);stroke-width:1}\n.dlc-qcp-dial .d-dash{fill:none;stroke:rgba(67,214,200,.42);stroke-width:.9;stroke-dasharray:3 3}\n.dlc-qcp-dial .d-tick{stroke:var(--qc-moon2);stroke-width:.9}\n.dlc-qcp-dial .d-shard{fill:rgba(220,234,249,.2);stroke:var(--qc-moon);stroke-width:.8}\n.dlc-qcp-dial .d-shard.b{fill:rgba(67,214,200,.18);stroke:var(--qc-river2)}\n.dlc-qcp-dial .d-knot{fill:none;stroke:var(--qc-crimson);stroke-width:1.4}\n.dlc-qcp-dial .d-core{fill:var(--qc-amber2)}\n.dlc-qcp-hmeta h4{margin:0;font-size:16px;letter-spacing:.1em;color:#FFF}\n.dlc-qcp-hmeta h4 small{font-size:12px;font-weight:400;color:var(--qc-river2);margin-left:2px}\n.dlc-qcp-sub{margin:3px 0 7px;font-size:11.8px;color:var(--qc-moon2);line-height:1.45}\n.dlc-qcp-chips{display:flex;flex-wrap:wrap;gap:5px}\n.dlc-qcp-chips .chip{font-size:10.5px;padding:2px 7px;background:rgba(158,184,212,.14);border:1px solid rgba(158,184,212,.34);color:var(--qc-moon)}\n.dlc-qcp-chips .chip.river{color:var(--qc-river2);border-color:rgba(67,214,200,.5);background:rgba(67,214,200,.14)}\n.dlc-qcp-chips .chip.crimson{color:var(--qc-crimson2);border-color:rgba(235,79,106,.5);background:rgba(235,79,106,.16)}\n.dlc-qcp-chips .chip.amber{color:var(--qc-amber2);border-color:rgba(232,185,104,.55);background:rgba(232,185,104,.16)}\n\n.dlc-qcp-gauges{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px;margin-top:10px}\n.dlc-qcp-gauge{padding:9px 11px;background:linear-gradient(165deg,var(--qc-ink2),var(--qc-ink));border:1px solid rgba(158,184,212,.26)}\n.dlc-qcp-ghd{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}\n.dlc-qcp-ghd .gk{font-size:12px;color:var(--qc-moon2);letter-spacing:.08em}\n.dlc-qcp-ghd .gv{margin-left:auto;font:700 16px/1 var(--dlp-mono,ui-monospace,monospace);color:#FFF}\n.dlc-qcp-ghd .gt{font-style:normal;font-size:11px;padding:1px 6px;background:rgba(67,214,200,.15);color:var(--qc-river2);border:1px solid rgba(67,214,200,.4)}\n.dlc-qcp-gauge[data-g=echo] .dlc-qcp-ghd .gt{background:rgba(235,79,106,.16);color:var(--qc-crimson2);border-color:rgba(235,79,106,.45)}\n.dlc-qcp-bar{position:relative;height:7px;background:rgba(9,17,27,.92);box-shadow:inset 0 0 0 1px rgba(158,184,212,.25)}\n.dlc-qcp-bar-fill{position:absolute;left:0;top:0;bottom:0;width:var(--v);background:linear-gradient(90deg,#3D8FD6,var(--qc-river),var(--qc-river2))}\n.dlc-qcp-gauge[data-g=echo] .dlc-qcp-bar-fill{background:linear-gradient(90deg,var(--qc-river),var(--qc-amber) 55%,var(--qc-crimson))}\n.dlc-qcp-bar-m{position:absolute;left:var(--v);top:-2px;bottom:-2px;width:2px;margin-left:-1px;background:#FFF;box-shadow:0 0 5px #FFF}\n.dlc-qcp-tiers{display:flex;flex-wrap:wrap;gap:4px 7px;margin-top:6px;font-size:10px;color:rgba(158,184,212,.6)}\n.dlc-qcp-tiers span[data-on]{color:#FFF;font-weight:700}\n\n.dlc-qcp-sec{margin-top:14px}\n.dlc-qcp-sec h5{display:flex;align-items:baseline;gap:8px;margin:0 0 7px;font-size:12.8px;letter-spacing:.2em;color:var(--qc-river2);font-weight:700}\n.dlc-qcp-sec h5 span{font:400 11px/1 var(--dlp-mono,ui-monospace,monospace);letter-spacing:.03em;color:var(--qc-moon2)}\n.dlc-qcp-pact{padding:10px 11px;background:linear-gradient(165deg,rgba(23,40,61,.9),rgba(9,17,27,.94));border:1px solid rgba(158,184,212,.26);display:grid;gap:8px}\n.dlc-qcp-roster,.dlc-qcp-summary{display:grid;gap:4px}\n.dlc-qcp-pact .pk{font-style:normal;font-size:10.5px;letter-spacing:.14em;color:var(--qc-amber2)}\n.dlc-qcp-pact .ptxt{font-size:12.2px;line-height:1.55;color:var(--qc-moon)}\n.dlc-qcp-pact .ptxt.dim{color:var(--qc-moon2)}\n.dlc-qcp-names{display:flex;flex-wrap:wrap;gap:5px}\n.dlc-qcp-names .nm{font-size:11.5px;padding:2px 8px;background:rgba(67,214,200,.13);border:1px solid rgba(67,214,200,.38);color:var(--qc-river2)}\n.dlc-qcp-summary p{margin:0;font-size:12.4px;line-height:1.62;color:var(--qc-moon);white-space:pre-wrap;overflow-wrap:anywhere}\n.dlc-qcp-karmas,.dlc-qcp-movers,.dlc-qcp-clues{list-style:none;margin:0;padding:0;display:grid;gap:7px}\n.dlc-qcp-karmas li{padding:7px 9px;background:rgba(9,17,27,.64);border:1px solid rgba(235,79,106,.28);border-left:2.5px solid var(--qc-crimson)}\n.dlc-qcp-karmas li[data-hidden]{border-left-color:var(--qc-amber);border-color:rgba(232,185,104,.4)}\n.dlc-qcp-karmas .khd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px}\n.dlc-qcp-karmas .khd b{font-size:13px;color:#FFF}\n.dlc-qcp-karmas .ktag{font-style:normal;font-size:10.5px;padding:1px 6px;color:var(--qc-crimson2);background:rgba(235,79,106,.16);border:1px solid rgba(235,79,106,.42)}\n.dlc-qcp-karmas .krev{font-size:10px;padding:1px 6px;color:var(--qc-amber2);background:rgba(232,185,104,.16);border:1px solid rgba(232,185,104,.45)}\n.dlc-qcp-karmas .kbody{margin:0;font-size:12.3px;line-height:1.6;color:var(--qc-moon);white-space:pre-wrap;overflow-wrap:anywhere}\n\n.dlc-qcp-mover{border:1px solid color-mix(in srgb,var(--pc) 42%,rgba(158,184,212,.25));border-left:3px solid var(--pc);\n  background:linear-gradient(165deg,rgba(23,40,61,.92),rgba(9,17,27,.95))}\n.dlc-qcp-mover .mtop{display:grid;grid-template-columns:25px minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 10px;border-bottom:1px solid rgba(158,184,212,.16)}\n.dlc-qcp-mover .mid{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}\n.dlc-qcp-mover .mwho{font-size:13.5px;color:#FFF}\n.dlc-qcp-mover .mexp{font-size:10px;padding:1px 6px;color:var(--ec);border:1px solid color-mix(in srgb,var(--ec) 55%,transparent)}\n.dlc-qcp-mover .mpose{font-style:normal;font-size:10.5px;padding:2px 7px;color:var(--pc2);background:var(--pbg);border:1px solid color-mix(in srgb,var(--pc) 65%,transparent);white-space:nowrap}\n.dlc-qcp-mover .mbot{padding:7px 10px 8px;display:grid;gap:4px}\n.dlc-qcp-mover .mline{margin:0;font-size:12.3px;line-height:1.58;color:var(--qc-moon);overflow-wrap:anywhere}\n.dlc-qcp-mover .mline i{font-style:normal;margin-right:6px;padding:0 5px;font-size:10px;font-weight:700;border:1px solid currentColor}\n.dlc-qcp-mover .mline.past i{color:var(--qc-crimson2);background:rgba(235,79,106,.12)}\n.dlc-qcp-mover .mline.now i{color:var(--qc-river2);background:rgba(67,214,200,.12)}\n\n.dlc-qcp-clues li{padding:8px 10px;background:linear-gradient(90deg,rgba(23,40,61,.78),rgba(9,17,27,.9));border:1px solid rgba(158,184,212,.22);border-left:2.5px solid var(--sc)}\n.dlc-qcp-clues .chd{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}\n.dlc-qcp-clues .chd b{font-size:13px;color:#FFF}\n.dlc-qcp-clues .chd small{font-size:11px;color:var(--qc-moon2)}\n.dlc-qcp-clues .chd em{margin-left:auto;font-style:normal;font-size:10.5px;letter-spacing:.12em;color:var(--sc2)}\n.dlc-qcp-clues .csum{margin:4px 0 0;font-size:12.2px;line-height:1.56;color:var(--qc-moon);overflow-wrap:anywhere}\n.dlc-qcp-none{margin:4px 0 0;font-size:12px;color:var(--qc-moon2)}\n\n/* 底栏微型碎镜红结 */\n.dlc-qcd{display:inline-flex;align-items:center;gap:5px;font:700 12px/1 var(--dlp-mono,ui-monospace,monospace);color:var(--qc-moon)}\n.dlc-qcd-ic{width:19px;height:19px;overflow:visible}\n.dlc-qcd-ic .r{fill:rgba(9,17,27,.5);stroke:var(--qc-moon2);stroke-width:1}\n.dlc-qcd-ic .s{fill:rgba(67,214,200,.42);stroke:var(--qc-river2);stroke-width:.85}\n.dlc-qcd-ic .k{fill:none;stroke:var(--qc-crimson2);stroke-width:1.3}\n.dlc-qcd b[data-k=e]{color:var(--qc-crimson2)}.dlc-qcd b[data-k=i]{color:var(--qc-river2)}.dlc-qcd i{font-style:normal;color:var(--qc-moon2)}\n.dlc-qcd[data-alert] b[data-k=e]{color:#FF6B84}\n.dlc-qcd[data-end] .dlc-qcd-ic{opacity:.65}\n\n/* 动效 */\n[data-dlp-motion=full] .qcc-m-orbit{animation:qccSpin 38s linear infinite}\n[data-dlp-motion=full] .qcc-m-rip.r1{animation:qccPulse 3.6s ease-in-out infinite}\n[data-dlp-motion=full] .dlc-qc[data-play]{animation:qccRise .5s cubic-bezier(.22,.82,.26,1) both;animation-delay:var(--dlc-t,0s)}\n[data-dlp-motion=reduced] .dlc-qc[data-play]{animation:qccFade .38s ease-out both}\n.dlc-qcp[data-m=full] .dlc-qcp-dial .d-rot{animation:qccSpin 46s linear infinite}\n.dlc-qcd[data-m=full][data-alert] .dlc-qcd-ic{animation:qccPulse 1.9s ease-in-out infinite}\n@keyframes qccSpin{to{transform:rotate(360deg)}}\n@keyframes qccPulse{0%,100%{opacity:.62;transform:scale(.96)}50%{opacity:1;transform:scale(1.05)}}\n@keyframes qccRise{from{opacity:.55;transform:translateY(6px)}to{opacity:1;transform:none}}\n@keyframes qccFade{from{opacity:0}to{opacity:1}}\n\n/* 最新楼层高回响镜渊氛围（兼容 ADR 0022 正文画卷） */\nhtml[data-dlc-echo=\"1\"] ${P}{\n  box-shadow:inset 0 1px 0 rgba(164,255,245,.52),inset 0 -36px 34px -28px rgba(67,214,200,.26),inset 0 28px 32px -28px rgba(235,79,106,.22)}\nhtml[data-dlc-echo=\"2\"] ${P}{\n  box-shadow:inset 0 1px 0 rgba(255,166,182,.76),inset 0 0 0 1px rgba(235,79,106,.32),inset 0 -52px 46px -32px rgba(235,79,106,.32),inset 0 36px 40px -30px rgba(67,214,200,.28)}\n`;\n\n  return {\n    css,\n    tiers: { Hồi_hưởng: 回响档, Động_minh: 洞明档 },\n    blocks: {\n      Hồi_hưởng: { render: echoBlock },\n      宿缘: { render: karmaBlock },\n      Kết_cục: { render: endingBlock },\n    },\n    bar: {\n      tab: CORE,\n      when: U.mine,\n      page,\n      dock,\n      iconPath: 'M12 2L17 8L13 13L7 7L12 2ZM6 11L12 15L9 22L4 16L6 11ZM14 14L20 11L18 20L12 21L14 14Z',\n    },\n    apply,\n  };\n}\n\nreturn DLC_PAGE_前尘回响(CORE, INFO, DLC_SHARED(CORE, INFO));";
/* 结局锁（设计决定 §22、§24.3）：结局写下以后，这个聊天不再推进。
 * 几个脚本各管自己的结局、共用页面上同一把锁：七个叙事核心脚本看 叙事核心.结局，斗罗楼层看气运死劫的 主角.气运.结局。
 * 每个脚本按最新一层变量登记或撤下自己这一份（锁主），还有一份在就锁着，全撤下才解锁。
 * 锁着时：藏起发送、继续、重新生成、代写和最后一层的右滑，输入框只读；
 *   Enter / Ctrl+Enter / Alt+Enter 和这些按钮的点击在捕获阶段拦下（酒馆的“重新生成”会先删掉最后一层再生成，生成开始后才拦就晚了）；
 *   兜底：真有一次主聊天生成漏进来，生成前（GENERATION_AFTER_COMMANDS）用酒馆的 stopGeneration 停掉。
 * 想重来只能删掉结局那一层；删了以后最新一层不再是结局，自动解锁。
 * html 上的 data-dlc-ended 写最早登记、仍在的那一份的名字（核心名，或“气运”）。
 * 用法：const lock = createEndingLock(主页面 window, 锁主名, 提示用的脚本名)；lock.set(结局 | null)；lock.attach(listen) 接上按键、点击、生成兜底；lock.detach()。 */
const LOCK_ATTR = 'data-dlc-ended';
const SLASH_ATTR = 'data-dlc-slash';
const LOCK_BTNS_ALWAYS = ['#mes_continue', '#mes_impersonate', '#option_regenerate', '#option_continue', '#option_impersonate', '#chat .last_mes .swipe_right'];
const LOCK_BTNS = ['#send_but', ...LOCK_BTNS_ALWAYS];
const LOCK_TIP = 'Ván này đã kết thúc. Muốn chơi lại thì xoá tầng kết cục trước (vẫn nhập được / lệnh gạch chéo).';
const LOCK_STYLE = 'dl-end-lock';

function createEndingLock(W, owner, label) {
  const D = W.document;
  let mine = null; // 锁着时是 { 死因 }
  let checkEnded = null;
  let pollTimer = 0;
  let mainGenArm = null;
  const table = () => {
    const m = W.__DL_END_LOCK__;
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    return (W.__DL_END_LOCK__ = new W.Map());
  };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };

  function stopPoll() {
    if (pollTimer) {
      try { W.clearInterval(pollTimer); } catch (_) { /* ignore */ }
      pollTimer = 0;
    }
  }
  function startPoll() {
    if (pollTimer || !checkEnded || typeof W.setInterval !== 'function') return;
    pollTimer = W.setInterval(syncFromHost, 1400);
  }
  function syncFromHost() {
    if (!mine || !checkEnded) return false;
    try {
      if (!checkEnded()) {
        set(null);
        return true;
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  // 页面跟着锁主表走：有锁主就锁（属性写最早那一份），一个都没有就复原
  // 不给 #send_textarea 硬设 readOnly（避免手机端软键盘弹不出、无法输入 /del 等斜杠命令）
  function paint() {
    const m = table(), root = D.documentElement, ta = D.getElementById('send_textarea');
    const first = m.size ? m.keys().next().value : null;
    if (first) {
      if (root.getAttribute(LOCK_ATTR) !== first) root.setAttribute(LOCK_ATTR, first);
      let st = D.getElementById(LOCK_STYLE);
      if (!st) { st = D.createElement('style'); st.id = LOCK_STYLE; D.head.appendChild(st); }
      const css = `html[${LOCK_ATTR}] :is(${LOCK_BTNS_ALWAYS.join(',')}){display:none !important}html[${LOCK_ATTR}]:not([${SLASH_ATTR}="1"]) #send_but{display:none !important}`;
      if (st.textContent !== css) st.textContent = css;
      if (ta) {
        if (!('dlcPlaceholder' in ta.dataset)) {
          ta.dataset.dlcPlaceholder = ta.placeholder || '';
          ta.dataset.dlcReadOnly = ta.readOnly ? '1' : '0';
          ta.placeholder = LOCK_TIP;
        }
        if (isSlashInput(ta)) root.setAttribute(SLASH_ATTR, '1');
        else root.removeAttribute(SLASH_ATTR);
      }
      return;
    }
    root.removeAttribute(LOCK_ATTR);
    root.removeAttribute(SLASH_ATTR);
    const st = D.getElementById(LOCK_STYLE);
    if (st) st.remove();
    if (ta && 'dlcPlaceholder' in ta.dataset) {
      ta.placeholder = ta.dataset.dlcPlaceholder;
      delete ta.dataset.dlcPlaceholder;
      ta.readOnly = ta.dataset.dlcReadOnly === '1';
      delete ta.dataset.dlcReadOnly;
      delete ta.dataset.dlcSlash;
    }
  }
  function set(ending) {
    const m = table();
    if (ending) {
      mine = { Nguyên_nhân_chết: ending.Nguyên_nhân_chết || '' };
      m.set(owner, mine);
      startPoll();
    } else {
      mine = null;
      m.delete(owner);
      stopPoll();
    }
    paint();
  }
  function note() {
    try {
      const why = mine && mine.Nguyên_nhân_chết ? `（${String(mine.Nguyên_nhân_chết).slice(0, 40)}）` : '';
      if (W.toastr && W.toastr.warning) W.toastr.warning(`Ván này đã kết thúc${why}, trò chuyện sẽ không tiếp tục tiến triển nữa. Muốn làm lại, hãy xoá tầng kết cục đó trước.`, label, { preventDuplicates: true, timeOut: 6000 });
    } catch (_) { /* 没有 toastr */ }
  }
  function isSendArea(el, ta) {
    if (!el) return false;
    if (ta && el === ta) return true;
    return !!(el.closest && el.closest('#send_form'));
  }
  function isSlashInput(ta) {
    return !!(ta && /^\s*\//u.test(String(ta.value || '')));
  }
  function syncSlashMode(e) {
    if (!mine) return;
    if (syncFromHost()) return;
    const ta = D.getElementById('send_textarea');
    if (!ta || (e && e.target && e.target !== ta && !isSendArea(e.target, ta))) return;
    const root = D.documentElement;
    if (isSlashInput(ta)) {
      root.setAttribute(SLASH_ATTR, '1');
      if (ta.readOnly) { ta.readOnly = false; ta.dataset.dlcSlash = '1'; }
    } else {
      root.removeAttribute(SLASH_ATTR);
    }
  }
  function onSendFocus(e) {
    if (!mine) return;
    const ta = D.getElementById('send_textarea');
    if (!isSendArea(e && e.target, ta)) return;
    if (syncFromHost()) return;
    syncSlashMode(e);
  }
  function blockKeys(e) {
    if (!mine || e.isComposing) return;
    const ta = D.getElementById('send_textarea');
    const inSend = isSendArea(D.activeElement, ta) || isSendArea(e.target, ta);
    if (inSend && syncFromHost()) return;
    if (e.key !== 'Enter') return;
    if (!inSend) return; // 仅拦截主聊天发送区快捷键，绝不劫持小手机/天机/世界书/第三方弹窗的 Ctrl+Enter
    if (e.ctrlKey && D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done')) {
      const btn = D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done');
      if (btn && btn.offsetParent) return; // 正在改某一层：Ctrl+Enter 是确认修改，放行
    }
    if (isSlashInput(ta)) return; // 以 / 开头的酒馆斜杠命令放行执行
    if (e.ctrlKey || e.altKey || (D.activeElement === ta && !e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  function blockClicks(e) {
    if (!mine || !e.target || !e.target.closest) return;
    const ta = D.getElementById('send_textarea');
    if (isSendArea(e.target, ta) && syncFromHost()) return;
    if (e.target.closest('#send_but') && isSlashInput(ta)) return;
    if (e.target.closest(LOCK_BTNS.join(','))) {
      if (syncFromHost()) return;
      e.preventDefault(); e.stopImmediatePropagation(); note();
    }
  }
  // 生成前兜底：仅拦截经两段握手确认的真实主聊天生成（不误伤小手机/天机后台 generateRaw）；并现查最新一层变量
  const stopper = (isEnded) => (type, _opt, dry) => {
    const armed = mainGenArm && Date.now() - mainGenArm.at <= 5000;
    mainGenArm = null;
    if (dry || type === 'quiet' || !armed) return;
    if (!isEnded()) {
      if (mine) set(null);
      return;
    }
    try { const c = ctx(); if (c && typeof c.stopGeneration === 'function') c.stopGeneration(); } catch (e) { console.warn(`[${label}] Không dừng được lượt tạo này`, e); }
    note();
  };
  let attached = false;
  // listen(事件名, 处理函数)：调用方自己的监听（随脚本收走）；isEnded 给生成兜底和手改解除自检用
  function attach(listen, isEnded) {
    checkEnded = typeof isEnded === 'function' ? isEnded : null;
    const evs = window.tavern_events || W.tavern_events || {};
    listen(evs.GENERATION_STARTED || 'generation_started', (type, _opt, dry) => {
      if (dry || type === 'quiet') return;
      mainGenArm = { at: Date.now() };
    });
    listen(evs.GENERATION_STOPPED || 'generation_stopped', () => { mainGenArm = null; });
    listen(evs.GENERATION_ENDED || 'generation_ended', () => { mainGenArm = null; });
    listen(evs.CHAT_CHANGED || 'chat_id_changed', () => { mainGenArm = null; });
    listen(evs.GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', stopper(isEnded));
    W.addEventListener('keydown', blockKeys, true);
    D.addEventListener('input', syncSlashMode, true);
    D.addEventListener('blur', syncSlashMode, true);
    D.addEventListener('focusin', onSendFocus, true);
    D.addEventListener('pointerdown', onSendFocus, true);
    D.addEventListener('click', blockClicks, true);
    attached = true;
    if (mine) startPoll();
  }
  function detach() {
    stopPoll();
    mainGenArm = null;
    checkEnded = null;
    if (attached) {
      W.removeEventListener('keydown', blockKeys, true);
      D.removeEventListener('input', syncSlashMode, true);
      D.removeEventListener('blur', syncSlashMode, true);
      D.removeEventListener('focusin', onSendFocus, true);
      D.removeEventListener('pointerdown', onSendFocus, true);
      D.removeEventListener('click', blockClicks, true);
      attached = false;
    }
    try { set(null); } catch (_) { /* 主页面已关 */ }
  }
  return { set, attach, detach, sync: syncFromHost, locked: () => !!mine };
}

/* 斗罗核心·<核心>（酒馆助手脚本，模块方式加载）
 * build.py 在本段之前注入：import registerMvuSchema、CORE（本核心名）、共用/叙事核心.js、叙事核心/结构.js、
 *   叙事核心/核心/<核心>.js（CORE_DEF）、CORE_PAGE（主页面代码，字符串）。
 * 三个核心脚本一直开着，但只有“自己的”聊天才有动作（设计决定 §22、ADR 0008）：
 *   变量：结构一直登记着，只认 叙事核心.核心 等于本核心的数据（见 结构.js），所以开局落笔写进去的那一刻就能接住；
 *         每轮更新结束再把关一次（核心不能被改走或删掉，本核心那一块补默认值），再交给 CORE_DEF.onUpdated。
 *   显示：当前聊天的核心（开局记录为准，其次最新一层变量）是本核心时，把块标签和状态栏页签登记到主页面，否则撤掉。
 *   世界书：核心条目的开关由斗罗剧情窗口统一写（和幕条目同一次写入），这里不碰世界书。
 */
const NAME = `Hạt Nhân Đấu La ·${CORE}`;
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
const D = W.document;
const GLOBAL = '__DL_CORE_' + CORE + '__';
const EVENTS = { CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', GENERATION_ENDED: 'generation_ended' };
const OPENING_KEY = 'Mở đầu Đấu La';

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try { const r = eventOn(name, fn); stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {}); }
  catch (e) { console.warn(`[${NAME}] Lắng nghe ${name} thất bại`, e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

// ───────── 变量结构 ─────────
const coreSchema = CORE_DEF.schema(z);
let liveVars = null; // mvu_zod 处理这一批命令时的“当前变量”（见 结构.js）
let destroyed = false;
const rootSchema = coreRootSchema(z, CORE, coreSchema, () => (liveVars && liveVars.stat_data) || null, () => destroyed);
function registerSchema() {
  // 变量管理器与故事神谕的统一校验结构留给斗罗ZOD（ADR 0019）：本 iframe 彻底屏蔽 registerVariableSchema，并把子结构登记到主窗口供斗罗ZOD合并
  try {
    const reg = W.__DL_EXT_SCHEMAS__ || (W.__DL_EXT_SCHEMAS__ = { core: {}, gf: {} });
    if (reg && reg.core) reg.core[CORE] = coreSchema;
  } catch (_) { /* ignore */ }
  try { window.registerVariableSchema = undefined; } catch (_) {
    try { Object.defineProperty(window, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* 改不了就算了 */ }
  }
  if (typeof registerVariableSchema === 'function') console.info(`[${NAME}] Không tắt được registerVariableSchema, trình quản lý biến có thể sẽ hiển thị cấu trúc của hạt nhân này`);
  // 紧挨着 mvu_zod 的处理器前后登记：同一事件按登记顺序调用，前一个记下当前变量，后一个清掉。
  // 这四个监听器不进 stops：它们必须和 mvu_zod 的处理器同生共死（都随本 iframe 由酒馆助手收走），不能先被撤掉
  eventOn('mag_variable_initialized', (vars) => { liveVars = vars; });
  eventOn('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  eventOn('mag_variable_initialized', () => { liveVars = null; });
  eventOn('mag_command_parsed_for_zod', () => { liveVars = null; });
}
function isExternalRepairTurn(vars) {
  try { return typeof W.__DL_IS_EXTERNAL_REPAIR__ === 'function' && W.__DL_IS_EXTERNAL_REPAIR__(vars) === true; } catch (_) { return false; }
}
function guard(vars, before) {
  if (destroyed) return;
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const beforeStat = before && before.stat_data;
  const was = !!(beforeStat && beforeStat.Hạt_nhân_tự_sự && beforeStat.Hạt_nhân_tự_sự.Hạt_nhân === CORE);
  const is = !!(after.Hạt_nhân_tự_sự && after.Hạt_nhân_tự_sự.Hạt_nhân === CORE);
  if (!was && !is) return;
  const externalRepair = isExternalRepairTurn(vars);
  const r = guardCore(CORE, coreSchema, after, beforeStat, { externalRepair });
  if (r) {
    after.Hạt_nhân_tự_sự = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  if (!externalRepair && typeof CORE_DEF.onUpdated === 'function' && after.Hạt_nhân_tự_sự && after.Hạt_nhân_tự_sự.Hạt_nhân === CORE) {
    const keep = JSON.parse(JSON.stringify(after.Hạt_nhân_tự_sự));
    try {
      CORE_DEF.onUpdated(after, beforeStat);
      // onUpdated 改了数值（开局校准、冻结、跨部折算）后再过一遍结构，档位跟着重算
      const r2 = coreSchema.safeParse(after.Hạt_nhân_tự_sự);
      after.Hạt_nhân_tự_sự = r2.success ? r2.data : keep;
    } catch (e) { after.Hạt_nhân_tự_sự = keep; console.error(`[${NAME}] Xử lý cập nhật hạt nhân bị lỗi, biến được giữ nguyên`, e); }
  }
}

// ───────── 当前聊天是不是本核心（惰性求值：开局记录已明确命中或排除时不再扫 latestStat） ─────────
const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
function openingRecord() {
  try { const v = getVariables({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
}
function latestStat() {
  const c = ctx(), n = c && Array.isArray(c.chat) ? c.chat.length : 0;
  for (let i = n - 1; i >= 0; i -= 1) {
    try { const v = getVariables({ type: 'message', message_id: i }); if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) return v.stat_data; } catch (_) { /* 这一层没有变量 */ }
  }
  return null;
}
function currentCore() {
  const rec = openingRecord();
  if (rec) {
    for (const c of [rec.Hạt_nhân_tự_sự, rec.草稿 && rec.草稿.Hạt_nhân_tự_sự]) {
      if (c === NO_CORE) return null;
      if (isValidCoreId(c)) return c;
    }
  }
  return chatCore(rec, latestStat());
}
const active = () => currentCore() === CORE;

// ───────── 主页面：块标签、状态栏页签 ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) { /* 主页面已关 */ } };
function mount() {
  const spec = new W.Function('CORE', 'INFO', CORE_PAGE)(CORE, CORE_INFO[CORE]) || {};
  const style = D.createElement('style');
  style.id = 'dl-core-style-' + CORE;
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__'), bar = registry('__DL_BAR_EXT__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  if (spec.bar) bar.set('core:' + CORE, spec.bar);
  mounted = { spec, tags, style };
  changed();
}
// 页面代码可带 apply(最新变量, 主页面 document)：随最新变量改主页面上的全局状态（比如神界污染的低理智干扰）；撤下时传 null
function apply(stat, spec) {
  const sp = spec || (mounted && mounted.spec);
  if (!sp || typeof sp.apply !== 'function') return;
  try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] Trạng thái trang chưa được cập nhật`, e); }
}
function unmount() {
  if (!mounted) return;
  const { spec, tags, style } = mounted;
  mounted = null;
  apply(null, spec);
  try {
    const blocks = W.__DL_PROSE_BLOCKS__, bar = W.__DL_BAR_EXT__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    if (bar && bar.get('core:' + CORE) === spec.bar) bar.delete('core:' + CORE);
    style.remove();
  } catch (_) { /* 主页面已关 */ }
  changed();
}
// ───────── 结局以后这个聊天不再推进（设计决定 §22；锁的做法见 共用/结局锁.js） ─────────
const endingOf = (stat) => {
  const c = stat && stat.Hạt_nhân_tự_sự;
  return c && c.Hạt_nhân === CORE && c.Kết_cục && typeof c.Kết_cục === 'object' && c.Kết_cục.Đã_kết_thúc === true ? c.Kết_cục : null;
};
const lock = createEndingLock(W, CORE, NAME);

let timer = 0;
function refresh() {
  W.clearTimeout(timer);
  timer = W.setTimeout(() => {
    const want = active();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
    const stat = mounted ? latestStat() : null;
    apply(stat);
    try { lock.set(mounted ? endingOf(stat) : null); } catch (e) { console.warn(`[${NAME}] Khoá kết cục chưa được cập nhật`, e); }
  }, 120);
}

// ───────── 启动与收尾 ─────────
function destroy() {
  if (destroyed) return;
  destroyed = true;
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
  try { lock.detach(); } catch (_) { /* 主页面已关 */ }
  unmount();
  try { if (W.__DL_EXT_SCHEMAS__ && W.__DL_EXT_SCHEMAS__.core && W.__DL_EXT_SCHEMAS__.core[CORE] === coreSchema) delete W.__DL_EXT_SCHEMAS__.core[CORE]; } catch (_) { /* ignore */ }
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
  W[GLOBAL] = { destroy, refresh, status: () => ({ Hạt_nhân: CORE, Phiên_hiện_tại: currentCore(), Đang_hiển_thị: !!mounted }) };
  registerSchema();
  for (const k of Object.keys(EVENTS)) on(k, refresh);
  // 结局锁的接线单独兜住：这里出错不能连累变量结构和显示
  try {
    lock.attach(listen, () => !!mounted && !!endingOf(latestStat()));
  } catch (e) { console.warn(`[${NAME}] Khoá kết cục chưa kết nối, sau kết cục sẽ không chặn gửi`, e); }
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(); });
  }, () => {});
  refresh();
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
});
// 斗罗远程正文结束
