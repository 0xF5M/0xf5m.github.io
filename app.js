'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let lang='ar',room='lab',lab=0,skill='python',road=0,entered=false,active='home',history=[],historyIndex=0,simulationSerial=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function load(key,fallback){try{return localStorage.getItem('f5m-v3-'+key)||fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('f5m-v3-'+key,value)}catch{}}
lang=load('language','ar')==='en'?'en':'ar';
const t=(ar,en)=>lang==='ar'?ar:en;
const rooms={
lab:{label:['المختبرات','Labs'],title:['أجهزة الاختبار','Test systems'],desc:['أستكشف أمن الذكاء الاصطناعي وإدارة الأنظمة من خلال مختبرات تعليمية ومشاريع محلية.','I explore AI security and systems administration through learning labs and local projects.'],target:'labs'},
terminal:{label:['الطرفية','Terminal'],title:['مركز الأوامر','Command center'],desc:['جرّب طرفية تفاعلية تحتوي على أوامر معلوماتية فقط. لا تنفّذ أوامر على جهاز حقيقي.','Try an interactive terminal with information commands only. It does not execute system commands.'],target:'terminal'},
skills:{label:['المهارات','Skills'],title:['مساحة التعلم','Learning space'],desc:['استكشف مساري من البرمجة والشبكات إلى هندسة الأنظمة وأمن الذكاء الاصطناعي.','Explore my path from programming and networking to systems engineering and AI security.'],target:'skills'}
};
const labs=[
{title:'AI Security Lab',kind:'AI / SECURITY',ar:'مختبر لتقييم أمان أنظمة الذكاء الاصطناعي وموثوقيتها.',en:'A lab for evaluating AI system security and reliability.',points:[['استرجاع معرفي آمن','Secure knowledge retrieval'],['اختبار سلوك الوكلاء','Agent behavior testing'],['تقييم موثوقية المخرجات','Output reliability evaluation']],demo:['> evaluate synthetic input','[DEMO] Untrusted instructions flagged.','[DEMO] Return to trusted task.','Simulation complete. No live system involved.']},
{title:'Ollama Local AI',kind:'LLM / LOCAL',ar:'استكشاف تشغيل النماذج محليًا وفهم قيود الأداء والموارد.',en:'Exploring locally hosted models and their performance constraints.',points:[['نماذج محلية','Local models'],['مقارنة سلوك الاستجابة','Response behavior comparisons'],['اختبار الموارد','Resource checks']],demo:['> local-model dry-run','[DEMO] Load a placeholder model.','[DEMO] Input processed in simulation.','No actual model was loaded.']},
{title:'Active Directory Lab',kind:'SYSTEMS / IT',ar:'بيئة افتراضية لتعلم خدمات الدليل والشبكات وإدارة المستخدمين.',en:'A virtual environment for directory services, networking and user administration.',points:[['Windows Server و AD DS','Windows Server and AD DS'],['خدمات DNS','DNS services'],['إدارة الحسابات واستكشاف الأخطاء','Account management and troubleshooting']],demo:['> directory dry-run','[DEMO] Look up synthetic user.','[DEMO] Validate sample DNS record.','No domain or real account was contacted.']},
{title:'AI Career Academy',kind:'LEARNING / LABS',ar:'ربط التعلم النظري بالمختبرات والاختبارات عمليًا.',en:'Connecting theory, practical labs and assessments.',points:[['مسار نظري وعملي','Theory and practical tracks'],['الاختبارات ومراجعة الفجوات','Quizzes and gap review'],['التعلم عبر التطبيق','Learning by doing']],demo:['> learning check','[DEMO] Select sample lesson.','[DEMO] Review illustrative quiz.','No real academy scores are recorded.']}
];
const branches=[
{title:['البرمجيات والذكاء','Software & AI'],nodes:[
{id:'python',name:'Python / Git',status:'practiced',desc:['استعمال البرمجة والتحكم بالإصدارات في تجارب المشاريع التعليمية.','Programming and version control used in learning projects.']},
{id:'ollama',name:'Ollama / RAG',status:'learning',desc:['استكشاف النماذج المحلية والاسترجاع المعرفي وتقييم المخرجات.','Exploring local models, retrieval and output evaluation.']},
{id:'agents',name:'Agents / MCP',status:'learning',desc:['تعلم تصميم أنظمة الوكلاء والتكاملات وأساسيات الأمان.','Studying agents, integrations and security concepts.']},
{id:'ai-engineering',name:'AI Engineering',status:'learning',desc:['تعلم هندسة تطبيقات الذكاء الاصطناعي من الفكرة إلى الأنظمة القابلة للاختبار.','Learning AI application engineering from concepts to testable systems.']},
{id:'mlops',name:'MLOps / AI Systems',status:'planned',desc:['مسار مستقبلي لتقييم ونشر وتشغيل أنظمة الذكاء الاصطناعي بطريقة موثوقة.','Future learning path for evaluating, deploying and operating reliable AI systems.']}]},
{title:['الأنظمة والشبكات','Systems & networking'],nodes:[
{id:'netplus',name:'Network+',status:'studied',desc:['دراسة موضوعات Network+ مثل TCP/IP، العنونة والتوجيه، التبديل، وخدمات الشبكة.','Studied Network+ topics: TCP/IP, addressing, routing, switching and network services.']},
{id:'it',name:'IT / Networking',status:'practiced',desc:['دراسة وتطبيق مفاهيم الدعم الفني والشبكات واستكشاف الأخطاء.','Studying and applying support, networking and troubleshooting concepts.']},
{id:'ad',name:'Active Directory',status:'practiced',desc:['مختبر تعليمي لإدارة خدمات الدليل وDNS.','A learning lab for directory services and DNS administration.']},
{id:'devsecops',name:'DevSecOps',status:'learning',desc:['دراسة الاختبارات الآلية وتوثيق واعتمادية الأنظمة.','Studying automated tests, documentation and system reliability.']},
{id:'cloud',name:'Cloud / Infrastructure',status:'planned',desc:['تعلم مستقبلي للبنية السحابية والحاويات وأتمتة البنية التحتية.','Future study of cloud infrastructure, containers and infrastructure automation.']}]},
{title:['الأمن والتخصص','Security & focus'],nodes:[
{id:'secplus',name:'Security+',status:'studied',desc:['دراسة موضوعات Security+ مثل المخاطر، التحكم بالوصول، التشفير وأساسيات الدفاع.','Studied Security+ topics: risk, access control, cryptography and defensive fundamentals.']},
{id:'soc',name:'SOC / Security',status:'learning',desc:['تعلم مبادئ المراقبة وتحليل المخاطر ضمن مسار الأمن السيبراني.','Studying monitoring and risk analysis within cybersecurity.']},
{id:'aisec',name:'AI Security',status:'learning',desc:['المسار الأساسي: موثوقية وأمن تطبيقات الذكاء الاصطناعي.','Primary focus: trustworthy and secure AI applications.']},
{id:'aiassessment',name:'AI Security Assessment',status:'planned',desc:['تعلم مستقبلي للتقييم المتقدم لأمن نماذج الذكاء الاصطناعي والوكلاء.','Future advanced assessments of AI model and agent security.']},
{id:'fde',name:'AI FDE',status:'planned',desc:['هدف داعم: بناء الحلول وتطبيقها في بيئات المؤسسات.','Supporting goal: building and implementing solutions in enterprise contexts.']}]}
];
const skillTopics={"python":[["كتابة سكربتات وأدوات تعليمية باستخدام Python","Writing educational scripts and tools with Python"],["Git: الإصدارات والفروع ومراجعة التغييرات","Git: versioning, branches and change review"],["اختبارات الكود والتوثيق وقابلية إعادة التنفيذ","Testing, documentation and reproducibility"]],"ollama":[["تشغيل نماذج LLM محليًا وتقييم استهلاك الموارد","Running local LLMs and evaluating resource use"],["RAG: التجزئة والاسترجاع والتحقق من الإجابات","RAG: chunking, retrieval and answer validation"],["مقارنة جودة المخرجات وزمن الاستجابة","Comparing output quality and latency"]],"agents":[["الوكلاء: التخطيط واستدعاء الأدوات وإدارة السياق","Agents: planning, tool calls and context management"],["MCP: تكامل الأدوات والموارد والصلاحيات","MCP: tools, resources and permissions"],["ضبط حدود الثقة ومراقبة الإجراءات","Trust boundaries and action monitoring"]],"mlops":[["بناء خطوط تقييم وإصدار النماذج","Model evaluation and versioning pipelines"],["النشر والمراقبة والرجوع إلى إصدار سابق","Deployment, monitoring and rollback"],["قياس الجودة والأداء والتكلفة","Quality, performance and cost measurement"]],"netplus":[["طبقات OSI وTCP/IP والبروتوكولات الأساسية","OSI, TCP/IP and core protocols"],["IPv4/IPv6 والتقسيم الشبكي وخدمات DNS وDHCP","IPv4/IPv6, subnetting, DNS and DHCP"],["Routing وSwitching وVLAN وWi-Fi","Routing, switching, VLANs and Wi-Fi"],["استكشاف الأعطال وأدوات التشخيص ومبادئ أمن الشبكة","Troubleshooting, diagnostics and network security fundamentals"]],"it":[["دعم المستخدم وإدارة أنظمة التشغيل","User support and operating system administration"],["تشخيص مشاكل الأجهزة والاتصال والشبكات","Diagnosing hardware, connectivity and networking issues"],["التوثيق والتصعيد المنظم للمشكلات","Documentation and structured escalation"]],"ad":[["Windows Server، AD DS، DNS ومفاهيم النطاق","Windows Server, AD DS, DNS and domain concepts"],["إدارة الحسابات والمجموعات وسياسات GPO","Accounts, groups and GPO management"],["التحقق من الخدمات وأدوار FSMO واستكشاف الأعطال","Service validation, FSMO roles and troubleshooting"]],"devsecops":[["دمج الاختبارات والتحقق الأمني في CI/CD","Integrating tests and security checks into CI/CD"],["إدارة التبعيات وفحص المخاطر وSBOM","Dependency management, risk scans and SBOM"],["الاعتمادية والتوثيق وإدارة الإصدارات","Reliability, documentation and release management"]],"cloud":[["Linux والحاويات وDocker وأساسيات Kubernetes","Linux, containers, Docker and Kubernetes foundations"],["الشبكات السحابية والأسرار والصلاحيات","Cloud networking, secrets and access control"],["Infrastructure as Code والمراقبة وقابلية التوسع","Infrastructure as Code, observability and scalability"]],"secplus":[["مبادئ السرية والسلامة والتوافر وإدارة المخاطر","Confidentiality, integrity, availability and risk management"],["التهديدات والثغرات والهندسة الاجتماعية وأساليب الحماية","Threats, vulnerabilities, social engineering and defenses"],["التشفير والهوية والتحكم بالوصول وZero Trust","Cryptography, identity, access control and Zero Trust"],["الحوكمة والاستجابة للحوادث واستمرارية الأعمال","Governance, incident response and business continuity"]],"soc":[["تحليل السجلات والتنبيهات وفهم SIEM وDetection Engineering","Log and alert analysis, SIEM and detection engineering"],["تصنيف الأحداث والتحقيق والاستجابة للحوادث","Event triage, investigation and incident response"],["تمارين دفاعية وتوثيق النتائج","Defensive exercises and documenting outcomes"]],"aisec":[["تحديد الأصول والتهديدات وحدود الثقة في أنظمة AI","Identifying AI assets, threats and trust boundaries"],["Prompt Injection وSecure RAG وAgent Integrity","Prompt injection, secure RAG and agent integrity"],["اختبارات الأمان والتقييم المستمر وسياسات الوصول إلى الأدوات","Security testing, continuous evaluation and tool-access policies"],["الخصوصية وتقليل البيانات والتقييم بالاختبارات الموثقة","Privacy, data minimization and evidence-based evaluation"]],"aiassessment":[["اختبارات Red Team تعليمية ومصرح بها","Authorized educational red-team evaluations"],["Threat modeling ومعايير التقييم وقياس المخاطر","Threat modeling, evaluation criteria and risk measurement"],["دراسة التخفيفات وإعادة الاختبار وتوثيق الأثر","Mitigations, retesting and documenting impact"]],"fde":[["تحليل احتياجات المؤسسة وتصميم الحلول","Enterprise discovery and solution design"],["تكامل النماذج والبيانات والأدوات ضمن تدفقات العمل","Integrating models, data and tools into workflows"],["إثبات القيمة والتقييم والتشغيل المسؤول","Demonstrating value, evaluation and responsible operations"]],"ai-engineering":[["بناء تطبيقات ذكاء اصطناعي باستخدام النماذج والواجهات والأدوات","Building AI applications with models, APIs and tools"],["تصميم RAG والوكلاء والتقييم ومراقبة الأداء","RAG, agents, evaluation and performance monitoring"],["اختبار المخرجات والتكامل والتوثيق والخصوصية","Output testing, integration, documentation and privacy"]]};
const states={studied:['دراسة سابقة','Previously studied'],practiced:['تطبيق عملي سابق','Prior practice'],learning:['قيد التعلم','Learning'],planned:['مخطط للتعلم','Planned']};
const commands=['help','whoami','projects','skills','contact','clear'];
const commandInfo={
help:()=>t('الأوامر: help · whoami · projects · skills · contact · clear\nجرب الاستكشاف.','Commands: help · whoami · projects · skills · contact · clear\nExplore freely.'),
whoami:()=>t('فهد | 0xF5M\nطالب علوم الحاسب وتقنية المعلومات، السعودية.\nالمسار: AI Security Engineering.','Fahad | 0xF5M\nCS & IT student, Saudi Arabia.\nFocus: AI Security Engineering.'),
projects:()=>labs.map(l=>l.title).join('\n'),
skills:()=>['studied','practiced','learning','planned'].map(k=>t(...states[k])+': '+branches.flatMap(b=>b.nodes).filter(n=>n.status===k).map(n=>n.name).join('، ')).join('\n'),
contact:()=> 'GitHub: https://github.com/0xF5M',
f5m:()=>t('وجدت السر!\nLEARN → BUILD → OWN → COMPOUND → FREEDOM','You found the Easter egg!\nLEARN → BUILD → OWN → COMPOUND → FREEDOM')
};
const scenes=$$('.scene');
function tone(){}
function activate(id){active=id;$$('#nav button,#menuNav button').forEach(b=>{b.classList.toggle('active',b.dataset.target===id);if(b.dataset.target===id)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')})}
function renderNav(){for(const parent of [$('#nav'),$('#menuNav')]){parent.replaceChildren();scenes.forEach(s=>{let b=document.createElement('button');b.dataset.target=s.id;b.textContent=lang==='ar'?s.dataset.arName:s.dataset.enName;b.onclick=()=>go(s.id);parent.append(b)})}activate(active)}
function closeMenu(){$('#menuPanel').hidden=true;$('#menuButton').setAttribute('aria-expanded','false')}
function enter(){entered=true;$('.hero-copy').classList.add('visible')}
function go(id){if(id==='labs')id='os-preview';if(!entered)enter();document.getElementById(id)?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});activate(id);closeMenu();tone()}
function updateLanguage(){document.documentElement.lang=lang;document.documentElement.dir=t('rtl','ltr');$('#lang').textContent=t('EN','ع');$$('[data-ar][data-en]').forEach(e=>e.textContent=e.dataset[lang]);document.title=t('F5M Digital Universe — عالم فهد الرقمي','F5M Digital Universe — Fahad');renderNav();renderRoom();renderLabs();renderSkills();renderCommands();save('language',lang)}
function updateTheme(){document.documentElement.dataset.theme='dark';window.F5MGlobe?.redraw()}
function renderRoom(){const parent=$('#roomOptions');parent.replaceChildren();Object.entries(rooms).forEach(([id,r])=>{const b=document.createElement('button');b.textContent=t(...r.label);b.classList.toggle('selected',room===id);b.setAttribute('aria-pressed',String(room===id));b.onclick=()=>{room=id;renderRoom();tone();parent.querySelectorAll('button')[Object.keys(rooms).indexOf(id)]?.focus()};parent.append(b)});$$('[data-room]').forEach(b=>{b.classList.toggle('selected',b.dataset.room===room);b.setAttribute('aria-pressed',String(b.dataset.room===room))});const r=rooms[room];$('#roomDetail').innerHTML='<h3>'+t(...r.title)+'</h3><p>'+t(...r.desc)+'</p><button class="primary" id="roomGo">'+t('استكشف','Explore')+'</button>';$('#roomGo').onclick=()=>go(r.target)}
function renderLabs(){simulationSerial++;const parent=$('#labMenu');parent.replaceChildren();labs.forEach((l,i)=>{const b=document.createElement('button');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(lab===i));b.innerHTML='<span>'+l.title+'</span><small>'+l.kind+'</small>';b.onclick=()=>{lab=i;renderLabs();tone();parent.children[i]?.focus()};b.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();lab=(i+(e.key==='ArrowLeft'?1:-1)+labs.length)%labs.length;renderLabs();parent.children[lab]?.focus()}};parent.append(b)});const l=labs[lab];$('#labPanel').innerHTML='<div><p class="eyebrow">'+l.kind+'</p><h3 dir="ltr">'+l.title+'</h3><p>'+t(l.ar,l.en)+'</p><ul>'+l.points.map(p=>'<li>'+t(...p)+'</li>').join('')+'</ul><p class="status-text">'+t('مشروع تعليمي؛ لا تُعرض بيانات خاصة.','Learning project; private data is not displayed.')+'</p></div><div class="sim"><div class="sim-top"><span>F5M SANDBOX</span><span>DEMO</span></div><div class="sim-log" id="simLog" aria-live="polite">'+t('جاهز لتشغيل المحاكاة.','Ready to run a simulation.')+'</div><button class="sim-run" id="simRun">'+t('شغّل المحاكاة','Run simulation')+'</button><small>'+t('محاكاة توضيحية فقط — ليست اختبارًا حيًا.','Illustrative simulation only — not a live test.')+'</small></div>';const open=document.createElement('button');open.className='fileLink';open.dataset.launch=['security','local','infra','academy'][lab];open.textContent=t('افتح الملف في F5M OS ↗','Open in F5M OS ↗');$('#labPanel').firstElementChild.append(open);$('#simRun').onclick=()=>runSimulation()}
function runSimulation(){const s=++simulationSerial,l=labs[lab],log=$('#simLog'),button=$('#simRun');button.disabled=true;log.textContent='';tone();let i=0;function step(){if(s!==simulationSerial||!log.isConnected)return;log.textContent+=(i?'\n':'')+l.demo[i++];if(i<l.demo.length)setTimeout(step,reduced?0:360);else{button.disabled=false;button.textContent=t('أعد المحاكاة','Run again')}}step()}
function renderSkills(){const parent=$('#treeBranches');parent.replaceChildren();const tracks=$('#tracks');tracks.replaceChildren();branches.forEach((branch,i)=>{const selected=branch.nodes.some(n=>n.id===skill),tab=document.createElement('button');tab.textContent=t(...branch.title);tab.setAttribute('aria-pressed',String(selected));tab.onclick=()=>{skill=branch.nodes[0].id;renderSkills();tracks.children[i].focus({preventScroll:true})};tracks.append(tab);if(!selected)return;const el=document.createElement('div');el.className='branch';el.innerHTML='<h3>'+t(...branch.title)+'</h3>';branch.nodes.forEach(n=>{let b=document.createElement('button');b.className='skill-node'+(skill===n.id?' selected':'');b.setAttribute('aria-pressed',String(skill===n.id));b.dataset.skillId=n.id;b.innerHTML='<i class="'+n.status+'"></i><span>'+n.name+'</span>';b.onclick=()=>{skill=n.id;renderSkills();tone();parent.querySelector('[data-skill-id="'+n.id+'"]')?.focus()};el.append(b)});parent.append(el)});const n=branches.flatMap(b=>b.nodes).find(n=>n.id===skill);$('#skillDetail').innerHTML='<span class="status-text">'+t(...states[n.status])+'</span><h3 dir="ltr">'+n.name+'</h3><p>'+t(...n.desc)+'</p><ul class="skill-topics">'+(skillTopics[n.id]||[]).map(x=>'<li>'+t(...x)+'</li>').join('')+'</ul>'}
function renderCommands(){let p=$('#commands');p.replaceChildren();commands.forEach(cmd=>{let b=document.createElement('button');b.textContent=cmd;b.onclick=()=>{execute(cmd);$('#cmd').focus({preventScroll:true})};p.append(b)})}
function appendEntry(cmd,response){const log=$('#terminalLog'),entry=document.createElement('div');entry.className='entry';if(cmd){let p=document.createElement('div');p.className='prompt';p.textContent='f5m $ '+cmd;entry.append(p)}let res=document.createElement('div');res.className='response';res.dir='auto';res.textContent=response;entry.append(res);log.append(entry);while(log.children.length>65)log.firstElementChild.remove();log.scrollTop=log.scrollHeight}
function clear(){ $('#terminalLog').replaceChildren();appendEntry('',t('مرحبًا في الطرفية. اكتب help لاستعراض الأوامر.','Welcome to the shell. Type help for available commands.'))}
function execute(input){let cmd=String(input).trim().toLowerCase();if(!cmd)return;history.push(cmd);history=history.slice(-40);historyIndex=history.length;$('#cmd').value='';tone();if(cmd==='clear'){clear();return}let response=Object.prototype.hasOwnProperty.call(commandInfo,cmd)?commandInfo[cmd]():t('الأمر غير معروف. اكتب help. الطرفية لا تنفّذ أوامر النظام.','Unknown command. Type help. This shell does not execute system commands.');appendEntry(cmd,response)}
$('#lang').onclick=()=>{lang=t('en','ar');updateLanguage();tone()};$('#menuButton').onclick=()=>{let p=$('#menuPanel');p.hidden=!p.hidden;$('#menuButton').setAttribute('aria-expanded',String(!p.hidden))};$('#closeMenu').onclick=closeMenu;
$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$$('[data-room]').forEach(b=>b.onclick=()=>{room=b.dataset.room;renderRoom();tone()});$('.brand').onclick=e=>{e.preventDefault();go('home')};$('#restart').onclick=()=>go('home');$('#clearTerminal').onclick=clear;$('#terminalForm').onsubmit=e=>{e.preventDefault();execute($('#cmd').value)};$('#cmd').onkeydown=e=>{if(e.key==='ArrowUp'){e.preventDefault();historyIndex=Math.max(0,historyIndex-1);$('#cmd').value=history[historyIndex]||''}else if(e.key==='ArrowDown'){e.preventDefault();historyIndex=Math.min(history.length,historyIndex+1);$('#cmd').value=history[historyIndex]||''}};document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(!entered)enter()}});
let scheduled=false;window.addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;$('#progress').style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';let s=scenes.find(s=>{let r=s.getBoundingClientRect();return r.top<=innerHeight*.45&&r.bottom>innerHeight*.45});if(s&&s.id!==active)activate(s.id)})},{passive:true});
if('IntersectionObserver'in window&&!reduced){const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.04});$$('.reveal').forEach(e=>observer.observe(e))}else $$('.reveal').forEach(e=>e.classList.add('visible'));
updateTheme();updateLanguage();clear();enter();
if(!reduced&&matchMedia('(pointer:fine)').matches){const r=$('#roomImage');r.addEventListener('pointermove',e=>{const b=r.getBoundingClientRect();r.style.setProperty('--room-x',((e.clientX-b.left)/b.width-.5)*7+'px');r.style.setProperty('--room-y',((e.clientY-b.top)/b.height-.5)*7+'px')});r.addEventListener('pointerleave',()=>{r.style.setProperty('--room-x','0px');r.style.setProperty('--room-y','0px')})}

