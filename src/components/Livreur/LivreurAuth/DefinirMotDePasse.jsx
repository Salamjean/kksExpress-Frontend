import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const DefinirMotDePasse = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState("");
  // const [message, setMessage] = useState({ type: "", text: "" }); // Pas utilisé dans le code fourni, mais je le laisse au cas où

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlToken = searchParams.get('token');
    const urlEmail = searchParams.get('email');

    if (urlToken && urlEmail) {
      setToken(urlToken);
      setFormData(prev => ({ ...prev, email: decodeURIComponent(urlEmail) }));
    } else {
      showErrorAlert("Lien invalide. Veuillez utiliser le lien reçu par email.");
    }
  }, [location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const showSuccessAlert = (message) => {
    if (window.Swal) {
      window.Swal.fire({
        title: '✅ Succès!',
        html: `
          <div style="text-align: center;">
            <div style="font-size: 48px; color: #28a745; margin-bottom: 20px;">🎉</div>
            <p style="font-size: 16px; margin: 0;">${message}</p>
          </div>
        `,
        icon: 'success',
        confirmButtonColor: '#2663EB',
        confirmButtonText: 'Se connecter',
        showCancelButton: true,
        cancelButtonText: 'Fermer'
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/connexion');
        }
      });
    } else {
      alert(message);
    }
  };

  const showErrorAlert = (message) => {
    if (window.Swal) {
      window.Swal.fire({
        title: '❌ Erreur!',
        html: `
          <div style="text-align: center;">
            <div style="font-size: 48px; color: #dc3545; margin-bottom: 15px;">⚠️</div>
            <p style="font-size: 16px; margin: 0;">${message}</p>
          </div>
        `,
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Compris'
      });
    } else {
      alert('Erreur: ' + message);
    }
  };

  // --- MODIFICATION ICI : Validation simplifiée ---
  const validateForm = () => {
    if (!formData.password || !formData.confirmPassword) {
      showErrorAlert("Veuillez remplir tous les champs");
      return false;
    }

    // On garde uniquement la vérification de la longueur
    if (formData.password.length < 6) {
      showErrorAlert("Le mot de passe doit contenir au moins 6 caractères");
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      showErrorAlert("Les mots de passe ne correspondent pas");
      return false;
    }

    // SUPPRIMÉ : La validation Regex complexe a été retirée
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/livreurs/set-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: token,
            email: formData.email,
            password: formData.password
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        showSuccessAlert(data.message);
        setFormData({
          email: formData.email,
          password: "",
          confirmPassword: ""
        });
      } else {
        showErrorAlert(data.message);
      }
    } catch (error) {
      console.error("Erreur:", error);
      showErrorAlert("Erreur de connexion au serveur. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  // --- MODIFICATION ICI : Calcul de force simplifié ---
  // Juste pour donner un feedback visuel simple basé sur la longueur
  const getPasswordStrength = (password) => {
    if (!password) return { strength: 0, text: "", color: "" };
    
    const length = password.length;

    if (length < 6) return { strength: 1, text: "Trop court", color: "#dc3545" }; // Rouge
    if (length < 8) return { strength: 3, text: "Moyen", color: "#ffc107" };     // Jaune
    return { strength: 5, text: "Bon", color: "#198754" };                        // Vert
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <div className="container-fluid px-4">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8">
          <div className="text-center mb-5">
            <div className="bg-primary rounded-circle p-3 shadow d-inline-flex mb-3">
              <i className="fas fa-lock text-white fa-2x"></i>
            </div>
            <h1 className="h3 mb-2 fw-bold text-dark">Définir votre mot de passe</h1>
            <p className="text-muted">
              Créez un mot de passe simple pour votre compte livreur
            </p>
          </div>

          <div className="card border-0 shadow-lg rounded-3 overflow-hidden">
            <div className="card-header bg-gradient-primary py-4">
              <div className="d-flex align-items-center justify-content-center">
                <div className="bg-white bg-opacity-20 rounded-circle p-2 me-3">
                  <i className="fas fa-user-shield text-white"></i>
                </div>
                <div>
                  <h5 className="mb-0 text-white fw-bold">Sécurité du compte</h5>
                  <small className="text-white text-opacity-80">
                    Définissez votre mot de passe
                  </small>
                </div>
              </div>
            </div>
            
            <div className="card-body p-4 p-md-5">
              <form onSubmit={handleSubmit}>
                {/* Champ Email */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">
                    <i className="fas fa-envelope me-2 text-primary"></i>
                    Votre email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="fas fa-user text-muted"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control border-start-0 ps-2 bg-light"
                      value={formData.email}
                      readOnly
                      style={{ cursor: 'not-allowed' }}
                    />
                  </div>
                </div>

                {/* Champ Nouveau mot de passe */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">
                    <i className="fas fa-key me-2 text-primary"></i>
                    Nouveau mot de passe
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <i className="fas fa-lock text-muted"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control border-start-0 ps-2"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength="6" // HTML validation simple
                      placeholder="Entrez votre mot de passe"
                    />
                  </div>
                  
                  {/* Indicateur de force simplifié */}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="progress" style={{ height: '6px' }}>
                        <div 
                          className="progress-bar" 
                          style={{ 
                            width: `${(passwordStrength.strength / 5) * 100}%`, 
                            backgroundColor: passwordStrength.color 
                          }}
                        ></div>
                      </div>
                      <small style={{ color: passwordStrength.color }}>
                        {passwordStrength.text && `Niveau: ${passwordStrength.text}`}
                      </small>
                    </div>
                  )}

                  {/* --- MODIFICATION ICI : Texte d'aide simplifié --- */}
                  <small className="form-text text-muted">
                    <i className="fas fa-info-circle me-1"></i>
                    Minimum 6 caractères.
                  </small>
                </div>

                {/* Champ Confirmation */}
                <div className="mb-4">
                  <label className="form-label fw-semibold text-dark">
                    <i className="fas fa-key me-2 text-primary"></i>
                    Confirmer le mot de passe
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white border-end-0">
                      <i className="fas fa-lock text-muted"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control border-start-0 ps-2"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      minLength="6"
                      placeholder="Confirmez le mot de passe"
                    />
                  </div>
                  
                  {formData.confirmPassword && (
                    <small 
                      className={`form-text ${
                        formData.password === formData.confirmPassword 
                          ? 'text-success' 
                          : 'text-danger'
                      }`}
                    >
                      <i className={`fas ${
                        formData.password === formData.confirmPassword 
                          ? 'fa-check-circle' 
                          : 'fa-times-circle'
                      } me-1`}></i>
                      {formData.password === formData.confirmPassword 
                        ? 'Identique' 
                        : 'Différent'
                      }
                    </small>
                  )}
                </div>

                {/* Conseils simplifiés */}
                <div className="alert alert-info border-0 rounded-2 mb-4">
                  <h6 className="alert-heading mb-2">
                    <i className="fas fa-shield-alt me-2"></i>
                    Conseil
                  </h6>
                  <ul className="mb-0 ps-3" style={{ fontSize: '0.875rem' }}>
                    <li>Utilisez au moins 8 caractères</li>
                    <li>Choisissez un mot de passe facile à retenir pour vous</li>
                  </ul>
                </div>

                <div className="d-grid gap-3">
                  <button
                    type="submit"
                    className="btn btn-primary py-3 rounded-2 fw-semibold shadow-sm"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        ></span>
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>
                        Enregistrer
                      </>
                    )}
                  </button>
                  
                  <button
                    type="button"
                    className="btn btn-outline-secondary py-3 rounded-2 fw-semibold"
                    onClick={() => navigate('/')}
                  >
                    <i className="fas fa-home me-2"></i>
                    Accueil
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-gradient-primary {
          background: linear-gradient(135deg, #2663EB 0%, #1e4fcf 100%);
        }
        .form-control:focus {
          border-color: #2663EB;
          box-shadow: 0 0 0 0.2rem rgba(38, 99, 235, 0.15);
        }
        .progress {
          background-color: #e9ecef;
          border-radius: 4px;
        }
        .progress-bar {
          border-radius: 4px;
          transition: width 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default DefinirMotDePasse;