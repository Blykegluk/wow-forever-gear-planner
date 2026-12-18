let LANG="en"; try{ const v=JSON.parse(localStorage.getItem("ps-lang")||'""'); if(v==="fr"||v==="en") LANG=v; }catch(e){}
const L=(fr,en)=>LANG==="fr"?fr:en;
let DICT={}; const tr=s=>(LANG==="en"&&typeof s==="string"&&typeof DICT[s]==="string"&&DICT[s])||s;
const LOCALE=L("fr-FR","en-GB"), dec=n=>LANG==="fr"?String(n).replace(".",","):String(n);
const MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const dfmt=s=>{ const m=LANG==="en"&&/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s)); return m&&MONTHS[m[2]-1]?(+m[1])+" "+MONTHS[m[2]-1]+" "+m[3]:s; };
document.documentElement.lang=LANG;
if(LANG==="fr"){ document.querySelectorAll("[data-fr]").forEach(e=>{ e.innerHTML=e.dataset.fr; }); document.querySelectorAll("[data-fr-aria]").forEach(e=>e.setAttribute("aria-label",e.dataset.frAria)); }
/* Classes et spécialisations : Affliction est intégrée à la page, les autres listes sont chargées à la demande (spec-<clé>.json). */
const CLASSES=[
 {k:"lock",n:L("Démoniste","Warlock"),c:"#9482c9",wdef:"staff",labels:{},specs:[["lock-aff","Affliction"],["lock-demo",L("Démonologie","Demonology")],["warlock-destruction","Destruction"]]},
 {k:"war",n:L("Guerrier","Warrior"),c:"#c79c6e",wdef:"mh",labels:{staff:L("Arme à deux mains","Two-hand weapon"),mh:L("Main droite","Main hand"),oh:L("Main gauche / bouclier","Off hand / shield"),wand:L("Arme à distance","Ranged weapon")},specs:[["war-fury","Fury"],["war-prot","Protection"],["warrior-arms",L("Armes","Arms")]]},
 {k:"sham",n:L("Chaman","Shaman"),c:"#3b8eea",wdef:"mh",labels:{staff:L("Arme à deux mains","Two-hand weapon"),mh:L("Main droite","Main hand"),oh:L("Main gauche / bouclier","Off hand / shield"),wand:L("Relique (totem)","Relic (totem)")},specs:[["sham-ele",L("Élémentaire","Elemental")],["sham-enh",L("Amélioration","Enhancement")],["sham-resto",L("Restauration","Restoration")]]},
 {k:"rogue",n:L("Voleur","Rogue"),c:"#fff569",wdef:"mh",labels:{staff:L("Arme à deux mains","Two-hand weapon"),mh:L("Main droite","Main hand"),oh:L("Main gauche","Off hand"),wand:L("Arme à distance","Ranged weapon")},specs:[["rogue-combat","Combat"],["rogue-assa",L("Assassinat","Assassination")],["rogue-sub",L("Finesse","Subtlety")]]},
   {"k": "druid", "n": L("Druide","Druid"), "c": "#ff7d0a", "wdef": "staff", "labels": {"staff": L("Arme à deux mains","Two-hand weapon"), "mh": L("Main droite","Main hand"), "oh": L("Main gauche","Off hand"), "wand": L("Relique (idole)","Relic (idol)")}, "specs": [["druid-balance", L("Équilibre","Balance")], ["druid-feral", L("Farouche (félin)","Feral (cat)")], ["druid-bear", L("Farouche (ours)","Feral (bear)")], ["druid-restoration", L("Restauration","Restoration")]]}, {"k": "hunter", "n": L("Chasseur","Hunter"), "c": "#abd473", "wdef": "staff", "labels": {"staff": L("Arme à deux mains","Two-hand weapon"), "mh": L("Main droite","Main hand"), "oh": L("Main gauche","Off hand"), "wand": L("Arme à distance","Ranged weapon")}, "specs": [["hunter-beast_mastery", L("Maîtrise des bêtes","Beast Mastery")], ["hunter-marksmanship", L("Précision","Marksmanship")], ["hunter-survival", L("Survie","Survival")]]}, {"k": "mage", "n": "Mage", "c": "#69ccf0", "wdef": "staff", "labels": {}, "specs": [["mage-frost", L("Givre","Frost")], ["mage-fire", L("Feu","Fire")], ["mage-arcane", L("Arcanes","Arcane")]]}, {"k": "paladin", "n": "Paladin", "c": "#f58cba", "wdef": "mh", "labels": {"staff": L("Arme à deux mains","Two-hand weapon"), "mh": L("Main droite","Main hand"), "oh": L("Main gauche / bouclier","Off hand / shield"), "wand": L("Relique (libram)","Relic (libram)")}, "specs": [["paladin-retribution", L("Vindicte","Retribution")], ["paladin-protection", "Protection"], ["paladin-holy", L("Sacré","Holy")]]}, {"k": "priest", "n": L("Prêtre","Priest"), "c": "#ffffff", "wdef": "staff", "labels": {}, "specs": [["priest-holy", L("Sacré","Holy")], ["priest-discipline", "Discipline"], ["priest-shadow", L("Ombre","Shadow")]]}
];
/* Aucun service externe : l'équipement vient d'un export WowSims collé dans la page. */
const API="";
const SPECNAME={}; CLASSES.forEach(c=>c.specs.forEach(s=>SPECNAME[s[0]]=[c,s[1]]));
const specLabel=k=>L(SPECNAME[k][0].n+" "+SPECNAME[k][1],SPECNAME[k][1]+" "+SPECNAME[k][0].n);
let SPEC="lock-aff", CLS="lock", DATA=null;
function ownKey(){ return SPEC==="lock-aff"?"wf-lock"+"-owned":"wf-owned-"+SPEC; }
function setKey(){ return SPEC==="lock-aff"?"wf-lock"+"-set":"wf-set-"+SPEC; }
const SLOTS={head:L("Tête","Head"),neck:L("Cou","Neck"),shoulders:L("Épaules","Shoulders"),back:L("Dos","Back"),chest:L("Torse","Chest"),wrist:L("Poignets","Wrist"),hands:L("Mains","Hands"),waist:L("Taille","Waist"),legs:L("Jambes","Legs"),feet:L("Pieds","Feet"),ring:L("Anneau","Ring"),trinket:L("Bijou","Trinket"),staff:L("Bâton (2 mains)","Staff (two-hand)"),mh:L("Main droite","Main hand"),oh:L("Main gauche","Off hand"),wand:L("Baguette","Wand")};
const CAP={ring:2,trinket:2};
const ENCH={head:"Arcanum of Focus",neck:"Enchant Necklace – Spell Power",back:"Enchant Cloak – Greater Resistance",chest:"Mystic Rugged Armor Kit",wrist:"Enchant Bracer – Greater Spellpower",hands:"Mystic Rugged Armor Kit",legs:L("Arcanum of Focus (ou Mystic Rugged Armor Kit, moins cher)","Arcanum of Focus (or Mystic Rugged Armor Kit, cheaper)"),feet:"Enchant Boots – Speed",staff:"Enchant 2H Weapon – Spellblasting (+65 SP)",mh:"Enchant Weapon – Spell Power",oh:"Enchant Off-Hand – Wisdom"};
const LOC={
 UBRS:{n:"UBRS — Upper Blackrock Spire",k:"dj"},
 LBRS:{n:"LBRS — Lower Blackrock Spire",k:"dj"},
 STRAT_L:{n:L("Stratholme — côté Écarlate (Living)","Stratholme — Scarlet side (Living)"),k:"dj"},
 STRAT_U:{n:L("Stratholme — côté mort-vivant (Undead)","Stratholme — Undead side"),k:"dj"},
 SCHOLO:{n:"Scholomance",k:"dj"},
 DM_N:{n:L("Dire Maul Nord","Dire Maul North"),k:"dj"},
 DM_W:{n:L("Dire Maul Ouest","Dire Maul West"),k:"dj"},
 DM_E:{n:L("Dire Maul Est","Dire Maul East"),k:"dj"},
 DM:{n:L("Dire Maul — quêtes de la bibliothèque","Dire Maul — library quests"),k:"dj"},
 BRD:{n:"BRD — Blackrock Depths",k:"dj"},
 ST:{n:"Sunken Temple",k:"dj",note:L("Une seule quête de classe donne le bâton, le bijou et la robe.","A single class quest gives the staff, the trinket and the robe.")},
 BMH:{n:"Blackmaw Hold",k:"dj"},
 ALCAZ:{n:"Alcaz Prison",k:"dj"},
 MARA:{n:"Maraudon",k:"dj"},
 SHAPER:{n:"The Shaper's Terrace",k:"dj"},
 ZF:{n:"Zul'Farrak",k:"dj"},
 GNOMER:{n:"Gnomeregan",k:"dj"},
 SM:{n:L("Monastère Écarlate","Scarlet Monastery"),k:"dj"},
 RFD:{n:"Razorfen Downs",k:"dj"},
 BFD:{n:"Blackfathom Deeps",k:"dj"},
 LW:{n:L("Travail du cuir","Leatherworking"),k:"craft"},
 ENG:{n:L("Ingénierie","Engineering"),k:"craft"},
 THERA:{n:"Theramore Expeditionary Force",k:"rep"},
 EVERLOOK:{n:"Everlook",k:"rep"},
 DARKSPEAR:{n:"Darkspear Raiders",k:"rep"},
 HYJAL:{n:"Hyjal Summit",k:"raid"},
 ONY:{n:"Onyxia's Lair",k:"raid"},
 BARROW:{n:"The Barrow Deeps",k:"raid"},
 UNK:{n:L("Raid — boss non confirmé","Raid — boss not confirmed"),k:"raid",note:L("Wowhead ne connaît pas encore le raid ni le boss de ces objets.","Wowhead does not yet know the raid or the boss for these items.")},
 TAIL:{n:L("Couture","Tailoring"),k:"craft",note:L("« Lié quand ramassé » = réservé aux couturiers. Les autres pièces s'achètent à l'hôtel des ventes.","“Bind on Pickup” = tailors only. The other pieces can be bought at the Auction House.")},
 ENCH:{n:L("Enchantement","Enchanting"),k:"craft"},
 BS:{n:L("Forge","Blacksmithing"),k:"craft"},
 PIX:{n:"Pix Xizzix — Stranglethorn Vale",k:"vend"},
 DMF:{n:L("Foire de Sombrelune","Darkmoon Faire"),k:"vend"},
 WSG:{n:"Silverwing Sentinels — Warsong Gulch",k:"rep"},
 AB:{n:"League of Arathor — Arathi Basin",k:"rep"},
 AV:{n:"Stormpike Guard — Alterac Valley",k:"rep"},
 WATCH:{n:L("The Watchers — réputation de raid","The Watchers — raid reputation"),k:"rep",note:L("Réputation gagnée en raid dans The Barrow Deeps. Un seul anneau des Watchers porté à la fois.","Reputation earned in raid in The Barrow Deeps. Only one Watchers ring can be worn at a time.")},
 PVP:{n:L("Vendeur JcJ (rang requis)","PvP vendor (rank required)"),k:"pvp"},
 QUEST:{n:L("Quêtes hors donjon","Quests outside dungeons"),k:"quest"},
 WORLD:{n:L("World drops — hôtel des ventes","World drops — Auction House"),k:"world",note:L("Objets verts à suffixe aléatoire : il faut la version « of Shadow Wrath ».","Green items with a random suffix: you need the “of Shadow Wrath” version.")}
};
const KINDS=[["craft",L("Métiers","Professions")],["vend",L("Vendeurs","Vendors")],["rep",L("Réputations","Reputations")],["pvp",L("JcJ","PvP")],["quest",L("Quêtes","Quests")],["world",L("Hôtel des ventes","Auction House")]];
// [emplacement, nom, id Wowhead, icône, note Wowhead, étiquettes, lieu, boss / condition, stats, remarque]
// Étiquettes : ivC/ivA = Icy Veins complet/abordable · whR/whT = Wowhead pré-raid réaliste/technique · raid = BiS raid Wowhead · iv = alternative Icy Veins · dh = set Demonheart · R = contenu de phase raid
const RAW=[
["head","Shawl of the Seventh Vision",279484,"inv_helmet_38","BiS","","HYJAL","Ancient of Decay","","+1 % toucher, puissance des sorts d'Ombre"],
["head","Tempestwing Circlet",278280,"inv_helmet_32","BiS","raid","HYJAL","Sylvestris Dusksong","",""],
["head","Crown of the Hollow Queen",278615,"inv_helmet_27","BiS","","BARROW","Chillhowl","","+1 % toucher"],
["head","Demonheart Skullcap",280887,"inv_helm_cloth_raidwarlockhyjalc60_d_01","Great","dh","ONY","Onyxia (jeton de casque)","","+1,1 % toucher"],
["head","Spellweaver's Turban",22267,"inv_helmet_62","Great","ivC ivA whR whT","UBRS","General Drakkisath","+33 SP, 1 % toucher, +13 Esprit",""],
["head","Master's Hat of Shadow Wrath",10250,"inv_helmet_51","Great","","WORLD","World drop","","Suffixe aléatoire : +40 SP Ombre"],
["head","Hood of Twisted Renewal",278247,"inv_helmet_06","Good","","HYJAL","Ancient of Decay","","Objet de soin : priorité aux soigneurs"],
["head","Crimson Felt Hat",18727,"inv_helmet_51","Optional","iv","STRAT_U","Magistrate Barthilas","+30 SP, +10 Int, +10 Esprit, +8 End",""],
["head","Felcloth Hood",14111,"inv_helmet_34","","iv","TAIL","Patron : Felcloth Hood","+30 SP Ombre, +10 Int",""],
["head","Deathmist Mask",22074,"inv_helmet_29","","iv","QUEST","Set de donjon 2 (suite de quêtes)","+18 SP, 1 % toucher, +24 Int, +24 End","Bonus 4 pièces : 5 % de chance de soin sur sort lancé"],

["neck","King's Covenant",278495,"inv_jewelry_amulet_02","BiS","raid","UNK","Boss non confirmé","","+1,1 % toucher"],
["neck","Shockseed Amulet",278546,"inv_jewelry_necklace_16","Great","","HYJAL","Sylvestris Dusksong","",""],
["neck","Orb of the Darkmoon",19426,"inv_jewelry_necklace_16","Good","iv","DMF","1 200 tickets","+22 SP, +11 End, +8 Esprit","Solution sûre si Vectus ne lâche rien"],
["neck","Dark Advisor's Pendant",18691,"inv_jewelry_necklace_06","Good","ivC whR whT","SCHOLO","Vectus","+20 SP Ombre, +8 Int, +9 End",""],
["neck","Whisperchain Amulet",278453,"inv_jewelry_necklace_04","Good","","HYJAL","Kathris","","Objet de soin : priorité aux soigneurs"],
["neck","Nacreous Shell Necklace",22403,"inv_jewelry_necklace_10","Good","ivA","STRAT_L","Cannon Master Willey","+9 SP, 1 % toucher, +8 Int, +7 End",""],
["neck","Emberfury Talisman",12929,"inv_jewelry_necklace_05","Optional","","UBRS","Pyroguard Emberseer","",""],
["neck","Beads of Ogre Mojo",22149,"inv_jewelry_amulet_05","Optional","iv","DM","Quête Falrin's Vendetta","+13 SP, +12 Int, +7 End",""],
["neck","Demon Worshipper's Necklace",287035,"inv_jewelry_necklace_07","","iv","BMH","Trash (Blackmaw Thralls), LqE","+11 SP, +11 SP contre démons, +13 Int",""],
["neck","Illegible Dogtags",274384,"inv_jewelry_necklace_21","","iv","QUEST","Soldier's Solace — Mount Hyjal","+13 SP, +4 Int, +5 End","Option budget"],

["shoulders","Deepburn Mantle",278946,"inv_shoulder_03","BiS","raid","UNK","Boss non confirmé","","+1,5 % toucher"],
["shoulders","Demonheart Spaulders",280882,"inv_shoulder_cloth_raidwarlockhyjalc60_d_01","Great","dh","HYJAL","Kathris (jeton d'épaules)","","+1 % toucher. Avec les gants : bonus 2 pièces +1 % toucher"],
["shoulders","Demonheart Spaulders (couture)",274010,"inv_shoulder_cloth_raidwarlockhyjalc60_d_01","Great","R","TAIL","Couture 300 — patron chez Aisarra Nightmeadow","","3 Malleable Essence of Nature (raid, achetable à l'HV). Compte pour le set, une seule pièce craftée portée"],
["shoulders","Dreamless Sky Epaulets",278441,"inv_shoulder_18","Good","","HYJAL","Gharalis the Abyssal","","+1,4 % toucher"],
["shoulders","Mantle of the Timbermaw",19050,"inv_shoulder_19","Optional","ivC whT","TAIL","Couture 290 — patron : Timbermaw Hold Révéré","+17 SP, 1 % crit, +13 Int","Lié quand équipé, très cher à l'HV"],
["shoulders","Master's Mantle of Shadow Wrath",10253,"inv_shoulder_09","Optional","","WORLD","World drop","","Suffixe aléatoire : +30 SP Ombre"],
["shoulders","Felcloth Shoulders",14112,"inv_shoulder_23","Optional","ivA whR","TAIL","Couture 265","+26 SP Ombre, +5 Esprit","Le choix raisonnable"],
["shoulders","Argent Shoulders",19059,"inv_shoulder_13","","iv","TAIL","Patron : Aube d'argent Révéré","+25 SP, +7 Esprit, +5 RO",""],
["shoulders","Burial Shawl",18681,"inv_shoulder_05","","iv","SCHOLO","Les six boss avant Gandling (butin partagé)","+20 SP, +16 Int, +4 End",""],
["shoulders","Shroud of the Nathrezim",18720,"inv_shoulder_23","","iv","STRAT_L","Balnazzar","1 % crit, +7 SP, +16 Int, +8 Esprit",""],

["back","Astral Veil",278539,"inv_cape_cloth_raidmagehyjalc60_d_01","BiS","raid","HYJAL","Vaelorian","","+1,1 % toucher"],
["back","Fel Cape",279269,"inv_misc_cape_01","Great","R","TAIL","Couture 300","","Demande de la Malleable Essence of Nature (raid). Lié quand équipé"],
["back","Sapphiron Drape",17078,"inv_misc_cape_16","Great","","ONY","Onyxia","",""],
["back","Decayer's Drape",278270,"inv_cape_cloth_raidwarlockhyjalc60_d_01","Great","","HYJAL","Ancient of Decay","","+1 % toucher"],
["back","Arcanoweave Cloak",272411,"inv_misc_cape_05","Great","ivC ivA whR whT","PIX","75 Tarnished Undermine Real","+16 SP, 1 % toucher, +8 Int",""],
["back","Archivist Cape of Shadow Wrath",13386,"inv_misc_cape_19","Good","","STRAT_L","Archivist Galford","","Suffixe aléatoire : +21 SP Ombre"],
["back","Master's Cloak of Shadow Wrath",10249,"inv_misc_cape_20","Good","","WORLD","World drop","","Suffixe aléatoire : +21 SP Ombre"],
["back","Eskhandar's Pelt",18204,"inv_misc_cape_07","Optional","","BARROW","Chillhowl","","+1 % toucher"],
["back","Spritecaster Cape",11623,"inv_misc_cape_20","","iv","BRD","Houndmaster Grebmar","+14 SP, +6 Int, +6 Esprit, +5 End",""],
["back","Shroud of the Exile",15421,"inv_misc_cape_07","","iv","QUEST","In Dreams — Western Plaguelands","+12 SP, +10 Int, +7 Esprit, +7 End","Option budget"],

["chest","Robe of the Void",14153,"inv_chest_cloth_51","BiS","raid ivC whT","TAIL","Couture 295","+46 SP, +9 Int, +10 End","Lié quand ramassé : couturier uniquement. Reste BiS en raid"],
["chest","Robe of Withered Boughs",278236,"inv_chest_cloth_42","Great","","HYJAL","Ancient of Decay","","+2 % toucher"],
["chest","Demonheart Robes",280883,"inv_chest_cloth_raidwarlockhyjalc60_d_01","Great","dh","HYJAL","The Wild King (jeton de torse)","","+2,1 % toucher"],
["chest","Robe of Winter Night",14136,"inv_chest_cloth_49","Good","ivA whR","TAIL","Couture 245","+40 SP Ombre et Givre, +12 Int","Lié quand équipé, bien moins cher"],
["chest","Master's Vest of Shadow Wrath",10246,"inv_shirt_04","Good","","WORLD","World drop","","Suffixe aléatoire : +41 SP Ombre"],
["chest","Vest of Unshackled Beasts",278541,"inv_chest_cloth_01","Optional","","HYJAL","Elder Minderel","","+21 SP contre humanoïdes"],
["chest","Felcloth Robe",14106,"inv_chest_cloth_09","Optional","iv","TAIL","Couture 260","+36 SP Ombre, +7 End",""],
["chest","Robes of Dark Summons",280057,"inv_chest_cloth_25","Optional","iv","BMH","Impaan the Imprisoner","+21 SP, 1,8 % toucher, +14 End",""],
["chest","Robe of Everlasting Night",18385,"inv_chest_cloth_51","","iv","DM_W","Immol'thar","+27 SP, +13 Int, +11 End, +5 Esprit",""],

["wrist","Dryad's Wrist Bindings",19595,"inv_bracer_13","BiS","raid whT","WSG","Exalté","","Aucun brassard de raid ne fait mieux"],
["wrist","Moonwake Bands",278210,"inv_bracer_07","Great","","HYJAL","Bandalar, Summit Guardian","","+1 % toucher"],
["wrist","Tearfall Bracers of Shadow Wrath",13409,"inv_bracer_13","Great","ivC","STRAT_L","The Unforgiven","+22 SP Ombre, +11 RO","Il faut le bon suffixe aléatoire"],
["wrist","Bracers of the Unmade King",280208,"inv_bracer_cloth_raidmagehyjalc60_d_01","Great","","UNK","Boss non confirmé","",""],
["wrist","High Councillor's Bracers of Shadow Wrath",10136,"inv_bracer_05","Great","","WORLD","World drop","","Suffixe aléatoire : +21 SP Ombre"],
["wrist","Netherpearl Cuffs",254067,"inv_bracer_13","Good","iv","TAIL","Couture 205","+13 SP Ombre, +7 Int, +7 End, +5 Esprit","Lié quand ramassé : couturier uniquement"],
["wrist","Shackles of Lost Sisters",278505,"inv_bracer_11","Good","","HYJAL","Kathris","","Objet de soin : priorité aux soigneurs"],
["wrist","Sublime Wristguards",18497,"inv_bracer_13","Good","ivA whR","DM_N","Guard Mol'dar ou Guard Slip'kik","+12 SP, +10 Int, +6 End, +6 Esprit",""],
["wrist","Premier Knight-Captain's Dreadweave Cuffs",272806,"inv_bracer_09","Good","","PVP","Rang 8","",""],
["wrist","Runecloth Cuffs",254123,"inv_bracer_13","","iv","TAIL","Patron : Runecloth Cuffs","+11 SP, +10 Int","Lié quand équipé"],

["hands","Gloves of Distant Self",278971,"inv_gauntlets_20","BiS","raid","UNK","Boss non confirmé","",""],
["hands","Demonheart Gloves",280888,"inv_glove_cloth_raidwarlockhyjalc60_d_01","Great","dh","UNK","Boss non confirmé","","Deuxième pièce du bonus 2 pièces"],
["hands","Mirewoven Mitts",278413,"inv_gauntlets_16","Great","","HYJAL","Old Gloomlurker","","+1,2 % toucher"],
["hands","Demonheart Gloves (couture)",274009,"inv_glove_cloth_raidwarlockhyjalc60_d_01","Great","R","TAIL","Couture 300 — patron chez Aisarra Nightmeadow","","3 Malleable Essence of Nature (raid). Compte pour le set"],
["hands","Felcloth Gloves",18407,"inv_gauntlets_19","Great","ivC ivA whR whT","TAIL","Couture 280","+33 SP Ombre, +9 End",""],
["hands","Gloves of Spell Mastery",14146,"inv_gauntlets_06","Great","","TAIL","Couture 295","","+2 % crit. Équivalent aux Felcloth Gloves, beaucoup plus cher"],
["hands","Master's Gloves of Shadow Wrath",10251,"inv_gauntlets_27","Good","","WORLD","World drop","","Suffixe aléatoire : +30 SP Ombre"],
["hands","Hands of Power",13253,"inv_gauntlets_14","Optional","iv","LBRS","Quartermaster Zigris","+23 SP, +9 Int, +8 Esprit",""],
["hands","Deathmist Wraps",22077,"inv_gauntlets_32","","iv","QUEST","Set de donjon 2 (suite de quêtes)","+13 SP, 1 % toucher, +13 Int, +16 End",""],
["hands","Earth Warder's Gloves",21318,"inv_gauntlets_24","","iv","QUEST","Winterfall Activity — Winterspring","+22 SP","Option budget"],

["waist","Belt of the Archmage",18405,"inv_belt_31","BiS","raid ivC whT","TAIL","Couture 295","+20 SP, 1 % crit, +16 Int, +10 End","Demande du Mooncloth : cher. Reste BiS en raid"],
["waist","Master's Belt of Shadow Wrath",10255,"inv_belt_04","Great","","WORLD","World drop","","Suffixe aléatoire : +30 SP Ombre"],
["waist","Highlander's Cloth Girdle",20047,"inv_belt_17","Good","","AB","Honoré","","+1 % crit"],
["waist","Magician's Cord",272393,"inv_belt_43a","Optional","whR","PIX","100 Tarnished Undermine Real","","Beaucoup d'Intelligence et de SP"],
["waist","Webwoven Sash",278659,"inv_belt_07","Optional","","BARROW","Khalith the Dreadspinner","","+1 % toucher"],
["waist","Ban'thok Sash",11662,"inv_belt_29","Optional","ivA","BRD","Ok'thor the Breaker (Ring of Law)","+12 SP, 1 % toucher, +10 Int, +10 End",""],
["waist","Black Waistcord",254087,"inv_belt_04","Optional","iv","TAIL","Couture 215","+19 SP Ombre, +9 Int, +12 End","Lié quand ramassé : couturier uniquement"],
["waist","Valconian Sash",12083,"inv_belt_11","","iv","BRD","Quête A Taste of Flame","+17 SP, +6 End, +6 RF","Option budget"],

["legs","Leggings of Overwhelming Power",279495,"inv_pants_cloth_18","BiS","raid","BARROW","Well of Sorrow","","+1 % toucher, SP Ombre uniquement"],
["legs","Dreadspun Legwraps",278934,"inv_pants_13","Great","","BARROW","Khalith the Dreadspinner","","+1,5 % toucher"],
["legs","Wildweave Pants",278389,"inv_pants_07","Great","","HYJAL","Tracker Stillwind","","+1,6 % toucher"],
["legs","Demonheart Leggings",273940,"inv_pant_cloth_raidwarlockhyjalc60_d_01","Great","dh","UNK","Boss non confirmé","","+1,3 % toucher"],
["legs","High Councillor's Pants of Shadow Wrath",10141,"inv_pants_13","Great","","WORLD","World drop","","Suffixe aléatoire : +40 SP Ombre"],
["legs","Moonscribe Trousers",278520,"inv_pants_cloth_12","Good","","HYJAL","Vaelorian","","+1 % toucher"],
["legs","Demonheart Leggings (couture)",274008,"inv_pant_cloth_raidwarlockhyjalc60_d_01","Good","R","TAIL","Couture 300 — patron chez Aisarra Nightmeadow","","5 Malleable Essence of Nature (raid). +1,1 % toucher"],
["legs","Leggings of Torment",22342,"inv_pants_09","Good","ivC whR whT","UBRS","Lord Valthalak (invocation, chaîne T0.5)","+34 SP Ombre, +16 Int, +16 End","Il faut un joueur ayant fait la chaîne T0.5 pour invoquer le boss"],
["legs","Skyshroud Leggings",13170,"inv_pants_13","","ivA","LBRS","Highlord Omokk","+30 SP, +12 Int, +11 End",""],
["legs","Felcloth Pants",14107,"inv_pants_06","","iv","TAIL","Patron : Felcloth Pants","+26 SP Ombre, +12 Int",""],
["legs","Threadbare Trousers",18346,"inv_pants_09","","iv","DM_W","Tsu'zee (rare)","+23 SP, +23 SP contre morts-vivants, +18 End",""],

["feet","Shriekstep Slippers",278463,"inv_boots_cloth_10","BiS","raid","HYJAL","Kathris","","+1,3 % toucher, SP Ombre"],
["feet","Blackthorne Boots",278501,"inv_boots_cloth_11","Great","","HYJAL","Elder Minderel","","Objet de soin : priorité aux soigneurs"],
["feet","Master's Boots of Shadow Wrath",10247,"inv_boots_05","Great","ivC whT","WORLD","World drop, lié quand équipé","+30 SP Ombre",""],
["feet","Demonheart Boots",273943,"inv_boot_cloth_raidwarlockhyjalc60_d_01","Great","dh","HYJAL","Tracker Stillwind (jeton de bottes)","",""],
["feet","Demonheart Boots (couture)",274011,"inv_boot_cloth_raidwarlockhyjalc60_d_01","Great","R","TAIL","Couture 300 — patron chez Aisarra Nightmeadow","","3 Malleable Essence of Nature (raid). Compte pour le set"],
["feet","Footwraps of Serenity",278455,"inv_boots_cloth_05","Good","","UNK","Boss non confirmé","","Objet de soin : priorité aux soigneurs"],
["feet","Omnicast Boots",11822,"inv_boots_05","Good","ivA whR","BRD","Golem Lord Argelmach","+20 SP, +12 Int, +8 End",""],
["feet","Venomspew Footpads",275606,"inv_boots_cloth_04","Good","","TAIL","Couture 295 — Cercle cénarien Honoré","",""],
["feet","Black Sandals",254113,"inv_boots_05","Good","iv","TAIL","Couture 235","+20 SP Ombre, +9 Int, +13 End","Lié quand ramassé : couturier uniquement"],
["feet","Footwraps of the Fallen Watch",278254,"inv_boots_cloth_19","Good","","HYJAL","Vaelorian","","+19 SP contre morts-vivants"],
["feet","Premier Knight-Champion's Dreadweave Boots",272807,"inv_boots_07","Good","","PVP","Rang 9","",""],
["feet","Dragonrider Boots",18102,"inv_boots_05","Good","iv","UBRS","Warchief Rend Blackhand","+18 SP, +16 Int, +5 End, +8 RF",""],
["feet","Kayser's Boots of Precision",22231,"inv_boots_cloth_02","","iv","LBRS","War Master Voone","1 % toucher, +4 SP, +18 Int, +11 End",""],

["ring","Warden's Signet of Brilliance",275982,"inv_jewelry_ring_09","BiS","raid R","WATCH","Exalté","","SP et +1 % crit. Très longue réputation"],
["ring","Signet of Darkhallow",278981,"inv_jewelry_ring_16","BiS","raid","UNK","Boss non confirmé","","+1,2 % toucher"],
["ring","Watcher's Signet of Brilliance",275977,"inv_jewelry_ring_09","Great","R","WATCH","Révéré","",""],
["ring","Band of the Bound Wyrm",278395,"inv_jewelry_ring_41","Great","","HYJAL","Nythus the Dreambound","","+1,3 % toucher, +28 SP contre démons"],
["ring","Emperor's Seal of Shadow Wrath",11934,"inv_jewelry_ring_24","Great","","BRD","Emperor Dagran Thaurissan","","Suffixe +24 SP Ombre très rare, lié quand ramassé"],
["ring","Don Mauricio's Band of Domination",22433,"inv_jewelry_ring_16","Good","iv","SCHOLO","Darkmaster Gandling","+11 SP, 1 % crit, +10 End",""],
["ring","Ring of Violet Diamonds",278921,"inv_jewelry_ring_09","Good","","BARROW","Amethrax","",""],
["ring","Songstone of Ironforge",12543,"inv_jewelry_ring_05","Good","ivC ivA whR whT","BRD","Quête The Princess's Surprise (tuer l'Empereur)","+18 SP, +2 pénétration, +7 Int","Version Alliance de l'Eye of Orgrimmar"],
["ring","Dragonslayer's Signet",18403,"inv_jewelry_ring_27","Good","","ONY","Quête Head of Onyxia","",""],
["ring","Rune Band of Wizardry",22339,"inv_jewelry_ring_35","Good","iv","UBRS","Lord Valthalak (invocation, chaîne T0.5)","+13 SP, 1 % toucher, +7 End, +7 RA",""],
["ring","Tracker's Signet of Brilliance",275973,"inv_jewelry_ring_09","Good","R","WATCH","Honoré","",""],
["ring","Maiden's Circle",13001,"inv_jewelry_ring_12","Good","","STRAT_L","Trash (Crimson Battle Mage)","",""],
["ring","Channeler's Ring",272406,"inv_jewelry_ring_24","Good","ivC ivA whR whT","PIX","75 Tarnished Undermine Real","+9 SP, 1 % toucher, +14 Int",""],
["ring","Don Julio's Band",19325,"inv_jewelry_ring_35","Good","","AV","Exalté","","+1 % toucher"],
["ring","Initiate's Signet of Brilliance",275969,"inv_jewelry_ring_09","Optional","R","WATCH","Amical","",""],
["ring","Band of the Damned",276073,"inv_jewelry_ring_17","","iv","SCHOLO","Vectus","+15 SP, +11 Int, +6 Esprit",""],

["trinket","Weakness Analyzer",272438,"inv_misc_blizzcon09_graphicscard","BiS","raid ivC ivA whR whT","PIX","125 Tarnished Undermine Real","+18 SP. Utiliser : +5 % crit pendant 20 s","Reste BiS en raid"],
["trinket","Royal Seal of Eldre'Thalas",18467,"inv_jewelry_talisman_10","BiS","raid ivC ivA whR whT","DM","Rendre le livre Harnessing Shadows à Lorekeeper Mykos","+18 SP, +18 SP contre démons, +15 RN","Reste BiS en raid"],
["trinket","Eye of the Beast",13968,"inv_jewelry_talisman_08","Great","","UBRS","Quête General Drakkisath's Demise","",""],
["trinket","Briarwood Reed",12930,"inv_misc_root_02","Great","iv","UBRS","Jed Runewatcher (rare)","+15 SP, doublé en marais",""],
["trinket","Prism of Duality",278304,"ability_druid_eclipse","Good","","HYJAL","Anara Chillwind","","+1,2 % toucher. BiS contre les elfes"],
["trinket","Abyss Shard",20534,"inv_misc_gem_02","Good","iv","ST","Quête de classe Trolls of a Feather","+12 SP, +10 RO","Invoque le Marcheur du Vide sans mana ni fragment d'âme"],
["trinket","Frozen Heart of the Mountain",249469,"inv_misc_gem_sapphire_01","Good","","ENCH","Enchantement 265","","+0,9 % toucher. Lié quand ramassé : enchanteur uniquement"],
["trinket","Shard of the Scale",17064,"inv_misc_monsterscales_15","Optional","","ONY","Onyxia","","À porter avec Bark of the Scale : +53 SP contre draconiens"],
["trinket","Old Gloomlurker Eye",278419,"inv_elemental_primal_life","Optional","","HYJAL","Old Gloomlurker","","+35 SP contre élémentaires"],
["trinket","Bark of the Scale",278476,"inv_misc_herb_nightmareseed","Optional","","ONY","Onyxia","","Paire avec Shard of the Scale"],
["trinket","Draconic Infused Emblem",22268,"inv_jewelry_talisman_09","","iv","UBRS","General Drakkisath","Proc +35 SP 10 s, doublé contre draconiens",""],
["trinket","Zarla's Snack Pouch",0,"inv_misc_questionmark","","iv","ALCAZ","Blazeroar","+11 SP, +13 RN",""],

["staff","Soulrip Staff",278229,"inv_staff_2h_raidhyjalc60_d_01","BiS","raid","HYJAL","Kathris","","+2 % crit. Plus gros gain du raid : +41 SP sur le pré-raid"],
["staff","Key to the Kingdom",228166,"inv_misc_key_15","Great","","ONY","Onyxia","","Environ 1 % derrière le Soulrip Staff"],
["staff","Ironbark Staff",20069,"inv_wand_04","Great","whT","AB","Exalté","",""],
["staff","Parallax",278671,"inv_staff_04","Good","","UNK","Boss non confirmé","",""],
["staff","Premier Grand Marshal's Stave",272850,"inv_staff_14","Optional","","PVP","Rang 14","",""],
["staff","Rod of the Ogre Magi",18534,"inv_staff_32","Pre-raid","ivC ivA whR","DM_N","Coffre Gordok Tribute","+72 SP, 1 % crit, +20 Int, +14 End, +11 Esprit",""],
["staff","Headmaster's Charge",13937,"inv_jewelry_talisman_12","","iv","SCHOLO","Darkmaster Gandling","+90 SP, +30 End, +20 Esprit","Utiliser : +20 Int au groupe"],
["staff","Soul Harvester",20536,"inv_sword_48","","iv","ST","Quête de classe Trolls of a Feather","+73 SP Ombre, 1 % toucher, +16 Int, +19 End","Premier bâton facile"],
["staff","Stoneflower Staff",18353,"inv_staff_08","","iv","DM_W","Tendris Warpwood","+70 SP, 1 % crit, +24 Int",""],

["mh","Eventide Blade",278221,"inv_sword_1h_raidhyjalc60_d_01","BiS","","HYJAL","Anara Chillwind","","+1 % crit, +26 SP contre morts-vivants. Avec main gauche : ~3 % derrière le Soulrip Staff"],
["mh","Premier Grand Marshal's Mageblade",272856,"inv_weapon_shortblade_26","Great","","PVP","Rang 14","",""],
["mh","Sageblade",22383,"inv_sword_51","Great","iv","BS","Forge 300","+94 SP, 1 % toucher, +6 Int, +14 End","Très cher"],
["mh","Astralthorn Dagger",278454,"inv_knife_1h_raidhyjalc60_d_01","Great","","HYJAL","Lady Starsong (Council of Thorns)","","+28 SP contre élémentaires"],
["mh","Sageclaw",20070,"inv_sword_13","Great","","AB","Exalté","",""],
["mh","Dream's Divide",279513,"inv_throwingknife_06","Good","","HYJAL","Trash, lié quand équipé","","+1 % toucher. Achetable à l'HV"],
["mh","Blade of the New Moon",18372,"inv_weapon_shortblade_18","Optional","iv","DM_W","Immol'thar","+88 SP Ombre, +15 End",""],
["mh","Witchblade",13964,"inv_weapon_shortblade_25","","iv","SCHOLO","Darkmaster Gandling","+72 SP, +4 pénétration, +8 Int",""],
["mh","Blade of Eternal Darkness",17780,"inv_sword_09","","","MARA","Princess Theradras","","Le proc se déclenche peu en Affliction (pas sur les ticks de DoT)"],

["oh","Ancient Cornerstone Grimoire",17067,"inv_misc_book_07","BiS","","ONY","Onyxia","","Utiliser : invoque un squelette"],
["oh","Book of the Dead",13353,"inv_misc_book_06","Great","iv","STRAT_L","Balnazzar","+16 SP Ombre, +15 Int, +10 Esprit, +8 End","Meilleure main gauche pré-raid"],
["oh","Tome of Shadow Force",19309,"inv_misc_book_06","Good","iv","AV","Exalté","+31 SP Ombre, +7 End",""],
["oh","Therazane's Touch",19315,"inv_misc_branch_01","Good","","AV","Exalté","",""],
["oh","High Councillor's Scepter of Shadow Wrath",15941,"inv_wand_05","Optional","","WORLD","World drop","","Suffixe aléatoire : +23 SP Ombre"],
["oh","Obsidian Bauble",18316,"inv_misc_orb_04","Optional","iv","DM_E","Pusillin","+15 SP, 0,5 % crit, +9 Int",""],
["oh","Spirit of Aquementas",11904,"inv_ore_arcanite_02","Optional","iv","QUEST","It's Dangerous to Go Alone — Un'Goro","+21 SP",""],
["oh","Tome of the Lost",22253,"inv_misc_book_06","Optional","iv","UBRS","General Drakkisath","+18 SP, +7 Int, +8 End",""],

["wand","Wand of Forgotten Wails",278226,"inv_wand_1h_raidhyjalc60_d_01","BiS","raid","HYJAL","Old Gloomlurker","","À peine mieux que Skul's : ne pas y dépenser sa priorité de butin"],
["wand","Skul's Ghastly Touch",13396,"inv_misc_bone_elfskull_01","Great","ivC ivA whR whT","STRAT_L","Skul (rare)","+14 SP Ombre, +3 RO",""],
["wand","Sorrow's Reflection",278667,"inv_wand_1h_raidbarrowc60_d_01","Great","","BARROW","Well of Sorrow","","Objet de soin : priorité aux soigneurs"],
["wand","Lunar Wand of Shadow Wrath",15283,"inv_staff_06","Great","","WORLD","World drop","","Suffixe aléatoire : +13 SP Ombre"],
["wand","Bonecreeper Stylus",13938,"inv_misc_bone_taurenskull_01","Great","iv","SCHOLO","Darkmaster Gandling","+11 SP, +5 Int",""],
["wand","Ritssyn's Wand of Bad Mojo",22408,"inv_wand_07","Great","iv","STRAT_U","Baron Rivendare","+11 SP, +5 End",""],
["wand","Oblivion's Touch",18761,"inv_wand_12","Good","","SCHOLO","Death Knight Darkreaver (invocation)","",""],
["wand","Brilliant Wand",249385,"inv_wand_07","Good","","ENCH","Enchantement 275","","Lié quand ramassé : enchanteur uniquement"],
["wand","Lethtendris's Wand",18301,"inv_wand_06","Good","","DM_E","Lethtendris","",""],
["wand","Greater Eternal Wand",249237,"inv_wand_14","Good","","ENCH","Enchantement 275","",""]
];
const SETS=[
 {k:"ivC",n:L("Pré-raid complet — Icy Veins","Pre-raid full — Icy Veins"),d:L("Le meilleur avant raid, y compris drops rares et crafts chers.","The best before raiding, including rare drops and expensive crafts.")},
 {k:"ivA",n:L("Pré-raid abordable — Icy Veins","Pre-raid budget — Icy Veins"),d:L("Options accessibles quand le meilleur objet est cher ou long à farmer.","Accessible options when the best item is expensive or slow to farm.")},
 {k:"whR",n:L("Pré-raid réaliste — Wowhead","Pre-raid realistic — Wowhead"),d:L("Donjons, quêtes, craft et Pix Xizzix. Ni réputation ni JcJ.","Dungeons, quests, crafting and Pix Xizzix. No reputation or PvP.")},
 {k:"whT",n:L("Pré-raid technique — Wowhead","Pre-raid technical — Wowhead"),d:L("Le meilleur objet hors raid, quel que soit l'effort.","The best non-raid item, whatever the effort.")},
 {k:"raid",n:L("BiS raid — Wowhead","Raid BiS — Wowhead"),d:L("Meilleur objet par emplacement, raids inclus (Onyxia, Hyjal Summit, Barrow Deeps).","Best item per slot, raids included (Onyxia, Hyjal Summit, Barrow Deeps).")}
];
const RANKFR={BiS:"BiS",Great:L("Excellent","Great"),Good:L("Bon","Good"),Optional:L("Optionnel","Optional"),"Pre-raid":L("Pré-raid","Pre-raid")};
const RANKPT={BiS:2,Great:2,Good:1.5,Optional:1,"Pre-raid":1,"":1};
const ITEMS=RAW.map(r=>({slot:r[0],n:r[1],id:r[2],ic:r[3],rank:r[4],tags:r[5]?r[5].split(" "):[],loc:r[6],who:r[7],stats:r[8],note:r[9],key:r[0]+"|"+r[1]}));
const BYSLOT={}; ITEMS.forEach(i=>{(BYSLOT[i.slot]=BYSLOT[i.slot]||[]).push(i); i.pos=BYSLOT[i.slot].length});
const isRaid=i=>LOC[i.loc].k==="raid"||i.tags.includes("R");
Object.values(BYSLOT).forEach(l=>{let n=0; l.forEach(i=>{ if(!isRaid(i)) i.pre=++n; })});
function posHtml(i){
  if(i.ext) return '<span class="pos2" title="'+L("Objet absent des tableaux Wowhead et Icy Veins","Item not in the Wowhead or Icy Veins tables")+'">'+L("Hors classement Wowhead / Icy Veins","Not ranked by Wowhead / Icy Veins")+'</span>';
  const s=esc(SLOTS[i.slot]);
  if(i.pre) return '<span class="pos'+(i.pre===1?" p1":"")+'" title="'+L("Rang parmi les objets hors raid pour l'emplacement ","Rank among non-raid items for the slot ")+s+'">#'+i.pre+L(" pré-raid"," pre-raid")+'</span> <span class="pos2" title="'+L("Rang tous objets confondus, raids inclus","Rank among all items, raids included")+'">(#'+i.pos+L(" avec raids"," with raids")+')</span>';
  return '<span class="pos'+(i.pos===1?" p1":"")+'" title="'+L("Rang tous objets confondus pour l'emplacement ","Rank among all items for the slot ")+s+'">#'+i.pos+L(" avec raids"," with raids")+'</span>';
}

