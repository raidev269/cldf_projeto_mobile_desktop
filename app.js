window.addEventListener('load',()=>{try{new window.VLibras.Widget('https://vlibras.gov.br/app')}catch(e){}});

/* ---------- Estado (localStorage, com fallback em memória) ---------- */
const K='cldf-cidada-v1';
const seed={users:[],
 session:null,xp:0,medals:[],follow:{},enroll:[],prog:{},
 eventos:[],cursos:[],noticias:[],conteudos:[],ouv:[]};
let S;
try{S=Object.assign({},seed,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){S=structuredClone(seed)}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let PL=[];
let CURSOS_PADRAO=[];

/* ---------- Acessibilidade ---------- */
let fs=100;
function fonte(d){fs=d?Math.min(160,Math.max(80,fs+d*10)):100;document.documentElement.style.setProperty('--fs',fs+'%')}
function tema(t){document.documentElement.dataset.theme=t;['claro','escuro','contraste'].forEach(x=>$('#t-'+x).setAttribute('aria-pressed',x===t))}
tema('claro');
function ler(){const b=$('#b-ler');if(!('speechSynthesis' in window))return alert('Seu navegador não suporta leitura em voz alta.');
 if(speechSynthesis.speaking){speechSynthesis.cancel();b.setAttribute('aria-pressed',false);return}
 const u=new SpeechSynthesisUtterance($('#app').innerText);u.lang='pt-BR';u.onend=()=>b.setAttribute('aria-pressed',false);speechSynthesis.speak(u);b.setAttribute('aria-pressed',true)}
let rec;
function voz(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,b=$('#b-voz');
 if(!SR)return alert('Comando de voz não suportado neste navegador (use o Chrome).');
 if(rec){rec.stop();rec=null;b.setAttribute('aria-pressed',false);return}
 rec=new SR();rec.lang='pt-BR';rec.continuous=true;
 rec.onresult=e=>{const f=e.results[e.results.length-1][0].transcript.toLowerCase();
  const m={'início':'','inicio':'','eventos':'eventos','cursos':'cursos','infantil':'infantil','jovem':'jovem','cidadão':'cidadao','cidadao':'cidadao','servidor':'servidor','entrar':'login'};
  for(const k in m)if(f.includes(k)){location.hash='#/'+m[k];break}
  if(f.includes('ouvidoria'))ouv();
  if(f.includes('ler')||f.includes('leia'))ler();
  const q=f.match(/pesquisar (.+)/);if(q){location.hash='#/cidadao';setTimeout(()=>{const i=$('#busca');if(i){i.value=q[1];filtraPL()}},100)}};
 rec.onend=()=>{if(rec)try{rec.start()}catch(e){}};rec.start();b.setAttribute('aria-pressed',true)}
function ouv(){$('#ouv-m').textContent='';$('#dlg').showModal()}
function enviaOuv(e){e.preventDefault();const t=$('#ouv-t').value.trim();if(!t){$('#ouv-m').textContent='Escreva uma mensagem antes de enviar.';return}
 S.ouv.push({t,d:new Date().toISOString()});save();$('#ouv-t').value='';$('#ouv-m').textContent='Mensagem registrada. Obrigado!'}

/* ---------- Sessão e rotas ---------- */
const ROTAS={'':inicio,eventos:eventos,cursos:cursos,infantil:infantil,jovem:jovem,cidadao:cidadao,servidor:servidor,cms:cms,login:login};
const GUARDA={jovem:['jovem'],cidadao:['cidadao'],servidor:['servidor'],cms:['gestor']};
function route(){
 const r=(location.hash.replace('#/','')||'').split('?')[0];
 const app=$('#app');app.classList.toggle('big',r==='cidadao');
 if(GUARDA[r]&&!(S.session&&GUARDA[r].includes(S.session.role))){
  app.innerHTML=`<h1>Acesso restrito</h1><p>Esta área é exclusiva para o perfil correspondente. Entre com sua conta para continuar.</p><a class="btn" href="#/login">Entrar</a>`;nav(r);return}
 (ROTAS[r]||inicio)(app);nav(r);app.focus({preventScroll:true});window.scrollTo(0,0)}
function nav(r){
 const L=[['','Início'],['eventos','Eventos'],['cursos','Cursos'],['infantil','Portais'],['cidadao','Transparência']];
 $('#nav').innerHTML=L.map(([h,t])=>`<a href="#/${h}" class="${r===h?'on':''}">${t}</a>`).join('');
 $('#user').innerHTML=S.session?`<span>Olá, ${esc(S.session.nome.split(' ')[0])}</span> <button class="btn line" onclick="sair()">Sair</button>`:`<a class="btn" href="#/login">Entrar</a>`}
function sair(){S.session=null;save();location.hash='#/';route()}
function destino(role){return {jovem:'jovem',cidadao:'cidadao',servidor:'servidor',gestor:'cms'}[role]}
window.addEventListener('hashchange',route);

/* ---------- Páginas públicas ---------- */
const listaEv=()=>S.eventos.length?S.eventos.map(e=>`<div class="card"><span class="tag">${esc(e.pub)}</span><h3>${esc(e.t)}</h3><p>${esc(e.data||'')} ${esc(e.desc||'')}</p></div>`).join(''):`<div class="empty">Nenhum evento publicado ainda. Os gestores de conteúdo cadastram a agenda pelo painel CMS.</div>`;
const listaCu=(f=()=>true)=>{const c=[...CURSOS_PADRAO.map(x=>({...x,base:1})),...S.cursos].filter(f);return c.map((x,i)=>`<div class="card"><span class="tag">${esc(x.p==='todos'?'Aberto a todos':x.p)}</span><h3>${esc(x.t)}</h3><p>${esc(x.d||'')}</p>${S.session&&S.session.role!=='gestor'?`<button class="btn" onclick="inscrever('${esc(x.t).replace(/'/g,'’')}')">${S.enroll.includes(x.t)?'Inscrito ✓':'Inscrever-se'}</button>`:'<a class="btn line" href="#/login">Entre para se inscrever</a>'}</div>`).join('')};
function inicio(a){
 a.innerHTML=`<section class="hero"><div><span class="tag" style="color:#fff;background:#ffffff22;border-color:#ffffff44">Cidadania começa com informação</span>
 <h1>Uma plataforma, muitos caminhos</h1><p>Acompanhe a Câmara Legislativa, aprenda como as leis funcionam e participe, em linguagem feita para cada fase da vida.</p>
 <p><a class="btn am" href="#portais" onclick="document.getElementById('portais').scrollIntoView();return false">Encontrar meu portal</a> <a class="btn line" href="#/eventos">Explorar agenda</a></p></div>
 <div class="live"><span class="badge">AO VIVO</span><h3>Sessão Plenária em tempo real</h3><p>Projeto em pauta: <b>PL 1.245/2025</b> – Programa Distrital de Educação.</p><a class="btn am" href="#/cidadao">Acompanhar</a></div></section>
 <h2 id="portais">Escolha seu espaço</h2><div class="grid">
 <a class="card p-inf" href="#/infantil" style="text-decoration:none"><h3>Portal Infantil</h3><p>Até 11 anos. Jogos, gibis e desenhos para colorir. Sem cadastro.</p></a>
 <a class="card p-jov" href="#/jovem" style="text-decoration:none"><h3>Portal Jovem</h3><p>12 a 17 anos. Primeiro voto, XP, medalhas e RPG.</p></a>
 <a class="card p-cid" href="#/cidadao" style="text-decoration:none"><h3>Portal Cidadão</h3><p>18+ anos. Sessões, projetos de lei e cursos.</p></a>
 <a class="card p-srv" href="#/servidor" style="text-decoration:none"><h3>Portal do Servidor</h3><p>Capacitação interna e AVA.</p></a></div>
 <h2>Próximos eventos</h2><div class="grid">${listaEv()}</div><p><a href="#/eventos">Ver agenda completa</a></p>
 <h2>Escola do Legislativo: aprenda no seu ritmo</h2><div class="grid">${listaCu(x=>x.p==='todos')}</div><p><a href="#/cursos">Ver todos os cursos</a></p>
 ${S.noticias.length?`<h2>Notícias</h2><div class="grid">${S.noticias.map(n=>`<div class="card"><h3>${esc(n.t)}</h3><p>${esc(n.desc||'')}</p></div>`).join('')}</div>`:''}`}
function eventos(a){a.innerHTML=`<h1>Vitrine de eventos</h1><p>Programação de eventos, audiências e atividades da Câmara Legislativa. Acesso livre.</p><div class="grid">${listaEv()}</div>`}
function cursos(a){a.innerHTML=`<h1>Escola do Legislativo</h1><p>Cursos e capacitações gratuitas para a comunidade. Acesso livre.</p><div class="grid" id="lc">${listaCu(x=>x.p!=='Servidores')}</div>`}
function inscrever(t){t=t.replace(/’/g,"'");if(!S.enroll.includes(t))S.enroll.push(t);save();route()}

/* ---------- Login segmentado ---------- */
let tab='jovem',cad=false;
function login(a){
 const T=[['infantil','Crianças (até 11)'],['jovem','Adolescentes (12–17)'],['cidadao','Adultos e idosos (18+)'],['servidor','Servidores'],['gestor','Gestores de conteúdo']];
 let f='';
 if(tab==='infantil')f=`<p>O Portal Infantil é de acesso livre. Não precisa de cadastro nem de dados pessoais.</p><a class="btn am" href="#/infantil">Entrar no Portal Infantil</a>`;
 else if(tab==='jovem')f=cad?`<label for="e">E-mail</label><input id="e" type="email"><label for="n">Data de nascimento</label><input id="n" type="date"><label for="s">Senha</label><input id="s" type="password"><p><button class="btn vi" onclick="cadJovem()">Criar conta</button></p><p><a href="#" onclick="cad=false;login($('#app'));return false">Já tenho conta</a></p>`
  :`<label for="e">E-mail</label><input id="e" type="email"><label for="s">Senha</label><input id="s" type="password"><p><button class="btn vi" onclick="entrar('jovem','e')">Entrar</button></p><p><a href="#" onclick="cad=true;login($('#app'));return false">Primeiro acesso? Criar conta</a></p>`;
 else if(tab==='cidadao')f=cad?`<label for="nm">Nome completo</label><input id="nm"><label for="e">E-mail</label><input id="e" type="email"><label for="c">Documento de identidade (CPF)</label><input id="c" inputmode="numeric" maxlength="14"><label for="s">Senha</label><input id="s" type="password"><p><button class="btn" onclick="cadCid()">Criar conta</button></p><p><a href="#" onclick="cad=false;login($('#app'));return false">Já tenho conta</a></p>`
  :`<label for="c">CPF</label><input id="c" inputmode="numeric" maxlength="14"><label for="s">Senha</label><input id="s" type="password"><p><button class="btn" onclick="entrar('cidadao','c')">Entrar</button></p><p><a href="#" onclick="cad=true;login($('#app'));return false">Primeiro acesso? Criar conta</a></p>`;
 else f=`<label for="e">E-mail institucional</label><input id="e" type="email"><label for="s">Senha</label><input id="s" type="password"><p><button class="btn" onclick="entrar('${tab}','e')">Entrar</button></p><p class="tag">Demonstração: ${tab}@cldf.leg.br / cldf123. Credenciais internas, sem cadastro público.</p>`;
 a.innerHTML=`<h1>Entrar</h1><p>Escolha seu perfil. Você será levado direto à sua área.</p><div class="tabs">${T.map(([k,t])=>`<button class="${tab===k?'on':''}" onclick="tab='${k}';cad=false;login($('#app'))">${t}</button>`).join('')}</div><div class="form">${f}<p class="msg err" id="m" role="alert"></p></div>`}
const msg=t=>$('#m').textContent=t;
const idade=d=>{const b=new Date(d),h=new Date();let i=h.getFullYear()-b.getFullYear();if(h<new Date(h.getFullYear(),b.getMonth(),b.getDate()))i--;return i};
function cadJovem(){const e=$('#e').value.trim(),n=$('#n').value,s=$('#s').value;
 if(!e||!n||s.length<6)return msg('Preencha e-mail, data de nascimento e uma senha com 6 caracteres ou mais.');
 const i=idade(n);if(i<12||i>17)return msg('O Portal Jovem é para quem tem de 12 a 17 anos.');
 if(S.users.some(u=>u.email===e&&u.role==='jovem'))return msg('Este e-mail já tem cadastro. Use Entrar.');
 S.users.push({role:'jovem',nome:e.split('@')[0],email:e,nasc:n,senha:s});entrarOk(S.users.at(-1))}
function cadCid(){const nm=$('#nm').value.trim(),e=$('#e').value.trim(),c=$('#c').value.replace(/\D/g,''),s=$('#s').value;
 if(!nm||!e||c.length!==11||s.length<6)return msg('Preencha todos os campos. O CPF tem 11 números e a senha, 6 caracteres ou mais.');
 if(S.users.some(u=>u.cpf===c))return msg('Este CPF já tem cadastro. Use Entrar.');
 S.users.push({role:'cidadao',nome:nm,email:e,cpf:c,senha:s});entrarOk(S.users.at(-1))}
function entrar(role,campo){const id=$('#'+campo).value.trim(),s=$('#s').value;
 const u=S.users.find(u=>u.role===role&&(campo==='c'?u.cpf===id.replace(/\D/g,''):u.email===id)&&u.senha===s);
 if(!u)return msg('Dados incorretos. Confira e tente de novo.');entrarOk(u)}
function entrarOk(u){S.session={role:u.role,nome:u.nome,email:u.email};save();location.hash='#/'+destino(u.role)}

/* ---------- Portal Infantil ---------- */
const QZ=[['Toda criança tem direito a…',['Estudar','Trabalhar cedo','Ficar sem casa'],0],['Quem faz as leis do Distrito Federal?',['A Câmara Legislativa','O mercado','O cinema'],0],['Quando devemos respeitar os outros?',['Só às vezes','Sempre','Nunca'],1]];
let qi=0,qp=0;
function quiz(){const b=$('#quiz');if(qi>=QZ.length){b.innerHTML=`<h3>Você acertou ${qp} de ${QZ.length}!</h3><button class="btn am" onclick="qi=0;qp=0;quiz()">Jogar de novo</button>`;return}
 const [q,o,c]=QZ[qi];b.innerHTML=`<h3>${q}</h3>`+o.map((t,i)=>`<button class="opt" onclick="resp(${i},this)">${t}</button>`).join('')}
function resp(i,el){const c=QZ[qi][2];if(i===c)qp++;[...el.parentNode.querySelectorAll('.opt')].forEach((x,j)=>{x.disabled=true;if(j===c)x.classList.add('ok');else if(x===el)x.classList.add('no')});setTimeout(()=>{qi++;quiz()},900)}
function infantil(a){
 a.innerHTML=`<div class="card p-inf"><h1>Portal Infantil</h1><p>Aprenda brincando como a Câmara Legislativa cuida dos direitos das crianças. Sem cadastro, sem coleta de dados.</p></div>
 <h2>Jogo: quiz dos direitos</h2><div class="card" id="quiz"></div>
 <h2>Gibi: A turma e a lei do parquinho</h2><div class="hq"><div>1. Léo vê o parquinho quebrado.</div><div>2. A turma escreve uma carta pedindo conserto.</div><div>3. A deputada leva o pedido para a Câmara.</div><div>4. A lei é votada e o parquinho fica novo!</div></div>
 ${S.conteudos.filter(c=>c.pub==='Infantil').map(c=>`<div class="card" style="margin-top:1rem"><h3>${esc(c.t)}</h3><p>${esc(c.desc||'')}</p></div>`).join('')}
 <h2>Desenho para colorir</h2><div class="noprint" id="cores" style="display:flex;gap:.5rem;margin-bottom:.6rem"></div>
 <canvas id="cv" width="640" height="360"></canvas><p class="noprint"><button class="btn line" onclick="limpa()">Apagar</button> <button class="btn am" onclick="window.print()">Imprimir</button></p>`;
 quiz();colorir()}
let cor='#e5484d';
function limpa(){const c=$('#cv'),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,640,360);x.strokeStyle='#000';x.lineWidth=4;x.lineJoin='round';
 x.beginPath();x.arc(320,120,90,Math.PI,0);x.lineTo(410,160);x.lineTo(230,160);x.closePath();x.stroke();
 x.strokeRect(150,160,340,110);for(let i=0;i<6;i++)x.strokeRect(170+i*53,185,34,85);x.strokeRect(120,270,400,30);x.beginPath();x.moveTo(320,30);x.lineTo(320,60);x.stroke();x.strokeRect(320,30,40,22)}
