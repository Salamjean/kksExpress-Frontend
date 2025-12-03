// components/Admin/Paiements/LivreurPaiementsDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaArrowLeft,
  FaMoneyBillWave,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaPrint,
  FaFileExport,
  FaSync
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const LivreurPaiementsDetail = () => {
  const { livreurId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [livreur, setLivreur] = useState(null);
  const [paiements, setPaiements] = useState([]);
  const [historique, setHistorique] = useState({ jours: [] });
  const [soldes, setSoldes] = useState({});

  const getAdminToken = () => localStorage.getItem('adminToken');

  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${getAdminToken()}`
    }
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/paiements/livreur/${livreurId}`);
      
      if (response.data.success) {
        setLivreur(response.data.livreur);
        setPaiements(response.data.paiements);
        setHistorique(response.data.historique);
        setSoldes(response.data.soldes);
      }
    } catch (error) {
      console.error('Erreur récupération données livreur:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [livreurId]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!livreur) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Livreur non trouvé</h2>
          <button
            onClick={() => navigate('/admin/paiements')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            Retour aux paiements
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <button
              onClick={() => navigate('/admin/paiements')}
              className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
            >
              <FaArrowLeft className="mr-2" /> Retour
            </button>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {livreur.prenom} {livreur.nom}
            </h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span className="flex items-center">
                <FaClock className="mr-2" /> {livreur.telephone}
              </span>
              <span className="flex items-center">
                <FaMoneyBillWave className="mr-2" /> {livreur.type_vehicule}
              </span>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <FaPrint /> Imprimer
            </button>
            <button
              onClick={fetchData}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
            >
              <FaSync /> Actualiser
            </button>
          </div>
        </div>

        {/* Cartes de soldes */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Montant du jour</div>
            <div className="text-2xl font-bold text-gray-800">{formatCurrency(7000)}</div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Retard accumulé</div>
            <div className={`text-2xl font-bold ${
              soldes.retard_accumule > 0 ? 'text-red-600' : 'text-gray-800'
            }`}>
              {formatCurrency(soldes.retard_accumule || 0)}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Déjà payé aujourd'hui</div>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(soldes.deja_paye_aujourdhui || 0)}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Reste à payer</div>
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(soldes.reste_a_payer || 7000)}
            </div>
          </div>
        </div>
      </div>

      {/* Historique par jour */}
      <div className="bg-white rounded-xl shadow overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Historique par jour</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant du jour
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total versé
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reste à verser
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paiements
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {historique.jours.map((jour) => (
                <tr key={jour.date} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {new Date(jour.date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-gray-900">
                      {formatCurrency(jour.montant_du_jour)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-green-600">
                      {formatCurrency(jour.total_verse)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-yellow-600">
                      {formatCurrency(jour.reste_a_verser)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      jour.statut_jour === 'complet'
                        ? 'bg-green-100 text-green-800'
                        : jour.statut_jour === 'en_retard'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {jour.statut_jour === 'complet' ? 'Soldé' :
                       jour.statut_jour === 'en_retard' ? 'En retard' : 'Partiel'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {jour.paiements_complets} paiement(s)
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Détails des paiements */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Détails des paiements</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Référence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Heure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Numéro utilisé
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paiements.map((paiement) => (
                <tr key={paiement.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {paiement.reference}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {paiement.date_paiement_formatee}
                    </div>
                    <div className="text-xs text-gray-500">
                      {paiement.heure_paiement_formatee}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-gray-900">
                      {paiement.montant_verse_formate}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {paiement.mode_paiement === 'especes' ? 'Espèces' : 'Mobile Money'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {paiement.numero_utilise || 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      paiement.statut_paiement === 'complet'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {paiement.statut_paiement === 'complet' ? 'Complet' : 'Partiel'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LivreurPaiementsDetail;