/* PATCH2 */ let ICONS={}, NAMES={}, GQ={}, SCORES={}, PRICES={date:"",p:{}}, WCUR=null, WORN=new Set(), FB={w:{},s:{}};
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let owned=new Set(store.get(ownKey(),[]));
let target=store.get(setKey(),"ivC"); if(!SETS.some(s=>s.k===target))target="ivC";
let tab="home", HOMECLS="";
const TABS=[["home",L("Démarrer","Start"),""],["mine",L("Mon équipement","My gear"),""],["stuff",L("Pré-BiS recommandé","Recommended pre-raid BiS"),""],["slots",L("Toutes les pièces par emplacement","All pieces by slot"),""],["farm",L("Donjons et raids","Dungeons and raids"),""],["plan",L("Mon plan de jeu","My game plan"),""],["other",L("Métiers et hors donjon","Professions and non-dungeon"),""]];
if(!TABS.some(t=>t[0]===tab))tab="mine";

const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const has=i=>owned.has(i.key);
function useful(i){ if(has(i))return false; const cap=CAP[i.slot]||1; let c=0; for(const o of BYSLOT[i.slot]){ if(o===i)break; if(has(o))c++; } return c<cap; }
const inTarget=i=>i.tags.includes(target);
const pts=i=>inTarget(i)?3:RANKPT[i.rank];

