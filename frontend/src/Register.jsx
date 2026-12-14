import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ShieldCheck } from 'lucide-react';
import { api, errorMessage } from './api';

export default function Register() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    invitationCode: '',
  });

  const [message, setMessage] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setMessage('');
    setBusy(true);

    try {
      const { data } = await api.post('/auth/register', form);
      setMessage(data.message);
      await api.post('/auth/login', { email: form.email, password: form.password }).then(({ data: s }) => {
        localStorage.setItem('archivage_token', s.token);
        localStorage.setItem('archivage_user', JSON.stringify(s.user));
        window.location.href = '/';
      });
      setForm({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        invitationCode: '',
      });
    } catch (error) {
      setErr(errorMessage(error));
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
          <span>REJOIGNEZ VOTRE ORGANISATION</span>
          <h1>Vos documents, votre espace, votre mémoire.</h1>
          <p>
            Créez votre compte pour accéder à votre espace documentaire sécurisé.
          </p>
        </div>

        <div className="art-foot">
          Une gestion documentaire claire et sécurisée.
        </div>
      </div>

      <div className="login-side">
        <form className="login-form" onSubmit={submit}>
          <div className="eyebrow">CRÉATION DE COMPTE</div>
          <h2>Créer un compte</h2>
          <p>Renseignez vos informations pour rejoindre votre organisation.</p>

          <label>Prénom</label>
          <input
            name="firstName"
            required
            minLength="2"
            value={form.firstName}
            onChange={handleChange}
            placeholder="Votre prénom"
          />

          <label>Nom</label>
          <input
            name="lastName"
            required
            minLength="2"
            value={form.lastName}
            onChange={handleChange}
            placeholder="Votre nom"
          />

          <label>Adresse e-mail</label>
          <input
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="nom@organisation.com"
          />

          <label>Mot de passe</label>
          <input
            name="password"
            type="password"
            required
            minLength="8"
            value={form.password}
            onChange={handleChange}
            placeholder="8 caractères minimum"
          />

          <label>Code d'invitation</label>
          <input
            name="invitationCode"
            required
            value={form.invitationCode}
            onChange={handleChange}
            placeholder="Code fourni par votre organisation"
          />

          {err && <p className="error">{err}</p>}
          {message && <p className="success">{message}</p>}

          <button className="primary-btn full-btn" disabled={busy}>
            {busy ? 'Création...' : 'Créer mon compte →'}
          </button>

          <small className="secure-note">
            <ShieldCheck size={15} />
            Le code vous rattache à votre organisation.
          </small>

          <p>
            Vous avez déjà un compte ? <Link to="/login">Se connecter</Link>
          </p>
        </form>

        <div className="login-copyright">
          © 2026 ArchiDocs · Plateforme d'archivage électronique
        </div>
      </div>
    </div>
  );
}