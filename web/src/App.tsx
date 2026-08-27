import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { BottomNav } from './components/BottomNav';
import { Loader } from './components/ui';
import { LogoLockup } from './components/Logo';

import Welcome from './screens/Welcome';
import Home from './screens/Home';
import Services from './screens/Services';
import Booking from './screens/Booking';
import MyBookings from './screens/MyBookings';
import Salon, { PostDetail } from './screens/Salon';
import Profile from './screens/Profile';
import Agenda from './screens/admin/Agenda';
import Clients, { ClientDetail } from './screens/admin/Clients';
import Publications from './screens/admin/Publications';
import Stats from './screens/admin/Stats';

/** Écrans où la barre d'onglets est masquée (parcours en pleine page). */
const HIDES_NAV = [/^\/reserver\//, /^\/actualite\//, /^\/pro\/clientes\/.+/, /^\/bienvenue$/];

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Stage>
        <div className="phone" style={{ display: 'grid', placeItems: 'center' }}>
          <div className="fade-in">
            <LogoLockup />
          </div>
        </div>
      </Stage>
    );
  }

  if (!user) {
    return (
      <Stage>
        <div className="phone">
          <Routes>
            <Route path="/bienvenue" element={<Welcome />} />
            <Route path="*" element={<Navigate to="/bienvenue" replace />} />
          </Routes>
        </div>
      </Stage>
    );
  }

  // Comparaison sur le segment complet : `/profil` commence aussi par `/pro`.
  const isPro = location.pathname === '/pro' || location.pathname.startsWith('/pro/');
  const showNav = !HIDES_NAV.some((re) => re.test(location.pathname));

  return (
    <Stage>
      <div className="phone">
        <Routes>
          {/* Côté cliente */}
          <Route path="/" element={<Home />} />
          <Route path="/prestations" element={<Services />} />
          <Route path="/reserver/:serviceId" element={<Booking />} />
          <Route path="/reservations" element={<MyBookings />} />
          <Route path="/salon" element={<Salon />} />
          <Route path="/actualite/:postId" element={<PostDetail />} />
          <Route path="/profil" element={<Profile />} />

          {/* Côté institut */}
          <Route path="/pro" element={<RequireStaff><Agenda /></RequireStaff>} />
          <Route path="/pro/clientes" element={<RequireStaff><Clients /></RequireStaff>} />
          <Route path="/pro/clientes/:clientId" element={<RequireStaff><ClientDetail /></RequireStaff>} />
          <Route path="/pro/publications" element={<RequireStaff><Publications /></RequireStaff>} />
          <Route path="/pro/statistiques" element={<RequireStaff><Stats /></RequireStaff>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {showNav && <BottomNav variant={isPro ? 'admin' : 'client'} />}
      </div>
    </Stage>
  );
}

function RequireStaff({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  if (!user) return <Loader />;
  if (user.role === 'CLIENT') return <Navigate to="/" replace />;
  return children;
}

/** Décor autour du téléphone sur grand écran ; plein écran sur mobile. */
function Stage({ children }: { children: React.ReactNode }) {
  return (
    <div className="stage">
      <div className="stage-copy">
        <h1>ME TIME Genève</h1>
        <p>
          Maquette fonctionnelle de l'application : réservation en ligne, suivi des rendez-vous,
          fidélité, vitrine de l'institut et espace de gestion.
        </p>
        <p>Les données affichées sont fictives mais complètes — agenda, clientèle et historique.</p>
        <div className="creds">
          <b>Côté cliente</b>
          <br />
          <code>sophie@demo.ch</code> · <code>demo1234</code>
          <br />
          <b>Côté institut</b>
          <br />
          <code>nathalie@metime.ch</code> · <code>demo1234</code>
        </div>
      </div>
      {children}
    </div>
  );
}
