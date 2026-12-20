Dit project is een schoolopdracht voor het opleidingsonderdeel Interactive Design (Howest, Web Development & Design). Het is niet commercieel en niet bedoeld voor publicatie. De rechten op gebruikte beelden, muziek en lettertypes liggen bij hun rechthebbenden.

# Interactive Design, Recap Flow
Voor deze opdracht heb ik een recap story gemaakt voor een health/fitness app, meer gebasseerd op cardio dan andere vormen van sport.

### Animaties
1. Tellers en grote cijfers beginnen traag en versnellen naar hun eindwaarde, zoals de slaapscore die naar 96 klimt, of het aantal stappen dat je hebt gezet. Zo bouw ik spanning op, en het cijfer komt binnen als een onthulling in plaats van gewoon getoond te worden.
2. Overgangen en feedback blijven kort en rustig, zoals de banner die openklapt naar de story. Bij een fout antwoord op een quiz wordt de knop grijs, schudt hij even en hoor je een dalende toon. Zo voelt de flow als één geheel, en de gebruiker krijgt meteen duidelijke feedback zonder dat het juiste antwoord al verklapt wordt.
3. Elementen die verschijnen schuiven licht door, zoals de gebouwen die vanuit het midden opspringen. Dat geeft de recap een speels en energiek gevoel dat past bij een persoonlijk jaaroverzicht.

## Design
1 van mijn inspiraties voor tekst was de logo/titel van de CMF brand, van Nothing. Het idee van een pixelated titel vond ik leuk. Daarna kreeg ik het idee om een beetje alles pixelated te houden. Het idee was eigenlijk om een oude scherm te simuleren die echt niet veel pixels heeft, vandaar dat u ze 1 per 1 kunt zien van dichtbij. Daarnaast werk ik ook met neon-kleuren, zodat ze heel zichtbaar vooruitspringen. Hier is een kleine breakdown van alle scherm, in volgorde:

### 1. Stappen
De teller telt van 0 naar 3.275.875, traag beginnend en steeds sneller (start na 1,7 s, 2,6 s lang). De zinnen schuiven omhoog in. Daarna, een groen gloeiend pad wordt LED per LED getekend van Brussel naar Lissabon, met een witte loper op de kop. De steden lichten op bij vertrek en aankomst.

### 2. Hartslag
"Let's measure your heart" schuift omhoog in. Een rode hartslaglijn trekt 3 keer over het scherm. Na 2,6 s verdwijnt de tekst. Op 3 s springt het roze hart veerkrachtig tevoorschijn en blijft het kloppen (puls van 2,4 s, loop). 89 BPM en de zinnen schuiven omhoog in.

### 3. Landen
De kaart schuift in 9 s van de VS naar Europa. Elk bezocht land kleurt paars op het moment dat een boog erin landt. De teller telt mee tot 7. Ik wou in het begin de design van de planeet maken zoals in de Claude Animations pagina (zie inspiratie), maar dat zou niet echt werken met de huidige pixel design, dus heb ik het geprobeerd een beetje te veranderen terwijl het hetzelfde principe houdt.

### 4. Trappen
De trap wordt trede per trede getekend met een blauwe gloed en het beeld klimt schoksgewijs mee. "607 floors" schuift omhoog in. De drie antwoorden schuiven gestaffeld omhoog in. Juist: de knop veert op. Fout: de knop schudt en wordt grijs. De gebouwen poppen één voor één op, daarna schuift de rij als een LED-lichtkrant. "5 TIMES" schuift op 2,2 s omhoog in.

### 5. Slaapscore
De teller telt van 0 naar 96. Onderaan draait de pixel-aarde met de zon. "Like a baby." schuift erna omhoog in. Zelfde quiz-beweging als 07 (gestaffeld in, juist veert op, fout schudt). De aarde blijft onderaan draaien. "2 pm" en "Not quite the early bird." schuiven omhoog in terwijl de aarde met zon en maan verder draait.

### 6. Einde & recap
De bedankzin schuift omhoog in en verdwijnt na 2,8 s. RECAP schuift op 3,4 s in, daarna de vijf gekleurde rijen één voor één en op 4,8 s de SHARE-knop.

## Code
De code is simpler dan dat het eruitziet. Omdat er veel wordt gewerkt met aparte bollen (de pixels) en dat ze vaak bewegen/verplaatsen, moet er ook altijd nieuwe lijnen worden geschreven voor die bollen. Vandaar dat de html bestand zelf best groot is.

## AI-gebruik
Doorheen de opdracht heb ik gewerkt met Claude. Meestal om mij te helpen met animaties en transitions. Alle ideëen op creatief vlak kwam van mij, inspiraties en brainstormen. De executie zelf heb ik dan aan Claude gevraagd om te maken, wel met een stappenplan en instructies. Ik werk met heel veel kleine aparte bolletjes doorheen het project (de 'pixels'), en het zou mij wekenlang duren om het te animeren zoals Claude het deed. Af en toe zette ik placeholder shapes om aan Claude te zeggen van 'dit moet daar' en om het dan ook pixelated te maken. Ik heb dan ook aan Claude gevraagd om alles over te zetten naar code. Niet in 1 keer, zodat ik dan toch wel kleine veranderingen kon doen, aan bijvoorbeeld de animaties, of de posities van sommige knoppen/ teksten.
