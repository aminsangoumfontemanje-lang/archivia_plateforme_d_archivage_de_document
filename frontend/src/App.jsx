import React,{createContext,useContext,useEffect,useState}from'react';import{Routes,Route,Navigate,Outlet,useNavigate,NavLink,Link}from'react-router-dom';import{Archive, Bell, BookOpen, Building2, ChartNoAxesCombined, FilePlus2, Files, Folder, History, LogOut, Search, Settings, Users, Menu, X, ShieldCheck}from'lucide-react';import{api,errorMessage}from'./api';
import Register from './Register';
const Auth=createContext(null);const useAuth=()=>useContext(Auth);
function Provider({children}){const[user,setUser]=useState(()=>JSON.parse(localStorage.getItem('archivage_user')||'null'));const login=async(email,password)=>{const{data}=await api.post('/auth/login',{email,password});localStorage.setItem('archivage_token',data.token);localStorage.setItem('archivage_user',JSON.stringify(data.user));setUser(data.user);};const logout=()=>{localStorage.removeItem('archivage_token');localStorage.removeItem('archivage_user');setUser(null);};return <Auth.Provider value={{user,login,logout}}>{children}</Auth.Provider>}
function Guard(){const{user}=useAuth();return user?<Outlet/>:<Navigate to="/login" replace/>}
const M=['LECTEUR','ARCHIVISTE'],ORG=[...M,'ADMIN_ORGANISATION'];
const access={'/':ORG,'/mine':M,'/upload':M,'/documents':ORG,'/review':['ARCHIVISTE'],'/archive':['ARCHIVISTE'],'/categories':['ARCHIVISTE','ADMIN_ORGANISATION'],'/users':['ADMIN_ORGANISATION'],'/history':['ADMIN_ORGANISATION'],'/alerts':M,'/organizations':['ADMIN_PLATEFORME']};
const links=[['/','Tableau de bord',ChartNoAxesCombined],['/mine','Mon espace',Folder],['/upload','Déposer un document',FilePlus2],['/review','À publier',BookOpen],['/documents','Documents publics',Search],['/archive','Archives',Archive],['/categories','Catégories',Folder],['/users','Utilisateurs',Users],['/history','Journal',History],['/alerts','Alertes',Bell],['/organizations','Organisations',Building2]];
function Only({path,children}){const{user}=useAuth();return access[path].includes(user.role)?children:<Navigate to={user.role==='ADMIN_PLATEFORME'?'/organizations':'/'} replace/>}
function Layout(){const{user,logout}=useAuth();const[open,setOpen]=useState(false);const visible=links.filter(([p])=>access[p].includes(user.role));return <div className="shell"><aside className={`sidebar ${open?'show':''}`}><div className="brand"><div className="brand-icon"><BookOpen size={21}/></div><div><b>ArchiDocs</b><small>GESTION DOCUMENTAIRE</small></div><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div><div className="org-chip"><Building2 size={16}/><span>{user.organization||'Administration plateforme'}</span></div><nav>{visible.map(([to,label,Icon])=><NavLink end={to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav-link active':'nav-link'} to={to} key={to}><Icon size={18}/>{label}</NavLink>)}</nav><div className="sidebar-bottom"><div className="profile"><div className="avatar">{user.firstName?.[0]}{user.lastName?.[0]}</div><div className="profile-text"><b>{user.firstName} {user.lastName}</b><small>{user.role.replaceAll('_',' ')}</small></div><button title="Déconnexion" onClick={logout} className="icon-btn"><LogOut size={17}/></button></div></div></aside><main className="main"><header className="topbar"><button className="menu-btn" onClick={()=>setOpen(true)}><Menu/></button><div className="breadcrumb">Espace de travail <span>/</span> <b>Gestion documentaire</b></div><div className="top-right"><span className="status-dot"/> Système opérationnel <div className="top-avatar">{user.firstName?.[0]}</div></div></header><div className="content"><Outlet/></div></main></div>}
function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Stat({label,value,detail,Icon,tone='green'}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value??'—'}</div><div className="stat-detail">{detail}</div></div>}
function Dashboard(){const[data,setData]=useState(null);const[alerts,setAlerts]=useState([]);const[err,setErr]=useState('');useEffect(()=>{Promise.all([api.get('/dashboard'),api.get('/notifications')]).then(([a,b])=>{setData(a.data);setAlerts(b.data)}).catch(e=>setErr(errorMessage(e)));},[]);return <><PageHead eyebrow="TABLEAU DE BORD" title="Vue d’ensemble" desc="Suivez l’activité et l’état de votre espace documentaire." action={<span className="date-pill">● Données en direct</span>}/>{err&&<p className="error">{err}</p>}<div className="stats-grid"><Stat label="Mes documents privés" value={data?.mine} Icon={Folder}/><Stat label="En attente" value={data?.pending} Icon={Bell} tone="orange"/><Stat label="Publics" value={data?.published} Icon={BookOpen} tone="blue"/><Stat label="Utilisateurs actifs" value={data?.users} Icon={Users} tone="purple"/></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Activité documentaire</h3><p>Indicateurs de votre organisation</p></div><span className="tag">Synthèse</span></div><div className="metric-row"><div><span>Catégories</span><b>{data?.categories??'—'}</b></div><div><span>Alertes de conservation</span><b className={data?.retentionAlerts?'warn-text':''}>{data?.retentionAlerts??'—'}</b></div></div><div className="progress-label"><span>Documents actifs</span><b>{data?.documents?Math.round(data.active/data.documents*100):0}%</b></div><div className="progress"><i style={{width:`${data?.documents?data.active/data.documents*100:0}%`}}/></div><div className="hint"><ShieldCheck size={18}/> Vos documents sont isolés dans l’espace de votre organisation.</div></section><section className="panel"><div className="panel-head"><div><h3>À surveiller</h3><p>Échéances de conservation dans les 30 jours</p></div><Bell size={19}/></div>{alerts.length?alerts.slice(0,5).map(a=><div className="alert-row" key={a.id}><div className="alert-symbol">!</div><div><b>{a.originalName}</b><small>{a.expired?'Durée dépassée':'Échéance proche'} · {new Date(a.retentionUntil).toLocaleDateString('fr-FR')}</small></div></div>):<div className="empty small-empty">Aucune échéance à signaler.</div>}</section></div><div className="bottom-note">ArchiDocs <span>•</span> Plateforme de gestion et de conservation documentaire</div></>}
const STATE={PRIVATE:'Privé',PENDING:'En attente',PUBLIC:'Public'};
function Documents({status='ACTIVE',mode='public'}){const[items,setItems]=useState([]),[q,setQ]=useState(''),[cats,setCats]=useState([]),[categoryId,setCategoryId]=useState(''),[err,setErr]=useState(''),[versions,setVersions]=useState(null);const{user}=useAuth();const arch=user.role==='ARCHIVISTE';
const params={status,q:q||undefined,categoryId:categoryId||undefined,...(mode==='mine'?{mine:1}:mode==='review'?{visibility:'PENDING'}:status==='ACTIVE'?{visibility:'PUBLIC'}:{})};
const load=()=>api.get('/documents',{params}).then(r=>setItems(r.data.items)).catch(e=>setErr(errorMessage(e)));useEffect(()=>{setErr('');setVersions(null);load();api.get('/categories').then(r=>setCats(r.data)).catch(()=>{});},[status,mode,categoryId]);
const run=async f=>{setErr('');try{await f();await load();}catch(e){setErr(errorMessage(e));}};
const open=(d,download)=>run(async()=>{const r=await api.get(`/documents/${d.id}/file${download?'?download=1':''}`,{responseType:'blob'});const a=document.createElement('a');a.href=URL.createObjectURL(r.data);if(download)a.download=d.originalName;else a.target='_blank';a.click();});
const newVersion=(d,file)=>run(()=>{const fd=new FormData();fd.append('file',file);fd.append('versionOf',d.id);return api.post('/documents',fd);});
const title=status==='ARCHIVED'?'Archives':mode==='mine'?'Mon espace':mode==='review'?'Documents soumis':'Documents publics';
return <><PageHead eyebrow="BIBLIOTHÈQUE" title={title} desc="Les droits sont vérifiés par le serveur."/><div className="toolbar"><div className="searchbox"><Search size={18}/><input placeholder="Rechercher par nom ou description…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/></div><select value={categoryId} onChange={e=>setCategoryId(e.target.value)}><option value="">Toutes les catégories</option>{cats.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select><button className="secondary-btn" onClick={load}>Filtrer</button></div>{err&&<p className="error">{err}</p>}<div className="table-panel"><div className="table-wrap"><table><thead><tr><th>DOCUMENT</th><th>CATÉGORIE</th><th>AJOUTÉ LE</th><th>ÉTAT</th><th>ACTIONS</th></tr></thead><tbody>{items.map(d=>{const own=d.uploaderId===user.id;return <tr key={d.id}><td><b>{d.originalName}</b> (v{d.version})<br/><small>{d.uploader.firstName} {d.uploader.lastName}</small></td><td>{arch||(own&&user.role==='LECTEUR')?<select value={d.categoryId||''} onChange={e=>run(()=>api.patch(`/documents/${d.id}/category`,{categoryId:e.target.value}))}><option value="" disabled>À classer</option>{cats.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select>:d.category?.name||'—'}</td><td>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</td><td><span className="state">{d.status==='ARCHIVED'?'Archivé':STATE[d.visibility]}</span></td><td><div className="actions"><button onClick={()=>open(d)}>Voir</button><button onClick={()=>open(d,true)}>Télécharger</button><button onClick={()=>run(async()=>setVersions((await api.get(`/documents/${d.id}/versions`)).data))}>Versions</button>{own&&d.visibility==='PRIVATE'&&<button onClick={()=>run(()=>api.patch(`/documents/${d.id}/submit`))}>Soumettre</button>}{own&&mode==='mine'&&<label>Nouvelle version<input type="file" hidden onChange={e=>e.target.files[0]&&newVersion(d,e.target.files[0])}/></label>}{arch&&d.visibility==='PENDING'&&<button onClick={()=>run(()=>api.patch(`/documents/${d.id}/publish`))}>Publier</button>}{arch&&d.visibility==='PUBLIC'&&<button onClick={()=>run(()=>api.patch(`/documents/${d.id}/${d.status==='ARCHIVED'?'restore':'archive'}`))}>{d.status==='ARCHIVED'?'Restaurer':'Archiver'}</button>}{((own&&d.visibility==='PRIVATE')||(arch&&d.visibility==='PUBLIC'))&&<button className="danger-link" onClick={()=>confirm('Supprimer ce document ?')&&run(()=>api.delete(`/documents/${d.id}`))}>Supprimer</button>}</div></td></tr>})}</tbody></table>{!items.length&&<div className="empty">Aucun document à afficher.</div>}</div></div>{versions&&<div className="panel"><h3>Versions</h3>{versions.map(v=><p key={v.id}>v{v.version} · {v.originalName} · {STATE[v.visibility]} · SHA-256 {v.sha256.slice(0,16)}…</p>)}</div>}</>}
function Upload(){const[cats,setCats]=useState([]),[file,setFile]=useState(null),[categoryId,setCategoryId]=useState(''),[description,setDescription]=useState(''),[retentionUntil,setRetention]=useState(''),[msg,setMsg]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);useEffect(()=>{api.get('/categories').then(r=>setCats(r.data)).catch(e=>setErr(errorMessage(e)));},[]);const submit=async e=>{e.preventDefault();setErr('');setMsg('');if(!file){setErr('Sélectionnez un fichier.');return;}const fd=new FormData();fd.append('file',file);if(categoryId)fd.append('categoryId',categoryId);if(description)fd.append('description',description);if(retentionUntil)fd.append('retentionUntil',new Date(retentionUntil).toISOString());setBusy(true);try{await api.post('/documents',fd);setMsg('Document déposé avec succès.');setFile(null);e.target.reset();}catch(x){setErr(errorMessage(x));}finally{setBusy(false);}};return <><PageHead eyebrow="BIBLIOTHÈQUE" title="Déposer un document" desc="Ajoutez un fichier à votre espace sécurisé."/><form className="form-panel" onSubmit={submit}><div className="form-section"><h3>Informations du document</h3><p>Les métadonnées facilitent le classement et la recherche.</p><label>Fichier à déposer <span>*</span></label><label className="dropzone"><FilePlus2 size={27}/><b>{file?.name||'Cliquez pour choisir un fichier'}</b><small>PDF, images, texte, Word ou Excel · 20 Mo maximum</small><input type="file" required onChange={e=>setFile(e.target.files[0])}/></label><div className="form-grid"><div><label>Catégorie</label><select value={categoryId} onChange={e=>setCategoryId(e.target.value)}><option value="">Sans catégorie</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label>Date limite de conservation</label><input type="date" value={retentionUntil} onChange={e=>setRetention(e.target.value)}/></div></div><label>Description</label><textarea rows="4" placeholder="Décrivez brièvement le contenu du document…" value={description} onChange={e=>setDescription(e.target.value)}/></div>{err&&<p className="error">{err}</p>}{msg&&<p className="success">{msg}</p>}<div className="form-footer"><span>Le fichier est stocké dans un espace privé.</span><button className="primary-btn" disabled={busy}>{busy?'Envoi…':'Déposer le document'}</button></div></form></>}
function Categories(){const[items,setItems]=useState([]),[name,setName]=useState(''),[description,setDesc]=useState(''),[retentionDays,setDays]=useState(''),[err,setErr]=useState('');const{user}=useAuth();const load=()=>api.get('/categories').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(()=>{load();},[]);const submit=async e=>{e.preventDefault();try{await api.post('/categories',{name,description,retentionDays:retentionDays?Number(retentionDays):null});setName('');setDesc('');setDays('');load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="CONFIGURATION" title="Catégories" desc="Organisez vos documents avec une nomenclature cohérente."/><div className="split-layout"><section className="panel"><h3>Catégories disponibles</h3>{items.map(c=><div className="category-row" key={c.id}><div className="category-icon"><Folder/></div><div><b>{c.name}</b><small>{c.description||'Sans description'} · {c.retentionDays?`${c.retentionDays} jours de conservation`:'Durée non définie'}</small></div></div>)}{!items.length&&<div className="empty">Aucune catégorie créée.</div>}</section>{['ADMIN_ORGANISATION','ARCHIVISTE'].includes(user.role)&&<form className="panel compact-form" onSubmit={submit}><h3>Nouvelle catégorie</h3><label>Nom *</label><input required minLength="2" value={name} onChange={e=>setName(e.target.value)} placeholder="Ex. Ressources humaines"/><label>Description</label><textarea rows="3" value={description} onChange={e=>setDesc(e.target.value)}/><label>Conservation (jours)</label><input type="number" min="1" value={retentionDays} onChange={e=>setDays(e.target.value)} placeholder="Ex. 3650"/><button className="primary-btn">Créer la catégorie</button>{err&&<p className="error">{err}</p>}</form>}</div></>}
function UsersPage(){const[items,setItems]=useState([]),[form,setForm]=useState({firstName:'',lastName:'',email:'',password:'',role:'LECTEUR'}),[err,setErr]=useState('');const load=()=>api.get('/users').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(() => { load();},[]);const submit=async e=>{e.preventDefault();try{await api.post('/users',form);setForm({firstName:'',lastName:'',email:'',password:'',role:'LECTEUR'});load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="ADMINISTRATION" title="Utilisateurs" desc="Gérez les comptes et les rôles de votre organisation."/><div className="split-layout"><section className="panel"><h3>Comptes de l’organisation</h3>{items.map(u=><div className="user-row" key={u.id}><div className="avatar">{u.firstName[0]}{u.lastName[0]}</div><div className="grow"><b>{u.firstName} {u.lastName}</b><small>{u.email}</small></div><select value={u.role} onChange={async e=>{try{await api.patch(`/users/${u.id}`,{role:e.target.value});load();}catch(x){setErr(errorMessage(x));}}}><option value="LECTEUR">Lecteur</option><option value="ARCHIVISTE">Archiviste</option><option value="ADMIN_ORGANISATION">Administrateur</option></select><span className={`state ${u.isActive?'':'archived'}`}>{u.isActive?'Actif':'Inactif'}</span><button className="text-btn" onClick={async()=>{try{await api.patch(`/users/${u.id}`,{isActive:!u.isActive});load();}catch(e){setErr(errorMessage(e));}}}>{u.isActive?'Désactiver':'Activer'}</button></div>)}{!items.length&&<div className="empty">Aucun utilisateur.</div>}</section><form className="panel compact-form" onSubmit={submit}><h3>Créer un compte</h3><label>Prénom *</label><input required value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/><label>Nom *</label><input required value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/><label>E-mail *</label><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Mot de passe temporaire *</label><input required minLength="12" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><label>Rôle</label><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="LECTEUR">Lecteur</option><option value="ARCHIVISTE">Archiviste</option><option value="ADMIN_ORGANISATION">Administrateur organisation</option></select><button className="primary-btn">Créer l’utilisateur</button>{err&&<p className="error">{err}</p>}</form></div></>}
function HistoryPage(){const[items,setItems]=useState([]),[err,setErr]=useState(''),[f,setF]=useState({});useEffect(()=>{api.get('/history',{params:f}).then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));},[f]);return <><PageHead eyebrow="TRAÇABILITÉ" title="Historique des opérations" desc="Retrouvez les actions effectuées dans votre organisation."/>{err&&<p className="error">{err}</p>}<div className="toolbar"><select onChange={e=>setF({...f,operation:e.target.value||undefined})}><option value="">Toutes les opérations</option>{['LOGIN','CREATE_USER','UPDATE_USER','UPLOAD','VIEW','DOWNLOAD','SUBMIT','PUBLISH','CLASSIFY','ARCHIVE','RESTORE','DELETE'].map(o=><option key={o}>{o}</option>)}</select><label>Du <input type="date" onChange={e=>setF({...f,from:e.target.value||undefined})}/></label><label>Au <input type="date" onChange={e=>setF({...f,to:e.target.value||undefined})}/></label></div><div className="table-panel"><div className="table-wrap"><table><thead><tr><th>DATE</th><th>UTILISATEUR</th><th>OPÉRATION</th><th>TYPE</th><th>IDENTIFIANT</th></tr></thead><tbody>{items.map(x=><tr key={x.id}><td>{new Date(x.createdAt).toLocaleString('fr-FR')}</td><td>{x.user?`${x.user.firstName} ${x.user.lastName}`:'Système'}</td><td><span className="state">{x.operation}</span></td><td>{x.entityType}</td><td className="mono">{x.entityId||'—'}</td></tr>)}</tbody></table>{!items.length&&<div className="empty">Aucune opération enregistrée.</div>}</div></div></>}
function Alerts(){const[items,setItems]=useState([]);useEffect(()=>{api.get('/notifications').then(r=>setItems(r.data)).catch(()=>{});},[]);return <><PageHead eyebrow="CONSERVATION" title="Alertes et échéances" desc="Documents dont la durée de conservation arrive à échéance ou est dépassée."/><div className="panel">{items.map(a=><div className="alert-row" key={a.id}><div className="alert-symbol">!</div><div><b>{a.originalName}</b><small>{a.expired?'Échéance dépassée':'Échéance prochaine'} · {new Date(a.retentionUntil).toLocaleDateString('fr-FR')}</small></div><span className={`state ${a.expired?'archived':''}`}>{a.expired?'En retard':'À venir'}</span></div>)}{!items.length&&<div className="empty">Aucune alerte pour le moment.</div>}</div></>}
function Organizations(){const[items,setItems]=useState([]),[name,setName]=useState(''),[slug,setSlug]=useState(''),[admin,setAdmin]=useState({firstName:'',lastName:'',email:'',password:''}),[editing,setEditing]=useState(null),[err,setErr]=useState('');const load=()=>api.get('/organizations').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(()=>{load();},[]);const submit=async e=>{e.preventDefault();setErr('');try{await api.post('/organizations',{name,slug,admin});setAdmin({firstName:'',lastName:'',email:'',password:''});setName('');setSlug('');load();}catch(e){setErr(errorMessage(e));}};const startEditing=o=>{setErr('');setEditing({id:o.id,name:o.name,slug:o.slug});};const saveEditing=async e=>{e.preventDefault();setErr('');try{await api.patch(`/organizations/${editing.id}`,{name:editing.name,slug:editing.slug});setEditing(null);await load();}catch(e){setErr(errorMessage(e));}};const toggleActive=async o=>{setErr('');try{await api.patch(`/organizations/${o.id}`,{isActive:!o.isActive});await load();}catch(e){setErr(errorMessage(e));}};const regenerateCode=async o=>{if(o.invitationCode&& !confirm('Remplacer le code actuel ?'))return;setErr('');try{await api.post(`/organizations/${o.id}/code`);await load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="ADMINISTRATION GLOBALE" title="Organisations" desc="Gérez les espaces clients sans accéder à leurs contenus documentaires."/><div className="split-layout"><section className="panel"><h3>Espaces enregistrés</h3>{err&&<p className="error">{err}</p>}{items.map(o=><div className="organization-row" key={o.id}><div className="category-icon"><Building2/></div>{editing?.id===o.id?<form className="organization-edit-fields" onSubmit={saveEditing}><input aria-label="Nom de l’organisation" required minLength="2" value={editing.name} onChange={e=>setEditing({...editing,name:e.target.value})}/><input aria-label="Identifiant URL" required pattern="[a-z0-9-]+" value={editing.slug} onChange={e=>setEditing({...editing,slug:e.target.value})}/><button className="text-btn" type="submit">Enregistrer</button><button className="text-btn" type="button" onClick={()=>setEditing(null)}>Annuler</button></form>:<div className="organization-details"><b>{o.name}</b><small>{o.slug} · Code : {o.invitationCode||'aucun'}</small><small>{o._count?.users??0} utilisateur{o._count?.users===1?'':'s'}</small></div>}<div className="organization-actions"><span className={`state ${o.isActive?'':'archived'}`}>{o.isActive?'Active':'Suspendue'}</span><button className="text-btn" onClick={()=>startEditing(o)}>Modifier</button><button className="text-btn" onClick={()=>toggleActive(o)}>{o.isActive?'Désactiver':'Réactiver'}</button><button className="text-btn" onClick={()=>regenerateCode(o)}>Nouveau code</button></div></div>)}{!items.length&&<div className="empty">Aucune organisation.</div>}</section><form className="panel compact-form" onSubmit={submit}><h3>Nouvelle organisation</h3><label>Nom *</label><input required value={name} onChange={e=>setName(e.target.value)}/><label>Identifiant URL *</label><input required pattern="[a-z0-9-]+" value={slug} onChange={e=>setSlug(e.target.value)} placeholder="organisation-exemple"/>{[['firstName','Prénom de l’admin','text'],['lastName','Nom de l’admin','text'],['email','E-mail de l’admin','email'],['password','Mot de passe (12 min.)','password']].map(([k,l,t])=><React.Fragment key={k}><label>{l} *</label><input required type={t} value={admin[k]} onChange={e=>setAdmin({...admin,[k]:e.target.value})}/></React.Fragment>)}<button className="primary-btn">Créer</button>{err&&<p className="error">{err}</p>}</form></div></>}
function Login() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');

    try {
      await login(email, password);
      nav('/');
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-art">
        <div className="login-brand">
          <div className="brand-icon"><BookOpen /></div>
          <b>ArchiDocs</b>
        </div>

        <div className="art-copy">
          <span>VOTRE PATRIMOINE DOCUMENTAIRE</span>
          <h1>La mémoire de votre organisation, en toute confiance.</h1>
          <p>Centralisez, classez et protégez vos documents dans un espace conçu pour durer.</p>
        </div>

        <div className="art-foot">
          Une gestion documentaire claire, sécurisée et maîtrisée.
        </div>
      </div>

      <div className="login-side">
        <form className="login-form" onSubmit={submit}>
          <div className="eyebrow">ESPACE SÉCURISÉ</div>
          <h2>Bienvenue</h2>
          <p>Connectez-vous pour accéder à votre espace documentaire.</p>

          <label>Adresse e-mail</label>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@organisation.com"
          />

          <label>Mot de passe</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Votre mot de passe"
          />

          {err && <p className="error">{err}</p>}

          <button className="primary-btn full-btn" disabled={busy}>
            {busy ? 'Connexion...' : 'Se connecter'} <span>→</span>
          </button>

          <small className="secure-note">
            <ShieldCheck size={15} />
            Connexion protégée · Accès contrôlé par rôle
          </small>

          <p className="register-link">
            Vous n'avez pas encore de compte ?{' '}
            <Link to="/register">Créer un compte</Link>
          </p>
        </form>

        <div className="login-copyright">
          © 2026 ArchiDocs · Plateforme d'archivage électronique
        </div>
      </div>
    </div>
  );
}
export default function App() {
  return (
    <Provider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Guard />}>
          <Route element={<Layout />}>
            <Route index element={<Only path="/"><Dashboard /></Only>} />
            <Route path="mine" element={<Only path="/mine"><Documents mode="mine" /></Only>} />
            <Route path="documents" element={<Only path="/documents"><Documents /></Only>} />
            <Route path="review" element={<Only path="/review"><Documents mode="review" /></Only>} />
            <Route path="archive" element={<Only path="/archive"><Documents status="ARCHIVED" /></Only>} />
            <Route path="upload" element={<Only path="/upload"><Upload /></Only>} />
            <Route path="categories" element={<Only path="/categories"><Categories /></Only>} />
            <Route path="users" element={<Only path="/users"><UsersPage /></Only>} />
            <Route path="history" element={<Only path="/history"><HistoryPage /></Only>} />
            <Route path="alerts" element={<Only path="/alerts"><Alerts /></Only>} />
            <Route path="organizations" element={<Only path="/organizations"><Organizations /></Only>} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Provider>
  );
}