function colorir(){const c=$('#cv'),x=c.getContext('2d');limpa();
 $('#cores').innerHTML=['#e5484d','#f5b301','#1f9d55','#2563eb','#6d3fd1','#000000'].map(k=>`<button class="sw" style="background:${k}" aria-label="Cor ${k}" onclick="cor='${k}'"></button>`).join('');
 let d=false;const p=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height]};
 c.onpointerdown=e=>{d=true;const[a,b]=p(e);x.beginPath();x.moveTo(a,b)};c.onpointerup=()=>d=false;
 c.onpointermove=e=>{if(!d)return;const[a,b]=p(e);x.strokeStyle=cor;x.lineWidth=12;x.lineCap='round';x.lineTo(a,b);x.stroke()}}

/* ---------- Portal Jovem ---------- */
const MED=[[100,'Eleitor em formação'],[300,'Voz ativa'],[600,'Protagonista']];
function xp(n){S.xp+=n;MED.forEach(([m,t])=>{if(S.xp>=m&&!S.medals.includes(t))S.medals.push(t)});save()}
let votoSel=null;
function jovem(a){
 const nivel=MED.find(([m])=>S.xp<m);const prox=nivel?nivel[0]:S.xp;
 a.innerHTML=`<div class="card p-jov"><h1>Portal Jovem</h1><p>Seu voto e sua voz contam. Aprenda, jogue e ganhe pontos.</p><span class="xp">${S.xp} XP</span> ${S.medals.map(m=>`<span class="tag" style="background:#fff;color:#000">🏅 ${esc(m)}</span>`).join(' ')}<div class="bar2" style="margin-top:.8rem"><i style="width:${Math.min(100,S.xp/prox*100)}%"></i></div></div>
 <h2>Guia do Primeiro Voto</h2><div class="card"><p>Aos 16 e 17 anos o voto é facultativo. É preciso ter o título de eleitor, que pode ser tirado a partir dos 15 anos. Aos 18, o voto passa a ser obrigatório.</p>
 <h3>Simular meu voto</h3><div id="urna">${['Candidata Aurora (11)','Candidato Bruno (22)','Branco','Nulo'].map((c,i)=>`<button class="opt" onclick="votoSel=${i};document.querySelectorAll('#urna .opt').forEach((o,j)=>o.classList.toggle('ok',j===${i}))">${c}</button>`).join('')}</div>
 <button class="btn am" onclick="confirmaVoto()">Confirmar voto</button> <span id="vm" class="msg"></span><p class="tag">Simulação educativa com candidatos fictícios.</p></div>
 <h2>RPG: Episódio 3, batalha de argumentos</h2><div class="card" id="rpg"><p>Um colega diz que jovens não precisam se interessar por política. Como você responde?</p>
 <button class="opt" onclick="rpg(0)">As leis decidem escola, transporte e cultura. Isso me afeta hoje.</button><button class="opt" onclick="rpg(1)">Política é chata, deixa pra lá.</button><button class="opt" onclick="rpg(2)">Prefiro convidar a turma para ver uma sessão e debater depois.</button><p id="rm" class="msg"></p></div>
 <h2>Stories de 60 segundos</h2><div class="grid">${[['A lei que mudou o DF','Como um projeto de lei vira regra para todo mundo.'],['Posso votar aos 16?','Sim, de forma facultativa. Veja como funciona.'],['Por dentro do plenário','Tour interativo pelo espaço onde as leis são votadas.']].map(s=>`<div class="card"><h3>${s[0]}</h3><p>${s[1]}</p><button class="btn vi" onclick="xp(10);jovem($('#app'))">Assistir (+10 XP)</button></div>`).join('')}</div>
 <h2>Minicursos e agenda</h2><div class="grid">${S.conteudos.filter(c=>c.pub==='Jovem').map(c=>`<div class="card"><h3>${esc(c.t)}</h3><p>${esc(c.desc||'')}</p></div>`).join('')||'<div class="empty">Os minicursos aparecem aqui quando forem publicados.</div>'}</div>`}
