// ConfirmationPaiement.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const ConfirmationPaiement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState('vérification');
  const [message, setMessage] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [livreurId, setLivreurId] = useState('');
  
  useEffect(() => {
    // Récupérer les paramètres de l'URL
    const params = new URLSearchParams(location.search);
    const transaction = params.get('transaction');
    const livreur = params.get('livreur');
    
    if (transaction && livreur) {
      setTransactionId(transaction);
      setLivreurId(livreur);
      
      // Vérifier le paiement
      verifierPaiement(transaction, livreur);
    } else {
      setStatus('error');
      setMessage('Paramètres de transaction manquants');
    }
  }, [location]);
  
  const verifierPaiement = async (transactionId, livreurId) => {
    try {
      setStatus('vérification');
      setMessage('Vérification du paiement en cours...');
      
      const token = localStorage.getItem('token'); // Ou votre système d'authentification
      
      const response = await axios.post(
        'http://localhost:5000/api/paiements/mobile/verifier',
        { transaction_id: transactionId },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        if (response.data.etat === 'complet') {
          setStatus('success');
          setMessage('Paiement confirmé avec succès !');
          
          // Rediriger vers le tableau de bord après 3 secondes
          setTimeout(() => {
            navigate('/livreur/dashboard');
          }, 3000);
        } else if (response.data.etat === 'en_attente') {
          setStatus('pending');
          setMessage('Paiement en attente de confirmation...');
          
          // Réessayer après 5 secondes
          setTimeout(() => {
            verifierPaiement(transactionId, livreurId);
          }, 5000);
        } else {
          setStatus('error');
          setMessage(`Paiement ${response.data.etat}: ${response.data.message}`);
        }
      } else {
        setStatus('error');
        setMessage(response.data.message || 'Erreur de vérification');
      }
    } catch (error) {
      console.error('Erreur vérification:', error);
      setStatus('error');
      setMessage('Erreur de connexion au serveur');
    }
  };
  
  const retourDashboard = () => {
    navigate('/livreur/dashboard');
  };
  
  const reessayer = () => {
    if (transactionId && livreurId) {
      verifierPaiement(transactionId, livreurId);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
            <span className="text-2xl font-bold text-white">KKS</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            Confirmation de Paiement
          </h1>
        </div>
        
        {/* Statut */}
        <div className="text-center mb-8">
          {status === 'vérification' && (
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          )}
          
          {status === 'success' && (
            <div className="text-green-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}
          
          {status === 'error' && (
            <div className="text-red-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}
          
          {status === 'pending' && (
            <div className="text-yellow-500 mb-4">
              <svg className="w-16 h-16 mx-auto animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}
          
          <p className="text-lg font-medium text-gray-700 mb-2">
            {status === 'vérification' && 'Vérification en cours...'}
            {status === 'success' && 'Paiement Réussi !'}
            {status === 'error' && 'Échec du Paiement'}
            {status === 'pending' && 'En attente de confirmation'}
          </p>
          
          <p className="text-gray-600 mb-4">{message}</p>
          
          {transactionId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-500">Transaction ID</p>
              <p className="font-mono text-sm truncate">{transactionId}</p>
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="space-y-3">
          {status === 'success' && (
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-4">
                Redirection automatique dans 3 secondes...
              </p>
              <button
                onClick={retourDashboard}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Retour au Tableau de Bord
              </button>
            </div>
          )}
          
          {status === 'error' && (
            <div className="space-y-3">
              <button
                onClick={reessayer}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Réessayer la Vérification
              </button>
              <button
                onClick={retourDashboard}
                className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Retour au Tableau de Bord
              </button>
            </div>
          )}
          
          {status === 'pending' && (
            <div className="text-center">
              <p className="text-sm text-gray-500 mb-4">
                Vérification automatique dans 5 secondes...
              </p>
              <button
                onClick={reessayer}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Vérifier Maintenant
              </button>
            </div>
          )}
        </div>
        
        {/* Informations */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            En cas de problème, contactez le support KKS Express
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPaiement;