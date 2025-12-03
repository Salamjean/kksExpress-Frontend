// AdminDashboardContent.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  FaBox, 
  FaMotorcycle, 
  FaMoneyBillWave, 
  FaChartLine, 
  FaClock, 
  FaCheckCircle, 
  FaTimesCircle,
  FaUserCheck,
  FaUsers,
  FaShoppingCart,
  FaChartPie,
  FaMapMarkerAlt,
  FaBell,
  FaFilter,
  FaArrowUp,
  FaArrowDown,
  FaSync,
  FaUser,
  FaMapPin,
  FaPhone,
  FaEnvelope,
  FaExclamationCircle,
  FaTruck,
  FaRoad,
  FaHistory,
  FaCog
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const AdminDashboardContent = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    commandes: {
      total: 0,
      en_attente: 0,
      en_cours: 0,
      livree: 0,
      annulee: 0,
      cette_semaine: 0
    },
    livreurs: {
      total: 0,
      actifs: 0,
      inactifs: 0,
      en_ligne: 0,
      hors_ligne: 0
    },
    revenus: {
      aujourdhui: 0,
      ce_mois: 0,
      dernier_mois: 0
    },
    performances: {
      taux_livraison: 0,
      commandes_par_jour: 0
    }
  });

  const [commandesRecentes, setCommandesRecentes] = useState([]);
  const [livreursActifs, setLivreursActifs] = useState([]);
  const [commandesAujourdhui, setCommandesAujourdhui] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingCommandes, setLoadingCommandes] = useState(true);
  const [loadingLivreurs, setLoadingLivreurs] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Récupérer le token admin
  const getAdminToken = () => {
    return localStorage.getItem('adminToken');
  };

  // Vérifier l'authentification
  const isAuthenticated = () => {
    const token = getAdminToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  };

  // Configuration Axios avec intercepteur
  const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000
  });

  // Intercepteur pour ajouter le token
  api.interceptors.request.use(
    (config) => {
      const token = getAdminToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Intercepteur pour gérer les erreurs
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
        navigate('/admin/login');
      }
      return Promise.reject(error);
    }
  );

  // Fonction pour récupérer les statistiques
  const fetchDashboardStats = async () => {
    try {
      setLoadingStats(true);
      const response = await api.get('/admin/dashboard/stats');
      
      if (response.data.success) {
        setStats(response.data.data);
        setLastUpdate(new Date().toLocaleTimeString('fr-FR'));
      }
    } catch (error) {
      console.error('Erreur récupération stats:', error);
      setError('Impossible de charger les statistiques');
    } finally {
      setLoadingStats(false);
    }
  };

  // Fonction pour récupérer les commandes récentes
  const fetchRecentCommandes = async () => {
    try {
      setLoadingCommandes(true);
      const response = await api.get('/admin/commandes/recentes?limit=5');
      
      if (response.data.success) {
        const formattedCommandes = response.data.commandes.map(commande => ({
          id: commande.id,
          reference: commande.reference || `CMD-${commande.id}`,
          user_nom: commande.user_nom || 'Client',
          user_prenom: commande.user_prenom || '',
          statut: commande.statut,
          tarif: parseFloat(commande.tarif) || 0,
          createdAt: commande.createdAt,
          adresse: commande.destinataire_adresse || commande.expediteur_adresse || 'Adresse non spécifiée',
          livreur_nom: commande.livreur?.prenom && commande.livreur?.nom 
            ? `${commande.livreur.prenom} ${commande.livreur.nom}`
            : commande.livreur_nom || '-',
          type_colis: commande.type_colis || 'Standard'
        }));
        
        setCommandesRecentes(formattedCommandes);
      }
    } catch (error) {
      console.error('Erreur récupération commandes:', error);
      setError('Impossible de charger les commandes récentes');
    } finally {
      setLoadingCommandes(false);
    }
  };

  // Fonction pour récupérer les commandes d'aujourd'hui
  const fetchTodayCommandes = async () => {
    try {
      const response = await api.get('/admin/commandes/aujourdhui');
      
      if (response.data.success) {
        setCommandesAujourdhui(response.data.commandes || []);
      }
    } catch (error) {
      console.error('Erreur récupération commandes aujourd\'hui:', error);
    }
  };

  // Fonction pour récupérer les livreurs actifs
  const fetchActiveLivreurs = async () => {
    try {
      setLoadingLivreurs(true);
      const response = await api.get('/admin/livreurs/actifs');
      
      if (response.data.success) {
        const formattedLivreurs = response.data.livreurs.map(livreur => ({
          id: livreur.id,
          nom: livreur.nom,
          prenom: livreur.prenom,
          email: livreur.email,
          telephone: livreur.telephone,
          statut: livreur.statut,
          is_online: livreur.is_online,
          type_vehicule: livreur.type_vehicule || 'Non spécifié',
          commandes_en_cours: livreur.commandes_en_cours || 0,
          dernier_connection: livreur.dernier_connection,
          localisation: livreur.latitude && livreur.longitude 
            ? `${livreur.latitude.toFixed(4)}, ${livreur.longitude.toFixed(4)}`
            : 'Non disponible',
          performance: livreur.stats?.commandes_livrees || 0
        }));
        
        setLivreursActifs(formattedLivreurs);
      }
    } catch (error) {
      console.error('Erreur récupération livreurs:', error);
      setError('Impossible de charger les livreurs actifs');
    } finally {
      setLoadingLivreurs(false);
    }
  };

  // Fonction pour charger toutes les données
  const fetchAllData = async () => {
    try {
      setError(null);
      
      if (!isAuthenticated()) {
        navigate('/admin/login');
        return;
      }

      await Promise.all([
        fetchDashboardStats(),
        fetchRecentCommandes(),
        fetchActiveLivreurs(),
        fetchTodayCommandes()
      ]);
      
    } catch (error) {
      console.error('Erreur chargement données:', error);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  // Rafraîchir les données
  const handleRefresh = () => {
    fetchAllData();
  };

  // Gérer la déconnexion
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/admin/login');
  };

  // Navigation vers les pages détaillées
  const navigateToCommandes = () => {
    navigate('/admin/commandes');
  };

  const navigateToLivreurs = () => {
    navigate('/admin/livreurs/listes');
  };

  const navigateToNewCommande = () => {
    navigate('/admin/commandes/nouvelle');
  };

  const navigateToNewLivreur = () => {
    navigate('/admin/livreurs/nouveau');
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Fonctions utilitaires
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (statut) => {
    const colors = {
      'en_attente': 'bg-yellow-100 text-yellow-800',
      'confirmee': 'bg-blue-100 text-blue-800',
      'en_cours': 'bg-indigo-100 text-indigo-800',
      'livree': 'bg-green-100 text-green-800',
      'annulee': 'bg-red-100 text-red-800'
    };
    return colors[statut] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (statut) => {
    const texts = {
      'en_attente': 'En attente',
      'confirmee': 'Confirmée',
      'en_cours': 'En cours',
      'livree': 'Livrée',
      'annulee': 'Annulée'
    };
    return texts[statut] || statut;
  };

  const getPercentageChange = (current, previous) => {
    if (!previous || previous === 0) return 0;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  // Composant StatCard
  const StatCard = ({ title, value, icon: Icon, change, color, subtitle, loading }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500 mb-2 font-medium">{title}</p>
          {loading ? (
            <div className="h-8 w-24 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            <>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">{value}</h3>
              {subtitle && (
                <p className="text-sm text-gray-600">{subtitle}</p>
              )}
            </>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
          {loading ? (
            <div className="w-8 h-8 bg-gray-200 animate-pulse rounded"></div>
          ) : (
            <Icon className={`text-2xl ${color.split(' ')[0]}`} />
          )}
        </div>
      </div>
    </div>
  );

  // Composant Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="h-20 bg-gray-200 rounded-xl"></div>
        </div>
      ))}
    </div>
  );

  if (error && !stats.commandes.total) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <FaExclamationCircle className="text-red-500 text-5xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Erreur de chargement</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={fetchAllData}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Tableau de bord Admin</h1>
            <div className="flex items-center gap-2">
              <p className="text-gray-600">
                {new Date().toLocaleDateString('fr-FR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Barre de recherche */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64 bg-white"
              />
              <FaFilter className="absolute left-3 top-3.5 text-gray-400" />
            </div>
            
            {/* Bouton rafraîchir */}
            <button 
              onClick={handleRefresh}
              className="p-2.5 bg-white rounded-xl shadow hover:shadow-md transition-all border border-gray-200 hover:bg-gray-50"
              title="Rafraîchir les données"
            >
              <FaSync className="text-gray-600" />
            </button>
            
            {/* Bouton déconnexion */}
            <button 
              onClick={handleLogout}
              className="p-2.5 bg-red-50 text-red-600 rounded-xl shadow hover:shadow-md transition-all border border-red-200 hover:bg-red-100"
              title="Déconnexion"
            >
              <FaTimesCircle className="text-lg" />
            </button>
          </div>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Commandes totales"
          value={stats.commandes.total}
          icon={FaBox}
          change={getPercentageChange(stats.commandes.total, 100)}
          color="text-blue-500"
          subtitle={`${stats.commandes.livree} livrées • ${stats.commandes.en_cours} en cours`}
          loading={loadingStats}
        />
        
        <StatCard
          title="Livreurs actifs"
          value={stats.livreurs.actifs}
          icon={FaUsers}
          change={getPercentageChange(stats.livreurs.actifs, 15)}
          color="text-emerald-500"
          subtitle={`${stats.livreurs.en_ligne} en ligne`}
          loading={loadingStats}
        />
        
        <StatCard
          title="Revenus ce mois"
          value={formatCurrency(stats.revenus.ce_mois)}
          icon={FaChartLine}
          change={getPercentageChange(stats.revenus.ce_mois, stats.revenus.dernier_mois)}
          color="text-purple-500"
          subtitle={`${formatCurrency(stats.revenus.aujourdhui)} aujourd'hui`}
          loading={loadingStats}
        />
        
        <StatCard
          title="Taux de livraison"
          value={`${stats.performances.taux_livraison || 0}%`}
          icon={FaCheckCircle}
          change={5.2}
          color="text-green-500"
          subtitle={`${stats.commandes.livree} sur ${stats.commandes.total}`}
          loading={loadingStats}
        />
      </div>

      {/* Section principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Performance */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Performances</h2>
            <FaChartPie className="text-gray-400" />
          </div>
          
          <div className="space-y-6">
            {/* Taux de livraison */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Taux de livraison</span>
                <span className="font-semibold">{stats.performances.taux_livraison || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="h-2.5 rounded-full bg-green-500 transition-all duration-500"
                  style={{ width: `${stats.performances.taux_livraison || 0}%` }}
                ></div>
              </div>
            </div>
            
            {/* Commandes par jour */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Commandes/jour (moyenne)</span>
                <span className="font-semibold">{stats.performances.commandes_par_jour || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="h-2.5 rounded-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${Math.min((stats.performances.commandes_par_jour || 0) * 5, 100)}%` }}
                ></div>
              </div>
            </div>
            
            {/* Répartition par statut */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Commandes par statut</h3>
              <div className="space-y-2">
                {[
                  { label: 'Livrées', value: stats.commandes.livree, color: 'bg-green-500' },
                  { label: 'En cours', value: stats.commandes.en_cours, color: 'bg-indigo-500' },
                  { label: 'En attente', value: stats.commandes.en_attente, color: 'bg-yellow-500' },
                  { label: 'Annulées', value: stats.commandes.annulee, color: 'bg-red-500' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-3 h-3 rounded-full ${item.color} mr-2`}></div>
                      <span className="text-sm text-gray-600">{item.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Livreurs actifs */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Livreurs en ligne</h2>
              <p className="text-sm text-gray-600 mt-1">{stats.livreurs.en_ligne} livreurs disponibles</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-green-600">En direct</span>
            </div>
          </div>
          
          {loadingLivreurs ? (
            <LoadingSkeleton />
          ) : livreursActifs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {livreursActifs.map((livreur) => (
                <div key={livreur.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors border border-gray-200">
                  <div className="flex items-start">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      livreur.is_online 
                        ? 'bg-gradient-to-r from-emerald-100 to-emerald-200 border-2 border-emerald-200' 
                        : 'bg-gray-100 border-2 border-gray-200'
                    }`}>
                      <span className="text-lg font-bold text-gray-700">
                        {livreur.prenom?.charAt(0)}{livreur.nom?.charAt(0)}
                      </span>
                    </div>
                    
                    <div className="ml-4 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-gray-800">
                            {livreur.prenom} {livreur.nom}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                              {livreur.type_vehicule}
                            </span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-sm text-gray-600 font-medium">
                              {livreur.commandes_en_cours} en cours
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center justify-end gap-2 mb-2">
                            <div className={`w-2 h-2 rounded-full ${livreur.is_online ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                            <span className={`text-sm ${livreur.is_online ? 'text-green-600' : 'text-gray-500'}`}>
                              {livreur.is_online ? 'En ligne' : 'Hors ligne'}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {livreur.dernier_connection ? formatTime(livreur.dernier_connection) : 'Jamais'}
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="flex items-center text-sm text-gray-600">
                          <FaPhone className="mr-2 text-gray-400 text-xs" />
                          <span className="truncate">{livreur.telephone || 'N/A'}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <FaTruck className="mr-2 text-gray-400 text-xs" />
                          <span className="truncate">{livreur.commandes_en_cours || 0} commandes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FaMotorcycle className="text-gray-300 text-4xl mx-auto mb-3" />
              <p className="text-gray-500">Aucun livreur en ligne</p>
            </div>
          )}
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={navigateToLivreurs}
              className="w-full py-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
            >
              <FaUsers className="text-gray-500" />
              Voir tous les livreurs
            </button>
          </div>
        </div>
      </div>

      {/* Commandes récentes
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Commandes récentes</h2>
              <p className="text-sm text-gray-600 mt-1">
                {stats.commandes.cette_semaine || 0} commandes cette semaine
              </p>
            </div>
            <button
              onClick={navigateToCommandes}
              className="text-blue-500 hover:text-blue-600 text-sm font-medium flex items-center"
            >
              Voir tout <FaArrowUp className="ml-1 transform rotate-90" />
            </button>
          </div>
        </div>
        
        <div className="divide-y divide-gray-100">
          {loadingCommandes ? (
            <div className="p-6">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse mb-4 last:mb-0">
                  <div className="h-16 bg-gray-200 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : commandesRecentes.length > 0 ? (
            commandesRecentes.map((commande) => (
              <div key={commande.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="font-bold text-gray-800">{commande.reference}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(commande.statut)}`}>
                        {getStatusText(commande.statut)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <FaUser className="mr-2 text-gray-400" />
                        <span>{commande.user_nom} {commande.user_prenom}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <FaMapPin className="mr-2 text-gray-400" />
                        <span className="truncate">{commande.adresse}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <FaMotorcycle className="mr-2 text-gray-400" />
                        <span>{commande.livreur_nom}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-lg font-bold text-gray-800 mb-2">
                      {formatCurrency(commande.tarif)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(commande.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <FaBox className="text-gray-300 text-4xl mx-auto mb-3" />
              <p className="text-gray-500">Aucune commande récente</p>
            </div>
          )}
        </div>
      </div> */}

      {/* Actions rapides */}
      {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button 
          onClick={navigateToNewCommande}
          className="group bg-gradient-to-r from-blue-500 to-blue-600 text-white p-5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="p-3 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              <FaShoppingCart className="text-xl" />
            </div>
            <div className="ml-4 text-left">
              <div className="font-semibold text-lg">Nouvelle commande</div>
              <div className="text-sm opacity-90">Créer une commande</div>
            </div>
          </div>
        </button>
        
        <button 
          onClick={navigateToNewLivreur}
          className="group bg-gradient-to-r from-emerald-500 to-emerald-600 text-white p-5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="p-3 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              <FaMotorcycle className="text-xl" />
            </div>
            <div className="ml-4 text-left">
              <div className="font-semibold text-lg">Ajouter livreur</div>
              <div className="text-sm opacity-90">Enregistrer un livreur</div>
            </div>
          </div>
        </button>
        
        <button 
          onClick={() => navigate('/admin/rapports')}
          className="group bg-gradient-to-r from-purple-500 to-purple-600 text-white p-5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="p-3 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              <FaChartPie className="text-xl" />
            </div>
            <div className="ml-4 text-left">
              <div className="font-semibold text-lg">Générer rapport</div>
              <div className="text-sm opacity-90">Exporter les données</div>
            </div>
          </div>
        </button>
        
        <button 
          onClick={() => navigate('/admin/map')}
          className="group bg-gradient-to-r from-orange-500 to-orange-600 text-white p-5 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1"
        >
          <div className="flex items-center">
            <div className="p-3 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
              <FaMapMarkerAlt className="text-xl" />
            </div>
            <div className="ml-4 text-left">
              <div className="font-semibold text-lg">Suivi en direct</div>
              <div className="text-sm opacity-90">Voir les positions</div>
            </div>
          </div>
        </button>
      </div> */}

      {/* Footer info */}
      {/* <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>En ligne: {stats.livreurs.en_ligne}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>En attente: {stats.commandes.en_attente}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>En cours: {stats.commandes.en_cours}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <FaSync className="text-gray-400" />
            <span>Données mises à jour en temps réel</span>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default AdminDashboardContent;