function confirmaVoto(){if(votoSel===null){$('#vm').textContent='Escolha uma opção.';return}xp(20);$('#vm').textContent='Voto registrado na simulação. +20 XP!';setTimeout(()=>jovem($('#app')),1200)}
function rpg(i){const m=['Ótimo argumento! +50 XP','Será que não vale tentar de novo? +5 XP','Excelente: argumentar e agir. +60 XP'];xp([50,5,60][i]);$('#rm').textContent=m[i];setTimeout(()=>jovem($('#app')),1400)}

/* ---------- Portal Cidadão ---------- */
function cidadao(a){
 a.innerHTML=`<div class="card p-cid"><h1>Portal Cidadão</h1><p>Acompanhe as sessões, consulte projetos de lei e se capacite. Botões ampliados e comando de voz disponíveis.</p></div>
 <h2>Transmissão ao vivo <span class="badge">AO VIVO</span></h2><div class="card"><p>Sessão Plenária em tempo real. Também estão disponíveis as sessões e comissões gravadas.</p><div class="empty">Área do player. Conecte aqui o link oficial da transmissão da CLDF.</div></div>
 <h2>Projetos de lei</h2><label for="busca">Pesquisar projeto</label><input id="busca" oninput="filtraPL()" placeholder="Digite um tema ou número"><div class="grid" id="pls" style="margin-top:1rem"></div>
 <h2>Agenda e cursos</h2><div class="grid">${listaEv()}</div><div class="grid" style="margin-top:1rem">${listaCu(x=>x.p!=='Servidores')}</div>`;filtraPL()}
