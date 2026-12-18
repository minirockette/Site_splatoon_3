let agent_3 = {  // Création de 2 objets pour le combat
    nom : "Agent 3",                                 // nom affiché dans le texte du combat
    pdv : 30,                                        // points de vie
    attaque: [3, 5, 4],                              // dégâts de chaque attaque
    nom_attaque: ["tir", "bombe", "salmioche"],      // nom de chaque attaque (même ordre que ci-dessus)
    precision:0.5,                                   // probabilité de toucher (0.5 = 1 chance sur 2)
    image: document.getElementById("img_agent_3"),   // élément HTML à animer
}

let tentassin = {
    nom : "Tentassin",
    pdv : 30,
    attaque: [4, 6, 2],
    nom_attaque: ["tir", "bombe", "lèche"],
    precision:0.5,
    image: document.getElementById("img_tentassin"),
}



let texte_agent_3 = document.getElementById("texte_agent_3")    //Je récupère les textes du html
let texte_tentassin = document.getElementById("texte_tentassin")//pour les mettre plus tard à
let texte_combat = document.getElementById("texte_combat")      // jour au fur et à mesure des tours



// Joue une animation CSS sur un élément et attend qu'elle soit finie.
// 1) on ajoute la classe CSS (ce qui déclenche l'animation)
// 2) getAnimations() liste les animations en cours sur l'élément,
//    et on attend que chacune soit terminée (.finished)
// 3) on retire la classe pour pouvoir rejouer l'animation plus tard
// allSettled évite une erreur si une animation est annulée en cours de route.
async function animer(element, classe) {
    element.classList.add(classe)
    await Promise.allSettled(element.getAnimations().map(a => a.finished))
    element.classList.remove(classe)
}

// Fait une pause de "ms" millisecondes
function attendre(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

// Renvoie un entier aléatoire entre 0 et max - 1.
function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}



// Un combattant en attaque un autre.
// Renvoie l'indice de l'attaque choisie, pour pouvoir afficher son nom ensuite.
function attaquer(attaquant, defenseur){
    // on choisit une attaque au hasard parmi celles de l'attaquant
    let chiffre_aleatoire = getRandomInt(attaquant.attaque.length)
    // on enlève les dégâts de cette attaque aux points de vie du défenseur
    defenseur.pdv = defenseur.pdv - attaquant.attaque[chiffre_aleatoire]
    // on empêche les points de vie de devenir négatifs
    if (defenseur.pdv<0){
        defenseur.pdv = 0
    }
    return chiffre_aleatoire
}

// Détermine si l'attaque touche ou non.
// On tire un nombre entre 0 et 1 : si il est inférieur ou égal à la précision, c'est touché.
function precision(attaquant){
    return attaquant.precision >= Math.random()
}

// Fonction principale : déroule tout le combat, tour par tour.
// "async" car on utilise "await" pour attendre la fin des animations.
// Si on ne donne pas de paramètres, ce sont agent_3 et tentassin qui se battent.
async function Combat(combattant1 = agent_3, combattant2 = tentassin){
    let tour = 1                                  // numéro du tour en cours
    let touche = false                            // est-ce que l'attaque du tour a touché ?
    let quel_attaque = 0                          // indice de l'attaque utilisée ce tour-ci
    let qui_attaque = [combattant1, combattant2]  // [attaquant, défenseur] du tour en cours
    combattant1.pdv = 30                          // on remet les PV à 30 : le combat peut être rejoué
    combattant2.pdv = 30

    // Le combat continue tant que les deux combattants ont des points de vie
    while(combattant1.pdv>0 && combattant2.pdv > 0) {

        //  Qui attaque ? On alterne selon que le tour est pair ou impair 
        //  Au tour 1 (impair), c'est donc combattant2 (Tentassin) qui commence.
        if (tour%2 == 0){
            // tour pair : combattant1 attaque
            touche = precision(combattant1)                        // l'attaque touche-t-elle ?
            if (touche){
                quel_attaque = attaquer(combattant1, combattant2)  // si oui, on applique les dégâts
            }
            qui_attaque = [combattant1, combattant2]               // on retient [attaquant, défenseur]
        }
        else{
            // tour impair : combattant2 attaque
            touche = precision(combattant2)
            if (touche){
                quel_attaque = attaquer(combattant2, combattant1)
            }
            qui_attaque = [combattant2, combattant1]
        }

        //  Mise à jour des fiches de stats affichées à l'écran 
        texte_tentassin.innerHTML= "Vie : "+combattant2.pdv+", <br>Tir: 4 dégats, <br>Bombe: 6 dégats, <br>Lèche: 2 dégats,<br>Précision: 0.5"
        texte_agent_3.innerHTML = "Vie : "+combattant1.pdv+", <br>Tir: 3 dégats, <br>Bombe: 5 dégats, <br>Salmioche: 4 dégats,<br>Précision: 0.5"

        //  Texte qui raconte ce qui se passe pendant ce tour 
        if (touche){
            texte_combat.innerHTML = "Tour n° "+tour+"<br>"
            +qui_attaque[0].nom+" attaque <br>"
            + qui_attaque[0].nom+" réussit et lance "+ qui_attaque[0].nom_attaque[quel_attaque]+" sur "+qui_attaque[1].nom
        }else{
            texte_combat.innerHTML = "Tour n° "+tour+"<br>"
            +qui_attaque[0].nom+" attaque <br>"
            + qui_attaque[0].nom+" rate"
        }

        tour ++   // on passe au tour suivant

        // Animations 
        if (touche) {
            // L'attaquant avance vers l'adversaire.
            // Agent 3 est à gauche, donc il attaque vers la droite ;
            // l'autre est à droite, donc il attaque vers la gauche.
            if (qui_attaque[0] == combattant1){
                await animer(qui_attaque[0].image, "attaque")
            }else{
                await animer(qui_attaque[0].image, "attaque_vers_la_gauche")
            }
            // Puis le défenseur encaisse les dégâts
            await animer(qui_attaque[1].image, "degats")
        } else {
            // Attaque ratée : animation "rate" sur l'attaquant seulement
            await animer(qui_attaque[0].image, "rate")
        }

        // Pause de 1,5 seconde avant le tour suivant, pour laisser le temps de lire
        await attendre(1500)
    }

    // Fin du combat : on annonce le gagnant
    // Celui qui a encore des points de vie a gagné.
    if (combattant1.pdv>0){
        texte_combat.innerHTML= combattant1.nom+" a gagné en " + (tour - 1) +" tours!"
    }
    else{
         texte_combat.innerHTML= combattant2.nom+" a gagné en " + (tour - 1) +" tours!"
    }
}

