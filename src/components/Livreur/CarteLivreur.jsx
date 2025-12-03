import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useParams, useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix pour les icônes Leaflet - Version ES6/React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

// Configurer les icônes Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: iconShadow,
});

// Composant pour recentrer la carte
const RecenterMap = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

// Icône personnalisée pour le livreur
const createLivreurIcon = () => {
  return L.icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

const CarteLivreur = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [livreur, setLivreur] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [livreurIcon, setLivreurIcon] = useState(null);

  useEffect(() => {
    // Initialiser l'icône
    setLivreurIcon(createLivreurIcon());
    fetchLivreur();
  }, [id]);

  const fetchLivreur = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_BASE_URL}/livreurs/${id}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      const data = await response.json();
      
      if (data.success) {
        setLivreur(data.livreur);
      } else {
        setError(data.message || "Erreur lors du chargement du livreur");
      }
    } catch (error) {
      console.error("Erreur:", error);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid px-4 py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
          <p className="mt-3">Chargement de la position du livreur...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid px-4 py-5" >
        <div className="alert alert-danger">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </div>
        <button 
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
        >
          <i className="fas fa-arrow-left me-2"></i>
          Retour
        </button>
      </div>
    );
  }

  if (!livreur.latitude || !livreur.longitude) {
    return (
      <div className="container-fluid px-4 py-5">
        <div className="alert alert-warning">
          <i className="fas fa-map-marker-alt me-2"></i>
          Ce livreur n'a pas de position GPS définie.
        </div>
        <button 
          onClick={() => navigate(-1)}
          className="btn btn-secondary"
        >
          <i className="fas fa-arrow-left me-2"></i>
          Retour à la liste
        </button>
      </div>
    );
  }

  const position = [parseFloat(livreur.latitude), parseFloat(livreur.longitude)];
  const defaultCenter = [48.8566, 2.3522]; // Paris par défaut
  const center = position[0] && position[1] ? position : defaultCenter;

  return (
    <div className="container-fluid px-0">
      {/* En-tête */}
      <div className="bg-primary text-white p-4">
        <div className="container-fluid">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h1 className="h3 mb-1 fw-bold">
                <i className="fas fa-map-marked-alt me-2"></i>
                Localisation du livreur
              </h1>
              <p className="mb-0">
                {livreur.prenom} {livreur.nom}
                {livreur.statut === 'actif' && (
                  <span className="badge bg-success ms-2">
                    <i className="fas fa-circle fa-xs"></i> En ligne
                  </span>
                )}
              </p>
            </div>
            <button 
              onClick={() => navigate('/admin/livreurs/listes')}
              className="btn btn-light"
            >
              <i className="fas fa-arrow-left me-2"></i>
              Retour
            </button>
          </div>
        </div>
      </div>

      {/* Informations */}
      <div className="container-fluid px-4 py-3 bg-light">
        <div className="row">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h6 className="card-title text-muted mb-3">
                  <i className="fas fa-info-circle me-2"></i>
                  Informations du livreur
                </h6>
                <div className="row">
                  <div className="col-6">
                    <p className="mb-2">
                      <strong>Nom:</strong> {livreur.nom}
                    </p>
                    <p className="mb-2">
                      <strong>Téléphone:</strong> {livreur.telephone}
                    </p>
                    <p className="mb-2">
                      <strong>Statut:</strong> 
                      <span className={`badge ${livreur.statut === 'actif' ? 'bg-success' : 'bg-secondary'} ms-2`}>
                        {livreur.statut}
                      </span>
                    </p>
                  </div>
                  <div className="col-6">
                    <p className="mb-2">
                      <strong>Prénom:</strong> {livreur.prenom}
                    </p>
                    <p className="mb-2">
                      <strong>Email:</strong> {livreur.email}
                    </p>
                    <p className="mb-0">
                      <strong>Véhicule:</strong> {livreur.type_vehicule || 'Non défini'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="card">
              <div className="card-body">
                <h6 className="card-title text-muted mb-3">
                  <i className="fas fa-map-marker-alt me-2"></i>
                  Coordonnées GPS
                </h6>
                <div className="row">
                  <div className="col-6">
                    <p className="mb-2">
                      <strong>Latitude:</strong> 
                      <br />
                      <code>{livreur.latitude}</code>
                    </p>
                  </div>
                  <div className="col-6">
                    <p className="mb-2">
                      <strong>Longitude:</strong>
                      <br />
                      <code>{livreur.longitude}</code>
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <small className="text-muted">
                    <i className="fas fa-clock me-1"></i>
                    Dernière mise à jour: {new Date().toLocaleString('fr-FR')}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Carte */}
      <div className="container-fluid px-4 py-3">
        <div className="card shadow">
          <div className="card-body p-0" style={{ height: '600px' }}>
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {position[0] && position[1] && livreurIcon && (
                <Marker position={position} icon={livreurIcon}>
                  <Popup>
                    <div className="text-center">
                      <strong>{livreur.prenom} {livreur.nom}</strong>
                      <br />
                      <small>{livreur.type_vehicule || 'Sans véhicule'}</small>
                      <br />
                      <small className="text-muted">
                        {livreur.statut === 'actif' ? '🟢 En ligne' : '🔴 Hors ligne'}
                      </small>
                    </div>
                  </Popup>
                </Marker>
              )}
              <RecenterMap center={center} />
            </MapContainer>
          </div>
          <div className="card-footer bg-white">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                <i className="fas fa-globe-europe me-1"></i>
                Carte OpenStreetMap • Zoom: 13
              </small>
              <button 
                onClick={() => window.location.reload()}
                className="btn btn-sm btn-outline-secondary"
              >
                <i className="fas fa-sync-alt me-1"></i>
                Actualiser la position
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        .leaflet-container {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        .card {
          border-radius: 10px;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default CarteLivreur;