function filtraPL(){const q=($('#busca').value||'').toLowerCase();
 $('#pls').innerHTML=PL.filter(p=>(p.id+p.t).toLowerCase().includes(q)).map(p=>`<div class="card"><span class="tag">${p.s}</span><h3>${p.id}</h3><p>${p.t}</p><button class="btn ${S.follow[p.id]?'':'line'}" onclick="seguir('${p.id}')">${S.follow[p.id]?'Alertas ativos ✓':'Ativar alertas'}</button></div>`).join('')||'<div class="empty">Nenhum projeto encontrado. Tente outra palavra.</div>'}
function seguir(id){S.follow[id]=!S.follow[id];save();filtraPL()}

/* ---------- Portal do Servidor (AVA) ---------- */
function servidor(a){
 const cs=S.cursos.filter(c=>c.p==='Servidores');
 const base=(window.CURSOS_SERV||[]).map(c=>({t:c.t,d:c.d}));
 const todos=[...base,...cs];
 a.innerHTML=`<div class="card p-srv"><h1>Portal do Servidor</h1><p>Capacitação interna e acompanhamento das atividades legislativas.</p></div>
 <h2>Ambiente Virtual de Aprendizagem</h2><div class="grid">${todos.map(c=>{const p=S.prog[c.t]||0;return`<div class="card"><h3>${esc(c.t)}</h3><p>${esc(c.d||'')}</p><div class="bar2"><i style="width:${p}%"></i></div><p>Progresso: ${p}% ${p===100?'· Nota: 9,0':''}</p>${p<100?`<button class="btn" onclick="aula('${esc(c.t)}')">Concluir próxima aula</button>`:`<button class="btn am" onclick="cert('${esc(c.t)}')">Emitir certificado</button>`}</div>`}).join('')}</div>
 <h2>Agenda institucional</h2><div class="grid">${listaEv()}</div>
 <h2>Transmissões</h2><div class="empty">Sessões Plenárias e Comissões ao vivo. Conecte aqui o link oficial.</div>`}
