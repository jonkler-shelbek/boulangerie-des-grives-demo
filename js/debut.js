// Posé avant l'affichage : sans script ou avec « réduire les animations », la page reste en version simple et complète.
document.documentElement.classList.add('js');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('anime');
