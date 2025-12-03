// components/Admin/Paiements/PaiementsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaMoneyBillWave,
  FaUsers,
  FaChartLine,
  FaFilter,
  FaSearch,
  FaPlus,
  FaSync,
  FaEye,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaExclamationTriangle,
  FaFileExport,
  FaPrint,
  FaCalendarAlt,
  FaUser,
  FaPhone,
  FaMotorcycle,
  FaHistory
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const PaiementsPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [loadingSoldes, setLoadingSoldes] = useState(true);
  const [activeTab, setActiveTab] = useState('livreurs'); // 'livreurs' ou 'historique'
  const [livreursSoldes, setLivreursSoldes] = useState([]);
  const [paiements, setPaiements] = useState([]);
  const [stats, setStats] = useState({
    totalRetard: 0,
    totalResteAPayer: 0,
    livreursAvecRetard: 0,
    livreursSoldes: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    date_debut: '',
    date_fin: ''
  });
  const [selectedLivreur, setSelectedLivreur] = useState(null);
  const [showNewPaiementModal, setShowNewPaiementModal] = useState(false);
  const [newPaiement, setNewPaiement] = useState({
    livreur_id: '',
    montant_verse: '',
    mode_paiement: 'especes',
    numero_utilise: '',
    description: ''
  });

  // Récupérer le token admin
  const getAdminToken = () => localStorage.getItem('adminToken');

  // Configuration Axios
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Authorization': `Bearer ${getAdminToken()}`
    }
  });

  // Récupérer les soldes des livreurs
  const fetchSoldesLivreurs = async () => {
    try {
      setLoadingSoldes(true);
      const response = await api.get('/admin/paiements/soldes');
      
      if (response.data.success) {
        setLivreursSoldes(response.data.livreurs);
        setStats(response.data.totals);
      }
    } catch (error) {
      console.error('Erreur récupération soldes:', error);
    } finally {
      setLoadingSoldes(false);
    }
  };

  // Récupérer l'historique des paiements
  const fetchPaiements = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.date_debut) queryParams.append('date_debut', filters.date_debut);
      if (filters.date_fin) queryParams.append('date_fin', filters.date_fin);
      
      const response = await api.get(`/admin/paiements?${queryParams}`);
      
      if (response.data.success) {
        setPaiements(response.data.paiements);
      }
    } catch (error) {
      console.error('Erreur récupération paiements:', error);
    } finally {
      setLoading(false);
    }
  };

  // Créer un nouveau paiement
  const handleCreatePaiement = async () => {
    try {
      const response = await api.post('/admin/paiements', newPaiement);
      
      if (response.data.success) {
        alert('Paiement créé avec succès!');
        setShowNewPaiementModal(false);
        setNewPaiement({
          livreur_id: '',
          montant_verse: '',
          mode_paiement: 'especes',
          numero_utilise: '',
          description: ''
        });
        
        // Rafraîchir les données
        fetchSoldesLivreurs();
        fetchPaiements();
      }
    } catch (error) {
      console.error('Erreur création paiement:', error);
      alert(error.response?.data?.message || 'Erreur lors de la création du paiement');
    }
  };

  // Forcer le recalcul des statuts
  const handleRecalculerStatuts = async (livreurId) => {
    try {
      const response = await api.post(`/admin/paiements/${livreurId}/recalculer`);
      
      if (response.data.success) {
        alert('Statuts recalculés avec succès!');
        fetchSoldesLivreurs();
      }
    } catch (error) {
      console.error('Erreur recalcul:', error);
      alert('Erreur lors du recalcul');
    }
  };

  // Formater la monnaie
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  // Obtenir la couleur du statut
  const getStatusColor = (statut) => {
    const colors = {
      'complet': 'bg-green-100 text-green-800',
      'partiel': 'bg-yellow-100 text-yellow-800',
      'en_retard': 'bg-red-100 text-red-800',
      'en_attente': 'bg-blue-100 text-blue-800'
    };
    return colors[statut] || 'bg-gray-100 text-gray-800';
  };

  // Obtenir le texte du statut
  const getStatusText = (statut) => {
    const texts = {
      'complet': 'Soldé',
      'partiel': 'Partiel',
      'en_retard': 'En retard',
      'en_attente': 'En attente'
    };
    return texts[statut] || statut;
  };

  // Exporter les données
  const exportToCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8,";
    
    const headers = ["Nom", "Téléphone", "Montant du jour", "Retard accumulé", "Total à payer", "Déjà payé", "Reste à payer", "Statut"];
    const rows = livreursSoldes.map(l => [
      `${l.prenom} ${l.nom}`,
      l.telephone,
      formatCurrency(7000),
      formatCurrency(l.soldes.retard_accumule),
      formatCurrency(l.soldes.total_a_payer),
      formatCurrency(l.soldes.deja_paye_aujourdhui),
      formatCurrency(l.soldes.reste_a_payer),
      getStatusText(l.soldes.statut_jour)
    ]);
    
    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent + csv);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `soldes_livreurs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchSoldesLivreurs();
    fetchPaiements();
  }, [filters]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion des Paiements</h1>
            <p className="text-gray-600">Suivi des soldes et paiements des livreurs</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            {/* <button
              onClick={() => setShowNewPaiementModal(true)}
              className="px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <FaPlus /> Nouveau paiement
            </button> */}
            
            <button
              onClick={exportToCSV}
              className="px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <FaFileExport /> Exporter
            </button>
            
            <button
              onClick={() => {
                fetchSoldesLivreurs();
                fetchPaiements();
              }}
              className="px-4 py-2.5 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
            >
              <FaSync /> Actualiser
            </button>
          </div>
        </div>

        {/* Cartes de statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Retard total</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(stats.totalRetard)}
                </p>
              </div>
              <FaExclamationTriangle className="text-red-500 text-2xl" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Reste à payer</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(stats.totalResteAPayer)}
                </p>
              </div>
              <FaClock className="text-yellow-500 text-2xl" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Livreurs en retard</p>
                <p className="text-2xl font-bold text-gray-800">
                  {stats.livreursAvecRetard}
                </p>
              </div>
              <FaUsers className="text-gray-500 text-2xl" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Livreurs soldés</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.livreursSoldes}
                </p>
              </div>
              <FaCheckCircle className="text-green-500 text-2xl" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('livreurs')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'livreurs'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaUsers className="inline mr-2" />
            Soldes des livreurs
          </button>
          
          <button
            onClick={() => setActiveTab('historique')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'historique'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FaHistory className="inline mr-2" />
            Historique des paiements
          </button>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Recherche
              </label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Nom, téléphone..."
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date début
              </label>
              <input
                type="date"
                value={filters.date_debut}
                onChange={(e) => setFilters({...filters, date_debut: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date fin
              </label>
              <input
                type="date"
                value={filters.date_fin}
                onChange={(e) => setFilters({...filters, date_fin: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contenu des tabs */}
      {activeTab === 'livreurs' ? (
        /* Tab: Soldes des livreurs */
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loadingSoldes ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Chargement des soldes...</p>
            </div>
          ) : livreursSoldes.length === 0 ? (
            <div className="p-8 text-center">
              <FaUsers className="text-gray-300 text-4xl mx-auto mb-3" />
              <p className="text-gray-500">Aucun livreur trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Livreur
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Montant du jour
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Retard accumulé
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total à payer
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Déjà payé
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reste à payer
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {livreursSoldes.map((livreur) => (
                    <tr key={livreur.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center" style={{
                          display: "flex",
                          justifyContent:"center"
                        }}>
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                            <span className="font-bold text-blue-600">
                              {livreur.prenom?.charAt(0)}{livreur.nom?.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {livreur.prenom} {livreur.nom}
                            </div>
                            <div className="text-sm text-gray-500 capitalize">
                              {livreur.type_vehicule || 'Non spécifié'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm text-gray-900">{livreur.telephone}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatCurrency(7000)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className={`text-sm font-semibold ${
                          livreur.soldes.retard_accumule > 0 ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {formatCurrency(livreur.soldes.retard_accumule)}
                        </div>
                      </td> 
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatCurrency(livreur.soldes.total_a_payer)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-green-600">
                          {formatCurrency(livreur.soldes.deja_paye_aujourdhui)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm font-semibold text-yellow-600">
                          {formatCurrency(livreur.soldes.reste_a_payer)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          getStatusColor(livreur.soldes.statut_jour)
                        }`}>
                          {getStatusText(livreur.soldes.statut_jour)}
                        </span>
                      </td>
                      <td className="px-6 py-4 " style={{ display:"flex", justifyContent:'center'}}>
                        <div className="flex items-center gap-3">
                          
                          <button
                            onClick={() => handleRecalculerStatuts(livreur.id)}
                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                            title="Recalculer"
                          >
                            <FaSync className="text-xs" />
                          </button>
                          
                          <button
                            onClick={() => navigate(`/admin/paiements/livreur/${livreur.id}`)}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                            title="Historique"
                          >
                            <FaHistory className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Tab: Historique des paiements */
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Chargement des paiements...</p>
            </div>
          ) : paiements.length === 0 ? (
            <div className="p-8 text-center">
              <FaMoneyBillWave className="text-gray-300 text-4xl mx-auto mb-3" />
              <p className="text-gray-500">Aucun paiement trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Référence
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Livreur
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Montant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mode
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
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
                        <div className="text-xs text-gray-500">
                          {paiement.heure_paiement_formatee}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {paiement.livreur_prenom} {paiement.livreur_nom}
                        </div>
                        <div className="text-xs text-gray-500">
                          {paiement.livreur_telephone}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {paiement.date_paiement_formatee}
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
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          paiement.statut_paiement === 'complet' 
                            ? 'bg-green-100 text-green-800'
                            : paiement.statut_paiement === 'partiel'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {paiement.statut_paiement === 'complet' ? 'Complet' : 
                           paiement.statut_paiement === 'partiel' ? 'Partiel' : 
                           paiement.statut_paiement}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {/* Voir détails */}}
                            className="p-1 text-blue-600 hover:text-blue-800"
                            title="Voir détails"
                          >
                            <FaEye />
                          </button>
                          <button
                            onClick={() => {/* Éditer */}}
                            className="p-1 text-yellow-600 hover:text-yellow-800"
                            title="Modifier"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => {/* Supprimer */}}
                            className="p-1 text-red-600 hover:text-red-800"
                            title="Supprimer"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Nouveau paiement */}
      {showNewPaiementModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Nouveau paiement</h2>
                <button
                  onClick={() => setShowNewPaiementModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaTimesCircle className="text-xl" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Livreur
                  </label>
                  <select
                    value={newPaiement.livreur_id}
                    onChange={(e) => setNewPaiement({...newPaiement, livreur_id: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Sélectionner un livreur</option>
                    {livreursSoldes.map(livreur => (
                      <option key={livreur.id} value={livreur.id}>
                        {livreur.prenom} {livreur.nom} - {livreur.telephone}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Montant (XOF)
                  </label>
                  <input
                    type="number"
                    value={newPaiement.montant_verse}
                    onChange={(e) => setNewPaiement({...newPaiement, montant_verse: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="7000"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mode de paiement
                  </label>
                  <select
                    value={newPaiement.mode_paiement}
                    onChange={(e) => setNewPaiement({...newPaiement, mode_paiement: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="especes">Espèces</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="mtn_money">MTN Money</option>
                    <option value="wave">Wave</option>
                  </select>
                </div>
                
                {newPaiement.mode_paiement !== 'especes' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Numéro utilisé
                    </label>
                    <input
                      type="tel"
                      value={newPaiement.numero_utilise}
                      onChange={(e) => setNewPaiement({...newPaiement, numero_utilise: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="+225 07 00 00 00 00"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (optionnel)
                  </label>
                  <textarea
                    value={newPaiement.description}
                    onChange={(e) => setNewPaiement({...newPaiement, description: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    rows="2"
                    placeholder="Note ou commentaire..."
                  />
                </div>
                
                {newPaiement.livreur_id && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-700 mb-2">Résumé</h3>
                    {livreursSoldes
                      .filter(l => l.id === parseInt(newPaiement.livreur_id))
                      .map(livreur => (
                        <div key={livreur.id} className="text-sm text-gray-600">
                          <p>Livreur: {livreur.prenom} {livreur.nom}</p>
                          <p>Retard accumulé: {formatCurrency(livreur.soldes.retard_accumule)}</p>
                          <p>Total dû: {formatCurrency(livreur.soldes.total_a_payer)}</p>
                          <p>Déjà payé aujourd'hui: {formatCurrency(livreur.soldes.deja_paye_aujourdhui)}</p>
                          <p className="font-semibold">Reste à payer: {formatCurrency(livreur.soldes.reste_a_payer)}</p>
                        </div>
                      ))}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowNewPaiementModal(false)}
                  className="px-4 py-2 text-gray-700 hover:text-gray-900"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreatePaiement}
                  disabled={!newPaiement.livreur_id || !newPaiement.montant_verse}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Enregistrer le paiement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaiementsPage;