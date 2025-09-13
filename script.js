
        // Variables de gestion de l'état
        let affichage = document.getElementById('affichage');
        let historique = document.getElementById('historique');
        let operationEnCours = '';
        let operateurPrecedent = '';
        let attendNouveauNombre = false;
        let calculVientEtreFait = false;

        // Fonction pour ajouter un nombre
        function ajouterNombre(nombre) {
            if (calculVientEtreFait) {
                reinitialiserApresCalcul();
                affichage.textContent = nombre;
            } else if (attendNouveauNombre) {
                affichage.textContent = nombre;
                attendNouveauNombre = false;
            } else {
                if (affichage.textContent === '0') {
                    affichage.textContent = nombre;
                } else {
                    affichage.textContent += nombre;
                }
            }
            ajouterEffetVisuel();
        }

        // Fonction pour ajouter une virgule
        function ajouterPoint() {
            if (calculVientEtreFait) {
                reinitialiserApresCalcul();
                affichage.textContent = '0,';
            } else if (attendNouveauNombre) {
                affichage.textContent = '0,';
                attendNouveauNombre = false;
            } else if (!affichage.textContent.includes(',')) {
                affichage.textContent += ',';
            }
            ajouterEffetVisuel();
        }

        // Fonction pour ajouter un opérateur
        function ajouterOperateur(operateur) {
            const valeurActuelle = parseFloat(affichage.textContent.replace(',', '.'));
            
            if (operationEnCours !== '' && !attendNouveauNombre && !calculVientEtreFait) {
                calculerSilencieux();
            } else {
                operationEnCours = valeurActuelle;
            }
            
            operateurPrecedent = operateur;
            attendNouveauNombre = true;
            calculVientEtreFait = false;
            
            // Mise à jour de l'historique
            const symboleAffichage = obtenirSymboleAffichage(operateur);
            historique.textContent = `${formaterNombre(operationEnCours)} ${symboleAffichage}`;
            
            ajouterEffetVisuel();
        }

        // Calcul silencieux pour les opérations en chaîne
        function calculerSilencieux() {
            const valeurActuelle = parseFloat(affichage.textContent.replace(',', '.'));
            const resultat = effectuerCalcul(operationEnCours, valeurActuelle, operateurPrecedent);
            
            if (resultat !== null) {
                affichage.textContent = formaterNombre(resultat);
                operationEnCours = resultat;
            }
        }

        // Fonction principale de calcul
        function calculer() {
            const valeurActuelle = parseFloat(affichage.textContent.replace(',', '.'));
            
            if (operationEnCours === '' || operateurPrecedent === '') {
                return;
            }
            
            // Affichage de l'opération complète
            const symboleAffichage = obtenirSymboleAffichage(operateurPrecedent);
            historique.textContent = `${formaterNombre(operationEnCours)} ${symboleAffichage} ${formaterNombre(valeurActuelle)} =`;
            
            const resultat = effectuerCalcul(operationEnCours, valeurActuelle, operateurPrecedent);
            
            if (resultat !== null) {
                affichage.textContent = formaterNombre(resultat);
                operationEnCours = resultat;
                operateurPrecedent = '';
                attendNouveauNombre = true;
                calculVientEtreFait = true;
            }
            
            ajouterEffetVisuel();
        }

        // Fonction utilitaire pour effectuer les calculs
        function effectuerCalcul(nombre1, nombre2, operateur) {
            let resultat = 0;
            
            try {
                switch (operateur) {
                    case '+':
                        resultat = nombre1 + nombre2;
                        break;
                    case '-':
                        resultat = nombre1 - nombre2;
                        break;
                    case '*':
                        resultat = nombre1 * nombre2;
                        break;
                    case '/':
                        if (nombre2 === 0) {
                            afficherErreur('Division par zéro');
                            return null;
                        }
                        resultat = nombre1 / nombre2;
                        break;
                    default:
                        return null;
                }
                
                // Arrondir pour éviter les erreurs de précision
                return Math.round(resultat * 1000000000000) / 1000000000000;
                
            } catch (erreur) {
                afficherErreur('Erreur de calcul');
                return null;
            }
        }

        // Fonction pour obtenir le symbole d'affichage
        function obtenirSymboleAffichage(operateur) {
            const symboles = {
                '*': '×',
                '/': '÷',
                '-': '−',
                '+': '+'
            };
            return symboles[operateur] || operateur;
        }

        // Fonction pour formater les nombres
        function formaterNombre(nombre) {
            if (Math.abs(nombre) >= 1e10) {
                return nombre.toExponential(3).replace('.', ',');
            }
            
            if (nombre === parseInt(nombre)) {
                return nombre.toString();
            }
            
            let nombreStr = nombre.toString();
            if (nombreStr.length > 12) {
                nombreStr = nombre.toPrecision(10);
            }
            
            return nombreStr.replace('.', ',');
        }

        // Fonction pour effacer le dernier caractère
        function effacer() {
            if (calculVientEtreFait) {
                effacerTout();
                return;
            }
            
            if (affichage.textContent.length > 1) {
                affichage.textContent = affichage.textContent.slice(0, -1);
            } else {
                affichage.textContent = '0';
            }
            
            ajouterEffetVisuel();
        }

        // Fonction pour effacer tout
        function effacerTout() {
            affichage.textContent = '0';
            historique.textContent = '';
            operationEnCours = '';
            operateurPrecedent = '';
            attendNouveauNombre = false;
            calculVientEtreFait = false;
            ajouterEffetVisuel();
        }

        // Réinitialiser après un calcul
        function reinitialiserApresCalcul() {
            calculVientEtreFait = false;
            operationEnCours = '';
            operateurPrecedent = '';
            historique.textContent = '';
        }

        // Fonction pour afficher les erreurs
        function afficherErreur(message) {
            affichage.textContent = message;
            document.querySelector('.zone-affichage').classList.add('erreur');
            
            setTimeout(() => {
                document.querySelector('.zone-affichage').classList.remove('erreur');
                effacerTout();
            }, 2000);
        }

        // Effet visuel lors des interactions
        function ajouterEffetVisuel() {
            affichage.classList.add('clique');
            setTimeout(() => {
                affichage.classList.remove('clique');
            }, 200);
        }

        // Gestion du clavier
        document.addEventListener('keydown', function(evenement) {
            const touche = evenement.key;
            
            // Prévenir les actions par défaut pour certaines touches
            if (['+', '-', '*', '/', '=', 'Enter', 'Backspace', 'Delete', 'Escape'].includes(touche)) {
                evenement.preventDefault();
            }
            
            if (touche >= '0' && touche <= '9') {
                ajouterNombre(touche);
            } else if (touche === '.' || touche === ',') {
                ajouterPoint();
            } else if (touche === '+') {
                ajouterOperateur('+');
            } else if (touche === '-') {
                ajouterOperateur('-');
            } else if (touche === '*') {
                ajouterOperateur('*');
            } else if (touche === '/') {
                ajouterOperateur('/');
            } else if (touche === 'Enter' || touche === '=') {
                calculer();
            } else if (touche === 'Backspace') {
                effacer();
            } else if (touche === 'Escape' || touche === 'Delete') {
                effacerTout();
            }
        });

        // Messages de bienvenue
        console.log('🎯 Calculatrice Moderne - Style Doux');
        console.log('✨ Interface minimaliste et apaisante');