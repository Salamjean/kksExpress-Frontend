import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    FaCheckCircle,
    FaMapMarkerAlt,
    FaUser,
    FaPhone,
    FaMotorcycle,
    FaSync,
    FaEye,
    FaCalendarAlt,
    FaBox
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const LivraisonsEffectuees = () => {
    const navigate = useNavigate();
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({
        total: 0,
        aujourdhui: 0,
        ceMois: 0,
        revenus: 0
    });

    // Récupérer le token admin
    const getAdminToken = () => localStorage.getItem('adminToken');

    // Configuration Axios
    const api = axios.create({
        baseURL: API_BASE_URL,
        timeout: 10000
    });

    api.interceptors.request.use((config) => {
        const token = getAdminToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    // Récupérer les commandes livrées
    const fetchCommandesLivrees = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/commandes?statut=livree&limit=100');

            if (response.data.success) {
                const commandesLivrees = response.data.commandes || [];
                setCommandes(commandesLivrees);

                // Calculer les stats
                const aujourdhui = new Date().setHours(0, 0, 0, 0);
                const debutMois = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

                const statsCalculees = {
                    total: commandesLivrees.length,
                    aujourdhui: commandesLivrees.filter(c => new Date(c.updatedAt) >= aujourdhui).length,
                    ceMois: commandesLivrees.filter(c => new Date(c.updatedAt) >= debutMois).length,
                    revenus: commandesLivrees.reduce((sum, c) => sum + (parseFloat(c.tarif) || 0), 0)
                };

                setStats(statsCalculees);
            }
        } catch (error) {
            console.error('Erreur récupération commandes:', error);
            setError('Impossible de charger les livraisons effectuées');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCommandesLivrees();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF',
            minimumFractionDigits: 0
        }).format(amount || 0);
    };

    if (loading) {
        return (
            <div className="container-fluid">
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                    <div className="spinner-border text-success" role="status">
                        <span className="sr-only">Chargement...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid">
            {/* Page Heading */}
            <div className="d-sm-flex align-items-center justify-content-between mb-4">
                <h1 className="h3 mb-0 text-gray-800">
                    <FaCheckCircle className="text-success mr-2" />
                    Livraisons Effectuées
                </h1>
                <button onClick={fetchCommandesLivrees} className="btn btn-sm btn-success shadow-sm">
                    <FaSync className="mr-2" />
                    Actualiser
                </button>
            </div>

            {/* Alert si erreur */}
            {error && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    {error}
                    <button type="button" className="close" onClick={() => setError(null)}>
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
            )}

            {/* Statistiques */}
            <div className="row mb-4">
                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-success shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                                        Total Livrées
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold text-gray-800">{stats.total}</div>
                                </div>
                                <div className="col-auto">
                                    <FaCheckCircle className="fa-2x text-gray-300" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-info shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                                        Aujourd'hui
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold text-gray-800">{stats.aujourdhui}</div>
                                </div>
                                <div className="col-auto">
                                    <FaCalendarAlt className="fa-2x text-gray-300" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-primary shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                                        Ce Mois
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold text-gray-800">{stats.ceMois}</div>
                                </div>
                                <div className="col-auto">
                                    <FaBox className="fa-2x text-gray-300" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6 mb-4">
                    <div className="card border-left-warning shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                                        Revenus Totaux
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold text-gray-800">
                                        {formatCurrency(stats.revenus)}
                                    </div>
                                </div>
                                <div className="col-auto">
                                    <i className="fas fa-dollar-sign fa-2x text-gray-300"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Liste des commandes */}
            {commandes.length === 0 ? (
                <div className="card shadow">
                    <div className="card-body text-center py-5">
                        <FaCheckCircle className="text-gray-300" style={{ fontSize: '4rem' }} />
                        <p className="text-gray-600 mt-3 mb-0">Aucune livraison effectuée pour le moment</p>
                    </div>
                </div>
            ) : (
                <div className="card shadow mb-4">
                    <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-success">
                            Historique des Livraisons ({commandes.length})
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover" width="100%" cellSpacing="0">
                                <thead className="thead-light">
                                    <tr>
                                        <th>Référence</th>
                                        <th>Client</th>
                                        <th>Livreur</th>
                                        <th>Téléphone Livreur</th>
                                        <th>Adresse Livraison</th>
                                        <th>Type Colis</th>
                                        <th>Tarif</th>
                                        <th>Date Livraison</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {commandes.map((commande) => (
                                        <tr key={commande.id}>
                                            <td>
                                                <span className="badge badge-success">
                                                    {commande.reference || `CMD-${commande.id}`}
                                                </span>
                                            </td>
                                            <td>
                                                <FaUser className="mr-1" />
                                                {commande.user_nom} {commande.user_prenom}
                                            </td>
                                            <td>
                                                <FaMotorcycle className="text-primary mr-1" />
                                                {commande.livreur_nom ? (
                                                    <span>{commande.livreur_nom}</span>
                                                ) : (
                                                    <span className="text-muted">Non assigné</span>
                                                )}
                                            </td>
                                            <td>
                                                {commande.livreur_telephone ? (
                                                    <>
                                                        <FaPhone className="mr-1" />
                                                        {commande.livreur_telephone}
                                                    </>
                                                ) : (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                            <td>
                                                <FaMapMarkerAlt className="text-danger mr-1" />
                                                <small>{commande.destinataire_adresse || 'Non spécifiée'}</small>
                                            </td>
                                            <td>
                                                <span className="badge badge-info">
                                                    {commande.type_colis || 'Standard'}
                                                </span>
                                            </td>
                                            <td className="font-weight-bold text-success">
                                                {formatCurrency(commande.tarif)}
                                            </td>
                                            <td>
                                                <small>{formatDate(commande.updatedAt)}</small>
                                            </td>
                                            <td>
                                                <button className="btn btn-sm btn-primary">
                                                    <FaEye className="mr-1" />
                                                    Détails
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LivraisonsEffectuees;