function badges(i){
  let h="";
  if(inTarget(i))h+='<span class="b t"'+(i.why?' title="'+esc(i.why)+'"':"")+'>'+L("Recommandée","Recommended")+'</span>';
  if(i.rank)h+='<span class="b a" title="'+L("Note Wowhead, par rapport au BiS raid","Wowhead rating, compared to raid BiS")+'">WH '+RANKFR[i.rank]+'</span>';
  if(i.tags.includes("ivC")&&i.tags.includes("ivA"))h+='<span class="b g">'+L("IV BiS complet + abordable","IV BiS full + budget")+'</span>';
  else if(i.tags.includes("ivC"))h+='<span class="b g">'+L("IV BiS complet","IV BiS full")+'</span>';
  else if(i.tags.includes("ivA"))h+='<span class="b g">'+L("IV BiS abordable","IV BiS budget")+'</span>';
  else if(i.tags.includes("iv"))h+='<span class="b">IV alternative</span>';
  if(i.tags.includes("ts"))h+='<span class="b g" title="'+L("Pièce retenue par la liste pré-raid de Timesaver","Piece picked by Timesaver's pre-raid list")+'">Timesaver BiS</span>';
  if(GQ[i.id])h+='<span class="b" title="'+L("Rang de l'objet pour cette spécialisation dans l'addon GearQuest (score calculé sur les stats)","Item rank for this spec in the GearQuest addon (score computed from stats)")+'">GearQuest #'+GQ[i.id][0]+'</span>';
  if(i.tags.includes("dh"))h+='<span class="b">'+esc(tr(DATA&&DATA.setName)||L("Set de raid","Raid set"))+'</span>';
  if(isRaid(i))h+='<span class="b r">Raid</span>';
  return h;
}
function itemRow(i,opt={}){
  const u=useful(i), done=has(i)||!u;
  const url=i.id?"https://www.wowhead.com/forever/item="+i.id:"https://www.wowhead.com/forever/search?q="+encodeURIComponent(i.n);
  const bg=ICONS[i.ic]?' style="background-image:url('+ICONS[i.ic]+')"':"";
  const src=opt.hideLoc?esc(i.who):"<b>"+esc(LOC[i.loc].n)+"</b> · "+esc(i.who);
  const extra=[i.stats,i.note].filter(Boolean).join(" — ");
  const why=!has(i)&&!u?' · <i>'+L("vous avez déjà mieux","you already have better")+'</i>':"";
  return '<div class="it'+(done?" done":"")+(inTarget(i)?" target":"")+'">'
   +'<input type="checkbox" id="c-'+esc(i.key).replace(/[^a-zA-Z0-9]/g,"_")+'" data-key="'+esc(i.key)+'"'+(has(i)?" checked":"")+' aria-label="'+L("Je possède ","I own ")+esc(i.n)+'">'
   +'<a class="ic" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener" aria-label="'+L("Fiche Wowhead de ","Wowhead page for ")+esc(i.n)+'"'+bg+'></a>'
   +'<div class="tx">'+(opt.slotLab?'<span class="slotlab">'+esc(opt.slotLab)+'</span>':"")
   +'<span><a class="nm" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener">'+esc(i.n)+'</a> <span class="bd">'+(opt.noBadges?"":badges(i))+'</span></span>'
   +'<span class="sub">'+posHtml(i)+'</span>'
   +'<span class="sub">'+(opt.noWho?esc(SLOTS[i.slot]):(opt.showSlot?esc(SLOTS[i.slot])+" · ":"")+src)+why+'</span>'
   +(extra?'<span class="sub">'+esc(extra)+'</span>':"")
   +(opt.ench&&ENCH[i.slot]?'<span class="ench">'+L("Enchantement : ","Enchant: ")+esc(ENCH[i.slot])+'</span>':"")
   +'</div></div>';
}
function locStats(k){
  const its=ITEMS.filter(i=>i.loc===k); const us=its.filter(useful);
  return {k,its,us,tg:us.filter(inTarget).length,score:us.reduce((a,i)=>a+pts(i),0)};
}
function ranked(kind){ return Object.keys(LOC).filter(k=>LOC[k].k===kind).map(locStats).sort((a,b)=>b.score-a.score||b.us.length-a.us.length); }
function locCard(s,max,best,sim){
  const LC=LOC[s.k]; const groups=[]; const seen={};
  s.its.slice().sort((a,b)=>(useful(b)-useful(a))||(pts(b)-pts(a))).forEach(i=>{ if(!(i.who in seen)){seen[i.who]=groups.length;groups.push([i.who,[]])} groups[seen[i.who]][1].push(i) });
  let note=LC.note||"";
  if(s.k==="PIX"){ const tot=s.its.filter(i=>!has(i)).reduce((a,i)=>a+(parseInt(i.who)||0),0); note=L("Reste à payer pour tout prendre : ","Left to pay to buy everything: ")+tot+" Tarnished Undermine Real."; }
  let h='<article class="loc'+(best?" best":"")+'"><div class="lochead"><div class="locrow"><h3>'+esc(LC.n)+'</h3><span class="count">'+s.us.length+' <small>'+L("pièce"+(s.us.length>1?"s":"")+" utile"+(s.us.length>1?"s":""),"useful piece"+(s.us.length>1?"s":""))+(s.tg?" · "+s.tg+L(" de la cible"," from the target list"):"")+'</small></span></div>';
  if(sim){ h+='<div class="meter"><i style="width:'+Math.round(100*sim.max/max)+'%"></i></div>';
    h+=sim.ups.length?'<span class="locnote">'+L("Plus gros gain : ","Biggest gain: ")+'<b>'+fmtPts(sim.max)+' pts</b>'+L(" avec "," with ")+esc(sim.ups.slice().sort((a,b)=>b.e.gain-a.e.gain)[0].i.n)+L(" · total du donjon "," · dungeon total ")+fmtPts(sim.sum)+L(" pts sur "," pts over ")+sim.ups.length+L(" pièce"+(sim.ups.length>1?"s":"")," piece"+(sim.ups.length>1?"s":""))+'</span>':'<span class="locnote">'+L("Aucun gain calculé ici pour votre équipement.","No gain computed here for your gear.")+'</span>'; }
  else if(max!=null)h+='<div class="meter"><i style="width:'+(max?Math.round(100*s.score/max):0)+'%"></i></div>';
  if(note)h+='<span class="locnote">'+esc(note)+'</span>';
  h+='</div>';
  const flat=LC.k!=="dj"&&LC.k!=="raid";
  if(flat){ h+='<div class="items">'+s.its.map(i=>altRow(i,{slot:true,who:true})).join("")+'</div>'; }
  else groups.forEach(g=>{ h+='<div class="boss">'+esc(g[0])+'</div><div class="items">'+g[1].map(i=>altRow(i,{slot:true,who:true,boss:true})).join("")+'</div>'; });
  return h+'</article>';
}
/* ---- Une seule liste avant raid : on croise les listes des guides, emplacement par emplacement ---- */
const SRCNAME=t=>t.startsWith("iv")?"Icy Veins":t.startsWith("wh")?"Wowhead":t==="ts"?"Timesaver":"";
const listFr=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+L(" et "," and ")+a[a.length-1];
const f1=n=>dec(Math.round(n*10)/10);
let RECOSTAT={n:0,agree:0};
const setNm=id=>{ const x=setOf(id); return x&&x.name||""; };
function computeReco(){
  const pre=SETS.map(s=>s.k).filter(k=>k!=="reco"&&!k.startsWith("raid")&&SRCNAME(k));
  const srcOf=i=>[...new Set(i.tags.filter(t=>pre.includes(t)).map(SRCNAME))];
  ITEMS.forEach(i=>{ i.tags=i.tags.filter(t=>t!=="reco"); i.why=""; i.swap=null; i.srcs=srcOf(i); });
  const cmp=(a,b)=>b.srcs.length-a.srcs.length||((sc(b.id)??-1)-(sc(a.id)??-1))||a.pos-b.pos;
  const cands=s=>(BYSLOT[s]||[]).filter(i=>i.srcs.length).sort(cmp);
  RECOSTAT={n:0,agree:0};
  const choose=(s,cap)=>{
    const c=cands(s); if(!c.length) return [];
    const all=[...new Set(c.flatMap(i=>i.srcs))], picks=c.slice(0,cap);
    /* Same set, same slot, another variant with a clearly better score for this spec: the guides cite the set piece, the best variant is the one to wear (set bonus unchanged). */
    picks.forEach((i,x)=>{ const st=setNm(i.id), si=sc(i.id); if(!st||si==null) return;
      const alt=(BYSLOT[s]||[]).filter(o=>o!==i&&!picks.includes(o)&&o.id&&setNm(o.id)===st&&sc(o.id)!=null&&sc(o.id)>si+0.5).sort((p,q)=>sc(q.id)-sc(p.id))[0];
      if(alt){ alt.srcs=i.srcs.slice(); alt.swap=[i.n,si]; picks[x]=alt; } });
    picks.forEach((i,x)=>{
      i.tags.push("reco"); RECOSTAT.n++;
      const rest=c.filter(o=>!picks.includes(o)), next=rest[0], si=sc(i.id);
      let w;
      if(i.srcs.length===all.length&&all.length>1){ w=L("Les "+all.length+" sources la retiennent ("+listFr(all)+").","All "+all.length+" sources pick it ("+listFr(all)+")."); RECOSTAT.agree++; }
      else if(all.length===1){ w=L("Seule source pour cet emplacement : "+all[0]+".","Only source for this slot: "+all[0]+"."); RECOSTAT.agree++; }
      else w=i.swap?L("Set retenu par "+listFr(i.srcs)+".","Set picked by "+listFr(i.srcs)+"."):L("Retenue par "+listFr(i.srcs)+".","Picked by "+listFr(i.srcs)+".");
      const others=all.filter(a=>!i.srcs.includes(a)).map(a=>{ const o=rest.filter(r=>r.srcs.includes(a)).slice(0,2); return o.length?a+L(" préfère "," prefers ")+o.map(r=>r.n+(sc(r.id)!=null?" ("+f1(sc(r.id))+")":"")).join(L(" ou "," or ")):""; }).filter(Boolean);
      if(others.length) w+=" "+others.join(L(" ; ","; "))+".";
      if(!i.swap&&next&&next.srcs.length===i.srcs.length&&si!=null&&sc(next.id)!=null&&(i.srcs.length<all.length||all.length===1)) w+=L(" Départagée par le score de stats : "," Tie broken by stat score: ")+f1(si)+L(" contre "," vs ")+f1(sc(next.id))+L(" pour "," for ")+next.n+".";
      else if(si!=null){ const hi=rest.filter(r=>sc(r.id)!=null&&sc(r.id)>si+0.5).sort((a,b)=>sc(b.id)-sc(a.id))[0]; if(hi) w+=" "+hi.n+L(" a un meilleur score de stats ("," has a better stat score (")+f1(sc(hi.id))+L(" contre "," vs ")+f1(si)+L("), mais ","), but ")+(hi.srcs.length<i.srcs.length?L("moins de sources le citent","fewer sources list it"):L("les guides le classent après","the guides rank it lower"))+L(" : le score ignore les bonus de set et les effets à l'utilisation.",": the score ignores set bonuses and on-use effects."); }
      if(i.swap){ w+=L(" Les guides citent "+i.swap[0]+", la variante du même set prévue pour une autre spécialisation ; celle-ci a un meilleur score ici ("+f1(si)+" contre "+f1(i.swap[1])+") et compte pour le même bonus de set."," The guides list "+i.swap[0]+", the variant of the same set meant for another spec; this one scores better here ("+f1(si)+" vs "+f1(i.swap[1])+") and counts for the same set bonus."); }
      i.why=w;
    });
    return picks;
  };
  ["head","neck","shoulders","back","chest","wrist","hands","waist","legs","feet","wand"].forEach(s=>choose(s,1));
  choose("ring",2); choose("trinket",2);
  /* Arme : deux mains, ou une main + main gauche, selon ce que retiennent le plus de sources */
  const st=cands("staff"), mh=cands("mh"), oh=cands("oh");
  const ns=new Set(st.flatMap(i=>i.srcs)).size, nm=new Set(mh.flatMap(i=>i.srcs)).size;
  let two=ns>nm;
  if(ns===nm&&ns){ const a=st[0]&&sc(st[0].id), b=mh[0]&&sc(mh[0].id); if(a!=null&&b!=null) two=a>b+((oh[0]&&sc(oh[0].id))||0); else two=(SPECNAME[SPEC][0].wdef==="staff"); }
  if(!mh.length) two=true; if(!st.length) two=false;
  const note=st.length&&mh.length?(two?L(" Arme à deux mains préférée à une main + main gauche"," Two-hand weapon preferred over one-hand + off hand"):L(" Une main + main gauche préférées à l'arme à deux mains"," One-hand + off hand preferred over the two-hand weapon"))+" ("+(ns!==nm?(two?ns:nm)+" source"+((two?ns:nm)>1?"s":"")+L(" contre "," vs ")+(two?nm:ns):L("même nombre de sources, score de stats","same number of sources, stat score"))+").":"";
  (two?choose("staff",1):[...choose("mh",1),...choose("oh",1)]).forEach((i,x)=>{ if(!x) i.why+=note; });
}
function setItems(){ const order=["head","hands","neck","waist","shoulders","legs","back","feet","chest","ring","wrist","trinket","staff","mh","oh","wand"]; const out=[]; order.forEach(s=>BYSLOT[s].filter(inTarget).forEach(i=>out.push(i))); return out; }

