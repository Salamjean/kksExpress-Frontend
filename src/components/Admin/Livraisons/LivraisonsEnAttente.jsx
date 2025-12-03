import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    FaBox,
    FaMapMarkerAlt,
    FaUser,
    FaPhone,
    FaClock,
    FaMotorcycle,
    FaSync,
    FaEye
} from 'react-icons/fa';

const API_BASE_URL = import.meta.env.VITE_PUBLIC_BASE_URL || 'http://localhost:5000/api';

const LivraisonsEnAttente = () => {
    const navigate = useNavigate();
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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

    // Récupérer les commandes en attente
    const fetchCommandesEnAttente = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/commandes?statut=en_attente&limit=100');

            if (response.data.success) {
                setCommandes(response.data.commandes || []);
            }
        } catch (error) {
            console.error('Erreur récupération commandes:', error);
            setError('Impossible de charger les commandes en attente');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCommandesEnAttente();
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
                    <div className="spinner-border text-primary" role="status">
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
                    <FaClock className="mr-2" />
                    Livraisons en Attente
                </h1>
                <button onClick={fetchCommandesEnAttente} className="btn btn-sm btn-primary shadow-sm">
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
                    <div className="card border-left-warning shadow h-100 py-2">
                        <div className="card-body">
                            <div className="row no-gutters align-items-center">
                                <div className="col mr-2">
                                    <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                                        Total en attente
                                    </div>
                                    <div className="h5 mb-0 font-weight-bold text-gray-800">{commandes.length}</div>
                                </div>
                                <div className="col-auto">
                                    <FaBox className="fa-2x text-gray-300" />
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
                        <FaBox className="text-gray-300" style={{ fontSize: '4rem' }} />
                        <p className="text-gray-600 mt-3 mb-0">Aucune livraison en attente</p>
                    </div>
                </div>
            ) : (
                <div className="card shadow mb-4">
                    <div className="card-header py-3">
                        <h6 className="m-0 font-weight-bold text-primary">
                            Liste des Commandes ({commandes.length})
                        </h6>
                    </div>
                    <div className="card-body">
                        <div className="table-responsive">
                            <table className="table table-bordered table-hover" width="100%" cellSpacing="0">
                                <thead className="thead-light">
                                    <tr>
                                        <th>Référence</th>
                                        <th>Client</th>
                                        <th>Téléphone</th>
                                        <th>Adresse Expéditeur</th>
                                        <th>Adresse Destinataire</th>
                                        <th>Type Colis</th>
                                        <th>Tarif</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {commandes.map((commande) => (
                                        <tr key={commande.id}>
                                            <td>
                                                <span className="badge badge-warning">
                                                    {commande.reference || `CMD-${commande.id}`}
                                                </span>
                                            </td>
                                            <td>
                                                <FaUser className="mr-1" />
                                                {commande.user_nom} {commande.user_prenom}
                                            </td>
                                            <td>
                                                <FaPhone className="mr-1" />
                                                {commande.user_telephone}
                                            </td>
                                            <td>
                                                <FaMapMarkerAlt className="text-success mr-1" />
                                                <small>{commande.expediteur_adresse || 'Non spécifiée'}</small>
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
                                            <td className="font-weight-bold text-primary">
                                                {formatCurrency(commande.tarif)}
                                            </td>
                                            <td>
                                                <small>{formatDate(commande.createdAt)}</small>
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

export default LivraisonsEnAttente;