function aula(t){S.prog[t]=Math.min(100,(S.prog[t]||0)+25);save();servidor($('#app'))}
function cert(t){const w=window.open('','_blank');if(!w)return alert('Permita pop-ups para emitir o certificado.');
 w.document.write(`<body style="font-family:Georgia;text-align:center;padding:60px;border:8px double #0b4a2f;margin:20px"><h1>Certificado</h1><p>Certificamos que <b>${esc(S.session.nome)}</b> concluiu o curso</p><h2>${esc(t)}</h2><p>Câmara Legislativa do Distrito Federal · ${new Date().toLocaleDateString('pt-BR')}</p><script>print()<\/script></body>`);w.document.close()}

/* ---------- CMS ---------- */
function cms(a){
 a.innerHTML=`<h1>Painel de gestão de conteúdo</h1><p>Cadastre e publique. Cada item vai para o público escolhido.</p>
 <div class="form"><label for="tp">Tipo</label><select id="tp" onchange="cmsPub()"><option value="noticias">Notícia</option><option value="eventos">Evento</option><option value="cursos">Curso</option><option value="conteudos">Gibi ou material para colorir (Infantil)</option><option value="mini">Minicurso ou conteúdo interativo (Jovem)</option></select>
 <label for="ti">Título</label><input id="ti"><label for="ds">Descrição</label><textarea id="ds" rows="3"></textarea>
 <label for="dt">Data (eventos)</label><input id="dt" type="date"><label for="pb">Público</label><select id="pb"></select>
 <p><button class="btn" onclick="publica()">Publicar</button></p><p class="msg" id="m"></p></div>
 <h2>Publicado</h2><div class="grid">${[...S.noticias.map((x,i)=>['noticias',i,x,'Notícia']),...S.eventos.map((x,i)=>['eventos',i,x,'Evento']),...S.cursos.map((x,i)=>['cursos',i,x,'Curso']),...S.conteudos.map((x,i)=>['conteudos',i,x,'Conteúdo'])].map(([k,i,x,l])=>`<div class="card"><span class="tag">${l} · ${esc(x.pub||x.p||'Geral')}</span><h3>${esc(x.t)}</h3><button class="btn co" onclick="remove('${k}',${i})">Remover</button></div>`).join('')||'<div class="empty">Nada publicado ainda.</div>'}</div>`;cmsPub()}
