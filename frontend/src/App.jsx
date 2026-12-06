import React,{createContext,useContext,useEffect,useState}from'react';import{Routes,Route,Navigate,Outlet,useNavigate,NavLink,Link}from'react-router-dom';import{Archive, Bell, BookOpen, Building2, ChartNoAxesCombined, FilePlus2, Files, Folder, History, LogOut, Search, Settings, Users, Menu, X, ShieldCheck}from'lucide-react';import{api,errorMessage}from'./api';
import Register from './Register';
const Auth=createContext(null);const useAuth=()=>useContext(Auth);
function Provider({children}){const[user,setUser]=useState(null);const login=async(email,password)=>{const{data}=await api.post('/auth/login',{email,password});localStorage.setItem('archivage_token',data.token);localStorage.setItem('archivage_user',JSON.stringify(data.user));setUser(data.user);};const logout=()=>{localStorage.removeItem('archivage_token');localStorage.removeItem('archivage_user');setUser(null);};return <Auth.Provider value={{user,login,logout}}>{children}</Auth.Provider>}
function Guard(){const{user}=useAuth();return user?<Outlet/>:<Navigate to="/login" replace/>}
const links=[['/','Vue d’ensemble',ChartNoAxesCombined],['/documents','Documents',Files],['/upload','Déposer un document',FilePlus2],['/search','Recherche',Search],['/categories','Catégories',Folder],['/users','Utilisateurs',Users],['/archive','Archives',Archive],['/history','Historique',History],['/alerts','Alertes',Bell]];
function Layout(){const{user,logout}=useAuth();const[open,setOpen]=useState(false);const visible = links.filter(([p]) => {
  if (user.role === 'LECTEUR') {
    return [
      '/documents',
      '/upload',
      '/search',
      '/categories',
      '/archive'
    ].includes(p);
  }

  return !(
    (p === '/users' && user.role !== 'ADMIN_ORGANISATION') ||
    (p === '/history' && user.role === 'LECTEUR')
  );
});return <div className="shell"><aside className={`sidebar ${open?'show':''}`}><div className="brand"><div className="brand-icon"><BookOpen size={21}/></div><div><b>archivia</b><small>GESTION DOCUMENTAIRE</small></div><button className="mobile-close" onClick={()=>setOpen(false)}><X/></button></div><div className="org-chip"><Building2 size={16}/><span>{user.organization||'Administration plateforme'}</span></div><nav>{visible.map(([to,label,Icon])=><NavLink end={to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>isActive?'nav-link active':'nav-link'} to={to} key={to}><Icon size={18}/>{label}</NavLink>)}{user.role==='ADMIN_PLATEFORME'&&<NavLink to="/organizations" className={({isActive})=>isActive?'nav-link active':'nav-link'}><Building2 size={18}/>Organisations</NavLink>}</nav><div className="sidebar-bottom"><div className="profile"><div className="avatar">{user.firstName?.[0]}{user.lastName?.[0]}</div><div className="profile-text"><b>{user.firstName} {user.lastName}</b><small>{user.role.replaceAll('_',' ')}</small></div><button title="Déconnexion" onClick={logout} className="icon-btn"><LogOut size={17}/></button></div></div></aside><main className="main"><header className="topbar"><button className="menu-btn" onClick={()=>setOpen(true)}><Menu/></button><div className="breadcrumb">Espace de travail <span>/</span> <b>Gestion documentaire</b></div><div className="top-right"><span className="status-dot"/> Système opérationnel <div className="top-avatar">{user.firstName?.[0]}</div></div></header><div className="content"><Outlet/></div></main></div>}
function PageHead({eyebrow,title,desc,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Stat({label,value,detail,Icon,tone='green'}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value??'—'}</div><div className="stat-detail">{detail}</div></div>}
function Dashboard(){const[data,setData]=useState(null);const[alerts,setAlerts]=useState([]);const[err,setErr]=useState('');useEffect(()=>{Promise.all([api.get('/dashboard'),api.get('/notifications')]).then(([a,b])=>{setData(a.data);setAlerts(b.data)}).catch(e=>setErr(errorMessage(e)));},[]);return <><PageHead eyebrow="TABLEAU DE BORD" title="Vue d’ensemble" desc="Suivez l’activité et l’état de votre espace documentaire." action={<span className="date-pill">● Données en direct</span>}/>{err&&<p className="error">{err}</p>}<div className="stats-grid"><Stat label="Documents" value={data?.documents} detail="Total enregistré" Icon={Files}/><Stat label="Documents actifs" value={data?.active} detail="Disponibles dans l’espace" Icon={BookOpen} tone="blue"/><Stat label="Documents archivés" value={data?.archived} detail="Conservés en archive" Icon={Archive} tone="purple"/><Stat label="Utilisateurs actifs" value={data?.users} detail="Comptes de l’organisation" Icon={Users} tone="orange"/></div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Activité documentaire</h3><p>Indicateurs de votre organisation</p></div><span className="tag">Synthèse</span></div><div className="metric-row"><div><span>Catégories</span><b>{data?.categories??'—'}</b></div><div><span>Alertes de conservation</span><b className={data?.retentionAlerts?'warn-text':''}>{data?.retentionAlerts??'—'}</b></div></div><div className="progress-label"><span>Documents actifs</span><b>{data?.documents?Math.round(data.active/data.documents*100):0}%</b></div><div className="progress"><i style={{width:`${data?.documents?data.active/data.documents*100:0}%`}}/></div><div className="hint"><ShieldCheck size={18}/> Vos documents sont isolés dans l’espace de votre organisation.</div></section><section className="panel"><div className="panel-head"><div><h3>À surveiller</h3><p>Échéances de conservation dans les 30 jours</p></div><Bell size={19}/></div>{alerts.length?alerts.slice(0,5).map(a=><div className="alert-row" key={a.id}><div className="alert-symbol">!</div><div><b>{a.originalName}</b><small>{a.expired?'Durée dépassée':'Échéance proche'} · {new Date(a.retentionUntil).toLocaleDateString('fr-FR')}</small></div></div>):<div className="empty small-empty">Aucune échéance à signaler.</div>}</section></div><div className="bottom-note">Archivia <span>•</span> Plateforme de gestion et de conservation documentaire</div></>}
function Documents({status='ACTIVE'}){const[items,setItems]=useState([]),[q,setQ]=useState(''),[categories,setCategories]=useState([]),[categoryId,setCategoryId]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);const{user}=useAuth();const load=()=>api.get('/documents',{params:{q,status,categoryId:categoryId||undefined}}).then(r=>setItems(r.data.items)).catch(e=>setErr(errorMessage(e)));useEffect(()=>{load();api.get('/categories').then(r=>setCategories(r.data)).catch(()=>{});},[status,categoryId]);const act=async(id,action)=>{try{await api.patch(`/documents/${id}/${action}`);load();}catch(e){setErr(errorMessage(e));}};const remove=async id=>{if(!confirm('Supprimer ce document ?'))return;try{await api.delete(`/documents/${id}`);load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow={status==='ARCHIVED'?'CONSERVATION':'BIBLIOTHÈQUE'} title={status==='ARCHIVED'?'Documents archivés':'Documents'} desc="Consultez, filtrez et gérez les documents de votre organisation." action={['ADMIN_ORGANISATION','ARCHIVISTE'].includes(user.role)&&<a className="primary-btn" href="/upload"><FilePlus2 size={17}/> Déposer un document</a>}/><div className="toolbar"><div className="searchbox"><Search size={18}/><input placeholder="Rechercher par nom ou description…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/></div><select value={categoryId} onChange={e=>setCategoryId(e.target.value)}><option value="">Toutes les catégories</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select><button className="secondary-btn" onClick={load}>Filtrer</button></div>{err&&<p className="error">{err}</p>}<div className="table-panel"><div className="table-top"><b>{items.length} document(s)</b><span>Accès sécurisé · Organisation courante</span></div><div className="table-wrap"><table><thead><tr><th>DOCUMENT</th><th>CATÉGORIE</th><th>AJOUTÉ LE</th><th>TAILLE</th><th>ÉTAT</th><th>ACTIONS</th></tr></thead><tbody>{items.map(d=><tr key={d.id}><td><div className="file-cell"><div className="file-icon"><Files size={18}/></div><div><b>{d.originalName}</b><small>{d.description||'Aucune description'}</small></div></div></td><td>{d.category?.name||'—'}</td><td>{new Date(d.createdAt).toLocaleDateString('fr-FR')}</td><td>{(Number(d.sizeBytes)/1024/1024).toFixed(2)} Mo</td><td><span className={`state ${d.status==='ARCHIVED'?'archived':''}`}>{d.status==='ARCHIVED'?'Archivé':'Actif'}</span></td><td><div className="actions"><a title="Prévisualiser" href={`${import.meta.env.VITE_API_URL||'http://localhost:5000/api'}/documents/${d.id}/file`} onClick={e=>{e.preventDefault();api.get(`/documents/${d.id}/file`,{responseType:'blob'}).then(r=>window.open(URL.createObjectURL(r.data),'_blank'));}}>Voir</a><a href={`${import.meta.env.VITE_API_URL||'http://localhost:5000/api'}/documents/${d.id}/file?download=1`} onClick={e=>{e.preventDefault();api.get(`/documents/${d.id}/file?download=1`,{responseType:'blob'}).then(r=>{const u=URL.createObjectURL(r.data),a=document.createElement('a');a.href=u;a.download=d.originalName;a.click();URL.revokeObjectURL(u);});}}>Télécharger</a>{['ADMIN_ORGANISATION','ARCHIVISTE'].includes(user.role)&&<button onClick={()=>act(d.id,status==='ARCHIVED'?'restore':'archive')}>{status==='ARCHIVED'?'Restaurer':'Archiver'}</button>}{user.role==='ADMIN_ORGANISATION'&&<button className="danger-link" onClick={()=>remove(d.id)}>Supprimer</button>}</div></td></tr>)}</tbody></table>{!items.length&&<div className="empty">Aucun document à afficher.</div>}</div></div></>}
function Upload(){const[cats,setCats]=useState([]),[file,setFile]=useState(null),[categoryId,setCategoryId]=useState(''),[description,setDescription]=useState(''),[retentionUntil,setRetention]=useState(''),[msg,setMsg]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);useEffect(()=>{api.get('/categories').then(r=>setCats(r.data)).catch(e=>setErr(errorMessage(e)));},[]);const submit=async e=>{e.preventDefault();setErr('');setMsg('');if(!file){setErr('Sélectionnez un fichier.');return;}const fd=new FormData();fd.append('file',file);if(categoryId)fd.append('categoryId',categoryId);if(description)fd.append('description',description);if(retentionUntil)fd.append('retentionUntil',new Date(retentionUntil).toISOString());setBusy(true);try{await api.post('/documents',fd);setMsg('Document déposé avec succès.');setFile(null);e.target.reset();}catch(x){setErr(errorMessage(x));}finally{setBusy(false);}};return <><PageHead eyebrow="BIBLIOTHÈQUE" title="Déposer un document" desc="Ajoutez un fichier à votre espace sécurisé."/><form className="form-panel" onSubmit={submit}><div className="form-section"><h3>Informations du document</h3><p>Les métadonnées facilitent le classement et la recherche.</p><label>Fichier à déposer <span>*</span></label><label className="dropzone"><FilePlus2 size={27}/><b>{file?.name||'Cliquez pour choisir un fichier'}</b><small>PDF, images, texte, Word ou Excel · 20 Mo maximum</small><input type="file" required onChange={e=>setFile(e.target.files[0])}/></label><div className="form-grid"><div><label>Catégorie</label><select value={categoryId} onChange={e=>setCategoryId(e.target.value)}><option value="">Sans catégorie</option>{cats.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label>Date limite de conservation</label><input type="date" value={retentionUntil} onChange={e=>setRetention(e.target.value)}/></div></div><label>Description</label><textarea rows="4" placeholder="Décrivez brièvement le contenu du document…" value={description} onChange={e=>setDescription(e.target.value)}/></div>{err&&<p className="error">{err}</p>}{msg&&<p className="success">{msg}</p>}<div className="form-footer"><span>Le fichier est stocké dans un espace privé.</span><button className="primary-btn" disabled={busy}>{busy?'Envoi…':'Déposer le document'}</button></div></form></>}
function Categories(){const[items,setItems]=useState([]),[name,setName]=useState(''),[description,setDesc]=useState(''),[retentionDays,setDays]=useState(''),[err,setErr]=useState('');const{user}=useAuth();const load=()=>api.get('/categories').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(load,[]);const submit=async e=>{e.preventDefault();try{await api.post('/categories',{name,description,retentionDays:retentionDays?Number(retentionDays):null});setName('');setDesc('');setDays('');load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="CONFIGURATION" title="Catégories" desc="Organisez vos documents avec une nomenclature cohérente."/><div className="split-layout"><section className="panel"><h3>Catégories disponibles</h3>{items.map(c=><div className="category-row" key={c.id}><div className="category-icon"><Folder/></div><div><b>{c.name}</b><small>{c.description||'Sans description'} · {c.retentionDays?`${c.retentionDays} jours de conservation`:'Durée non définie'}</small></div></div>)}{!items.length&&<div className="empty">Aucune catégorie créée.</div>}</section>{['ADMIN_ORGANISATION','ARCHIVISTE'].includes(user.role)&&<form className="panel compact-form" onSubmit={submit}><h3>Nouvelle catégorie</h3><label>Nom *</label><input required minLength="2" value={name} onChange={e=>setName(e.target.value)} placeholder="Ex. Ressources humaines"/><label>Description</label><textarea rows="3" value={description} onChange={e=>setDesc(e.target.value)}/><label>Conservation (jours)</label><input type="number" min="1" value={retentionDays} onChange={e=>setDays(e.target.value)} placeholder="Ex. 3650"/><button className="primary-btn">Créer la catégorie</button>{err&&<p className="error">{err}</p>}</form>}</div></>}
function UsersPage(){const[items,setItems]=useState([]),[form,setForm]=useState({firstName:'',lastName:'',email:'',password:'',role:'LECTEUR'}),[err,setErr]=useState('');const load=()=>api.get('/users').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(() => { load();},[]);const submit=async e=>{e.preventDefault();try{await api.post('/users',form);setForm({firstName:'',lastName:'',email:'',password:'',role:'LECTEUR'});load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="ADMINISTRATION" title="Utilisateurs" desc="Gérez les comptes et les rôles de votre organisation."/><div className="split-layout"><section className="panel"><h3>Comptes de l’organisation</h3>{items.map(u=><div className="user-row" key={u.id}><div className="avatar">{u.firstName[0]}{u.lastName[0]}</div><div className="grow"><b>{u.firstName} {u.lastName}</b><small>{u.email}</small></div><span className="role-chip">{u.role.replaceAll('_',' ')}</span><span className={`state ${u.isActive?'':'archived'}`}>{u.isActive?'Actif':'Inactif'}</span><button className="text-btn" onClick={async()=>{try{await api.delete(`/users/${u.id}`);load();}catch(e){setErr(errorMessage(e));}}}>Désactiver</button></div>)}{!items.length&&<div className="empty">Aucun utilisateur.</div>}</section><form className="panel compact-form" onSubmit={submit}><h3>Créer un compte</h3><label>Prénom *</label><input required value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})}/><label>Nom *</label><input required value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})}/><label>E-mail *</label><input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/><label>Mot de passe temporaire *</label><input required minLength="12" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><label>Rôle</label><select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="LECTEUR">Lecteur</option><option value="ARCHIVISTE">Archiviste</option><option value="ADMIN_ORGANISATION">Administrateur organisation</option></select><button className="primary-btn">Créer l’utilisateur</button>{err&&<p className="error">{err}</p>}</form></div></>}
function HistoryPage(){const[items,setItems]=useState([]),[err,setErr]=useState('');useEffect(()=>{api.get('/history').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));},[]);return <><PageHead eyebrow="TRAÇABILITÉ" title="Historique des opérations" desc="Retrouvez les actions effectuées dans votre organisation."/>{err&&<p className="error">{err}</p>}<div className="table-panel"><div className="table-wrap"><table><thead><tr><th>DATE</th><th>UTILISATEUR</th><th>OPÉRATION</th><th>TYPE</th><th>IDENTIFIANT</th></tr></thead><tbody>{items.map(x=><tr key={x.id}><td>{new Date(x.createdAt).toLocaleString('fr-FR')}</td><td>{x.user?`${x.user.firstName} ${x.user.lastName}`:'Système'}</td><td><span className="state">{x.operation}</span></td><td>{x.entityType}</td><td className="mono">{x.entityId||'—'}</td></tr>)}</tbody></table>{!items.length&&<div className="empty">Aucune opération enregistrée.</div>}</div></div></>}
function Alerts(){const[items,setItems]=useState([]);useEffect(()=>{api.get('/notifications').then(r=>setItems(r.data)).catch(()=>{});},[]);return <><PageHead eyebrow="CONSERVATION" title="Alertes et échéances" desc="Documents dont la durée de conservation arrive à échéance ou est dépassée."/><div className="panel">{items.map(a=><div className="alert-row" key={a.id}><div className="alert-symbol">!</div><div><b>{a.originalName}</b><small>{a.expired?'Échéance dépassée':'Échéance prochaine'} · {new Date(a.retentionUntil).toLocaleDateString('fr-FR')}</small></div><span className={`state ${a.expired?'archived':''}`}>{a.expired?'En retard':'À venir'}</span></div>)}{!items.length&&<div className="empty">Aucune alerte pour le moment.</div>}</div></>}
function Organizations(){const[items,setItems]=useState([]),[name,setName]=useState(''),[slug,setSlug]=useState(''),[err,setErr]=useState('');const load=()=>api.get('/organizations').then(r=>setItems(r.data)).catch(e=>setErr(errorMessage(e)));useEffect(load,[]);const submit=async e=>{e.preventDefault();try{await api.post('/organizations',{name,slug});setName('');setSlug('');load();}catch(e){setErr(errorMessage(e));}};return <><PageHead eyebrow="ADMINISTRATION GLOBALE" title="Organisations" desc="Gérez les espaces clients sans accéder à leurs contenus documentaires."/><div className="split-layout"><section className="panel"><h3>Espaces enregistrés</h3>{items.map(o=><div className="category-row" key={o.id}><div className="category-icon"><Building2/></div><div className="grow"><b>{o.name}</b><small>{o.slug} · {o._count.users} utilisateur(s) · {o._count.documents} document(s)</small></div><span className={`state ${o.isActive?'':'archived'}`}>{o.isActive?'Actif':'Suspendu'}</span><button className="text-btn" onClick={async()=>{await api.patch(`/organizations/${o.id}`,{isActive:!o.isActive});load();}}>{o.isActive?'Suspendre':'Réactiver'}</button></div>)}</section><form className="panel compact-form" onSubmit={submit}><h3>Nouvelle organisation</h3><label>Nom *</label><input required value={name} onChange={e=>setName(e.target.value)}/><label>Identifiant URL *</label><input required pattern="[a-z0-9-]+" value={slug} onChange={e=>setSlug(e.target.value)} placeholder="organisation-exemple"/><button className="primary-btn">Créer</button>{err&&<p className="error">{err}</p>}</form></div></>}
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
          <b>archivia</b>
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
          © 2026 Archivia · Plateforme d'archivage électronique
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
            <Route index element={<Dashboard />} />
            <Route path="documents" element={<Documents />} />
            <Route path="archive" element={<Documents status="ARCHIVED" />} />
            <Route path="upload" element={<Upload />} />
            <Route path="search" element={<Documents />} />
            <Route path="categories" element={<Categories />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="organizations" element={<Organizations />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Provider>
  );
}