function viewStuff(){
  const S=SETS.find(s=>s.k===target)||{n:L("Aucune liste","No list"),d:""}; const its=setItems();
  let h='<div class="sechead"><h2>'+esc(S.n)+'</h2><p class="lede">'+esc(S.d)+(target==="reco"&&RECOSTAT.n?L(" Les guides s'accordent sur "+RECOSTAT.agree+" pièce"+(RECOSTAT.agree>1?"s":"")+" sur "+RECOSTAT.n+" ; pour les autres, la raison du choix est écrite sous la pièce."," The guides agree on "+RECOSTAT.agree+" of "+RECOSTAT.n+" pieces; for the others, the reason for the pick is written under the piece."):"")+'</p></div>';
  const pick=ss=>ss.flatMap(s=>BYSLOT[s].filter(inTarget));
  const pi=(i,cls)=>{
    const q=(TIPS[i.id]||{}).q||3, done=has(i);
    const url=i.id?"https://www.wowhead.com/forever/item="+i.id:"https://www.wowhead.com/forever/search?q="+encodeURIComponent(i.n);
    const bg=ICONS[i.ic]?' style="background-image:url('+ICONS[i.ic]+')"':"";
    return '<div class="pi'+(cls?" "+cls:"")+(done?" done":"")+'">'
     +'<a class="ic q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener" aria-label="'+L("Fiche Wowhead de ","Wowhead page for ")+esc(i.n)+'"'+bg+'></a>'
     +'<div class="tx"><span class="slotlab">'+esc(SLOTS[i.slot])+'</span>'
     +'<a class="nm q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener">'+esc(i.n)+'</a>'
     +'<span class="sub">'+posHtml(i)+'</span>'
     +'<span class="sub"><b>'+esc(LOC[i.loc].n)+'</b> · '+esc(i.who)+'</span>'
     +(i.why?'<span class="sub why">'+esc(i.why)+'</span>':"")
     +(ENCH[i.slot]?'<span class="ench">'+esc(ENCH[i.slot])+'</span>':"")
     +'<label class="own"><input type="checkbox" id="pd-'+esc(i.key).replace(/[^a-zA-Z0-9]/g,"_")+'" data-key="'+esc(i.key)+'"'+(done?" checked":"")+'> '+L("Possédé","Owned")+'</label>'
     +'</div></div>';
  };
  h+='<div class="pd"><div class="pdcol">'+pick(["head","neck","shoulders","back","chest","wrist"]).map(i=>pi(i)).join("")+'</div>'
    +'<div class="pdcol r">'+pick(["hands","waist","legs","feet","ring","trinket"]).map(i=>pi(i)).join("")+'</div>'
    +'<div class="pdbot">'+pick(["staff","mh"]).map(i=>pi(i,"rev")).join("")+pick(["oh","wand"]).map(i=>pi(i)).join("")+'</div></div>';
  if(target.startsWith("raid")&&DATA&&DATA.raidNote)h+='<p class="sub">'+esc(tr(DATA.raidNote))+'</p>';
  return h;
}
/* ---- Comparaison par les stats : score de l'addon GearQuest pour la spécialisation (stats pondérées) ---- */
/* Score de secours : stats de l'objet × poids de la spécialisation, seulement là où ce calcul retrouve les scores GearQuest (écart médian ≤ 2 points). */
function fbScore(id){ const w=FB.w[SPEC], d=FB.s[id]; if(!w||!d) return null; if(d.dps!=null&&!w._caster) return null; let s=0; for(const k in d){ const x=w[k]||w[({hit:"spellHit",crit:"spellCrit",haste:"spellHaste"})[k]]; if(k!=="dps"&&x) s+=x*d[k]; } return Math.round(s*100)/100; }
/* Lanceurs de sorts : GearQuest note les baguettes surtout sur leurs dégâts d'arme, ce qui écrase tout le reste. On ne garde que leurs stats. */
const casterWand=id=>{ const w=FB.w[SPEC], d=FB.s[id]; return !!(w&&w._caster&&d&&d.dps!=null&&/(^|\n)Wand(\n|$)|\tWand|Ranged[^\n]*Wand/.test(tipText(id).slice(0,400))); };
const sc=id=>{ if(casterWand(id)) return fbScore(id); const g=GQ[id]; return g?g[1]:fbScore(id); };
const est=id=>!!id&&(!GQ[id]||casterWand(id));
const hasScores=()=>Object.keys(GQ).length>0;
const fmtPts=n=>(n>0?"+":"")+(Math.round(n*10)/10).toLocaleString(LOCALE);
const tipText=id=>(TIPS[id]||{}).t||"";
function setOf(id){
  const t=tipText(id), m=t.match(/(?:^|\n)([^\n(]+?) \(\d+\/\d+\)/); if(!m) return null;
  const b=[]; t.replace(/\((\d)\) Set ?: ?([^\n]+)/g,(x,n,tx)=>{ b.push([+n,tx]); return x; });
  return {name:m[1].trim(),bonus:b};
}
function hitOf(id){ let h=0; tipText(id).split("\n").forEach(l=>{ if(/^Equip/.test(l)){ const m=l.match(/chance to hit(?: with spells)? by (\d+(?:\.\d+)?)%/); if(m) h+=+m[1]; } }); return h; }
function is2H(g){ const it=BYID[g.id]; return it?it.slot==="staff":/Two-Hand/.test(tipText(g.id)); }
function wornState(){
  const W={}; Object.keys(SLOTS).forEach(s=>W[s]=[]);
  if(!GEAR||!GEAR.slots) return W;
  Object.keys(GEAR.slots).forEach(k=>{ const g=GEAR.slots[k]; let s=MYSLOTS[k]; if(k==="weapon") s=is2H(g)?"staff":"mh"; if(W[s]) W[s].push({id:g.id,n:g.nameEn,s:sc(g.id)}); });
  return W;
}
const cloneW=W=>{ const o={}; Object.keys(W).forEach(k=>o[k]=W[k].slice()); return o; };
function setCounts(W){ const c={}; Object.values(W).forEach(a=>a.forEach(o=>{ const st=o.id&&setOf(o.id); if(st) c[st.name]=(c[st.name]||0)+1; })); return c; }
/* Bonus de set perdus si la pièce portée « old » laisse sa place à « cand ». */
function lostBonus(old,cand,W){
  const so=old&&old.id&&setOf(old.id); if(!so) return [];
  const sn=setOf(cand.id); if(sn&&sn.name===so.name) return [];
  const n=setCounts(W)[so.name]||0;
  return so.bonus.filter(b=>b[0]===n).map(b=>so.name+L(" ("+b[0]+" pièces) : "," ("+b[0]+" pieces): ")+b[1]);
}
/* Gain d'un objet par rapport à ce qui est porté : {gain, olds, note, lost} ou {unk|skip, why}. */
function evalUp(c,W){
  const s=sc(c.id); if(s==null) return {unk:1,why:L("objet sans score","item has no score")};
  const two=W.staff.length>0; let olds=[], note="";
  if(c.slot==="staff") olds=two?W.staff:[...W.mh,...W.oh];
  else if(c.slot==="mh"){ if(two){ olds=W.staff; note=L("main gauche vide","off hand empty"); } else olds=W.mh; }
  else if(c.slot==="oh"){ if(two) return {skip:1,why:L("utile seulement avec une arme à une main","only useful with a one-hand weapon")}; olds=W.oh; }
  else { const cap=CAP[c.slot]||1, a=W[c.slot]||[]; if(a.length>=cap){ const kn=a.filter(o=>o.s!=null); if(!kn.length) return {unk:1,old:a[0],why:L("« "+a[0].n+" » n'a pas de score","“"+a[0].n+"” has no score")}; olds=[kn.reduce((m,o)=>o.s<m.s?o:m)]; } }
  const u=olds.find(o=>o.s==null); if(u) return {unk:1,old:u,why:L("« "+u.n+" » n'a pas de score","“"+u.n+"” has no score")};
  return {gain:s-olds.reduce((t,o)=>t+o.s,0),olds,note,lost:olds.flatMap(o=>lostBonus(o,c,W)),est:est(c.id)||olds.some(o=>est(o.id))};
}
function applyUp(c,W,e){
  const n={id:c.id,n:c.n,s:sc(c.id)};
  if(c.slot==="staff"){ W.staff=[n]; W.mh=[]; W.oh=[]; }
  else if(c.slot==="mh"){ W.staff=[]; W.mh=[n]; }
  else { const a=W[c.slot], x=e.olds[0]?a.indexOf(e.olds[0]):-1; if(x>=0) a[x]=n; else a.push(n); }
}
/* Meilleures prises d'un lieu, appliquées l'une après l'autre. Une pièce qui casse un bonus de set actif n'est pas prise. */
function simLoc(k,W0,skip){
  const W=cloneW(W0), ups=[], seen=new Set(); let sum=0, max=0;
  for(;;){
    const on=new Set(); Object.values(W).forEach(a=>a.forEach(o=>on.add(o.id)));
    let best=null;
    ITEMS.forEach(c=>{
      if(c.loc!==k||!c.id||seen.has(c.key)||on.has(c.id)||has(c)||(skip&&skip.has(c.key))) return;
      if(isRaid(c)&&LOC[k].k!=="raid") return;
      const e=evalUp(c,W); if(e.gain>0&&!e.lost.length&&(!best||e.gain>best.e.gain)) best={i:c,e};
    });
    if(!best) break;
    seen.add(best.i.key); applyUp(best.i,W,best.e); ups.push(best); sum+=best.e.gain; max=Math.max(max,best.e.gain);
  }
  return {k,ups,sum,max,W};
}
const gold=c=>{ const g=Math.floor(c/10000), s=Math.floor(c%10000/100); return (g?g+L(" po "," g "):"")+(s||!g?s+L(" pa"," s"):"").trim(); };
/* Taux de drop (lu dans l'info-bulle) et prix à l'hôtel des ventes (scan Auctionator). */
function extraHtml(i){
  let h=""; const m=tipText(i.id).match(/Drop Chance: (\d+(?:\.\d+)?)%/);
  if(m&&+m[1]>0) h+='<span class="sub" title="'+L("Taux relevé par les joueurs : indicatif, parfois sur peu de relevés","Rate reported by players: indicative, sometimes from few samples")+'">'+L("Drop ","Drop chance ")+dec(+(+m[1]).toFixed(1))+L(" % · environ ","% · about ")+Math.max(1,Math.round(100/+m[1]))+' run'+(Math.round(100/+m[1])>1?"s":"")+'</span>';
  const p=i.id&&PRICES.p[i.id]; if(p) h+='<span class="sub" title="'+L("Prix le plus bas du scan Auctionator du ","Lowest price in the Auctionator scan of ")+esc(dfmt(PRICES.date))+'">'+L("Hôtel des ventes : ","Auction House: ")+gold(p)+'</span>';
  return h;
}
function gainHtml(i){
  if(!WCUR||!i.id) return "";
  if(WORN.has(i.id)) return '<span class="sub gp">'+L("Vous la portez","You are wearing it")+'</span>';
  const e=evalUp(i,WCUR);
  if(e.skip) return '<span class="sub">'+esc(e.why)+'</span>';
  if(e.unk) return '<span class="sub">'+L("Gain non calculé : ","Gain not computed: ")+esc(e.why)+'</span>';
  let h='<span class="sub '+(e.gain>0?"gp":"gn")+'"><b>'+fmtPts(e.gain)+' pts</b>'+L(" par rapport à "," compared to ")+esc(e.olds.length?e.olds.map(o=>o.n).join(" + "):L("un emplacement vide","an empty slot"))+(e.note?" ("+e.note+")":"")+(e.est?' <span title="'+L("Au moins un des deux objets n'est pas noté par GearQuest : score calculé sur ses stats","At least one of the two items is not scored by GearQuest: score computed from its stats")+'">'+L("· estimé","· estimated")+'</span>':"")+'</span>';
  if(e.lost.length) h+='<span class="st no">'+L("Casse un bonus de set — ","Breaks a set bonus — ")+esc(e.lost.join(" ; "))+'</span>';
  return h;
}
function planStepsScore(){
  let W=wornState(); const steps=[], taken=new Set(), djs=Object.keys(LOC).filter(k=>LOC[k].k==="dj");
  for(let n=0;n<10;n++){
    const best=djs.map(k=>simLoc(k,W,taken)).sort((a,b)=>b.sum-a.sum||b.ups.length-a.ups.length)[0];
    if(!best||best.sum<=0) break;
    best.ups.forEach(u=>taken.add(u.i.key)); W=best.W; steps.push(best);
  }
  return steps;
}
/* Résumé de l'équipement porté : toucher et bonus de set actifs. */
function gearSummary(){
  if(!GEAR||!GEAR.slots) return "";
  const gs=Object.values(GEAR.slots); let hit=0; gs.forEach(g=>hit+=hitOf(g.id));
  const sets={}; gs.forEach(g=>{ const s=setOf(g.id); if(s){ (sets[s.name]=sets[s.name]||{n:0,b:s.bonus}).n++; } });
  let h='<div class="panel"><span class="eyebrow">'+L("Résumé","Summary")+'</span><span class="sub">'+L("Toucher apporté par l'équipement : ","Hit from gear: ")+'<b>'+dec(Math.round(hit*10)/10)+L(" %","%")+'</b>'+L(" (hors talents et bonus de set)"," (excluding talents and set bonuses)")+'</span>';
  Object.keys(sets).forEach(k=>{ const s=sets[k], act=s.b.filter(b=>b[0]<=s.n); h+='<span class="sub">Set <b>'+esc(k)+'</b>'+L(" : ",": ")+s.n+L(" pièce"+(s.n>1?"s":"")," piece"+(s.n>1?"s":""))+(act.length?L(" — bonus actifs : "," — active bonuses: ")+esc(act.map(b=>"("+b[0]+") "+b[1]).join(" ")):L(" — aucun bonus actif"," — no active bonus"))+'</span>'; });
  if(!hasScores()) h+='<span class="sub">'+L("Pas de scores GearQuest pour cette spécialisation : le plan se base sur le rang des guides.","No GearQuest scores for this spec: the plan uses the guides' ranking.")+'</span>';
  return h+'</div>';
}
function mineUp(k,g){
  if(!WCUR) return null;
  const s=sc(g.id); let h='<span class="sub">'+(s==null?L("Sans score","No score"):GQ[g.id]?L("Score GearQuest : ","GearQuest score: ")+dec(Math.round(s*10)/10)+L(" (rang #"," (rank #")+GQ[g.id][0]+")":L("Score estimé sur les stats : ","Score estimated from stats: ")+dec(Math.round(s*10)/10))+'</span>';
  const slots=k==="weapon"?["staff","mh"]:[MYSLOTS[k]]; let best=null;
  ITEMS.forEach(c=>{ if(!slots.includes(c.slot)||!c.id||c.pre==null||WORN.has(c.id)||has(c)) return; const e=evalUp(c,WCUR); if(e.gain>0&&!e.lost.length&&e.olds.some(o=>o.id===g.id)&&(!best||e.gain>best.e.gain)) best={c,e}; });
  if(best) h+='<span class="sub">'+L("Meilleur gain avant raid : ","Best pre-raid gain: ")+'<b>'+esc(best.c.n)+'</b> ('+fmtPts(best.e.gain)+' pts) · '+esc(LOC[best.c.loc].n)+'</span>';
  return h;
}
function viewFarm(){
  const dj=ranked("dj"), rd=ranked("raid"); const mx=Math.max(1,...dj.map(s=>s.score)), mr=Math.max(1,...rd.map(s=>s.score));
  const can=!!WCUR, mode=can&&FSORT==="gain"?"gain":"count";
  let h='<div class="sechead"><h2>'+L("Donjons classés","Dungeons ranked")+'</h2><div class="seg" role="group" aria-label="'+L("Tri des donjons","Dungeon sort")+'"><button type="button" data-fsort="count" aria-pressed="'+(mode==="count")+'">'+L("Par nombre de pièces","By number of pieces")+'</button><button type="button" data-fsort="gain" aria-pressed="'+(mode==="gain")+'"'+(can?"":" disabled")+'>'+L("Par plus gros gain","By biggest gain")+'</button></div>';
  if(mode==="gain") h+='<p class="lede">'+L("Le donjon placé en premier est celui qui contient la pièce qui améliore le plus votre équipement actuel, même s'il a moins de pièces pour vous. Le gain est en points GearQuest : les stats de l'objet pondérées pour votre spécialisation, moins celles de la pièce remplacée. Une pièce qui casserait un bonus de set actif ne compte pas, et un objet sans score est ignoré.","The dungeon listed first holds the piece that improves your current gear the most, even if it has fewer pieces for you. Gain is in GearQuest points: the item's stats weighted for your spec, minus those of the piece it replaces. A piece that would break an active set bonus does not count, and an item with no score is ignored.")+'</p></div>';
  else h+='<p class="lede">'+L("Score : 3 points par pièce de la liste cible, 2 pour une pièce notée BiS ou Excellent par Wowhead, 1,5 pour Bon, 1 pour le reste. Seules les pièces non possédées et meilleures que votre équipement coché comptent.","Score: 3 points per piece from the target list, 2 for a piece rated BiS or Great by Wowhead, 1.5 for Good, 1 for the rest. Only pieces you do not own and that beat your ticked gear count.")+(can?"":L(" Le tri par plus gros gain demande un équipement importé (onglet 1) et des scores GearQuest pour la spécialisation."," Sorting by biggest gain needs imported gear (“My gear” tab) and GearQuest scores for the spec."))+'</p></div>';
  if(mode==="gain"){
    const sims=Object.keys(LOC).filter(k=>LOC[k].k==="dj").map(k=>simLoc(k,WCUR)).sort((a,b)=>b.max-a.max||b.sum-a.sum), top=Math.max(1,...sims.map(s=>s.max));
    h+='<div class="cards wide game">'+sims.map((s,x)=>locCard(locStats(s.k),top,x===0&&s.max>0,s)).join("")+'</div>';
  } else h+='<div class="cards wide game">'+dj.map((s,x)=>locCard(s,mx,x===0&&s.score>0)).join("")+'</div>';
  h+='<div class="sechead"><h2>Raids</h2>'+(DATA&&DATA.raidLede?'<p class="lede">'+esc(tr(DATA.raidLede))+'</p>':"")+'</div>';
  h+='<div class="cards wide game">'+rd.map(s=>locCard(s,mr,false)).join("")+'</div>';
  return h;
}
function viewOther(){
  let h="";
  KINDS.forEach(([k,lab])=>{ const ls=ranked(k); h+='<div class="sechead"><h2>'+lab+'</h2></div><div class="cards wide game">'+ls.map(s=>locCard(s,null,false)).join("")+'</div>'; });
  return h;
}
/* ---- Mon équipement : lu depuis la base de l'artefact (document gear/current, écrit par Claude à partir de l'armurerie) ---- */
let GEAR=null, GEARSTATE="empty", MINEMSG="";
const BYID={}; ITEMS.forEach(i=>{ if(i.id&&!BYID[i.id]) BYID[i.id]=i; });
const MYSLOTS={head:"head",neck:"neck",shoulders:"shoulders",back:"back",chest:"chest",wrist:"wrist",hands:"hands",waist:"waist",legs:"legs",feet:"feet",ring1:"ring",ring2:"ring",trinket1:"trinket",trinket2:"trinket",weapon:"staff",oh:"oh",wand:"wand"};
const MYLAB={weapon:L("Arme","Weapon"),ring1:L("Anneau 1","Ring 1"),ring2:L("Anneau 2","Ring 2"),trinket1:L("Bijou 1","Trinket 1"),trinket2:L("Bijou 2","Trinket 2")};
const GEARS={}, LINKS={}, GSTATE={};
const mySlot=k=>k==="weapon"?SPECNAME[SPEC][0].wdef:MYSLOTS[k];
/* ---- Export WowSims : objets par identifiant, dans l'ordre fixe des emplacements ---- */
const WSEORDER=["head","neck","shoulders","back","chest","wrist","hands","waist","legs","feet","ring1","ring2","trinket1","trinket2","weapon","oh","wand"];
const WSESPEC={"shaman/elemental":"sham-ele","shaman/enhancement":"sham-enh","shaman/restoration":"sham-resto","warlock/affliction":"lock-aff","warlock/demonology":"lock-demo","warrior/fury":"war-fury","warrior/protection":"war-prot","rogue/combat":"rogue-combat","rogue/assassination":"rogue-assa","rogue/subtlety":"rogue-sub","warlock/destruction": "warlock-destruction", "warrior/arms": "warrior-arms", "druid/balance": "druid-balance", "druid/feral": "druid-feral", "druid/feral_cat": "druid-feral", "druid/cat": "druid-feral", "druid/bear": "druid-bear", "druid/feral_bear": "druid-bear", "druid/guardian": "druid-bear", "druid/restoration": "druid-restoration", "hunter/beast_mastery": "hunter-beast_mastery", "hunter/beastmastery": "hunter-beast_mastery", "hunter/marksmanship": "hunter-marksmanship", "hunter/survival": "hunter-survival", "mage/frost": "mage-frost", "mage/fire": "mage-fire", "mage/arcane": "mage-arcane", "paladin/retribution": "paladin-retribution", "paladin/protection": "paladin-protection", "paladin/holy": "paladin-holy", "priest/holy": "priest-holy", "priest/discipline": "priest-discipline", "priest/shadow": "priest-shadow"};
function hydrate(G){ if(!G||!G.slots)return G; Object.values(G.slots).forEach(g=>{ const n=NAMES[g.id], it=BYID[g.id], t=TIPS[g.id]; g.nameEn=n?n[0]:it?it.n:g.nm||L("Objet n° ","Item #")+g.id; g.q=n?n[1]:t?t.q:g.q0||1; }); return G; }
function parseWse(txt){
  let d; try{ d=JSON.parse(String(txt).trim()); }catch(e){ throw new Error(L("ce texte n'est pas un export WowSims lisible","this text is not a readable WowSims export")); }
  const p=d&&d.player||{}, items=d&&((d.gear&&d.gear.items)||(d.equipment&&d.equipment.items)||(p.equipment&&p.equipment.items));
  if(!Array.isArray(items)) throw new Error(L("aucune liste d'objets dans cet export","no item list in this export"));
  const slots={}; items.slice(0,WSEORDER.length).forEach((it,x)=>{ const id=it&&Math.floor(+it.id); if(!(id>0))return; slots[WSEORDER[x]]={id,ench:it.enchant?[L("Enchanté (n° ","Enchanted (#")+Math.floor(+it.enchant||0)+")"]:[]}; });
  if(!Object.keys(slots).length) throw new Error(L("cet export ne contient aucun objet","this export contains no items"));
  const cls=String(d.class||p.class||"").toLowerCase(), sp=String(d.spec||"").toLowerCase();
  const ck={warlock:"lock",warrior:"war",shaman:"sham"}[cls]||cls, C=CLASSES.find(c=>c.k===ck);
  return {gear:{name:String(d.name||p.name||L("Personnage","Character")).slice(0,40),loadedAt:new Date().toISOString(),slots},cls:ck,spec:WSESPEC[cls+"/"+sp]||"",alt:C?(CLS===ck?SPEC:C.specs[0][0]):"",label:[cls,sp].filter(Boolean).join(" ")};
}
/* Page source of an armory character page: the gear sits in the characterProfileInitialState JSON, with exact item ids and enchants. */
const ARMSRC={head:"head",neck:"neck",shoulder:"shoulders",back:"back",chest:"chest",wrist:"wrist",hand:"hands",waist:"waist",leg:"legs",foot:"feet",leftFinger:"ring1",rightFinger:"ring2",leftTrinket:"trinket1",rightTrinket:"trinket2",weapon:"weapon",offhand:"oh",ranged:"wand"};
function parseArmSrc(txt){
  const t=String(txt), a=t.indexOf("characterProfileInitialState"), b=t.indexOf("{",a); let e=t.indexOf("</script>",b); if(e<0) e=t.length;
  let d; try{ d=JSON.parse(t.slice(b,e).trim().replace(/;\s*$/,"")); }catch(x){ throw new Error(L("le code source de la fiche est incomplet, copiez-le en entier","the page source is incomplete, copy all of it")); }
  const c=d&&d.character||{}, g=c.gear||{}, slots={};
  Object.keys(ARMSRC).forEach(k=>{ const it=g[k], id=it&&Math.floor(+it.id); if(!(id>0))return; slots[ARMSRC[k]]={id,nm:String(it.name||"").slice(0,80),q0:({POOR:0,COMMON:1,UNCOMMON:2,RARE:3,EPIC:4,LEGENDARY:5})[it.quality&&it.quality.type]||1,ench:(it.enchantments||[]).map(x=>String(x&&x.display_string||"").replace(/^[^:：]{1,20}[:：]\s*/,"")).filter(Boolean).slice(0,3)}; });
  if(!Object.keys(slots).length) throw new Error(L("aucun équipement dans cette fiche","no gear on this character page"));
  const cls=String(c.class&&c.class.slug||"").toLowerCase(), act=(c.specs||[]).filter(x=>x&&x.id).sort((x,y)=>(+y.spentPoints||0)-(+x.spentPoints||0))[0], sp=String(act&&act.id||"").toLowerCase().replace(/-/g,"_");
  const ck={warlock:"lock",warrior:"war",shaman:"sham"}[cls]||cls, C=CLASSES.find(x=>x.k===ck);
  return {gear:{name:String(c.name||L("Personnage","Character")).slice(0,40),loadedAt:new Date().toISOString(),slots},cls:ck,spec:WSESPEC[cls+"/"+sp]||"",alt:C?(CLS===ck?SPEC:C.specs[0][0]):"",label:[cls,sp].filter(Boolean).join(" ")};
}
function loadWse(txt,fallback,src){
  let r; try{ r=src&&typeof src==="object"?src:src?parseArmSrc(txt):parseWse(txt); }catch(e){ setMsg(L("Import impossible : ","Import failed: ")+e.message+"."); return Promise.resolve(false); }
  const cur=fallback||SPEC, same=SPECNAME[cur]&&SPECNAME[cur][0].k===r.cls;
  /* L'export donne la spécialisation des talents actifs, pas celle de l'équipement porté : la spécialisation affichée ici l'emporte si la classe est la même. */
  const k=same?cur:(r.spec||r.alt||cur), moved=same&&r.spec&&r.spec!==cur;
  GEARS[k]=hydrate(r.gear); store.set("ps-gear-"+k,r.gear);
  return setSpec(k).then(ok=>{
    if(!ok){ setMsg(L("Cette liste n'est pas encore disponible.","This list is not available yet.")); return false; }
    tab="mine"; const n=Object.keys(r.gear.slots).length;
    MINEMSG=L("Équipement chargé : "+n+" objets.","Gear loaded: "+n+" items.")+(moved?L(" L'export indique « "+r.label+" » (vos talents actifs) ; l'équipement est rangé dans "+SPECNAME[k][0].n+" "+SPECNAME[k][1]+", la spécialisation affichée ici."," The export says “"+r.label+"” (your active talents); the gear is filed under "+specLabel(k)+", the spec shown here."):"")+(r.arm&&!same&&r.cls?L(" Classe lue sur la fiche ; choisissez la spécialisation dans le menu si ce n'est pas la bonne."," Class read from the page; pick the spec in the menu if it is not the right one."):"")+(r.spec||same||r.arm?"":L(" Spécialisation non reconnue dans l'export"+(r.label?" (« "+r.label+" »)":"")+" : liste "+SPECNAME[k][0].n+" "+SPECNAME[k][1]+" conservée."," Spec not recognised in the export"+(r.label?" (“"+r.label+"”)":"")+": "+specLabel(k)+" list kept."));
    render(); window.scrollTo(0,0); return true;
  });
}
const gearDoc=c=>c==="lock"?"current":"current-"+c, linkDoc=c=>c==="lock"?"link":"link-"+c;
function bestMissing(slot){ return (BYSLOT[slot]||[]).find(i=>i.pre&&!has(i)); }
/* ---- Import par l'armurerie : la page ne peut pas ouvrir le site de Blizzard, on lit donc le texte copié de la fiche ---- */
const RELAY=/claude|^$/i.test(location.hostname)&&!/^127\.|localhost/.test(location.hostname)?"":(window.PS_RELAY||"https://ancient-butterfly-9200.fulda-x-0dc.workers.dev/");
/* The relay answers {name, slots:{head:{id,nameEn,q,ench}}}; the class is not given, so it is read from the "Classes: X" line of the worn items. */
function relayGear(d){
  if(d&&d.character) return parseArmSrc("characterProfileInitialState = "+JSON.stringify(d));
  if(!d||!d.slots||!Object.keys(d.slots).length) throw new Error(L("fiche vide","empty character page"));
  const slots={}, cnt={}; WSEORDER.forEach(k=>{ const g=d.slots[k], id=g&&Math.floor(+g.id); if(!(id>0))return; slots[k]={id,nm:String(g.nameEn||"").slice(0,80),q0:+g.q||1,ench:(g.ench||[]).map(x=>String(x||"").replace(/^[^:：]{1,20}[:：]\s*/,"")).filter(Boolean).slice(0,3)};
    const m=/(?:^|\n)Classes: ([A-Za-z]+)(?:\n|$)/.exec(tipText(id)||String(g.tip||"")); if(m){ const c=m[1].toLowerCase(); cnt[c]=(cnt[c]||0)+1; } });
  const cls=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||"", ck=({warlock:"lock",warrior:"war",shaman:"sham"})[cls]||cls, C=CLASSES.find(x=>x.k===ck);
  return {gear:{name:String(d.name||L("Personnage","Character")).slice(0,40),loadedAt:new Date().toISOString(),slots},cls:C?ck:"",spec:"",alt:C?(CLS===ck?SPEC:C.specs[0][0]):"",label:"",arm:1};
}
let IMPMODE=store.get("ps-impmode","wse")==="arm"?"arm":"wse", ARMLINK="";
const ARMORY=/^(?:https?:\/\/)?worldofwarcraft\.blizzard\.com\/[a-z-]+\/forever\/[a-z]+\/armory\/character\/[^\s?#"'<>]+(?:[?#][^\s"'<>]*)?$/i;
const TIPSLOT={"Head":"head","Neck":"neck","Shoulder":"shoulders","Back":"back","Chest":"chest","Wrist":"wrist","Hands":"hands","Waist":"waist","Legs":"legs","Feet":"feet","Finger":"ring","Trinket":"trinket","Two-Hand":"weapon","Main Hand":"weapon","One-Hand":"1h","Off Hand":"oh","Held In Off-hand":"oh","Ranged":"wand","Relic":"wand","Thrown":"wand"};
function tipSlot(id){ const it=BYID[id]; for(const l of tipText(id).split("\n").slice(0,12)){ const s=TIPSLOT[l.split("\t")[0]]; if(s) return s; } return it?({staff:"weapon",mh:"weapon"}[it.slot]||it.slot):""; }
let NAMEIDX=null;
function parseArmory(txt){
  if(!NAMEIDX){ NAMEIDX={}; Object.keys(NAMES).forEach(id=>{ const k=String(NAMES[id][0]).toLowerCase(); (NAMEIDX[k]=NAMEIDX[k]||[]).push(+id); }); }
  if(!Object.keys(NAMEIDX).length) throw new Error(L("la liste des objets n'est pas encore chargée, réessayez dans un instant","the item list is not loaded yet, try again in a moment"));
  const seen=new Set(), slots={}, unk=[]; let n=0;
  String(txt).split(/\r?\n/).forEach(l=>{
    let k=l.trim().toLowerCase(); if(k.length<3) return;
    if(!NAMEIDX[k]&&k.length<90){ const w=k.split(/\s+/); let f=""; for(let n=Math.min(w.length,8);n>=2&&!f;n--) for(let x=0;x+n<=w.length&&!f;x++){ const c=w.slice(x,x+n).join(" "); if(NAMEIDX[c]) f=c; } k=f; }
    if(!k||seen.has(k)||!NAMEIDX[k]) return; seen.add(k);
    const ids=NAMEIDX[k].slice().sort((a,b)=>(tipSlot(b)?1:0)-(tipSlot(a)?1:0)||(GQ[b]?1:0)-(GQ[a]?1:0)), id=ids[0], s=tipSlot(id);
    if(!s){ unk.push(NAMES[id][0]); return; }
    const put=(...ks)=>{ const f=ks.find(x=>!slots[x]); if(f){ slots[f]={id,ench:[]}; n++; } };
    if(s==="ring") put("ring1","ring2"); else if(s==="trinket") put("trinket1","trinket2"); else if(s==="1h") put("weapon","oh"); else put(s);
  });
  if(n<3) throw new Error(L("aucun équipement reconnu dans ce texte. Sur la fiche d'armurerie, faites Ctrl+U, puis Ctrl+A et Ctrl+C, et collez tout ici","no gear recognised in this text. On the armory page press Ctrl+U, then Ctrl+A and Ctrl+C, and paste everything here"));
  return {gear:{name:L("Personnage","Character"),loadedAt:new Date().toISOString(),slots},spec:"",alt:"",label:"",arm:1,unk};
}
function loadAny(txt,fallback){
  const v=String(txt).trim();
  if(ARMORY.test(v)){
    ARMLINK=(/^http/i.test(v)?v:"https://"+v).replace(/^http:/i,"https:").replace(/[?#].*$/,""); IMPMODE="arm"; store.set("ps-impmode","arm"); tab="mine";
    const manual=()=>(fallback&&fallback!==SPEC?setSpec(fallback):Promise.resolve(true)).then(()=>{ MINEMSG=L("Cette page ne peut pas ouvrir le site de Blizzard elle-même. Encore 4 touches : ouvrez la fiche avec le bouton ci-dessus, puis Ctrl+U (code source), Ctrl+A (tout sélectionner), Ctrl+C (copier), et collez ici.","This page cannot open Blizzard's site itself. Four more keys: open the character page with the button above, then Ctrl+U (page source), Ctrl+A (select all), Ctrl+C (copy), and paste here."); render(); return false; });
    /* With a relay (site hosted outside claude.ai) the link alone is enough; otherwise fall back to the copy-and-paste steps. */
    if(!RELAY) return manual();
    setMsg(L("Lecture de la fiche d'armurerie…","Reading the armory page…"));
    return fetch(RELAY+"?url="+encodeURIComponent(ARMLINK)).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>loadWse("",fallback,relayGear(d))).catch(e=>{ if(typeof e==="number"){ tab="mine"; MINEMSG=L("Fiche introuvable : vérifiez le lien (personnage de WoW Forever, fiche publique).","Character page not found: check the link (WoW Forever character, public page)."); render(); return false; } return manual(); });
  }
  if(v.indexOf("characterProfileInitialState")>=0) return loadWse(v,fallback,true);
  if(v[0]==="{") return loadWse(v,fallback);
  let r; try{ r=parseArmory(v); }catch(e){ setMsg(L("Import impossible : ","Import failed: ")+e.message+"."); return Promise.resolve(false); }
  const k=fallback||SPEC; GEARS[k]=hydrate(r.gear); store.set("ps-gear-"+k,r.gear);
  return setSpec(k).then(ok=>{ if(!ok) return false; tab="mine"; MINEMSG=L("Équipement lu sur la fiche d'armurerie : "+Object.keys(r.gear.slots).length+" objets. Vérifiez la liste ci-dessous : les enchantements ne sont pas lus, et la classe reste celle choisie ici.","Gear read from the armory page: "+Object.keys(r.gear.slots).length+" items. Check the list below: enchants are not read, and the class stays the one chosen here.")+(r.unk.length?L(" Objets non placés : "," Items not placed: ")+r.unk.slice(0,4).join(", ")+".":""); render(); window.scrollTo(0,0); return true; });
}
function impFields(home){
  const arm=IMPMODE==="arm";
  return '<div class="seg" role="group" aria-label="'+L("Source de l'équipement","Gear source")+'"><button type="button" data-imp="wse" aria-pressed="'+(!arm)+'">'+L("Export WowSims","WowSims export")+'</button><button type="button" data-imp="arm" aria-pressed="'+arm+'">'+L("Armurerie","Armory")+'</button></div>'
   +(arm&&ARMLINK?'<a class="btn" href="'+esc(ARMLINK)+'" target="_blank" rel="noopener">'+L("Ouvrir la fiche d'armurerie","Open the armory page")+'</a>':"")
   +'<textarea id="wsebox" rows="4" spellcheck="false" autocomplete="off" aria-label="'+(arm?L("Lien ou texte de la fiche d'armurerie","Armory page link or text"):L("Export WowSims","WowSims export"))+'" placeholder="'+(arm?(RELAY?L("Collez le lien de la fiche d'armurerie","Paste the armory page link"):L("Collez le lien de la fiche d'armurerie, puis le code source copié de la fiche","Paste the armory page link, then the page source copied from it")):L("Collez ici le texte donné par /wse export, ou le lien de votre fiche d'armurerie WoW","Paste here the text given by /wse export, or your WoW armory page link"))+'"></textarea>'
   +'<span class="sub">'+(arm&&RELAY?L("Collez le lien de la fiche d'armurerie (worldofwarcraft.blizzard.com/…/forever/…/armory/character/…) et cliquez sur le bouton : l'équipement se charge tout seul. La fiche peut être dans n'importe quelle langue.","Paste the armory page link (worldofwarcraft.blizzard.com/…/forever/…/armory/character/…) and click the button: the gear loads by itself. The page can be in any language."):arm?L("<b>1.</b> Collez le lien de la fiche (worldofwarcraft.blizzard.com/…/forever/…/armory/character/…) et validez. <b>2.</b> Ouvrez la fiche avec le bouton qui apparaît. <b>3.</b> Sur la fiche : <b>Ctrl+U</b> (affiche le code source), <b>Ctrl+A</b>, <b>Ctrl+C</b>. <b>4.</b> Collez ici et validez. La fiche peut être dans n'importe quelle langue. La classe, la spécialisation, les objets et les enchantements sont lus. Un site hébergé ici n'a pas le droit d'ouvrir celui de Blizzard à votre place, d'où le copier-coller.","<b>1.</b> Paste the character page link (worldofwarcraft.blizzard.com/…/forever/…/armory/character/…) and confirm. <b>2.</b> Open the page with the button that appears. <b>3.</b> On that page: <b>Ctrl+U</b> (shows the page source), <b>Ctrl+A</b>, <b>Ctrl+C</b>. <b>4.</b> Paste here and confirm. The page can be in any language. Class, spec, items and enchants are read. A site hosted here is not allowed to open Blizzard's for you, hence the copy and paste."):L("En jeu, avec l'addon WowSims Exporter : tapez <b>/wse export</b>, copiez le texte et collez-le ici. La classe et la spécialisation sont lues dans l'export. <b>Vous pouvez aussi coller le lien de votre fiche d'armurerie WoW</b> (worldofwarcraft.blizzard.com/…/armory/character/…).","In game, with the WowSims Exporter addon: type <b>/wse export</b>, copy the text and paste it here. Class and spec are read from the export. <b>You can also paste your WoW armory page link</b> (worldofwarcraft.blizzard.com/…/armory/character/…)."))+(RELAY?L(" Le lien d'armurerie passe par un relais qui lit la fiche publique chez Blizzard."," The armory link goes through a relay that reads the public page at Blizzard."):"")+(home?L(" Facultatif : sans équipement, vous obtenez seulement les listes d'objets."," Optional: without gear, you only get the item lists."):L(" L'équipement chargé reste dans ce navigateur."," The loaded gear stays in this browser."))+'</span>';
}
function importBox(){
  return '<div class="panel linkbox"><span class="eyebrow">'+L("Mon équipement actuel : export WowSims ou lien d'armurerie","My current gear: WowSims export or armory link")+'</span>'+impFields(false)
   +'<div class="linkrow"><button type="button" class="btn primary" id="loadwse">'+(GEAR?L("Remplacer mon équipement","Replace my gear"):L("Charger mon équipement","Load my gear"))+'</button>'+(GEAR?'<button type="button" class="btn" id="clearwse">'+L("Effacer cet équipement","Clear this gear")+'</button>':"")+'</div>'
   +'<span class="sub" id="minemsg" role="status">'+esc(MINEMSG)+'</span></div>';
}
function viewMine(){
  let h='<div class="sechead"><h2>'+L("Mon équipement","My gear")+'</h2><p class="lede">'+L("Collez l'export de l'addon WowSims Exporter. La classe et la spécialisation sont lues dans l'export, et chaque spécialisation garde son propre équipement.","Paste the export from the WowSims Exporter addon. Class and spec are read from the export, and each spec keeps its own gear.")+'</p></div>'+importBox();
  if(!GEAR||!GEAR.slots){ h+='<div class="panel"><p class="sub">'+L("Aucun équipement chargé pour cette spécialisation.","No gear loaded for this spec.")+'</p></div>'; return h; }
  const S=GEAR.slots, when=GEAR.loadedAt?new Date(GEAR.loadedAt).toLocaleString(LOCALE,{dateStyle:"long",timeStyle:"short"}):"";
  const known=Object.keys(S).filter(k=>BYID[S[k].id]);
  h+='<div class="sechead"><p class="sub"><b>'+esc(GEAR.name||L("Personnage","Character"))+'</b>'+L(" · chargé le "," · loaded on ")+esc(when)+' · '+L(known.length+" pièces sur "+Object.keys(S).length+" figurent dans les guides",known.length+" of "+Object.keys(S).length+" pieces are in the guides")+'</p><button type="button" class="btn" id="tickmine">'+L("Cocher ces "+known.length+" pièces comme possédées","Tick these "+known.length+" pieces as owned")+'</button></div>';
  h+=gearSummary();
  const mi=(k,cls)=>{
    const g=S[k]; const slot=mySlot(k), lab=MYLAB[k]||SLOTS[slot];
    if(!g) return '<div class="pi'+(cls?" "+cls:"")+'"><span class="ic"></span><div class="tx"><span class="slotlab">'+esc(lab)+'</span><span class="sub">'+L("Emplacement vide","Empty slot")+'</span></div></div>';
    const it=BYID[g.id], q=g.q||1, ik=iconKey(g.id,it&&it.ic), bg=ICONS[ik]?' style="background-image:url('+ICONS[ik]+')"':"";
    const url="https://www.wowhead.com/forever/item="+encodeURIComponent(g.id);
    const up=bestMissing(it?it.slot:slot), better=up&&(!it||!it.pre||up.pre<it.pre);
    return '<div class="pi'+(cls?" "+cls:"")+'">'
     +'<a class="ic q'+q+'" data-gtip="'+esc(k)+'" href="'+url+'" target="_blank" rel="noopener" aria-label="'+L("Fiche Wowhead de ","Wowhead page for ")+esc(g.nameEn)+'"'+bg+'></a>'
     +'<div class="tx"><span class="slotlab">'+esc(lab)+'</span>'
     +'<a class="nm q'+q+'" data-gtip="'+esc(k)+'" href="'+url+'" target="_blank" rel="noopener">'+esc(g.nameEn)+'</a>'
     +(g.nameFr&&g.nameFr!==g.nameEn?'<span class="sub">'+esc(g.nameFr)+'</span>':"")
     +'<span class="sub">'+(it?posHtml(it):'<span class="pos2">'+L("Hors classement des guides","Not ranked by the guides")+'</span>')+'</span>'
     +(g.ench&&g.ench.length?'<span class="ench">'+esc(g.ench.join(" · "))+'</span>':(ENCH[slot]?'<span class="st no">'+L("Pas d'enchantement — conseillé : ","No enchant — suggested: ")+esc(ENCH[slot])+'</span>':""))
     +(mineUp(k,g)||(better?'<span class="sub">'+L("Mieux avant raid : ","Better pre-raid: ")+'<b>'+esc(up.n)+'</b> · '+esc(LOC[up.loc].n)+'</span>':""))
     +'</div></div>';
  };
  h+='<div class="pd"><div class="pdcol">'+["head","neck","shoulders","back","chest","wrist"].map(k=>mi(k)).join("")+'</div>'
    +'<div class="pdcol r">'+["hands","waist","legs","feet","ring1","ring2","trinket1","trinket2"].map(k=>mi(k)).join("")+'</div>'
    +'<div class="pdbot">'+mi("weapon","rev")+(S.oh?mi("oh"):"")+mi("wand")+'</div></div>';
  return h;
}
/* ---- Mon plan de jeu : ordre des donjons d'après l'équipement réellement porté ---- */
const NPRE={}; Object.keys(SLOTS).forEach(s=>NPRE[s]=BYSLOT[s].filter(i=>i.pre).length||1);
function planStart(){
  const st={}, held=new Set(); Object.keys(SLOTS).forEach(s=>st[s]=[]);
  Object.keys(GEAR.slots).forEach(k=>{ const g=GEAR.slots[k], it=BYID[g.id], s=it?it.slot:mySlot(k); if(!st[s])return; if(it)held.add(it.key); st[s].push({r:it?(it.pre||0.5):Infinity,n:g.nameEn}); });
  const two=st.mh.length||st.oh.length; const skip=two?["staff"]:["mh","oh"];
  const slots=Object.keys(SLOTS).filter(s=>!skip.includes(s));
  slots.forEach(s=>{ const c=CAP[s]||1; while(st[s].length<c) st[s].push({r:Infinity,n:null}); });
  return {st,held,slots};
}
function planRun(k,P){
  const ups=[]; let gain=0;
  P.slots.forEach(s=>{
    const arr=P.st[s].slice();
    ITEMS.filter(i=>i.loc===k&&i.slot===s&&i.pre&&!P.held.has(i.key)).sort((a,b)=>a.pre-b.pre).forEach(c=>{
      let w=0; arr.forEach((o,x)=>{ if(o.r>arr[w].r) w=x; });
      if(c.pre<arr[w].r){ const old=arr[w]; ups.push({i:c,old,x:w}); gain+=((old.r===Infinity?NPRE[s]+1:old.r)-c.pre)/NPRE[s]; arr[w]={r:c.pre,n:c.n}; }
    });
  });
  return {k,ups,gain};
}
function planSteps(){
  const P=planStart(), steps=[]; const djs=Object.keys(LOC).filter(k=>LOC[k].k==="dj");
  for(let n=0;n<10;n++){
    const best=djs.map(k=>planRun(k,P)).sort((a,b)=>b.gain-a.gain||b.ups.length-a.ups.length)[0];
    if(!best||best.gain<=0) break;
    best.ups.forEach(u=>{ P.st[u.i.slot][u.x]={r:u.i.pre,n:u.i.n}; P.held.add(u.i.key); });
    steps.push(best);
  }
  return steps;
}
function upRow(u){
  const i=u.i, q=(TIPS[i.id]||{}).q||3;
  const url=i.id?"https://www.wowhead.com/forever/item="+i.id:"https://www.wowhead.com/forever/search?q="+encodeURIComponent(i.n);
  const bg=ICONS[i.ic]?' style="background-image:url('+ICONS[i.ic]+')"':"";
  const rep=u.e
    ? '<span>'+(u.e.olds.length?esc(u.e.olds.map(o=>o.n).join(" + ")):L("Emplacement vide","Empty slot"))+'</span><span class="sub gp"><b>'+fmtPts(u.e.gain)+' pts</b>'+(u.e.note?" ("+esc(u.e.note)+")":"")+(u.e.est?L(" · estimé"," · estimated"):"")+'</span>'
    : '<span>'+(u.old.n?esc(u.old.n):L("Emplacement vide","Empty slot"))+'</span><span class="sub">'+(u.old.n?(u.old.r===Infinity?L("Hors classement des guides","Not ranked by the guides"):"#"+u.old.r+L(" pré-raid"," pre-raid")):"")+'</span>';
  return '<div class="up"><a class="ic q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener" aria-label="'+L("Fiche Wowhead de ","Wowhead page for ")+esc(i.n)+'"'+bg+'></a>'
   +'<div class="upc"><span class="eyebrow">'+esc(SLOTS[i.slot])+'</span><a class="nm q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener">'+esc(i.n)+'</a><span class="sub">'+posHtml(i)+'</span><span class="sub">'+esc(i.who)+'</span>'+extraHtml(i)+'</div>'
   +'<div class="upc">'+statLines(i)+'</div>'
   +'<div class="upc"><span class="eyebrow">'+L("Remplace","Replaces")+'</span>'+rep+'</div></div>';
}
function viewPlan(){
  let h='<div class="sechead"><h2>'+L("Mon plan de jeu","My game plan")+'</h2><p class="lede">'+L("Ordre des donjons calculé à partir de l'équipement chargé dans l'onglet 1. Pour chaque donjon, seules comptent les pièces mieux classées (rang pré-raid) que celle que vous portez. Chaque étape suppose que vous avez obtenu les pièces de la précédente : les butins étant aléatoires, lisez-le comme un ordre de priorité.","Dungeon order computed from the gear loaded in the “My gear” tab. For each dungeon, only pieces ranked higher (pre-raid rank) than the one you wear count. Each step assumes you got the pieces from the previous one: loot is random, so read it as a priority order.")+'</p></div>';
  if(!GEAR||!GEAR.slots) return h+'<div class="panel"><p class="sub">'+(GEARSTATE==="loading"?L("Lecture de l'équipement enregistré…","Reading saved gear…"):L("Aucun équipement chargé : le plan se calcule à partir de l'onglet « 1. Équipement ».","No gear loaded: the plan is computed from the “My gear” tab."))+'</p></div>';
  const byScore=!!WCUR, steps=byScore?planStepsScore():planSteps();
  if(byScore) h+='<div class="panel"><p class="sub">'+L("Comparaison par les stats : chaque pièce est notée avec les scores de l'addon GearQuest pour votre spécialisation et comparée à celle que vous portez, même si elle n'est dans aucun guide. Une pièce qui casserait un bonus de set actif n'est jamais proposée. Les objets sans score ne sont pas comptés.","Stat comparison: each piece is scored with the GearQuest addon scores for your spec and compared to the one you wear, even if it is in no guide. A piece that would break an active set bonus is never suggested. Items with no score are not counted.")+'</p></div>';
  if(!steps.length) return h+'<div class="panel"><p class="sub">'+L("Aucun donjon ne propose de pièce mieux classée que votre équipement actuel. La suite se joue en raid ou via les métiers.","No dungeon offers a piece ranked higher than your current gear. The next steps are in raids or through professions.")+'</p></div>';
  const card=(s,n)=>{ const sl=new Set(s.ups.map(u=>u.i.slot)).size;
    return '<article class="loc'+(n===0?" best":"")+'"><div class="lochead"><div class="locrow"><h3><span class="stepn">'+(n+1)+'</span>'+esc(LOC[s.k].n)+'</h3><span class="count">'+s.ups.length+' <small>'+L("pièce"+(s.ups.length>1?"s":"")+" à prendre · "+sl+" emplacement"+(sl>1?"s":"")+" amélioré"+(sl>1?"s":""),"piece"+(s.ups.length>1?"s":"")+" to get · "+sl+" slot"+(sl>1?"s":"")+" improved")+(byScore?L(" · gain total "," · total gain ")+fmtPts(s.sum)+' pts':"")+'</small></span></div>'
      +(n===0?'<span class="locnote">'+L("À faire en premier : c'est le donjon qui fait le plus progresser votre équipement actuel.","Do this first: this dungeon improves your current gear the most.")+'</span>':"")+'</div>'
      +(byScore?s.ups.slice().sort((a,b)=>b.e.gain-a.e.gain):s.ups.slice().sort((a,b)=>a.i.pre-b.i.pre)).map(upRow).join("")+'</article>'; };
  h+='<div class="cards wide game">'+card(steps[0],0)+'</div>';
  if(steps.length>1) h+='<div class="sechead"><h2>'+L("Ensuite","Next")+'</h2></div><div class="cards wide game">'+steps.slice(1).map((s,x)=>card(s,x+1)).join("")+'</div>';
  return h;
}
function statLines(i){
  const t=TIPS[i.id]; let h="";
  if(t) t.t.split("\n").forEach(l=>{ if(/^[+\-]\d/.test(l)) h+='<span class="st">'+esc(l)+'</span>'; else if(/^(Equip|Use|Chance on hit)\s*:/.test(l)) h+='<span class="st eq">'+esc(l)+'</span>'; });
  if(!h&&i.stats) h='<span class="st">'+esc(i.stats)+'</span>';
  if(i.note) h+='<span class="st no">'+esc(i.note)+'</span>';
  return h;
}
function altRow(i,opt){
  const u=useful(i), done=has(i)||!u, q=(TIPS[i.id]||{}).q||3, slotCol=opt&&opt.slot===true;
  const url=i.id?"https://www.wowhead.com/forever/item="+i.id:"https://www.wowhead.com/forever/search?q="+encodeURIComponent(i.n);
  const bg=ICONS[i.ic]?' style="background-image:url('+ICONS[i.ic]+')"':"";
  return '<div class="alt'+(done?" done":"")+(inTarget(i)?" target":"")+'">'
   +'<input type="checkbox" id="a-'+esc(i.key).replace(/[^a-zA-Z0-9]/g,"_")+'" data-key="'+esc(i.key)+'"'+(has(i)?" checked":"")+' aria-label="'+L("Je possède ","I own ")+esc(i.n)+'">'
   +'<a class="ic q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener" aria-label="'+L("Fiche Wowhead de ","Wowhead page for ")+esc(i.n)+'"'+bg+'></a>'
   +'<div class="tx"><a class="nm q'+q+'" data-tip="'+esc(i.key)+'" href="'+url+'" target="_blank" rel="noopener">'+esc(i.n)+'</a><span class="sub">'+posHtml(i)+'</span><span class="bd">'+badges(i)+'</span></div>'
   +'<div class="tx stats">'+statLines(i)+'</div>'
   +'<div class="tx"><span class="sub"><b>'+esc(slotCol?SLOTS[i.slot]:LOC[i.loc].n)+'</b></span><span class="sub">'+(slotCol&&!opt.who?"":(opt&&opt.boss?L("Boss : ","Boss: ")+'<b>'+esc(i.who)+'</b>':esc(i.who)))+(!has(i)&&!u?(slotCol&&!opt.who?"":" · ")+'<i>'+L("vous avez déjà mieux","you already have better")+'</i>':"")+'</span>'+gainHtml(i)+extraHtml(i)+'</div>'
   +'</div>';
}
function viewSlots(){
  let h='<div class="sechead"><h2>'+L("Alternatives par emplacement","Alternatives by slot")+'</h2><p class="lede">'+L("Tous les objets recensés hors drops de raid (Hyjal Summit, Onyxia's Lair, The Barrow Deeps), du meilleur au moins bon, avec leurs stats et l'endroit où les obtenir. Le rang pré-raid suit le classement par simulation de Wowhead. Les objets sans note Wowhead, cités seulement par Icy Veins, viennent ensuite dans l'ordre d'Icy Veins : leur rang exact entre eux est indicatif.","All listed items outside raid drops (Hyjal Summit, Onyxia's Lair, The Barrow Deeps), from best to worst, with their stats and where to get them. The pre-raid rank follows Wowhead's simulation ranking. Items with no Wowhead rating, listed only by Icy Veins, come next in Icy Veins order: their exact rank among themselves is indicative.")+'</p></div><div class="cards wide game">';
  Object.keys(SLOTS).forEach(s=>{ const l=BYSLOT[s].filter(i=>LOC[i.loc].k!=="raid"); if(!l.length)return; h+='<article class="loc"><div class="lochead"><div class="locrow"><h3>'+SLOTS[s]+'</h3><span class="count"><small>'+l.length+L(" objets"," items")+'</small></span></div>'+(ENCH[s]?'<span class="ench">'+L("Enchantement : ","Enchant: ")+esc(ENCH[s])+'</span>':"")+'</div><div class="items">'+l.map(altRow).join("")+'</div></article>'; });
  return h+'</div>';
}
function render(){
  tipEl.hidden=true;
  computeReco();
  WCUR=GEAR&&GEAR.slots&&hasScores()?wornState():null; WORN=new Set(GEAR&&GEAR.slots?Object.values(GEAR.slots).map(g=>g.id):[]);
  const its=setItems(), got=its.filter(has).length;
  document.getElementById("prog").innerHTML=got+' <small>/ '+its.length+L(" pièces"," pieces")+'</small>';
  document.getElementById("progbar").style.width=(its.length?Math.round(100*got/its.length):0)+"%";
  document.getElementById("setdesc").textContent=(SETS.find(s=>s.k===target)||{d:""}).d;
  const b=ranked(target.startsWith("raid")?"raid":"dj")[0];
  document.getElementById("bestrun").textContent=b&&b.score>0?LOC[b.k].n:L("Plus rien à prendre","Nothing left to get");
  document.getElementById("bestsub").textContent=b&&b.score>0?L(b.us.length+" pièce"+(b.us.length>1?"s":"")+" utile"+(b.us.length>1?"s":""),b.us.length+" useful piece"+(b.us.length>1?"s":""))+(b.tg?L(", dont "+b.tg+" de la liste cible",", "+b.tg+" from the target list"):""):"";
  document.documentElement.dataset.tab=tab;
  document.getElementById("tabs").innerHTML=TABS.map(t=>'<button type="button" role="tab" id="tab-'+t[0]+'" data-tab="'+t[0]+'" aria-selected="'+(tab===t[0])+'">'+t[1]+'</button>').join("");
  document.getElementById("view").innerHTML=({stuff:viewStuff,mine:viewMine,plan:viewPlan,farm:viewFarm,other:viewOther,slots:viewSlots}[tab]||viewHome)();
}
function viewHome(){
  const cur=HOMECLS||CLS, C=CLASSES.find(c=>c.k===cur)||CLASSES[0];
  return '<div class="home"><div class="sechead"><h2>'+L("Bienvenue","Welcome")+'</h2><p class="lede">'+L("Deux réponses, et toutes les pages s'adaptent à votre personnage.","Two answers, and every page adapts to your character.")+'</p></div>'
   +'<div class="panel homestep"><span class="stepn">1</span><div class="upc"><label class="eyebrow" for="homecls">'+L("Votre classe","Your class")+'</label><select id="homecls">'+CLASSES.map(c=>'<option value="'+c.k+'"'+(c.k===C.k?" selected":"")+'>'+esc(c.n)+'</option>').join("")+'</select>'
   +'<label class="eyebrow" for="homespec">'+L("Votre spécialisation","Your spec")+'</label><select id="homespec">'+C.specs.map(s=>'<option value="'+s[0]+'"'+(s[0]===SPEC?" selected":"")+'>'+esc(s[1])+'</option>').join("")+'</select></div></div>'
   +'<div class="panel homestep"><span class="stepn">2</span><div class="upc"><span class="eyebrow">'+L("Mon équipement actuel : export WowSims ou lien d'armurerie (facultatif)","My current gear: WowSims export or armory link (optional)")+'</span>'+impFields(true)+'</div></div>'
   +'<div class="panel homestep"><span class="stepn">3</span><div class="upc"><button type="button" class="btn primary" id="calc">'+L("Calculer","Calculate")+'</button><span class="sub" id="minemsg" role="status">'+esc(MINEMSG)+'</span></div></div></div>';
}
const sel=document.getElementById("setsel");
sel.innerHTML=SETS.map(s=>'<option value="'+s.k+'">'+esc(s.n)+'</option>').join(""); sel.value=target;
sel.addEventListener("change",()=>{target=sel.value;store.set(setKey(),target);render()});
document.getElementById("tabs").addEventListener("click",e=>{const b=e.target.closest("button[data-tab]"); if(!b)return; tab=b.dataset.tab; store.set("wf-lock-tab",tab); render(); document.getElementById("tab-"+tab).focus()});
document.getElementById("view").addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.key; if(!k)return; e.target.checked?owned.add(k):owned.delete(k); store.set(ownKey(),[...owned]); const y=window.scrollY; render(); window.scrollTo(0,y)});
let armed=false; const rb=document.getElementById("reset");
rb.addEventListener("click",()=>{ if(!armed){armed=true;rb.textContent=L("Confirmer : tout décocher","Confirm: uncheck all");setTimeout(()=>{armed=false;rb.textContent=L("Tout décocher","Uncheck all")},4000);return} owned=new Set();store.set(ownKey(),[]);armed=false;rb.textContent=L("Tout décocher","Uncheck all");render()});
let TIPS={}; const BYKEY={}; ITEMS.forEach(i=>BYKEY[i.key]=i);
const tipEl=document.createElement("div"); tipEl.className="tip"; tipEl.hidden=true; tipEl.setAttribute("role","tooltip"); document.body.appendChild(tipEl);
function tipHtml(i){
  const t=TIPS[i.id]; let h='<span class="tn q'+(t?t.q:3)+'">'+esc(i.n)+'</span>';
  if(t) t.t.split("\n").forEach(l=>{
    if(l.includes("\t")){const p=l.split("\t");h+='<span class="two"><span>'+esc(p[0])+'</span><span>'+esc(p[1])+'</span></span>';return}
    const c=/^(Equip|Use|Chance on hit|\(\d\) Set)\s*:/.test(l)?"gr":/^(Item Level|Requires|Dropped by|Drop Chance|Classes)/.test(l)?"mu":/^(<Random|Unique)/.test(l)?"ye":"";
    h+='<span'+(c?' class="'+c+'"':"")+'>'+esc(l)+'</span>';
  });
  else if(i.stats) h+='<span class="gr">'+esc(i.stats)+'</span>';
  if(i.note) h+='<span class="ye">'+esc(i.note)+'</span>';
  if(i.id&&PRICES.p[i.id]) h+='<span class="mu">'+L("Hôtel des ventes : ","Auction House: ")+gold(PRICES.p[i.id])+L(" (scan du "," (scan of ")+esc(dfmt(PRICES.date))+')</span>';
  return h+'<span class="src">'+esc(LOC[i.loc].n)+' · '+esc(i.who)+'</span>';
}
function gearTipHtml(k){
  const g=GEAR&&GEAR.slots&&GEAR.slots[k]; if(!g)return "";
  let h='<span class="tn q'+(g.q||1)+'">'+esc(g.nameEn)+'</span>';
  String((TIPS[g.id]||{}).t||"").split("\n").forEach(l=>{ if(!l)return;
    if(l.includes("\t")){const p=l.split("\t");h+='<span class="two"><span>'+esc(p[0])+'</span><span>'+esc(p[1])+'</span></span>';return}
    const c=/^(Equip|Use|Chance on hit|\(\d\) Set)\s*:/.test(l)?"gr":/^(Item Level|Requires|Dropped by|Drop Chance|Classes)/.test(l)?"mu":/^(<Random|Unique)/.test(l)?"ye":"";
    h+='<span'+(c?' class="'+c+'"':"")+'>'+esc(l)+'</span>';
  });
  if(g.ench&&g.ench.length) h+='<span class="gr">'+esc(g.ench.join(" · "))+'</span>';
  return h;
}
function showTip(a){
  let html="";
  if(a.dataset.gtip) html=gearTipHtml(a.dataset.gtip); else { const i=BYKEY[a.dataset.tip]; if(i) html=tipHtml(i); }
  if(!html)return; tipEl.innerHTML=html; tipEl.hidden=false; TIPA=a; TIPR=a.getBoundingClientRect();
  const r=a.getBoundingClientRect(), w=tipEl.offsetWidth, hh=tipEl.offsetHeight, vw=document.documentElement.clientWidth, vh=window.innerHeight;
  let x=r.right+10; if(x+w>vw-12) x=r.left-w-10; if(x<12) x=Math.max(12,Math.min(r.left,vw-w-12));
  let y=r.top; if(x<r.right&&x+w>r.left) y=r.bottom+8; if(y+hh>vh-12) y=Math.max(12,vh-hh-12);
  tipEl.style.transform="translate("+Math.round(x)+"px,"+Math.round(y)+"px)";
}
const hideTip=()=>{tipEl.hidden=true};
const tipTarget=e=>e.target.closest&&e.target.closest("[data-tip],[data-gtip]");
document.addEventListener("mouseover",e=>{const a=tipTarget(e); if(a)showTip(a)});
document.addEventListener("mouseout",e=>{ const a=tipTarget(e); if(a&&!(e.relatedTarget&&a.contains(e.relatedTarget))) hideTip(); });
document.addEventListener("focusin",e=>{const a=tipTarget(e); if(a&&a.matches(":focus-visible"))showTip(a)});
document.addEventListener("focusout",hideTip);
window.addEventListener("scroll",hideTip,{passive:true,capture:true});
/* L'info-bulle se ferme dès que le pointeur n'est plus sur un objet, même si l'objet survolé a été redessiné entre-temps. */
document.addEventListener("mousemove",e=>{ const a=tipTarget(e); if(!tipEl.hidden&&!a) hideTip(); else if(tipEl.hidden&&a) showTip(a); },{passive:true});
document.documentElement.addEventListener("mouseleave",hideTip);
document.addEventListener("pointerdown",e=>{ if(!tipTarget(e)) hideTip(); },{passive:true});
document.addEventListener("keydown",e=>{ if(e.key==="Escape") hideTip(); });
window.addEventListener("blur",hideTip);
/* La page peut défiler dans son cadre sans émettre « scroll » ni « mousemove » : on ferme aussi à la molette, au toucher, et dès que l'objet n'est plus survolé ou a bougé. */
["wheel","touchmove","touchstart"].forEach(t=>window.addEventListener(t,hideTip,{passive:true,capture:true}));
let TIPA=null, TIPR=null;
setInterval(()=>{ if(tipEl.hidden||!TIPA) return; const r=TIPA.getBoundingClientRect(); if(!TIPA.isConnected||!(TIPA.matches(":hover")||(TIPA===document.activeElement&&TIPA.matches(":focus-visible")&&document.hasFocus()))||Math.abs(r.top-TIPR.top)>1||Math.abs(r.left-TIPR.left)>1) hideTip(); },200);
/* Base de l'artefact et lien vers la conversation Claude : la page fonctionne sans, et s'enrichit quand ils répondent. */
let DB=null, ROOM=null, NODB=false;
const typing=()=>{ const e=document.getElementById("wsebox"); return !!e&&(document.activeElement===e||e.value.trim()!==""); };
const renderMine=()=>{ if((tab==="mine"||tab==="plan"||tab==="home")&&!typing()) render(); };
function setMsg(m){ MINEMSG=m; const e=document.getElementById("minemsg"); if(e) e.textContent=m; }
/* ---- Changement de classe / spécialisation ---- */
const BASELAB={...SLOTS};
const AFF={raw:RAW,sets:SETS.slice(),ench:{...ENCH},setName:"Set Demonheart",src:document.getElementById("srcp").innerHTML,
  raidLede:"Plus gros gains sur le pré-raid réaliste selon Wowhead : Soulrip Staff (+41 SP), Key to the Kingdom (+29), Leggings of Overwhelming Power et Shriekstep Slippers (+27 chacun). 1 SP vaut environ 0,08 % de DPS.",
  raidNote:"Icy Veins n'a pas encore publié de liste raid. Variante : Demonheart Spaulders + Demonheart Gloves (bonus 2 pièces, +1 % toucher) à la place de Deepburn Mantle et Gloves of Distant Self, environ 1,3 % derrière. À porter en attendant ces deux drops. Avec une arme à une main : Eventide Blade + Ancient Cornerstone Grimoire, environ 3 % derrière le Soulrip Staff."};
DATA=AFF;
const LOCNOTE0={ST:LOC.ST.note,WORLD:LOC.WORLD.note,TAIL:LOC.TAIL.note};
const clr=o=>Object.keys(o).forEach(k=>delete o[k]);
function build(d){
  Object.keys(d.loc||{}).forEach(k=>{ const Lo=d.loc[k]; if(!LOC[k]&&Lo&&typeof Lo.n==="string"&&(Lo.k==="dj"||Lo.k==="raid"||KINDS.some(x=>x[0]===Lo.k))) LOC[k]={n:tr(Lo.n),k:Lo.k,note:typeof Lo.note==="string"?tr(Lo.note):""}; });
  clr(ENCH); Object.assign(ENCH,d.ench||{}); Object.keys(ENCH).forEach(k=>ENCH[k]=tr(ENCH[k])); GQ=SCORES[SPEC]||{};
  SETS.length=0; SETS.push({k:"reco",n:L("Pré-BiS recommandé","Recommended pre-raid BiS"),d:L("Une seule liste avant raid : pour chaque emplacement, la pièce retenue par le plus de guides ; à égalité, le score de stats départage.","A single pre-raid list: for each slot, the piece picked by the most guides; on a tie, the stat score decides.")}); (d.sets||[]).forEach(s=>SETS.push({...s,n:tr(s.n),d:tr(s.d)}));
  ITEMS.length=0; clr(BYSLOT); Object.keys(SLOTS).forEach(s=>BYSLOT[s]=[]);
  (d.raw||[]).forEach(r=>{ if(!BYSLOT[r[0]]||!LOC[r[6]])return; const i={slot:r[0],n:String(r[1]),id:+r[2]||0,ic:r[3]||"",rank:RANKPT[r[4]]?r[4]:"",tags:r[5]?String(r[5]).split(" "):[],loc:r[6],who:tr(String(r[7]||"")),stats:tr(r[8]||""),note:tr(r[9]||""),ext:!!r[10],key:r[0]+"|"+r[1]}; ITEMS.push(i); BYSLOT[i.slot].push(i); i.pos=BYSLOT[i.slot].length; });
  Object.values(BYSLOT).forEach(l=>{let n=0; l.forEach(i=>{ if(!isRaid(i)) i.pre=++n; })});
  clr(BYID); ITEMS.forEach(i=>{ if(i.id&&!BYID[i.id]) BYID[i.id]=i; });
  clr(NPRE); Object.keys(SLOTS).forEach(s=>NPRE[s]=BYSLOT[s].filter(i=>i.pre).length||1);
  clr(BYKEY); ITEMS.forEach(i=>BYKEY[i.key]=i);
}
function srcHtml(d){
  if(d.src) return tr(d.src); const s=d.sources||{}; const one=(o,n)=>o&&/^https:\/\//.test(o.url||"")?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">'+n+'</a>'+(o.author||o.updated?' ('+esc([o.author,o.updated?L("mis à jour le ","updated ")+dfmt(o.updated):""].filter(Boolean).join(", "))+')':""):"";
  return L("Sources : ","Sources: ")+[one(s.iv,"Icy Veins"),one(s.wh,"Wowhead"),one(s.ts,"Timesaver")].filter(Boolean).join(", ")+"."+(SCORES[SPEC]?L(" Scores et rangs : addon GearQuest Forever."," Scores and ranks: GearQuest Forever addon."):"")+(d.gaps?'<details><summary>'+L("Limites de cette liste","Limits of this list")+'</summary>'+esc(tr(d.gaps))+'</details>':"");
}
function applySpec(k,d){
  const [C,sn]=SPECNAME[k]; SPEC=k; CLS=C.k; DATA=d; store.set("wf-spec",k);
  Object.assign(SLOTS,BASELAB,C.labels);
  ["ST","WORLD","TAIL"].forEach(x=>LOC[x].note=CLS==="lock"?LOCNOTE0[x]:"");
  build(d);
  owned=new Set(store.get(ownKey(),[]));
  target="reco";
  sel.innerHTML=SETS.map(s=>'<option value="'+esc(s.k)+'">'+esc(s.n)+'</option>').join(""); sel.value=target;
  GEAR=hydrate(GEARS[k]||null); GEARSTATE=GEAR?"ok":"empty"; MINEMSG="";
  document.getElementById("h1").textContent=L(C.n+" "+sn+" — plan de stuff",sn+" "+C.n+" — gear plan");
  document.getElementById("picklab").textContent=C.n+" · "+sn;
  document.getElementById("pickdot").style.setProperty("--cc",C.c);
  document.getElementById("srcp").innerHTML=srcHtml(d);
  document.getElementById("pickmenu").innerHTML=CLASSES.map(c=>'<span class="cls"><span class="dot" style="--cc:'+c.c+'"></span>'+esc(c.n)+'</span>'+c.specs.map(s=>'<button type="button" data-spec="'+s[0]+'" aria-current="'+(s[0]===k)+'">'+esc(s[1])+'</button>').join("")).join("");
  render();
}
function setSpec(k){
  const msg=document.getElementById("pickmsg"); msg.textContent="";
  if(!SPECNAME[k]) k="lock-aff";
  msg.textContent=L("Chargement de la liste…","Loading the list…");
  return fetch("spec-"+k+".json").then(r=>r.ok?r.json():Promise.reject()).then(d=>{ if(!d||!Array.isArray(d.raw)||!d.raw.length) throw 0; msg.textContent=""; applySpec(k,d); return true; })
    .catch(()=>{ if(k==="lock-aff"){ msg.textContent=""; applySpec(k,AFF); return true; } msg.textContent=L("La liste "+SPECNAME[k][0].n+" "+SPECNAME[k][1]+" n'est pas encore disponible.","The "+specLabel(k)+" list is not available yet."); return false; });
}
function calculer(){
  const k=document.getElementById("homespec").value, v=document.getElementById("wsebox").value.trim();
  if(!SPECNAME[k]) return;
  HOMECLS=""; setMsg(L("Calcul en cours…","Calculating…"));
  if(v){ loadAny(v,k); return; }
  setSpec(k).then(ok=>{ if(!ok){ setMsg(L("Cette liste n'est pas encore disponible.","This list is not available yet.")); return; } tab="stuff"; render(); window.scrollTo(0,0); });
}
document.getElementById("view").addEventListener("change",e=>{ if(e.target.id==="homecls"){ HOMECLS=e.target.value; const keep=(document.getElementById("wsebox")||{}).value||""; render(); const b=document.getElementById("wsebox"); if(b) b.value=keep; const s=document.getElementById("homecls"); if(s) s.focus(); } });
document.getElementById("pickmenu").addEventListener("click",e=>{ const b=e.target.closest("button[data-spec]"); if(!b)return; document.getElementById("picker").open=false; setSpec(b.dataset.spec); });
document.addEventListener("click",e=>{ const p=document.getElementById("picker"); if(p.open&&!p.contains(e.target)) p.open=false; });
document.getElementById("view").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b)return;
  if(b.id==="calc"){ calculer(); }
  else if(b.id==="loadwse"){
    const v=document.getElementById("wsebox").value.trim();
    if(!v){ setMsg(IMPMODE==="arm"?L("Collez d'abord le lien ou le texte de votre fiche d'armurerie.","First paste the link or text of your armory page."):L("Collez d'abord l'export WowSims ou le lien de votre fiche d'armurerie.","First paste the WowSims export or your armory page link.")); return; }
    loadAny(v,SPEC);
  }
  else if(b.id==="clearwse"){ delete GEARS[SPEC]; store.set("ps-gear-"+SPEC,null); GEAR=null; GEARSTATE="empty"; MINEMSG=L("Équipement effacé pour cette spécialisation.","Gear cleared for this spec."); render(); }
  else if(b.id==="tickmine"&&GEAR&&GEAR.slots){
    Object.values(GEAR.slots).forEach(g=>{ const it=BYID[g.id]; if(it) owned.add(it.key); });
    store.set(ownKey(),[...owned]); render(); setMsg(L("Pièces cochées : le classement des donjons en tient compte.","Pieces ticked: the dungeon ranking takes them into account."));
  }
});
Object.keys(SPECNAME).forEach(k=>{ const g=store.get("ps-gear-"+k,null); if(g&&g.slots) GEARS[k]=g; });
/* Lue avant applySpec, qui enregistre la spécialisation affichée. */
const SPEC0=store.get("wf-spec","sham-ele");
let READY=false;
const START=()=>{ READY=true; applySpec("lock-aff",AFF); setSpec(SPECNAME[SPEC0]?SPEC0:"sham-ele"); };
let FSORT=store.get("ps-farmsort","gain");
document.getElementById("view").addEventListener("click",e=>{ const b=e.target.closest("button[data-imp]"); if(!b)return; IMPMODE=b.dataset.imp; store.set("ps-impmode",IMPMODE); const hs=document.getElementById("homespec"), keep=hs&&hs.value; render(); const h2=document.getElementById("homespec"); if(h2&&keep) h2.value=keep; });
document.getElementById("view").addEventListener("click",e=>{ const b=e.target.closest("button[data-fsort]"); if(!b||b.disabled)return; FSORT=b.dataset.fsort; store.set("ps-farmsort",FSORT); render(); });
/* Données communes : chaque fichier enrichit la page quand il arrive, sans effacer un export en cours de saisie. */
const ICONFILES=[1,2,3,4,5,6,7];
/* Icônes des objets portés hors des listes : table objet → icône, et paquets d'images chargés seulement au besoin */
let IDICON={m:{},n:0}; const ICXSEEN=new Set();
function iconKey(id,ic){
  if(ic&&ICONS[ic]) return ic;
  const k=IDICON.m[id]; if(!k) return ic||"";
  if(!ICONS[k]&&IDICON.n&&/^iv\d+$/.test(k)){ const c=(+k.slice(2))%IDICON.n; if(!ICXSEEN.has(c)){ ICXSEEN.add(c); getJson("icx-"+c+".json").then(j=>{ Object.assign(ICONS,j||{}); refresh(); }); } }
  return k;
}
const refresh=()=>{ if(!READY) return; hydrate(GEAR); if(!typing()) render(); };
const getJson=f=>fetch(f).then(r=>r.ok?r.json():{}).catch(()=>({}));
if(LANG==="en") getJson("i18n-en.json").then(j=>{ if(j&&typeof j==="object"&&!Array.isArray(j)) DICT=j; }).catch(()=>{}).then(START); else START();
getJson("tips.json").then(j=>{ TIPS=j||{}; refresh(); });
getJson("items.json").then(j=>{ NAMES=j||{}; Object.values(GEARS).forEach(hydrate); refresh(); });
getJson("scores.json").then(j=>{ SCORES=j||{}; GQ=SCORES[SPEC]||{}; refresh(); });
getJson("fallback.json").then(j=>{ if(j&&j.w) FB=j; refresh(); });
getJson("idicon.json").then(j=>{ if(j&&j.m) IDICON=j; refresh(); });
getJson("prices.json").then(j=>{ if(j&&j.p) PRICES=j; refresh(); });
Promise.all(ICONFILES.map(n=>getJson("icons-"+n+".json"))).then(a=>{ ICONS=Object.assign({},...a); refresh(); });

/* Mode clair ou sombre : suit le thème du lecteur tant qu'il n'a pas choisi */
(function(){
  const R=document.documentElement, b=document.getElementById("modebtn"), mq=matchMedia("(prefers-color-scheme: dark)");
  const auto=()=>R.dataset.theme||(mq.matches?"dark":"light");
  function apply(){ const m=store.get("ps-mode","")||auto(); if(R.dataset.mode!==m) R.dataset.mode=m; b.textContent=m==="dark"?L("Mode clair","Light mode"):L("Mode sombre","Dark mode"); }
  b.addEventListener("click",()=>{ store.set("ps-mode",R.dataset.mode==="dark"?"light":"dark"); apply(); });
  new MutationObserver(apply).observe(R,{attributes:true,attributeFilter:["data-theme"]});
  mq.addEventListener("change",apply); apply();
})();
(function(){
  const b=document.getElementById("langbtn"); if(!b) return;
  b.textContent=LANG==="fr"?"English":"Français"; b.lang=LANG==="fr"?"en":"fr";
  b.addEventListener("click",()=>{ store.set("ps-lang",LANG==="fr"?"en":"fr"); location.reload(); });
})();
