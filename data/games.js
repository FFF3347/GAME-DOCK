window.GAMES = [
{id:"squadron-mission-mars",title:"SQUADRON",subtitle:"Mission Mars",version:"1.6.1",category:"Combat",desc:"Deux missions, Mars et Europa. Pilote ton vaisseau, affronte les ennemis et remporte la campagne.",status:"beta",family:true,webgl:1,features:["2 missions","Mode enfant","Musique générative"],controls:"Clavier · joystick tactile Orbital · manette physique",repo:"SQUADRON-Mission-Mars",color:"#e88358"},
{id:"lowlight-worlds",title:"LOWLIGHT",subtitle:"Worlds",version:"2.0.1",category:"Exploration",desc:"Treize univers de vol, des paysages procéduraux et quatre modes de jeu.",status:"beta",family:true,webgl:2,features:["13 univers","4 modes","Exploration libre"],controls:"Clavier · joystick tactile Orbital · manette physique",repo:"lowlight-worlds",color:"#7ed2f7"},
{id:"lowlight-asteroid-belt-3d",title:"ASTEROID BELT",subtitle:"3D",version:"Prototype",category:"Pilotage",desc:"Explore six secteurs et navigue au milieu des astéroïdes avec une bande-son générative.",status:"lab",family:true,webgl:2,features:["6 secteurs","4 modes","Musique générative"],controls:"Clavier · joystick tactile · manette physique",repo:"LOWLIGHT-ASTEROID-BELT-3D",color:"#aa9cf5"}
];

window.CAPTURES = ["squadron-mission-mars"]; // IDs des captures réelles validées, à ajouter après QA.

// External projects: links only. They are never loaded into the player or game cache.
window.EXTERNAL_GAMES = [
 {id:"rolling-start",title:"Rolling Start",author:"takJohn",category:"Course arcade",description:"Courses automobiles 3D, dépassements à l’aspiration, drifts et circuits en miroir.",features:["3 circuits","Clavier","Manette","Tactile"],license:"MIT",repo:"https://github.com/takJohn/rolling-start",play:"https://takjohn.github.io/rolling-start/"},
 {id:"tailfin",title:"Tailfin",author:"Felix Yang",category:"Simulation de vol",description:"Pilote quatre avions, change la météo et explore des paysages procéduraux dans cette adaptation publique du simulateur.",features:["WebGPU","Clavier","Manette","PC/Mac"],license:"MIT",repo:"https://github.com/felixpy/tailfin",play:"https://fff3347.github.io/tailfin/",fork:"https://github.com/FFF3347/tailfin",preview:true,setup:"https://github.com/felixpy/tailfin#manual-setup",notice:"Démonstration WebGPU indépendante : paysages procéduraux, sans cartes satellite ni géocodage externe. Version complète disponible en installation locale."}
];