// Bascule l'apparence du site entre mode sombre et mode clair.
// "classList.toggle" ajoute la classe CSS si elle n'est pas là, et la retire si elle y est.
// Chaque famille d'éléments reçoit donc sa classe "clair" (ou "black") en alternance.
function changeCouleur(){
    // Les textes (paragraphes, titres, liens, spans) passent en noir / reviennent en blanc
    document.querySelectorAll("p, h1, h2, a, h3, span").forEach(function(txt){
        txt.classList.toggle('black')
    });
    // Les blocs de texte du magasin
    document.querySelectorAll(".texte_magasin").forEach(function(fond){
        fond.classList.toggle('texte_magasin_clair')
    })
    // Le menu
    document.querySelectorAll(".menu").forEach(function(fond){
        fond.classList.toggle('menu_clair')
    })
    // Le bouton pour fermer le menu
    document.querySelectorAll(".fermer").forEach(function(fond){
        fond.classList.toggle('fermer_clair')
    })
    // Le bouton d'accueil
    document.querySelectorAll(".bouton_accueil").forEach(function(fond){
        fond.classList.toggle('bouton_accueil_clair')
    })
    // La page histoire : le texte puis le fond
    document.querySelectorAll(".texte_histoire").forEach(function(fond){
        fond.classList.toggle("texte-lumiere")
    })
    document.querySelectorAll(".body_histoire").forEach(function(fond){
        fond.classList.toggle("fond_clair_histoire")
    })
    // La page des modes de jeu
    document.querySelectorAll(".body_mode").forEach(function(fond){
        fond.classList.toggle("fond_clair_mode")
    })
    // Éléments identifiés par un id, présents seulement sur certaines pages.
    // Le "?." évite une erreur si l'élément n'existe pas sur la page actuelle.
    document.getElementById("body_accueil")?.classList.toggle('fond_clair');
    document.getElementById("mode_classique")?.classList.toggle('classique_sombre');
    document.getElementById("mode_anarchie")?.classList.toggle('anarchie_sombre');
    document.getElementById("mode_challenge")?.classList.toggle('challenge_sombre');
    document.getElementById("mode_salmon_run")?.classList.toggle('salmon_run_sombre');
}

// Appelée quand on clique sur le bouton de changement de mode :
// elle inverse la valeur enregistrée dans le navigateur (localStorage), puis applique le changement.
// localStorage permet de garder le choix de l'utilisateur d'une page à l'autre et après fermeture du site.
function appliquer_switch_mode(){
    if (localStorage.getItem("darkmode")=="true") {
        localStorage.setItem("darkmode", "false")
    } else{
        localStorage.setItem("darkmode", "true");
    }
    changeCouleur()
}

// Au chargement de la page :
// première visite -> aucune valeur enregistrée, on initialise à "false"
if (localStorage.getItem("darkmode") == null){
    localStorage.setItem("darkmode","false")
}
// Si le mode est "false", on applique changeCouleur() pour mettre la page dans le bon état
// (le design de base de la page est donc l'inverse de cette valeur).
if (localStorage.getItem("darkmode") == "false"){
    changeCouleur()
}

// Affiche le menu en lui ajoutant la classe "actif" (définie dans le CSS)
function ouvre_menu(){
    document.querySelector(".menu").classList.add("actif")
}

// Cache le menu en retirant la classe "actif"
function ferme_menu(){
    document.querySelector(".menu").classList.remove("actif")
}

// On branche le bouton de changement de mode sur la fonction qui s'en occupe.
// Le "?." évite une erreur sur les pages qui n'ont pas ce bouton.
document.querySelector(".bouton_switch_mode")?.addEventListener('click', appliquer_switch_mode)