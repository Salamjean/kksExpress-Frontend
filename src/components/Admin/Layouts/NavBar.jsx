import React, { useState, useEffect } from 'react';

export default function NavBar() {
  const [userName, setUserName] = useState('Administrateur');
  const [isLoading, setIsLoading] = useState(false); // Plus besoin de loading

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        console.log('🔄 Récupération données admin...');
        
        // 1. D'abord essayer avec les données du localStorage
        const adminData = localStorage.getItem('adminData');
        if (adminData) {
          try {
            const parsedData = JSON.parse(adminData);
            console.log('✅ Données trouvées dans localStorage:', parsedData);
            if (parsedData.firstName) {
              setUserName(parsedData.firstName);
              console.log('🎉 Nom défini depuis localStorage:', parsedData.firstName);
              return; // Sortir si on a les données
            }
          } catch (error) {
            console.error('❌ Erreur parsing adminData:', error);
          }
        }

        // 2. Si pas de données dans localStorage, essayer l'API
        const token = localStorage.getItem('adminToken');
        console.log('🔐 Token trouvé:', !!token);
        
        if (!token) {
          console.log('❌ Aucun token trouvé');
          return;
        }

        console.log('📡 Appel API vers: http://localhost:5000/api/auth/me');
        const response = await fetch('http://localhost:5000/api/auth/me', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('📊 Statut HTTP:', response.status);

        if (response.ok) {
          const data = await response.json();
          console.log('📦 Données reçues:', data);
          
          if (data.success && data.admin) {
            console.log('✅ Admin trouvé:', data.admin.firstName);
            setUserName(data.admin.firstName);
            localStorage.setItem('adminData', JSON.stringify(data.admin));
          }
        } else {
          console.log('❌ Erreur API, utilisation du nom par défaut');
          // Garder "Administrateur" comme fallback
        }

      } catch (error) {
        console.error('💥 Erreur:', error);
      }
    };

    fetchUserData();
  }, []);

  const handleLogout = () => {
    const logoutBtn = document.querySelector(".dropdown-item[onClick]");
    if (logoutBtn) {
      logoutBtn.innerHTML = '<i class="fas fa-spinner fa-spin fa-sm fa-fw mr-2"></i>Déconnexion...';
    }

    setTimeout(() => {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      window.location.href = "/admin/login";
    }, 500);
  };

  if (isLoading) {
    return (
      <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
        <div className="navbar-nav ml-auto">
          <span className="mr-2 d-none d-lg-inline text-gray-600 small">
            Chargement...
          </span>
        </div>
      </nav>
    );
  }

  return (
    <div>
      <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
        <ul className="navbar-nav ml-auto">
          <div className="topbar-divider d-none d-sm-block"></div>
          <li className="nav-item dropdown no-arrow">
            <a
              className="nav-link dropdown-toggle"
              href="#"
              id="userDropdown"
              role="button"
              data-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              <span className="mr-2 d-none d-lg-inline text-gray-600 small">
                {userName}
              </span>
              <img
                className="img-profile rounded-circle"
                src="/images/kksExpress.jpg"
                alt="Profile"
                onError={(e) => {
                  e.target.src = '/img/undraw_profile.svg';
                }}
              />
            </a>
            <div
              className="dropdown-menu dropdown-menu-right shadow animated--grow-in"
              aria-labelledby="userDropdown"
            >
              <a className="dropdown-item" href="#">
                <i className="fas fa-user fa-sm fa-fw mr-2 text-gray-400"></i>
                Profile
              </a>
              <div className="dropdown-divider"></div>
              <button
                className="dropdown-item"
                onClick={handleLogout}
                style={{
                  background: "none",
                  border: "none",
                  width: "100%",
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <i className="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"></i>
                Déconnexion
              </button>
            </div>
          </li>
        </ul>
      </nav>
    </div>
  );
}