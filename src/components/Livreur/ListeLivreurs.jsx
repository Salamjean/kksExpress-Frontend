import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
const ListeLivreurs = () => {
  console.log("env :", import.meta.env.VITE_PUBLIC_BASE_URL);
  const [livreurs, setLivreurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statutFilter, setStatutFilter] = useState("tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    actifs: 0,
    inactifs: 0,
    enAttente: 0,
  });

  const itemsPerPage = 10;

  useEffect(() => {
    fetchLivreurs();
    fetchStats();
  }, [currentPage, searchTerm, statutFilter]);

  const fetchLivreurs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        ...(searchTerm && { search: searchTerm }),
        ...(statutFilter !== "tous" && { statut: statutFilter }),
      });

      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_BASE_URL}/livreurs?${params}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await response.json();

      if (data.success) {
        setLivreurs(data.livreurs);
        setTotalPages(data.pagination?.totalPages || 1);
      } else {
        showErrorAlert(data.message);
      }
    } catch (error) {
      console.error("Erreur:", error);
      showErrorAlert("Erreur lors du chargement des livreurs");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_BASE_URL}/livreurs/stats`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await response.json();

      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Erreur stats:", error);
    }
  };

  const showSuccessAlert = (message) => {
    if (window.Swal) {
      window.Swal.fire({
        title: "✅ Succès!",
        text: message,
        icon: "success",
        confirmButtonColor: "#2663EB",
        confirmButtonText: "OK",
        timer: 3000,
        timerProgressBar: true,
      });
    }
  };

  const showErrorAlert = (message) => {
    if (window.Swal) {
      window.Swal.fire({
        title: "❌ Erreur!",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc3545",
        confirmButtonText: "OK",
      });
    }
  };

  const showConfirmDialog = (title, text, confirmText, onConfirm) => {
    if (window.Swal) {
      window.Swal.fire({
        title: title,
        text: text,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#2663EB",
        cancelButtonColor: "#6c757d",
        confirmButtonText: confirmText,
        cancelButtonText: "Annuler",
      }).then((result) => {
        if (result.isConfirmed) {
          onConfirm();
        }
      });
    } else {
      if (window.confirm(`${title} ${text}`)) {
        onConfirm();
      }
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleStatutFilter = (e) => {
    setStatutFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleDeleteLivreur = async (livreurId, livreurNom) => {
    showConfirmDialog(
      "Désactiver le livreur",
      `Êtes-vous sûr de vouloir désactiver ${livreurNom} ?`,
      "Oui, désactiver",
      async () => {
        try {
          const response = await fetch(
            `${import.meta.env.VITE_PUBLIC_BASE_URL}/livreurs/${livreurId}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          );

          const data = await response.json();

          if (data.success) {
            showSuccessAlert("Livreur désactivé avec succès");
            fetchLivreurs();
            fetchStats();
          } else {
            showErrorAlert(data.message);
          }
        } catch (error) {
          console.error("Erreur:", error);
          showErrorAlert("Erreur lors de la désactivation du livreur");
        }
      }
    );
  };

  const getStatutBadge = (statut) => {
    const statuts = {
      actif: { class: "bg-success", text: "Actif", icon: "fa-check-circle" },
      inactif: {
        class: "bg-secondary",
        text: "Inactif",
        icon: "fa-times-circle",
      },
      en_attente: { class: "bg-warning", text: "En attente", icon: "fa-clock" },
      en_conge: {
        class: "bg-info",
        text: "En congé",
        icon: "fa-umbrella-beach",
      },
      suspendu: { class: "bg-danger", text: "Suspendu", icon: "fa-ban" },
    };

    const statutInfo = statuts[statut] || {
      class: "bg-secondary",
      text: statut,
      icon: "fa-question",
    };

    return (
      <span className={`badge ${statutInfo.class} text-white px-3 py-2`}>
        <i className={`fas ${statutInfo.icon} me-1`}></i>
        {statutInfo.text}
      </span>
    );
  };

  const getVehiculeIcon = (typeVehicule) => {
    const vehicules = {
      moto: "fa-motorcycle text-warning",
      voiture: "fa-car text-primary",
      camionnette: "fa-truck text-info",
      velo: "fa-bicycle text-success",
    };
    return vehicules[typeVehicule] || "fa-vehicle text-muted";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("fr-FR");
  };

  const Pagination = () => {
    const pages = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <li
          key={i}
          className={`page-item ${currentPage === i ? "active" : ""}`}
        >
          <button className="page-link" onClick={() => setCurrentPage(i)}>
            {i}
          </button>
        </li>
      );
    }
    console.log("Token actuel:", localStorage.getItem("token"));
    console.log("Token existe?", !!localStorage.getItem("token"));
    return (
      <nav aria-label="Pagination">
        <ul className="pagination justify-content-center">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <i className="fas fa-chevron-left"></i>
            </button>
          </li>

          {pages}

          <li
            className={`page-item ${
              currentPage === totalPages ? "disabled" : ""
            }`}
          >
            <button
              className="page-link"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <i className="fas fa-chevron-right"></i>
            </button>
          </li>
        </ul>
      </nav>
    );
  };

  return (
    <div className="container-fluid px-4">
      {/* En-tête avec statistiques */}
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 mb-1 fw-bold text-dark">Gestion des Livreurs</h1>
          <p className="text-muted">Consultez et gérez tous vos livreurs</p>
        </div>
        <Link
          to="/admin/livreurs/ajouter"
          className="btn btn-primary shadow-sm"
        >
          <i className="fas fa-user-plus me-2"></i>
          Ajouter un Livreur
        </Link>
      </div>
      {/* Cartes de statistiques */}
      <div className="row mb-4">
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-primary shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Total Livreurs
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.total}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-users fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-success shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Livreurs Actifs
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.actifs}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-check-circle fa-2x text-gray-300"></i>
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
                    En Attente
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.enAttente}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-clock fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-danger shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-danger text-uppercase mb-1">
                    Livreurs Inactifs
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {stats.inactifs}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-times-circle fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="card shadow mb-4">
        <div className="card-header bg-white py-3">
          <div className="row align-items-center">
            <div className="col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <i className="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-2"
                  placeholder="Rechercher un livreur..."
                  value={searchTerm}
                  onChange={handleSearch}
                />
              </div>
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                value={statutFilter}
                onChange={handleStatutFilter}
              >
                <option value="tous">Tous les statuts</option>
                <option value="actif">Actifs</option>
                <option value="inactif">Inactifs</option>
                <option value="en_attente">En attente</option>
                <option value="en_conge">En congé</option>
                <option value="suspendu">Suspendus</option>
              </select>
            </div>
            <div className="col-md-2 text-end">
              <button
                className="btn btn-outline-secondary"
                onClick={fetchLivreurs}
                disabled={loading}
              >
                <i
                  className={`fas ${
                    loading ? "fa-spinner fa-spin" : "fa-sync-alt"
                  } me-1`}
                ></i>
                Actualiser
              </button>
            </div>
          </div>
        </div>

        {/* Tableau des livreurs */}
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary mb-3" role="status">
                <span className="visually-hidden">Chargement...</span>
              </div>
              <p className="text-muted">Chargement des livreurs...</p>
            </div>
          ) : livreurs.length === 0 ? (
            <div className="text-center py-5">
              <i className="fas fa-users fa-3x text-muted mb-3"></i>
              <h5 className="text-muted">Aucun livreur trouvé</h5>
              <p className="text-muted">
                {searchTerm || statutFilter !== "tous"
                  ? "Aucun livreur ne correspond à vos critères de recherche."
                  : "Commencez par ajouter votre premier livreur."}
              </p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th scope="col" className="ps-4 text-center">
                        Livreur
                      </th>
                      <th scope="col" className="text-center">
                        Contact
                      </th>
                      <th scope="col" className="text-center">
                        Véhicule
                      </th>
                      <th scope="col" className="text-center">
                        Statut
                      </th>
                      <th scope="col" className="text-center">
                        Date d'embauche
                      </th>
                      <th scope="col" className="text-center pe-4">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {livreurs.map((livreur) => (
                      <tr key={livreur.id} className="align-middle">
                        <td className="ps-4">
                          <div
                            className="d-flex align-items-center text-center"
                            style={{
                              display: "flex",
                              justifyContent: "center",
                            }}
                          >
                            <div className="bg-primary rounded-circle p-2 me-3">
                              <i className="fas fa-user text-white fa-sm"></i>
                            </div>
                            <div>
                              <h6 className="mb-0 fw-bold text-center">
                                {livreur.prenom} {livreur.nom}
                              </h6>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div
                              className="mb-1"
                              style={{
                                display: "flex",
                                justifyContent: "center",
                              }}
                            >
                              <i className="fas fa-envelope text-muted me-2"></i>
                              <small>{livreur.email}</small>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                              }}
                            >
                              <i className="fas fa-phone text-muted me-2"></i>
                              <small>{livreur.telephone}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          {livreur.type_vehicule ? (
                            <div
                              className="d-flex align-items-center"
                              style={{
                                display: "flex",
                                justifyContent: "center",
                              }}
                            >
                              <i
                                className={`fas ${getVehiculeIcon(
                                  livreur.type_vehicule
                                )} me-2 fa-lg`}
                              ></i>
                              <span className="text-capitalize">
                                {livreur.type_vehicule}
                              </span>
                              {livreur.plaque_immatriculation && (
                                <small className="text-muted ms-2">
                                  ({livreur.plaque_immatriculation})
                                </small>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted">Non défini</span>
                          )}
                        </td>
                        <td className="text-center">
                          {getStatutBadge(livreur.statut)}
                        </td>
                        <td className="text-center">
                          <small className="text-muted">
                            {formatDate(livreur.date_embauche)}
                          </small>
                        </td>
                        <td
                          className="text-end pe-4"
                          style={{ display: "flex", justifyContent: "center" }}
                        >
                          <div className="btn-group" role="group">
                            <Link
                              to={`/admin/livreurs/${livreur.id}/carte`}
                              className="btn btn-outline-info btn-sm"
                              title="Voir la position sur la carte"
                              disabled={!livreur.latitude || !livreur.longitude}
                            >
                              <i className="fas fa-map-marker-alt"></i>
                            </Link>
                            <Link
                              to={`/livreurs/${livreur.id}`}
                              className="btn btn-outline-primary btn-sm"
                              title="Voir les détails"
                            >
                              <i className="fas fa-eye"></i>
                            </Link>
                            <Link
                              to={`/livreurs/${livreur.id}/modifier`}
                              className="btn btn-outline-warning btn-sm"
                              title="Modifier"
                            >
                              <i className="fas fa-edit"></i>
                            </Link>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() =>
                                handleDeleteLivreur(
                                  livreur.id,
                                  `${livreur.prenom} ${livreur.nom}`
                                )
                              }
                              title="Désactiver"
                              disabled={livreur.statut === "inactif"}
                            >
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="card-footer bg-white">
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      Page {currentPage} sur {totalPages} •{livreurs.length}{" "}
                      livreur(s) affiché(s)
                    </small>
                    <Pagination />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Styles CSS */}
      <style jsx>{`
        .card {
          border: none;
          border-radius: 10px;
        }

        .table th {
          border-top: none;
          font-weight: 600;
          color: #6c757d;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .table td {
          vertical-align: middle;
          border-color: #f8f9fa;
        }

        .table tbody tr:hover {
          background-color: #f8f9fa;
        }

        .border-left-primary {
          border-left: 4px solid #2663eb !important;
        }
        .border-left-success {
          border-left: 4px solid #28a745 !important;
        }
        .border-left-warning {
          border-left: 4px solid #ffc107 !important;
        }
        .border-left-danger {
          border-left: 4px solid #dc3545 !important;
        }

        .btn-group .btn {
          border-radius: 6px;
          margin: 0 2px;
        }
      `}</style>
    </div>
  );
};

export default ListeLivreurs;