;(()=>{
const dialog=$('#finder'),query=$('#query'),results=$('#matches');
const keys=['ai-security','ollama','active-directory','academy'];
const normalize=value=>value.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065fـ]/g,'').replace(/ة/g,'ه').replace(/[-_\s/]+/g,' ').trim();
function showTarget(el){
 el.tabIndex=-1;
 el.focus({preventScroll:true});
 el.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
}
function project(i){
 lab=i;renderLabs();showTarget($('#labs'));
}
function find(){
 const all=[];
 const add=(name,category,terms,open)=>all.push({name,category,terms:normalize(name+' '+terms),open});
 scenes.forEach(s=>add(s.dataset[lang+'Name'],t('قسم','Section'),s.dataset.arName+' '+s.dataset.enName+' '+s.id+(s.id==='future'?' واتساب بريد github email contact':'')+(s.id==='journey'?' 2030 2027 2035':'') ,()=>showTarget(s)));
 labs.forEach((l,i)=>add(l.title,t('مشروع','Project'),[l.ar,l.en,l.kind,['أمن الذكاء الاصطناعي','أولاما محلي','الشبكات البنية التحتية','الأكاديمية'][i]].join(' '),()=>project(i)));
 branches.forEach(b=>b.nodes.forEach(n=>add(n.name,t('مهارة','Skill'),n.desc.join(' '),()=>{skill=n.id;renderSkills();showTarget($('#skillDetail'))})));
 const q=normalize(query.value);
 const hits=q?all.filter(a=>q.split(' ').every(k=>a.terms.includes(k))).sort((a,b)=>Number(normalize(b.name).startsWith(q))-Number(normalize(a.name).startsWith(q))):all.slice(0,scenes.length);
 results.replaceChildren();results.scrollTop=0;
 if(!hits.length){const msg=document.createElement('p');msg.textContent=t('ما لقيت نتيجة. جرّب الشبكات أو Python.','No matches. Try Networking or Python.');results.append(msg)}
 hits.forEach(a=>{
 const button=document.createElement('button'),label=document.createElement('bdi'),kind=document.createElement('small');
 label.textContent=a.name;kind.textContent=a.category+' ↗';button.append(label,kind);
 button.onclick=()=>{dialog.close();a.open()};results.append(button)
 });
}
function openFinder(){
 if(dialog.open||document.querySelector('#routeSheet[open]')||document.documentElement.classList.contains('os3-fullscreen'))return;
 closeMenu();query.value='';query.placeholder=t('ابحث عن مشروع أو مهارة أو قسم…','Search projects, skills or sections…');find();dialog.showModal();query.focus();
}
$('#finderOpen').onclick=openFinder;query.oninput=find;
dialog.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const rows=[...results.querySelectorAll('button')],i=rows.indexOf(e.target);
 if(e.key==='Enter'&&e.target===query){e.preventDefault();rows[0]?.click()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowDown'?rows[i+1]||query:rows[i-1]||query).focus()}
});
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.documentElement.classList.contains('os3-fullscreen')){e.preventDefault();openFinder()}});
let timer;
async function copy(value,message){
 try{await navigator.clipboard.writeText(value);const toast=$('#notice');toast.textContent=message;toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,2400)}
 catch{window.prompt(t('انسخ النص التالي','Copy the text below'),value)}
}
$('#emailAddress').onclick=()=>copy($('#emailAddress').textContent,t('تم نسخ البريد','Email copied'));
function addLink(){
 const link=document.createElement('button');link.className='projectCopy';link.textContent=t('نسخ رابط المشروع','Copy project link');
 link.onclick=()=>copy(location.origin+location.pathname+'#project-'+keys[lab],t('تم نسخ رابط المشروع','Project link copied'));
 $('#labPanel .fileLink').after(link);
}
new MutationObserver(addLink).observe($('#labPanel'),{childList:true});addLink();
function readLink(){
 const i=keys.findIndex(k=>location.hash==='#project-'+k);
 if(i>=0)project(i)
}
window.addEventListener('hashchange',readLink);window.addEventListener('load',readLink);
})();

