import { useEffect } from 'react';

const ScriptLoader = () => {
  useEffect(() => {
    // Liste des scripts à charger
    const scripts = [
      '/vendor/jquery/jquery.min.js',
      '/vendor/bootstrap/js/bootstrap.bundle.min.js',
      '/vendor/jquery-easing/jquery.easing.min.js',
      '/js/sb-admin-2.min.js',
      '/vendor/chart.js/Chart.min.js',
      '/js/demo/chart-area-demo.js',
      '/js/demo/chart-pie-demo.js'
    ];

    // Fonction pour charger un script
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        // Vérifie si le script est déjà chargé
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    };

    // Charge tous les scripts
    const loadAllScripts = async () => {
      try {
        for (const script of scripts) {
          await loadScript(script);
        }
        console.log('✅ Tous les scripts SB Admin sont chargés');
      } catch (error) {
        console.error('❌ Erreur chargement scripts:', error);
      }
    };

    loadAllScripts();
  }, []);

  return null; // Ce composant ne rend rien visuellement
};

export default ScriptLoader;