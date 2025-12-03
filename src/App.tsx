import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Templates from "./components/Home/Layouts/Templates.jsx";
import AdminRegister from "./components/Admin/AdminAuth/AdminRegister";
import AdminLogin from "./components/Admin/AdminAuth/AdminLogin";
import AdminDashboard from "./components/Admin/AdminDashboard/AdminDashboard.jsx";
import AjouterLivreur from "./components/Livreur/AjouterLivreur.jsx";
import ListeLivreurs from "./components/Livreur/ListeLivreurs.jsx";
import CarteLivreur from "./components/Livreur/CarteLivreur.jsx";
import DefinirMotDePasse from "./components/Livreur/LivreurAuth/DefinirMotDePasse.jsx";
import ConfirmationPaiement from "./components/Livreur/ConfirmationPaiement.jsx";
import AdminDashboardContent from "./components/Admin/AdminDashboard/AdminDashboardContent";
import PaiementsPage from './components/Admin/Paiements/PaiementsPage';
import LivreurPaiementsDetail from './components/Admin/Paiements/LivreurPaiementsDetail';
import LivraisonsEnAttente from './components/Admin/Livraisons/LivraisonsEnAttente';
import LivraisonsEffectuees from './components/Admin/Livraisons/LivraisonsEffectuees';


function App() {
  return (
    <Router>
      <Routes>
        {/* Route pour la page principale */}
        <Route path="/" element={<Templates />} />

        {/* Route pour l'inscription admin */}
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/paiements" element={<AdminDashboard><PaiementsPage /></AdminDashboard>} />
        <Route path="/admin/paiements/livreur/:livreurId" element={<AdminDashboard><LivreurPaiementsDetail /></AdminDashboard>} />
        <Route path="/admin/livreurs/:id/carte" element={<AdminDashboard><CarteLivreur /></AdminDashboard>} />
        {/* Routes Admin avec layout dashboard */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin" element={<AdminDashboard><AdminDashboardContent /></AdminDashboard>} />
        <Route path="/paiement/confirmation" element={<ConfirmationPaiement />} />
        <Route path="/admin/livreurs/ajouter" element={<AdminDashboard><AjouterLivreur /></AdminDashboard>} />
        <Route path="/admin/livreurs/listes" element={<AdminDashboard><ListeLivreurs /></AdminDashboard>} />
        <Route path="/admin/livraisons/en-attente" element={<AdminDashboard><LivraisonsEnAttente /></AdminDashboard>} />
        <Route path="/admin/livraisons/effectuees" element={<AdminDashboard><LivraisonsEffectuees /></AdminDashboard>} />
        <Route path="/definir-mot-de-passe" element={<DefinirMotDePasse />} />
      </Routes>
    </Router>
  );
}

export default App;