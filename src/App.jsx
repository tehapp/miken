import {useState,useEffect,useRef} from 'react'
import {motion,AnimatePresence} from 'framer-motion'
import {MessageCircle,Users,Settings as Cog,Search,Plus,Star,ChevronLeft,ChevronRight,Send,Trash2,Reply,X,LogOut,Smile,Camera,AtSign,User,Bell,Lock,Shield,Info,Mail,SlidersHorizontal,Ban,Pencil} from 'lucide-react'
import {sb} from './supabase'

const B=localStorage.getItem('accent')||'#3B5BFD',inp='w-full bg-[#1C1C1E] rounded-xl px-4 py-3 outline-none mb-3 placeholder-[#8E8E93]'
const beep=f=>{try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.4);o.start();o.stop(a.currentTime+.4)}catch{}}
const Tg=({k,t,def='1'})=>{const[v,setV]=useState((localStorage.getItem(k)??def)==='1');return <div className="flex justify-between items-center bg-[#1C1C1E] rounded-xl px-4 py-3 mb-2"><span>{t}</span><button onClick={()=>{localStorage.setItem(k,v?'0':'1');setV(!v)}} className="w-12 h-7 rounded-full p-0.5 transition" style={{background:v?B:'#3A3A3C'}}><div className={`w-6 h-6 rounded-full bg-white transition ${v?'translate-x-5':''}`}/></button></div>}
const digits=v=>v.replace(/\D/g,'')
const fmtPhone=v=>{let d=digits(v);if(d[0]==='8')d='7'+d.slice(1);if(d&&d[0]!=='7')d='7'+d;d=d.slice(0,11);if(!d)return '';const[,a,b,c,e]=d.match(/^7(\d{0,3})(\d{0,3})(\d{0,2})(\d{0,2})/);return `+7${a?` (${a}`:''}${a.length===3?')':''}${b?` ${b}`:''}${c?`-${c}`:''}${e?`-${e}`:''}`}
const ini=u=>((u.first_name[0]||'')+(u.last_name?.[0]||'')).toUpperCase()
const nm=u=>u.first_name+(u.last_name?' '+u.last_name:'')
const onl=u=>Date.now()-new Date(u.last_seen)<45000
const hm=d=>new Date(d).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
const Av=({u,s=48})=><div style={{width:s,height:s,fontSize:s/2.6,background:u.avatar_url?`url(${u.avatar_url}) center/cover`:u.avatar_color}} className="rounded-full flex items-center justify-center font-semibold shrink-0">{!u.avatar_url&&ini(u)}</div>
const slide={initial:{x:'100%'},animate:{x:0},exit:{x:'100%'},transition:{type:'tween',duration:.25}}
const Title=({children,right})=><div className="flex items-center justify-between px-4 pt-4 pb-2"><h1 className="text-3xl font-bold">{children}</h1>{right}</div>
const Search_=({v,set})=><div className="mx-4 mb-2 flex items-center gap-2 bg-[#1C1C1E] rounded-xl px-3 py-2"><Search size={16} className="text-[#8E8E93]"/><input value={v} onChange={e=>set(e.target.value)} placeholder="Поиск: имя, @username, номер" className="bg-transparent outline-none flex-1"/></div>
const Row=({icon:I,t,onClick,right,red})=><button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 text-left active:scale-95 transition border-b border-[#2C2C2E] last:border-0 ${red?'text-[#FF453A] justify-center':''}`}>{I&&<I size={20} style={{color:B}}/>}<span className={red?'':'flex-1'}>{t}</span>{right}{!red&&<ChevronRight size={16} className="text-[#8E8E93]"/>}</button>
const Card=({children})=><div className="bg-[#1C1C1E] rounded-2xl overflow-hidden mb-4">{children}</div>
const Btn=({children,...p})=><button {...p} className="w-full py-3 rounded-xl font-semibold active:scale-95 transition disabled:opacity-50" style={{background:B}}>{children}</button>

function Auth({onAuth}){
  const[mode,setMode]=useState('login'),[f,setF]=useState({phone:'',pw:'',first:'',last:'',user:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
  const set=k=>e=>setF({...f,[k]:k==='phone'?fmtPhone(e.target.value):e.target.value})
  const go=async e=>{e.preventDefault();setErr('');const ph=digits(f.phone)
    if(ph.length<11||f.pw.length<4||(mode==='signup'&&!f.first.trim()))return setErr('Заполните обязательные поля (пароль от 4 символов)')
    setBusy(true)
    const {data,error}=mode==='login'?await sb.rpc('login',{p_phone:ph,p_password:f.pw}):await sb.rpc('register',{p_phone:ph,p_password:f.pw,p_first:f.first,p_last:f.last,p_username:f.user.replace('@','')})
    setBusy(false);if(error)return setErr(error.message);localStorage.setItem('mc_uid',data.id);onAuth(data)}
  return <motion.form onSubmit={go} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="h-full flex flex-col justify-center px-6">
    <div className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center" style={{background:B}}><Send size={44}/></div>
    <h1 className="text-3xl font-bold text-center">MikenChat</h1>
    <p className="text-[#8E8E93] text-center mb-6">{mode==='login'?'Войдите по номеру и паролю':'Создайте аккаунт'}</p>
    <input className={inp} placeholder="+7 (999) 999-99-99" inputMode="tel" value={f.phone} onChange={set('phone')}/>
    <input className={inp} type="password" placeholder="Пароль" value={f.pw} onChange={set('pw')}/>
    {mode==='signup'&&<><input className={inp} placeholder="Имя" value={f.first} onChange={set('first')}/><input className={inp} placeholder="Фамилия (необязательно)" value={f.last} onChange={set('last')}/><input className={inp} placeholder="@username (необязательно)" value={f.user} onChange={set('user')}/></>}
    {err&&<p className="text-[#FF453A] text-sm mb-3 text-center">{err}</p>}
    <Btn disabled={busy}>{mode==='login'?'Войти':'Зарегистрироваться'}</Btn>
    <button type="button" onClick={()=>{setMode(mode==='login'?'signup':'login');setErr('')}} className="mt-4 text-center active:scale-95" style={{color:B}}>{mode==='login'?'Нет аккаунта? Регистрация':'Уже есть аккаунт? Войти'}</button>
  </motion.form>}

function Chat({chat,me,other,saved,msgs,back,reload,iBlock,toggleBlock,typing,ping}){
  const[t,setT]=useState(''),[rep,setRep]=useState(null),[sel,setSel]=useState(null),[ed,setEd]=useState(null),[big,setBig]=useState(null),end=useRef()
  const fs=+localStorage.getItem('fs')||16,wp=localStorage.getItem('wp')||'#0E0E10'
  useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth'})},[msgs.length])
  const send=async e=>{e.preventDefault();const x=t.trim();if(!x)return;setT('')
    if(ed){await sb.from('messages').update({text:x,edited:true}).eq('id',ed.id);setEd(null)}
    else{const r=rep;setRep(null);const {error}=await sb.from('messages').insert({chat_id:chat.id,sender_id:me.id,text:x,reply_to_id:r?.id||null,is_read:saved});if(error)alert('Сообщение не доставлено')}
    reload()}
  const img=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=async()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const {error}=await sb.from('messages').insert({chat_id:chat.id,sender_id:me.id,image:c.toDataURL('image/jpeg',.7),is_read:saved});if(error)alert('Не доставлено');reload()};im.src=URL.createObjectURL(f)}
  const react=async(m,e)=>{const r={...(m.reactions||{})};r[me.id]=r[me.id]===e?undefined:e;await sb.from('messages').update({reactions:JSON.parse(JSON.stringify(r))}).eq('id',m.id);setSel(null);reload()}
  const rm=async m=>{setSel(null);await sb.from('messages').delete().eq('id',m.id);reload()}
  const u=saved?{...me,first_name:'Избранное',last_name:null,avatar_url:null,avatar_color:B}:other
  const st=typing?'печатает...':saved?'заметки для себя':u.hide_last_seen?'был(а) недавно':onl(u)?'в сети':'был(а) '+hm(u.last_seen)
  return <motion.div {...slide} className="absolute inset-0 z-20 flex flex-col" style={{background:wp}}>
    <div className="flex items-center gap-3 px-3 pt-3 pb-2 bg-[#1C1C1E]"><button onClick={back} className="active:scale-95" style={{color:B}}><ChevronLeft size={28}/></button>
      {saved?<div className="w-10 h-10 rounded-full flex items-center justify-center" style={{background:B}}><Star size={20}/></div>:<Av u={u} s={40}/>}
      <div className="flex-1"><div className="font-semibold leading-tight">{nm(u)} {!saved&&u.status_emoji}</div><div className="text-xs" style={{color:typing?B:'#8E8E93'}}>{st}</div></div>
      {!saved&&<button onClick={toggleBlock} className="active:scale-95" style={{color:iBlock?'#30D158':'#FF453A'}}><Ban size={22}/></button>}</div>
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
      {msgs.map(m=>{const mine=m.sender_id===me.id,r=msgs.find(x=>x.id===m.reply_to_id),rc=Object.values(m.reactions||{}).join('')
        return <motion.div key={m.id} initial={{scale:.8,opacity:0,y:10}} animate={{scale:1,opacity:1,y:0}} transition={{type:'spring',stiffness:500,damping:30}} className={`flex ${mine?'justify-end':'justify-start'}`}>
          <div onClick={()=>setSel(sel===m.id?null:m.id)} onDoubleClick={()=>react(m,'❤️')} className={`max-w-[80%] rounded-2xl px-3 py-1.5 touch-manipulation ${mine?'rounded-br-md':'bg-[#1C1C1E] rounded-bl-md'}`} style={mine?{background:B}:{}}>
            {r&&<div className="text-xs border-l-2 border-white/60 pl-2 mb-1 opacity-80 truncate">{r.text||'📷 Фото'}</div>}
            {m.image&&<img src={m.image} onClick={e=>{e.stopPropagation();setBig(m.image)}} className="rounded-xl mb-1 max-h-64"/>}
            {m.text&&<div className="whitespace-pre-wrap break-words" style={{fontSize:fs}}>{m.text}</div>}
            <div className="text-[10px] opacity-60 text-right">{rc} {m.edited&&'изм. '}{hm(m.created_at)} {mine&&(m.is_read?'✓✓':'✓')}</div>
            {sel===m.id&&<div className="pt-1 border-t border-white/20 mt-1"><div className="flex gap-3 text-xl mb-1">{['👍','❤️','😂','🔥','😮'].map(e=><button key={e} onClick={ev=>{ev.stopPropagation();react(m,e)}}>{e}</button>)}</div>
              <div className="flex gap-4"><button onClick={()=>{setRep(m);setSel(null)}}><Reply size={16}/></button>{mine&&m.text&&<button onClick={()=>{setEd(m);setT(m.text);setSel(null)}}><Pencil size={16}/></button>}{mine&&<button onClick={()=>rm(m)}><Trash2 size={16}/></button>}</div></div>}
          </div></motion.div>})}
      <div ref={end}/></div>
    {iBlock?<button onClick={toggleBlock} className="p-4 bg-[#1C1C1E] text-center active:scale-95" style={{color:'#30D158'}}>Вы заблокировали пользователя. Разблокировать</button>:<>
    {(rep||ed)&&<div className="px-4 py-2 bg-[#1C1C1E] flex items-center text-sm border-t border-[#2C2C2E]"><Reply size={16} style={{color:B}}/><span className="flex-1 truncate mx-2 text-[#8E8E93]">{ed?'Редактирование: '+ed.text:rep.text||'📷 Фото'}</span><button onClick={()=>{setRep(null);setEd(null);setT('')}}><X size={16}/></button></div>}
    <form onSubmit={send} className="flex gap-2 p-3 bg-[#1C1C1E] items-center"><label className="active:scale-95" style={{color:B}}><Camera size={24}/><input type="file" accept="image/*" hidden onChange={img}/></label>
      <input value={t} onChange={e=>{setT(e.target.value);ping()}} placeholder="Сообщение" className="flex-1 bg-[#0E0E10] rounded-full px-4 py-2 outline-none"/><button className="w-10 h-10 rounded-full flex items-center justify-center active:scale-95" style={{background:B}}><Send size={18}/></button></form></>}
    {big&&<div onClick={()=>setBig(null)} className="absolute inset-0 z-50 bg-black flex items-center justify-center"><img src={big} className="max-w-full max-h-full"/></div>}
  </motion.div>}

function Sub({t,back,children}){return <motion.div {...slide} className="absolute inset-0 z-30 bg-[#0E0E10] overflow-y-auto p-4"><div className="flex items-center mb-4"><button onClick={back} className="flex items-center active:scale-95" style={{color:B}}><ChevronLeft/>Назад</button><div className="flex-1 text-center font-semibold pr-14">{t}</div></div>{children}</motion.div>}

function SettingsTab({me,setMe,out,openSaved,blocks,users,reload}){
  const[sub,setSub]=useState(null),[f,setF]=useState({}),[msg,setMsg]=useState('')
  const open=k=>{setF({first_name:me.first_name,last_name:me.last_name||'',bio:me.bio||'',username:me.username,old:'',nw:''});setMsg('');setSub(k)}
  const save=async p=>{const {error}=await sb.rpc('update_profile',{p_id:me.id,p});if(error)return setMsg('Не удалось сохранить (возможно, юзернейм занят)')
    const {data}=await sb.from('profiles').select('*').eq('id',me.id).single();setMe(data);setMsg('Сохранено ✓')}
  const file=e=>{const x=e.target.files[0];if(!x||x.size>300000)return setMsg('Фото до 300 КБ');const r=new FileReader();r.onload=()=>save({avatar_url:r.result});r.readAsDataURL(x)}
  const inf={general:'Общие настройки',notif:'Уведомления',priv:'Конфиденциальность',about:'О приложении',contact:'Написать нам'}
  const F=k=>({className:inp,value:f[k]||'',onChange:e=>setF({...f,[k]:e.target.value})})
  return <div className="h-full overflow-y-auto pb-28">
    <Title right={<button style={{color:B}} onClick={()=>open('profile')} className="text-base font-normal active:scale-95">Изменить</button>}>Настройки</Title>
    <div className="flex flex-col items-center mb-4 px-4"><Av u={me} s={96}/><div className="text-xl font-semibold mt-2">{nm(me)} {me.status_emoji}</div><div className="text-[#8E8E93] text-sm">@{me.username} · {fmtPhone(me.phone)}</div></div>
    <div className="px-4"><Card><Row icon={Smile} t="Установить статус" onClick={()=>open('status')}/><Row icon={Camera} t="Изменить фотографию" onClick={()=>open('photo')}/><Row icon={AtSign} t="Выбрать имя пользователя" onClick={()=>open('username')}/></Card>
    <Card><Row icon={User} t="Мой профиль" onClick={()=>open('profile')}/><Row icon={Star} t="Избранное" onClick={openSaved}/></Card>
    <Card><Row icon={SlidersHorizontal} t="Общие настройки" onClick={()=>open('general')}/><Row icon={Bell} t="Уведомления" onClick={()=>open('notif')}/><Row icon={Lock} t="Конфиденциальность" onClick={()=>open('priv')}/><Row icon={Shield} t="Безопасность" onClick={()=>open('pass')}/></Card>
    <Card><Row icon={Info} t="О приложении" onClick={()=>open('about')}/><Row icon={Mail} t="Написать нам" onClick={()=>open('contact')}/></Card>
    <Card><Row red icon={LogOut} t="Выйти из аккаунта" onClick={out}/></Card></div>
    <AnimatePresence>{sub&&<Sub key={sub} t={inf[sub]||{status:'Статус',photo:'Фотография',username:'Имя пользователя',profile:'Мой профиль',pass:'Безопасность'}[sub]} back={()=>setSub(null)}>
      {sub==='status'&&<div className="grid grid-cols-6 gap-3 text-3xl text-center">{['😀','😎','🥳','😴','🤔','❤️','🔥','🎧','💻','✈️','🏠','📚','🚗','🍕','⚽','🎮','🌴','🙏','','🚫'].map((e,i)=><button key={i} onClick={()=>save({status_emoji:e})} className="active:scale-90">{e||'✖'}</button>)}</div>}
      {sub==='photo'&&<><div className="flex justify-center mb-4"><Av u={me} s={96}/></div><div className="flex gap-3 justify-center mb-4">{['#3B5BFD','#FF9F0A','#30D158','#BF5AF2','#FF375F','#64D2FF'].map(c=><button key={c} onClick={()=>save({avatar_color:c,avatar_url:null})} style={{background:c}} className="w-10 h-10 rounded-full active:scale-90"/>)}</div><label className="block text-center py-3 rounded-xl bg-[#1C1C1E] active:scale-95" style={{color:B}}>Загрузить фото<input type="file" accept="image/*" hidden onChange={file}/></label></>}
      {sub==='username'&&<><input {...F('username')} placeholder="username"/><Btn onClick={()=>save({username:f.username})}>Сохранить</Btn></>}
      {sub==='profile'&&<><input {...F('first_name')} placeholder="Имя"/><input {...F('last_name')} placeholder="Фамилия"/><textarea {...F('bio')} placeholder="О себе" rows={3}/><Btn onClick={()=>save({first_name:f.first_name,last_name:f.last_name,bio:f.bio})}>Сохранить</Btn></>}
      {sub==='pass'&&<><input {...F('old')} type="password" placeholder="Старый пароль"/><input {...F('nw')} type="password" placeholder="Новый пароль"/><Btn onClick={async()=>{if((f.nw||'').length<4)return setMsg('Минимум 4 символа');const {error}=await sb.rpc('change_password',{p_id:me.id,p_old:f.old,p_new:f.nw});setMsg(error?error.message:'Пароль изменён ✓')}}>Сменить пароль</Btn></>}
      {sub==='general'&&<><div className="mb-2">Размер шрифта сообщений</div><input type="range" min="13" max="22" defaultValue={localStorage.getItem('fs')||16} onChange={e=>localStorage.setItem('fs',e.target.value)} className="w-full mb-5"/>
        <div className="mb-2">Акцентный цвет (приложение перезагрузится)</div><div className="flex gap-3 mb-5">{['#3B5BFD','#8B5CF6','#10B981','#F97316'].map(c=><button key={c} onClick={()=>{localStorage.setItem('accent',c);location.reload()}} style={{background:c}} className="w-10 h-10 rounded-full active:scale-90"/>)}</div>
        <div className="mb-2">Обои чата</div><div className="flex gap-3">{['#0E0E10','linear-gradient(160deg,#1a1f3c,#0E0E10)','linear-gradient(160deg,#2b1646,#0E0E10)','linear-gradient(160deg,#0f2f2a,#0E0E10)'].map(w=><button key={w} onClick={()=>{localStorage.setItem('wp',w);setMsg('Обои выбраны ✓')}} style={{background:w}} className="w-14 h-20 rounded-xl border border-white/20 active:scale-90"/>)}</div></>}
      {sub==='notif'&&<><Tg k="snd" t="Звук сообщений"/><Tg k="vib" t="Вибрация"/><Tg k="dnd" t="Не беспокоить" def="0"/><div className="my-3 text-[#8E8E93]">Звук уведомления</div>
        {[['Классика',660],['Мягкий',440],['Высокий',880]].map(([n,fq])=><button key={n} onClick={()=>{localStorage.setItem('tone',fq);beep(fq);setMsg('Выбран: '+n)}} className="w-full text-left bg-[#1C1C1E] rounded-xl px-4 py-3 mb-2 active:scale-95">{n}</button>)}</>}
      {sub==='priv'&&<><div className="flex justify-between items-center bg-[#1C1C1E] rounded-xl px-4 py-3 mb-4"><span>Скрывать время захода</span><button onClick={async()=>{await sb.rpc('set_hide',{p_id:me.id,p_v:!me.hide_last_seen});const {data}=await sb.from('profiles').select('*').eq('id',me.id).single();setMe(data)}} className="w-12 h-7 rounded-full p-0.5" style={{background:me.hide_last_seen?B:'#3A3A3C'}}><div className={`w-6 h-6 rounded-full bg-white transition ${me.hide_last_seen?'translate-x-5':''}`}/></button></div>
        <div className="mb-2 text-[#8E8E93]">Чёрный список</div>{blocks.filter(b=>b.blocker===me.id).map(b=>{const u=users.find(x=>x.id===b.blocked);return u&&<div key={b.blocked} className="flex items-center gap-3 bg-[#1C1C1E] rounded-xl px-4 py-2 mb-2"><Av u={u} s={36}/><span className="flex-1">{nm(u)}</span><button style={{color:B}} onClick={async()=>{await sb.from('blocks').delete().eq('blocker',me.id).eq('blocked',b.blocked);reload()}}>Разблокировать</button></div>})}
        {!blocks.some(b=>b.blocker===me.id)&&<p className="text-[#8E8E93]">Список пуст. Заблокировать можно в шапке чата (значок 🚫).</p>}</>}
      {sub==='about'&&<div className="text-[#8E8E93]"><div className="text-white text-lg mb-2">MikenChat 1.1</div><p>• Мгновенная доставка и опрос раз в 2 секунды<br/>• Блокировка пользователей<br/>• Реакции, правка и удаление сообщений<br/>• Фото с полноэкранным просмотром<br/>• Индикатор «печатает…»<br/>• Рабочие настройки</p></div>}
      {sub==='contact'&&<><textarea {...F('fb')} placeholder="Опишите проблему или идею" rows={5}/><Btn onClick={async()=>{if(!(f.fb||'').trim())return;const {error}=await sb.from('feedback').insert({user_id:me.id,text:f.fb});setMsg(error?'Ошибка отправки':'Спасибо! Обращение сохранено ✓');setF({...f,fb:''})}}>Отправить</Btn></>}
      {msg&&<p className="text-center mt-3 text-[#8E8E93]">{msg}</p>}
    </Sub>}</AnimatePresence></div>}

function Home({me,setMe,out}){
  const[tab,setTab]=useState('chats'),[users,setUsers]=useState([]),[chats,setChats]=useState([]),[msgs,setMsgs]=useState([]),[open,setOpen]=useState(null),[q,setQ]=useState('')
  const[blocks,setBlocks]=useState([]),[typing,setTyping]=useState({}),tick=useRef(0),seen=useRef(null),tc=useRef(),lp=useRef(0)
  const same=(set,n)=>set(p=>JSON.stringify(p)===JSON.stringify(n)?p:n)
  const notify=()=>{if(localStorage.getItem('dnd')==='1')return;if(localStorage.getItem('snd')!=='0')beep(+localStorage.getItem('tone')||660);if(localStorage.getItem('vib')!=='0')navigator.vibrate?.(80)}
  const load=async()=>{
    const[c,b]=await Promise.all([sb.from('chats').select('*').or(`user_a.eq.${me.id},user_b.eq.${me.id}`),sb.from('blocks').select('*').or(`blocker.eq.${me.id},blocked.eq.${me.id}`)])
    const cs=c.data||[];same(setChats,cs);same(setBlocks,b.data||[])
    if(tick.current++%5===0){const u=await sb.from('profiles').select('*');u.data&&same(setUsers,u.data)}
    const ids=cs.map(x=>x.id);if(ids.length){const m=await sb.from('messages').select('*').in('chat_id',ids).order('created_at');if(m.data){const inc=m.data.filter(x=>x.sender_id!==me.id).length;if(seen.current!==null&&inc>seen.current)notify();seen.current=inc;same(setMsgs,m.data)}}}
  const ping=cid=>{if(Date.now()-lp.current>1500){lp.current=Date.now();tc.current?.send({type:'broadcast',event:'t',payload:{chat:cid,from:me.id}})}}
  useEffect(()=>{load();sb.rpc('touch',{p_id:me.id})
    const ch=sb.channel('mc-'+me.id).on('postgres_changes',{event:'*',schema:'public',table:'messages'},load).on('postgres_changes',{event:'*',schema:'public',table:'chats'},load).subscribe()
    tc.current=sb.channel('typing').on('broadcast',{event:'t'},({payload})=>{if(payload.from!==me.id)setTyping(t=>({...t,[payload.chat]:Date.now()}))}).subscribe()
    const p=setInterval(load,2000),t=setInterval(()=>sb.rpc('touch',{p_id:me.id}),20000),r=setInterval(()=>setTyping(x=>({...x})),1000)
    return()=>{sb.removeChannel(ch);sb.removeChannel(tc.current);clearInterval(p);clearInterval(t);clearInterval(r)}},[])
  useEffect(()=>{if(open&&msgs.some(m=>m.chat_id===open&&m.sender_id!==me.id&&!m.is_read))sb.from('messages').update({is_read:true}).eq('chat_id',open).neq('sender_id',me.id).eq('is_read',false).then(load)},[open,msgs])
  const openWith=async uid=>{const {data}=await sb.rpc('get_chat',{a:me.id,b:uid});await load();setOpen(data);setQ('')}
  const info=c=>{const saved=c.user_a===c.user_b,o=users.find(u=>u.id===(c.user_a===me.id?c.user_b:c.user_a)),ms=msgs.filter(m=>m.chat_id===c.id);return{c,saved,o,last:ms[ms.length-1],un:ms.filter(m=>m.sender_id!==me.id&&!m.is_read).length}}
  const list=chats.map(info).filter(x=>x.o).sort((a,b)=>b.saved-a.saved||new Date(b.last?.created_at||0)-new Date(a.last?.created_at||0))
  const ql=q.toLowerCase().replace('@',''),match=u=>u.id!==me.id&&(nm(u).toLowerCase().includes(ql)||u.username.includes(ql)||(digits(q)&&u.phone.includes(digits(q))))
  const shown=q?list.filter(x=>x.saved?'избранное'.includes(ql):nm(x.o).toLowerCase().includes(ql)):list
  const found=q?users.filter(match):[],cur=open&&info(chats.find(c=>c.id===open)||{})
  return <div className="relative h-full overflow-hidden bg-[#0E0E10]">
    {tab==='chats'&&<div className="h-full overflow-y-auto pb-28"><Title right={<button onClick={()=>setTab('contacts')} className="active:scale-95" style={{color:B}}><Plus size={26}/></button>}>Чаты</Title><Search_ v={q} set={setQ}/>
      {shown.map(({c,saved,o,last,un})=><button key={c.id} onClick={()=>setOpen(c.id)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left active:bg-[#1C1C1E] transition">
        {saved?<div className="w-14 h-14 rounded-full flex items-center justify-center" style={{background:B}}><Star/></div>:<Av u={o} s={56}/>}
        <div className="flex-1 min-w-0 border-b border-[#2C2C2E] pb-2"><div className="flex justify-between"><span className="font-semibold">{saved?'Избранное':nm(o)} {!saved&&onl(o)&&!o.hide_last_seen&&<span className="text-[#30D158] text-xs">●</span>}</span><span className="text-xs text-[#8E8E93]">{last&&hm(last.created_at)}</span></div>
        <div className="flex justify-between"><span className="text-[#8E8E93] truncate">{last?(last.sender_id===me.id&&!saved?'Вы: ':'')+(last.text||'📷 Фото'):'Нет сообщений'}</span>{un>0&&<span className="ml-2 min-w-5 h-5 px-1.5 rounded-full text-xs flex items-center justify-center" style={{background:B}}>{un}</span>}</div></div></button>)}
      {found.length>0&&<div className="px-4 pt-3 text-sm text-[#8E8E93]">Люди</div>}
      {found.map(u=><button key={u.id} onClick={()=>openWith(u.id)} className="w-full flex items-center gap-3 px-4 py-2 text-left active:scale-95"><Av u={u}/><div><div>{nm(u)}</div><div className="text-sm text-[#8E8E93]">@{u.username}</div></div></button>)}</div>}
    {tab==='contacts'&&<div className="h-full overflow-y-auto pb-28"><Title>Контакты</Title><Search_ v={q} set={setQ}/>
      {users.filter(u=>u.id!==me.id&&(!q||match(u))).map(u=><button key={u.id} onClick={()=>openWith(u.id)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left active:bg-[#1C1C1E] transition"><Av u={u}/><div><div className="font-semibold">{nm(u)} {u.status_emoji}</div><div className="text-sm text-[#8E8E93]">{u.hide_last_seen?'был(а) недавно':onl(u)?'в сети':'был(а) '+hm(u.last_seen)} · @{u.username}</div></div></button>)}</div>}
    {tab==='settings'&&<SettingsTab me={me} setMe={setMe} out={out} openSaved={()=>openWith(me.id)} blocks={blocks} users={users} reload={load}/>}
    {!open&&<div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-1 p-1.5 rounded-full bg-[#1C1C1E]/70 backdrop-blur-md border border-white/10">
      {[['contacts','Контакты',Users],['chats','Чаты',MessageCircle],['settings','Настройки',Cog]].map(([k,l,I])=><button key={k} onClick={()=>{setTab(k);setQ('')}} className={`px-5 py-2 rounded-full flex flex-col items-center text-[11px] active:scale-95 transition ${tab===k?'bg-white/10':'text-[#8E8E93]'}`} style={tab===k?{color:B}:{}}><I size={22}/>{l}</button>)}</div>}
    <AnimatePresence>{cur&&cur.o&&(()=>{const has=blocks.some(b=>b.blocker===me.id&&b.blocked===cur.o.id);return <Chat key={open} chat={cur.c} me={me} other={cur.o} saved={cur.saved} msgs={msgs.filter(m=>m.chat_id===open)} back={()=>setOpen(null)} reload={load} iBlock={has} typing={Date.now()-(typing[open]||0)<3000} ping={()=>ping(open)} toggleBlock={async()=>{has?await sb.from('blocks').delete().eq('blocker',me.id).eq('blocked',cur.o.id):await sb.from('blocks').insert({blocker:me.id,blocked:cur.o.id});load()}}/>})()}</AnimatePresence>
  </div>}

export default function App(){
  const[me,setMe]=useState(null),[ready,setReady]=useState(false)
  useEffect(()=>{const id=localStorage.getItem('mc_uid');if(!id)return setReady(true);sb.from('profiles').select('*').eq('id',id).maybeSingle().then(({data})=>{setMe(data);setReady(true)})},[])
  const out=()=>{localStorage.removeItem('mc_uid');setMe(null)}
  return <div className="max-w-[480px] mx-auto h-[100dvh] bg-[#0E0E10] relative overflow-hidden sm:border-x sm:border-[#2C2C2E]">{ready&&(me?<Home me={me} setMe={setMe} out={out}/>:<Auth onAuth={setMe}/>)}</div>}
