import React, { useState } from "react";

const AjouterLivreur = ({ children }) => {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    telephone_urgence: "",
    adresse: "",
    date_naissance: "",
    numero_permis: "",
    type_vehicule: "",
    plaque_immatriculation: "",
    path_photo: null,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "path_photo") {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const showSuccessAlert = (message, emailSent = true) => {
  if (window.Swal) {
    if (emailSent) {
      window.Swal.fire({
        title: '✅ Succès!',
        html: `
          <div style="text-align: left;">
            <p style="font-size: 16px; margin-bottom: 20px;">${message}</p>
            <div style="background: #e8f4fd; padding: 20px; border-radius: 10px; border-left: 4px solid #28a745;">
              <h4 style="color: #28a745; margin-top: 0;">📧 Email envoyé</h4>
              <p>Un email d'activation a été envoyé au livreur avec un lien pour définir son mot de passe.</p>
            </div>
          </div>
        `,
        icon: 'success',
        confirmButtonColor: '#2663EB',
        confirmButtonText: 'Fermer',
        width: 600
      });
    } else {
      // Gérer le cas où l'email n'a pas pu être envoyé
      window.Swal.fire({
        title: '⚠️ Attention',
        html: `
          <div style="text-align: left;">
            <p>Le livreur a été créé mais l'email n'a pas pu être envoyé.</p>
            <p>Vous devrez lui communiquer manuellement le lien pour définir son mot de passe.</p>
          </div>
        `,
        icon: 'warning',
        confirmButtonColor: '#ffc107',
        confirmButtonText: 'Compris'
      });
    }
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
        confirmButtonText: 'Compris',
        customClass: {
          popup: 'sweet-alert-custom-error'
        }
      });
    } else {
      alert('Erreur: ' + message);
    }
  };

  const showWarningAlert = (message) => {
    if (window.Swal) {
      window.Swal.fire({
        title: '⚠️ Attention',
        text: message,
        icon: 'warning',
        confirmButtonColor: '#ffc107',
        confirmButtonText: 'Compris'
      });
    } else {
      alert('Attention: ' + message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation côté client
    if (!formData.nom || !formData.prenom || !formData.email || !formData.telephone || !formData.telephone_urgence) {
      showErrorAlert("Veuillez remplir tous les champs obligatoires (*)");
      setLoading(false);
      return;
    }

    try {
      const dataToSend = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone,
        telephone_urgence: formData.telephone_urgence,
        adresse: formData.adresse,
        date_naissance: formData.date_naissance,
        numero_permis: formData.numero_permis,
        type_vehicule: formData.type_vehicule,
        plaque_immatriculation: formData.plaque_immatriculation,
      };

      const response = await fetch(
        "http://localhost:5000/api/livreurs/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dataToSend),
        }
      );

      const data = await response.json();

      if (data.success) {
        // Afficher les identifiants dans une popup SweetAlert2
        showSuccessAlert("Livreur ajouté avec succès!", data.credentials);
        
        // Réinitialiser le formulaire
        setFormData({
          nom: "",
          prenom: "",
          email: "",
          telephone: "",
          telephone_urgence: "",
          adresse: "",
          date_naissance: "",
          numero_permis: "",
          type_vehicule: "",
          plaque_immatriculation: "",
          path_photo: null,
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

  return (
    <div className="container-fluid px-4">
      {/* En-tête moderne */}
      <div className="d-flex align-items-center justify-content-between mb-5">
        <div>
          <h1 className="h3 mb-1 fw-bold text-dark">Ajouter un Livreur</h1>
          <p className="text-muted">Remplissez les informations du nouveau livreur</p>
        </div>
        <div className="bg-primary rounded-circle p-3 shadow">
          <i className="fas fa-motorcycle text-white fa-lg"></i>
        </div>
      </div>

      {/* Carte du formulaire moderne */}
      <div className="card border-0 shadow-lg rounded-3 overflow-hidden">
        <div className="card-header bg-gradient-primary py-4">
          <div className="d-flex align-items-center">
            <div className="bg-white bg-opacity-20 rounded-circle p-2 me-3">
              <i className="fas fa-user-plus text-white"></i>
            </div>
            <div>
              <h5 className="mb-0 text-white fw-bold">Nouveau Livreur</h5>
              <small className="text-white text-opacity-80">
                Complétez toutes les informations requises
              </small>
            </div>
          </div>
        </div>
        
        <div className="card-body p-4 p-md-5">
          <form onSubmit={handleSubmit} className="needs-validation" noValidate>
            <div className="row g-4">
              {/* Colonne 1 - Informations Personnelles */}
              <div className="col-lg-4">
                <div className="section-card p-4 rounded-3 border-0 bg-light h-100">
                  <div className="d-flex align-items-center mb-4">
                    <div className="bg-primary rounded-circle p-2 me-3 shadow-sm">
                      <i className="fas fa-user text-white fa-sm"></i>
                    </div>
                    <h6 className="mb-0 fw-bold text-dark">Informations Personnelles</h6>
                  </div>

                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Nom <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-user text-muted"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-2"
                          name="nom"
                          value={formData.nom}
                          onChange={handleChange}
                          required
                          placeholder="Entrez le nom"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Prénom <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-user text-muted"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-2"
                          name="prenom"
                          value={formData.prenom}
                          onChange={handleChange}
                          required
                          placeholder="Entrez le prénom"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Email <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-envelope text-muted"></i>
                        </span>
                        <input
                          type="email"
                          className="form-control border-start-0 ps-2"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          placeholder="email@exemple.com"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Date de Naissance
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-calendar text-muted"></i>
                        </span>
                        <input
                          type="date"
                          className="form-control border-start-0 ps-2"
                          name="date_naissance"
                          value={formData.date_naissance}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colonne 2 - Informations de Contact */}
              <div className="col-lg-4">
                <div className="section-card p-4 rounded-3 border-0 bg-light h-100">
                  <div className="d-flex align-items-center mb-4">
                    <div className="bg-success rounded-circle p-2 me-3 shadow-sm">
                      <i className="fas fa-phone text-white fa-sm"></i>
                    </div>
                    <h6 className="mb-0 fw-bold text-dark">Informations de Contact</h6>
                  </div>

                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Téléphone <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-mobile-alt text-muted"></i>
                        </span>
                        <input
                          type="tel"
                          className="form-control border-start-0 ps-2"
                          name="telephone"
                          value={formData.telephone}
                          onChange={handleChange}
                          required
                          placeholder="+33 XX XX XX XX"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Téléphone d'urgence <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-phone-alt text-muted"></i>
                        </span>
                        <input
                          type="tel"
                          className="form-control border-start-0 ps-2"
                          name="telephone_urgence"
                          value={formData.telephone_urgence}
                          onChange={handleChange}
                          required
                          placeholder="+33 XX XX XX XX"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">Adresse</label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0 align-items-start pt-3">
                          <i className="fas fa-home text-muted"></i>
                        </span>
                        <textarea
                          className="form-control border-start-0 ps-2"
                          name="adresse"
                          value={formData.adresse}
                          onChange={handleChange}
                          rows="3"
                          placeholder="Adresse complète..."
                          style={{ resize: "none" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colonne 3 - Informations Véhicule & Permis */}
              <div className="col-lg-4">
                <div className="section-card p-4 rounded-3 border-0 bg-light h-100">
                  <div className="d-flex align-items-center mb-4">
                    <div className="bg-warning rounded-circle p-2 me-3 shadow-sm">
                      <i className="fas fa-car text-white fa-sm"></i>
                    </div>
                    <h6 className="mb-0 fw-bold text-dark">Véhicule & Permis</h6>
                  </div>

                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Type de Véhicule
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-car text-muted"></i>
                        </span>
                        <select
                          className="form-control border-start-0 ps-2"
                          name="type_vehicule"
                          value={formData.type_vehicule}
                          onChange={handleChange}
                          aria-readonly
                        >
                          <option value="moto">🏍️ Moto</option>
                        </select>
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Plaque d'immatriculation
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-id-card text-muted"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-2"
                          name="plaque_immatriculation"
                          value={formData.plaque_immatriculation}
                          onChange={handleChange}
                          placeholder="AA-123-BB"
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark">
                        Numéro de Permis
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-white border-end-0">
                          <i className="fas fa-certificate text-muted"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-2"
                          name="numero_permis"
                          value={formData.numero_permis}
                          onChange={handleChange}
                          placeholder="Numéro de permis de conduire..."
                        />
                      </div>
                    </div>

                    {/* Espace supplémentaire pour équilibrer les colonnes */}
                    <div className="col-12 mt-4">
                      <div className="bg-info-light rounded-2 p-3 border-start border-info border-4">
                        <small className="text-muted">
                          <i className="fas fa-info-circle text-info me-2"></i>
                          Tous les champs marqués d'un * sont obligatoires
                        </small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Boutons d'action */}
            <div className="row mt-5">
              <div className="col-12">
                <div className="d-flex justify-content-end gap-3">
                  <button
                    type="submit"
                    className="btn btn-primary px-4 py-3 rounded-2 fw-semibold shadow-sm"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        ></span>
                        Ajout en cours...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-user-plus me-2"></i>
                        Ajouter le Livreur
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Styles CSS pour SweetAlert2 */}
      <style jsx>{`
        .bg-gradient-primary {
          background: linear-gradient(135deg, #2663EB 0%, #1e4fcf 100%);
        }
        .bg-info-light {
          background-color: #f8f9fa;
        }
        .section-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .section-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .form-control:focus {
          border-color: #2663EB;
          box-shadow: 0 0 0 0.2rem rgba(38, 99, 235, 0.15);
        }
        
        /* Styles personnalisés pour SweetAlert2 */
        .sweet-alert-custom {
          border-radius: 15px;
          border: 2px solid #e3f2fd;
        }
        
        .sweet-alert-custom-error {
          border-radius: 15px;
          border: 2px solid #ffebee;
        }
      `}</style>
    </div>
  );
};

export default AjouterLivreur;