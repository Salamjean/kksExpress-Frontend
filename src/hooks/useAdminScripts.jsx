import { useEffect } from 'react';

export const useAdminScripts = () => {
  useEffect(() => {
    // Fonction pour charger un script
    const loadScript = (src, onLoad, onError) => {
      // Vérifier si le script est déjà chargé
      if (document.querySelector(`script[src="${src}"]`)) {
        if (onLoad) onLoad();
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.onload = onLoad;
      script.onerror = onError || (() => console.warn(`Échec du chargement: ${src}`));
      document.body.appendChild(script);
    };

    // 1. Initialiser jQuery
    const initJQuery = () => {
      // jQuery est maintenant disponible via window.$
    };

    // 2. Initialiser Bootstrap
    const initBootstrap = () => {
      // Bootstrap s'initialise automatiquement avec jQuery
    };

    // 3. Initialiser jQuery Easing
    const initJQueryEasing = () => {
      // jQuery Easing est maintenant disponible
    };

    // 4. Initialiser SB Admin 2
    const initSBAdmin2 = () => {
      if (window.$ && $.fn) {
        // Sidebar Toggle
        $('#sidebarToggle, #sidebarToggleTop').on('click', function (e) {
          $('body').toggleClass('sidebar-toggled');
          $('.sidebar').toggleClass('toggled');
          if ($('.sidebar').hasClass('toggled')) {
            $('.sidebar .collapse').collapse('hide');
          }
        });

        // Close modal when clicking outside
        $(document).on('click', function (e) {
          if ($(e.target).is('#sidebarToggle, #sidebarToggleTop, .sidebar')) {
            return;
          }
          if ($('body').hasClass('sidebar-toggled') && !$(e.target).closest('.sidebar').length) {
            $('body').removeClass('sidebar-toggled');
            $('.sidebar').addClass('toggled');
          }
        });

        // Prevent closing dropdown when clicking inside
        $(document).on('click', '.dropdown-menu', function (e) {
          e.stopPropagation();
        });

        // Smooth scrolling using jQuery easing
        $('a.js-scroll-trigger[href*="#"]:not([href="#"])').on('click', function () {
          if (location.pathname.replace(/^\//, '') === this.pathname.replace(/^\//, '') &&
            location.hostname === this.hostname) {
            var target = $(this.hash);
            target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
            if (target.length) {
              $('html, body').animate({
                scrollTop: (target.offset().top - 70)
              }, 1000, "easeInOutExpo");
              return false;
            }
          }
        });
      }
    };

    // 5. Initialiser Chart.js (Optionnel, gardé si tu veux faire tes propres charts plus tard)
    const initChartJS = () => {
      if (window.Chart) {
        console.log('✅ Chart.js loaded');
      }
    };

    // Charger tous les scripts dans l'ordre
    const loadAllScripts = () => {
      const loadAfterJQuery = () => {
        // 2. Bootstrap (dépend de jQuery)
        loadScript('/adminAssets/vendor/bootstrap/js/bootstrap.bundle.min.js', () => {
          initBootstrap();

          // 3. jQuery Easing (dépend de jQuery)
          loadScript('/adminAssets/vendor/jquery-easing/jquery.easing.min.js', () => {
            initJQueryEasing();

            // 4. SB Admin 2 (dépend de jQuery et Bootstrap)
            loadScript('/adminAssets/js/sb-admin-2.min.js', initSBAdmin2);

            // 5. Chart.js (Chargé mais SANS les démos automatiques)
            loadScript('/adminAssets/vendor/chart.js/Chart.min.js', () => {
              initChartJS();
              // J'ai supprimé le bloc "loadDemos" ici pour éviter l'erreur "t is null"
            });
          });
        });
      };

      // 1. jQuery (doit être chargé en premier)
      loadScript('/adminAssets/vendor/jquery/jquery.min.js', () => {
        if (window.jQuery) {
          loadAfterJQuery();
        } else {
          const checkJq = setInterval(() => {
            if (window.jQuery) {
              clearInterval(checkJq);
              loadAfterJQuery();
            }
          }, 100);
        }
      });
    };

    // Démarrer le chargement
    loadAllScripts();

    // Nettoyage quand le composant est démonté
    return () => {
      // Nettoyer les événements jQuery
      if (window.$) {
        try {
          $('#sidebarToggle, #sidebarToggleTop').off('click');
          $(document).off('click');
          $('a.js-scroll-trigger').off('click');
        } catch (error) {
          console.warn('Error during jQuery cleanup:', error);
        }
      }

      // Réinitialiser les classes du body
      if (document.body) {
        document.body.classList.remove('sidebar-toggled');
      }

      // Réinitialiser la sidebar
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        sidebar.classList.remove('toggled');
      }
    };
  }, []);
};