function emailHint(){
 const address=$('#emailAddress');
 address.title=t('اضغط لنسخ البريد','Click to copy email');
 address.setAttribute('aria-label',address.textContent+' — '+address.title);
}
emailHint();
new MutationObserver(emailHint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

;(()=>{
const mark=$('#autograph');
if('IntersectionObserver' in window&&!reduced){
 mark.classList.add('ready');
 new IntersectionObserver(([e])=>mark.classList.toggle('draw',e.isIntersecting),{threshold:.45}).observe(mark);
}
const sheet=$('#routeSheet'),body=$('#routeBody');
function present(brief){
 body.replaceChildren();
 function add(parent,type,text){const el=document.createElement(type);el.textContent=text;parent.append(el);return el}
 add(body,'small',brief?'F5M / PROFILE':'F5M / ENGINEERING');
 add(body,'h2',brief?t('فهد قاسم','Fahad Qasim'):t('داخل المختبر','Inside the lab')).id='routeTitle';
 add(body,'p',brief?t('جدة · طالب علوم حاسب وتقنية معلومات · التخرج المتوقع 2027','Jeddah · Computer Science and IT student · Expected graduation 2027'):t('اختر تجربة لاستكشاف خطواتها، أو افتح ملف المشروع لمراجعة المنهجية. المحاكاة تعليمية وتعمل داخل المتصفح.','Choose a simulation or review the project method. These educational demos run in the browser.'));
 const rows=brief?[
 [t('المجالات المستهدفة','Areas of interest'),t('الدعم التقني والشبكات، والتدريب في الأمن السيبراني وهندسة أمن الذكاء الاصطناعي.','IT support, networking, and internships in cybersecurity and AI security engineering.')],
 [t('الخبرة العملية','Practical background'),t('دعم المستخدمين وتشخيص أعطال الأنظمة والشبكات. أتدرّب في مختبراتي على إدارة الهويات في Active Directory وتشغيل النماذج محليًا.','User support and system and network troubleshooting. My labs cover identity management in Active Directory and running local AI models.')],
 [t('مشروع مختار','Featured project'),t('مختبر أمن الذكاء الاصطناعي لدراسة موثوقية الإجابات وحدود صلاحيات الوكلاء.','An AI security lab exploring answer reliability and agent permissions.')]]
 :[
 ['AI Security Lab',t('أقارن سلوك النموذج عند إضافة سياق غير موثوق، وأراجع ما إذا كان التزم بالمهمة وحدود الصلاحيات.','Compare model behavior with untrusted context and review adherence to task and permission boundaries.')],
 ['Ollama Local AI',t('أشغّل النموذج محليًا وأقارن جودة الإجابات وزمن الاستجابة ضمن إمكانات الجهاز.','Run a model locally and compare response quality and latency within hardware limits.')],
 ['Active Directory Lab',t('أراجع حالة الحساب وسياسة القفل وتسلسل الأحداث لفهم سبب تعذّر تسجيل الدخول.','Examine account state, lockout policy and event timing to explain sign-in issues.')]];
 rows.forEach(([name,desc])=>{const a=add(body,'article','');add(a,'strong',name);add(a,'p',desc)});
 const nav=add(body,'nav','');
 const link=(title,action)=>{add(nav,'button',title).onclick=()=>{sheet.close();action()}};
 const demo=i=>{lab=i;renderLabs();go('os-preview')};
 if(brief){
 link(t('تواصل معي','Contact'),()=>go('future'));link(t('المهارات','Skills'),()=>go('skills'));link(t('المشروع','Project'),()=>demo(0))
 }else{
 ['AI Security','Ollama','Active Directory'].forEach((title,i)=>link(title,()=>demo(i)));
 link(t('الطرفية','Terminal'),()=>go('terminal'))
 }
 sheet.showModal();sheet.scrollTop=0;
}
$$('[data-path]').forEach(b=>b.onclick=()=>present(b.dataset.path==='brief'));
})();
