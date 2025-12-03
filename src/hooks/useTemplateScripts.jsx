import { useEffect } from 'react';

export const useTemplateScripts = () => {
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
      script.onerror = onError || (() => console.warn(`Failed to load: ${src}`));
      document.body.appendChild(script);
    };

    // 1. Initialiser Bootstrap
    const initBootstrap = () => {
      console.log('✅ Bootstrap loaded');
      // Bootstrap s'initialise automatiquement
    };

    // 2. Initialiser AOS (Animations)
    const initAOS = () => {
      if (window.AOS) {
        window.AOS.init({
          duration: 1000,
          easing: 'ease-in-out',
          once: true,
          mirror: false,
          offset: 100
        });
        console.log('✅ AOS initialized');
      }
    };

    // 3. Initialiser PureCounter (Compteurs)
    const initPureCounter = () => {
      if (window.PureCounter) {
        new window.PureCounter({
          duration: 2000,
          delay: 10,
          repeat: false
        });
        console.log('✅ PureCounter initialized');
      }
    };

    // 4. Initialiser GLightbox (Lightbox)
    const initGLightbox = () => {
      if (window.GLightbox) {
        window.GLightbox({
          selector: '.glightbox',
          touchNavigation: true,
          loop: true,
          autoplayVideos: true
        });
        console.log('✅ GLightbox initialized');
      }
    };

    // 5. Initialiser Swiper (Carousel)
    const initSwiper = () => {
      if (window.Swiper) {
        // Initialiser tous les sliders Swiper
        const swipers = document.querySelectorAll('.swiper:not(.swiper-initialized)');
        swipers.forEach((swiperEl) => {
          const config = {
            loop: true,
            autoplay: {
              delay: 5000,
              disableOnInteraction: false,
            },
            pagination: {
              el: swiperEl.querySelector('.swiper-pagination'),
              clickable: true,
            },
            navigation: {
              nextEl: swiperEl.querySelector('.swiper-button-next'),
              prevEl: swiperEl.querySelector('.swiper-button-prev'),
            },
            breakpoints: {
              320: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 }
            }
          };
          
          new window.Swiper(swiperEl, config);
        });
        console.log(`✅ ${swipers.length} Swiper sliders initialized`);
      }
    };

    // 6. Initialiser Email Form Validation
    const initEmailForm = () => {
      if (window.validate) {
        console.log('✅ Email validation loaded');
      }
    };

    // 7. Initialiser Main JS (script principal du template)
    const initMainJS = () => {
      console.log('✅ Main JS loaded');
      // Le main.js s'initialise automatiquement
    };

    // Charger tous les scripts
    const loadAllScripts = () => {
      // Bootstrap est généralement déjà chargé via l'import CSS
      initBootstrap();

      // Charger AOS
      loadScript('/assets/vendor/aos/aos.js', initAOS);

      // Charger PureCounter
      loadScript('/assets/vendor/purecounter/purecounter_vanilla.js', initPureCounter);

      // Charger GLightbox
      loadScript('/assets/vendor/glightbox/js/glightbox.min.js', initGLightbox);

      // Charger Swiper
      loadScript('/assets/vendor/swiper/swiper-bundle.min.js', initSwiper);

      // Charger Email Form
      loadScript('/assets/vendor/php-email-form/validate.js', initEmailForm);

      // Charger Main JS (le dernier car il dépend des autres)
      loadScript('/assets/js/main.js', initMainJS);
    };

    // Nettoyer le preloader
    const cleanupPreloader = () => {
      const preloader = document.getElementById('preloader');
      if (preloader) {
        // Cacher progressivement
        preloader.style.opacity = '0';
        preloader.style.transition = 'opacity 0.5s ease';
        
        setTimeout(() => {
          preloader.style.display = 'none';
          preloader.remove();
        }, 500);
      }

      // Réparer les styles du body
      document.body.style.overflow = 'auto';
      document.body.style.position = 'static';
      document.documentElement.style.overflow = 'auto';
      
      // Supprimer les classes problématiques
      const problematicClasses = ['preloader-active', 'overflow-hidden'];
      problematicClasses.forEach(className => {
        document.body.classList.remove(className);
        document.documentElement.classList.remove(className);
      });
    };

    // Démarrer le processus
    console.log('🚀 Loading template scripts...');
    
    // Nettoyer d'abord le preloader
    cleanupPreloader();
    
    // Charger les scripts
    loadAllScripts();

    // Réessayer le nettoyage après un délai
    const retryCleanup = setTimeout(cleanupPreloader, 1000);

    // Nettoyage quand le composant est démonté
    return () => {
      clearTimeout(retryCleanup);
      
      // Arrêter AOS
      if (window.AOS) {
        window.AOS.refresh();
      }
      
      // Fermer GLightbox
      if (window.GLightbox) {
        const lightbox = window.GLightbox.getInstance();
        if (lightbox) {
          lightbox.close();
        }
      }
      
      // Détruire les instances Swiper
      if (window.Swiper) {
        const swipers = document.querySelectorAll('.swiper-initialized');
        swipers.forEach(swiperEl => {
          if (swiperEl.swiper) {
            swiperEl.swiper.destroy();
          }
        });
      }
    };
  }, []);
};