function cmsPub(){const t=$('#tp').value;const o={noticias:['Geral'],eventos:['Geral','Infantil','Jovem','Cidadão','Servidores'],cursos:['todos','Jovem','Cidadão','Servidores'],conteudos:['Infantil'],mini:['Jovem']}[t];$('#pb').innerHTML=o.map(x=>`<option>${x}</option>`).join('')}
function publica(){const t=$('#tp').value,ti=$('#ti').value.trim(),ds=$('#ds').value.trim(),pb=$('#pb').value,dt=$('#dt').value;
 if(!ti){$('#m').textContent='Informe um título.';return}
 if(t==='noticias')S.noticias.push({t:ti,desc:ds});
 if(t==='eventos')S.eventos.push({t:ti,desc:ds,pub:pb,data:dt?new Date(dt+'T12:00').toLocaleDateString('pt-BR')+' · ':''});
 if(t==='cursos')S.cursos.push({t:ti,d:ds,p:pb});
 if(t==='conteudos'||t==='mini')S.conteudos.push({t:ti,desc:ds,pub:pb});
 save();cms($('#app'));$('#m').textContent='Publicado.';$('#m').classList.remove('err')}
function remove(k,i){S[k].splice(i,1);save();cms($('#app'))}

/* ---------- Carrega dados.json e inicia ---------- */
async function iniciar(){
 try{
  const d=await (await fetch('dados.json')).json();
  PL=d.projetos_de_lei;
  CURSOS_PADRAO=d.cursos_padrao.filter(c=>c.p==='todos');
  window.CURSOS_SERV=d.cursos_padrao.filter(c=>c.p==='Servidores');
  d.usuarios_demo.forEach(u=>{if(!S.users.some(x=>x.email===u.email&&x.role===u.role))S.users.push(u)});
  if(!S.semeado){S.eventos.push(...d.eventos_iniciais);S.noticias.push(...d.noticias_iniciais);S.semeado=true}
  save();
 }catch(e){console.error('Não foi possível carregar dados.json',e)}
 route();
}
iniciar();
