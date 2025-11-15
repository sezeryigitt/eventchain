/**
 * MongoDB Ticket Price Update Script
 * 
 * Bu script MongoDB'deki ticket price'ları günceller.
 * Event title'a göre eşleşme yapar ve fiyatları günceller.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');

// MongoDB connection
// Script local'den çalıştırıldığı için localhost kullan
// Docker MongoDB 27018 portunda çalışıyor
const MONGODB_URI = 'mongodb://localhost:27018/ticketDapp';

// Ticket Schema (backend'deki ile aynı)
const ticketSchema = new mongoose.Schema({
  event_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  name: { type: String, required: true },
  description: { type: String },
  price_usd: { type: Number, required: true },
  price_eth: { type: Number, required: true },
  quantity_total: { type: Number, required: true },
  quantity_sold: { type: Number, default: 0 },
}, { timestamps: true });

const Ticket = mongoose.model('Ticket', ticketSchema);

// Event Schema
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  // ... diğer alanlar
}, { timestamps: true });

const Event = mongoose.model('Event', eventSchema);


const priceUpdates = [
  { title: "Coachella Valley Music and Arts Festival 2026", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "San Francisco 49ers vs Dallas Cowboys (NFL)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Museum of Modern Art (SFMOMA) Late Night Viewing", min_price: 0.001, max_price: 0.003, ticket_price: 0.002 },
  { title: "Billie Eilish: Happier Than Ever Tour - San Diego", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "The Hollywood Bowl Orchestra: John Williams Tribute", min_price: 0.003, max_price: 0.01, ticket_price: 0.006 },
  { title: "Golden State Warriors vs LA Clippers (NBA)", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "San Jose Tech Summit 2025", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Cirque du Soleil: Crystal", min_price: 0.003, max_price: 0.01, ticket_price: 0.006 },
  { title: "Dave Chappelle Stand-up Special", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "Vegan Street Fair", min_price: 0.0005, max_price: 0.0015, ticket_price: 0.001 },
  { title: "Harry Styles: Love On Tour - MSG Finale", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "The Book of Mormon Broadway Show", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Brooklyn Nets vs Los Angeles Lakers (NBA)", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "New York Film Festival (NYFF) Gala Screening", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "The Met Opera: La Bohème", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "New York Giants vs New England Patriots (NFL)", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "Trevor Noah: New Material Stand-up", min_price: 0.003, max_price: 0.008, ticket_price: 0.005 },
  { title: "AfroFuture Music Festival", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "New York City Ballet: The Nutcracker", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Comic Con Experience (CCXP) New York", min_price: 0.0015, max_price: 0.0045, ticket_price: 0.0025 },
  { title: "Coldplay: Music of the Spheres Tour", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "A Conversation with Barack Obama", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Whitney Museum Biennial", min_price: 0.001, max_price: 0.003, ticket_price: 0.002 },
  { title: "Monster Jam World Finals", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Winter Village at Bryant Park Ice Skating", min_price: 0.0005, max_price: 0.0015, ticket_price: 0.001 },
  { title: "Rolling Loud Miami 2026", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "Miami Dolphins vs Buffalo Bills (NFL)", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "Disney's Halloween Party Nights", min_price: 0.004, max_price: 0.01, ticket_price: 0.006 },
  { title: "Bad Bunny: El Último Tour del Mundo", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Art Basel Miami Beach 2025", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Universal Studios Grinchmas", min_price: 0.003, max_price: 0.008, ticket_price: 0.005 },
  { title: "Florida Panthers vs Tampa Bay Lightning (NHL)", min_price: 0.0025, max_price: 0.008, ticket_price: 0.004 },
  { title: "Sebastian Maniscalco Stand-up", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Boca Raton Jazz Festival", min_price: 0.0025, max_price: 0.008, ticket_price: 0.004 },
  { title: "SpaceX Starship Launch Viewing (Exclusive)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "The Book of Spells (Family Show)", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Jacksonville Jaguars vs Tennessee Titans (NFL)", min_price: 0.0035, max_price: 0.011, ticket_price: 0.006 },
  { title: "Sunset Cruise with Live Reggae", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Sleight of Hand Magic Night", min_price: 0.0015, max_price: 0.0045, ticket_price: 0.0025 },
  { title: "Miami International Film Festival", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Formula 1: United States Grand Prix", min_price: 0.015, max_price: 0.05, ticket_price: 0.02 },
  { title: "George Strait: The Cowboy Rides Away Tour", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Houston Rockets vs San Antonio Spurs (NBA)", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "South by Southwest (SXSW) Interactive", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "The Texas State Fair", min_price: 0.001, max_price: 0.003, ticket_price: 0.0015 },
  { title: "Houston Museum of Natural Science: Titanic Exhibition", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Dallas Cowboys Cheerleaders Auditions", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "The Rocky Horror Picture Show (Live Shadowcast)", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Houston Ballet: Swan Lake", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Post Malone: Runaway Tour", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "San Antonio Spurs Fiesta Night", min_price: 0.002, max_price: 0.008, ticket_price: 0.004 },
  { title: "Texas Renaissance Festival", min_price: 0.0015, max_price: 0.003, ticket_price: 0.0025 },
  { title: "Tech Transfer and Innovation Summit", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "The Price Is Right Live!", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Dallas Symphony Orchestra: Holiday Pops", min_price: 0.003, max_price: 0.011, ticket_price: 0.006 },
  { title: "Chicago Bulls vs Boston Celtics (NBA)", min_price: 0.004, max_price: 0.015, ticket_price: 0.007 },
  { title: "Hamilton: An American Musical (Final Run)", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Chicago Jazz Festival 2026", min_price: 0.0005, max_price: 0.002, ticket_price: 0.001 },
  { title: "The Second City Mainstage Revue", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Cubs vs Cardinals (MLB Playoff Series)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Riot Fest 2026", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Art Institute of Chicago: Van Gogh's Bedrooms", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Chris Rock Stand-up: Ego Death", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "The Chicago Architecture Cruise", min_price: 0.002, max_price: 0.004, ticket_price: 0.003 },
  { title: "Chicago Blackhawks vs Detroit Red Wings (NHL)", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Jeff Tweedy (Wilco) Acoustic Night", min_price: 0.0025, max_price: 0.006, ticket_price: 0.0035 },
  { title: "Chicago Marathon 2026", min_price: 0.0002, max_price: 0.0008, ticket_price: 0.0004 },
  { title: "The Goodman Theatre: New Play Festival", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Science Museum 'Beyond Earth' Exhibit", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Chicago Bears vs Green Bay Packers (NFL)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Lady Gaga: Jazz & Piano Residency", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "UFC Pay-Per-View Fight Night", min_price: 0.012, max_price: 0.04, ticket_price: 0.02 },
  { title: "Absinthe: Circus Show", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Electric Daisy Carnival (EDC) 2026", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "Las Vegas Raiders vs Denver Broncos (NFL)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "David Copperfield: Master Illusionist", min_price: 0.004, max_price: 0.015, ticket_price: 0.007 },
  { title: "Life is Beautiful Festival 2026", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Las Vegas Golden Knights vs LA Kings (NHL)", min_price: 0.0035, max_price: 0.011, ticket_price: 0.006 },
  { title: "Mariah Carey: The Christmas Queen Residency", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 },
  { title: "World Series of Poker Final Table", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Cirque du Soleil: O", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Siegfried & Roy Secret Garden & Dolphin Habitat", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Las Vegas Comedy Festival", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "The Sphere Experience: Postcard from Earth", min_price: 0.005, max_price: 0.012, ticket_price: 0.007 },
  { title: "Garth Brooks: Stadium Tour", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Boston Celtics vs LA Lakers (NBA)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "New England Patriots vs Miami Dolphins (NFL)", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "Boston Symphony Orchestra: Handel's Messiah", min_price: 0.003, max_price: 0.011, ticket_price: 0.006 },
  { title: "Boston Calling Music Festival 2026", min_price: 0.008, max_price: 0.02, ticket_price: 0.01 },
  { title: "Shear Madness (The Longest Running Play)", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Boston Film Festival: Independent Showcase", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Harvard Lecture Series: Future of AI in Medicine", min_price: 0.001, max_price: 0.003, ticket_price: 0.0015 },
  { title: "Red Sox vs Yankees (MLB Playoff Series)", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Ice Sculpting Competition: Holiday Edition", min_price: 0.0005, max_price: 0.0015, ticket_price: 0.0008 },
  { title: "Boston Ballet: The Nutcracker", min_price: 0.004, max_price: 0.012, ticket_price: 0.006 },
  { title: "Dave Matthews Band Concert", min_price: 0.0035, max_price: 0.011, ticket_price: 0.006 },
  { title: "Museum of Fine Arts: Egyptian Treasures", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Boston Marathon 2026", min_price: 0.0002, max_price: 0.0008, ticket_price: 0.0004 },
  { title: "The Improv Asylum: Best of Sketch", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "New Bedford Whaling Museum Tour", min_price: 0.001, max_price: 0.002, ticket_price: 0.0015 },
  { title: "Seattle Seahawks vs San Francisco 49ers (NFL)", min_price: 0.005, max_price: 0.016, ticket_price: 0.008 },
  { title: "Bumbershoot Festival 2026", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Pearl Jam Reunion Concert", min_price: 0.008, max_price: 0.02, ticket_price: 0.012 },
  { title: "PAX West (Penny Arcade Expo) 2026", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Seattle Kraken vs Vancouver Canucks (NHL)", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Pike Place Market Culinary Tour", min_price: 0.002, max_price: 0.005, ticket_price: 0.003 },
  { title: "Microsoft Developer Conference (Build)", min_price: 0.006, max_price: 0.014, ticket_price: 0.008 },
  { title: "Pacific Northwest Ballet: Cinderella", min_price: 0.0035, max_price: 0.011, ticket_price: 0.006 },
  { title: "Mount Rainier Guided Climbing Expedition", min_price: 0.015, max_price: 0.04, ticket_price: 0.02 },
  { title: "Emerald City Comic Con (ECCC) 2026", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Seattle Film Festival: Global Cinema", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Rufus Du Sol Live at the Gorge", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Trolley Pub Crawl: Capitol Hill", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Museum of Pop Culture (MoPOP) Exhibit: Sci-Fi Worlds", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Seattle Symphony: Holst's The Planets", min_price: 0.0035, max_price: 0.009, ticket_price: 0.005 },
  { title: "Denver Broncos vs Kansas City Chiefs (NFL)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Odesza: Red Rocks Concert", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Telluride Bluegrass Festival 2026", min_price: 0.009, max_price: 0.02, ticket_price: 0.012 },
  { title: "Denver Nuggets vs Golden State Warriors (NBA)", min_price: 0.004, max_price: 0.012, ticket_price: 0.006 },
  { title: "Boulder International Film Festival (BIFF)", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Rocky Mountain National Park: Winter Wildlife Tour", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Colorado Avalanche vs Vegas Golden Knights (NHL)", min_price: 0.0035, max_price: 0.009, ticket_price: 0.005 },
  { title: "Denver Art Museum: Frida Kahlo Retrospective", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Comedy Works: Headliner Showcase", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Griz: Red Rocks Closing Night", min_price: 0.006, max_price: 0.014, ticket_price: 0.008 },
  { title: "National Western Stock Show & Rodeo", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Colorado Ballet: Swan Lake", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Denver Symphony Orchestra: Harry Potter Score", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Aspen Ideas Festival 2026", min_price: 0.008, max_price: 0.02, ticket_price: 0.012 },
  { title: "Breckenridge Ski Resort Opening Day Bash", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Philadelphia Eagles vs Dallas Cowboys (NFL)", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Made in America Festival 2026", min_price: 0.008, max_price: 0.02, ticket_price: 0.01 },
  { title: "The Roots Picnic 2026", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Philadelphia 76ers vs Milwaukee Bucks (NBA)", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Hamilton: The Official North American Tour", min_price: 0.005, max_price: 0.014, ticket_price: 0.008 },
  { title: "Gettysburg Battlefield Guided Tour", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "The Philadelphia Orchestra: Mahler's 5th", min_price: 0.0035, max_price: 0.011, ticket_price: 0.006 },
  { title: "Philly Cheesesteak Festival", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Pittsburgh Steelers vs Baltimore Ravens (NFL)", min_price: 0.004, max_price: 0.015, ticket_price: 0.007 },
  { title: "Pittsburgh Comic Convention", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "Rock and Roll Hall of Fame Ceremony (Special Broadcast)", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Penn Museum: Secrets of the Silk Road", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Pittsburgh Ballet Theatre: The Nutcracker", min_price: 0.0035, max_price: 0.009, ticket_price: 0.005 },
  { title: "Independence Hall Guided Tour", min_price: 0.0002, max_price: 0.0008, ticket_price: 0.0004 },
  { title: "A Conversation with Malcolm Gladwell", min_price: 0.0025, max_price: 0.008, ticket_price: 0.004 },
  { title: "New Orleans Jazz & Heritage Festival 2026", min_price: 0.008, max_price: 0.02, ticket_price: 0.01 },
  { title: "Mardi Gras Parade: Krewe of Endymion", min_price: 0.0005, max_price: 0.002, ticket_price: 0.001 },
  { title: "New Orleans Saints vs Atlanta Falcons (NFL)", min_price: 0.004, max_price: 0.012, ticket_price: 0.007 },
  { title: "French Quarter Haunted History Tour", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Preservation Hall Jazz Band", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Voodoo Music + Arts Experience 2026", min_price: 0.006, max_price: 0.014, ticket_price: 0.008 },
  { title: "Louisiana State University (LSU) vs Alabama (College Football)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "The House of Blues Gospel Brunch", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "New Orleans Museum of Art (NOMA): Photography Exhibit", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Tennessee Williams Play Festival", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Satchmo SummerFest 2026", min_price: 0.001, max_price: 0.003, ticket_price: 0.0015 },
  { title: "Swamp Airboat Tour", min_price: 0.002, max_price: 0.005, ticket_price: 0.003 },
  { title: "Southern Decadence Festival", min_price: 0.0015, max_price: 0.004, ticket_price: 0.0025 },
  { title: "New Orleans Pelicans vs Houston Rockets (NBA)", min_price: 0.0025, max_price: 0.008, ticket_price: 0.004 },
  { title: "The Blue Room Supper Club: Vocal Jazz", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Arizona Cardinals vs Seattle Seahawks (NFL)", min_price: 0.005, max_price: 0.015, ticket_price: 0.008 },
  { title: "Phoenix Lights Festival 2026", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Phoenix Suns vs Denver Nuggets (NBA)", min_price: 0.004, max_price: 0.012, ticket_price: 0.006 },
  { title: "Frank Lloyd Wright's Taliesin West Tour", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Tucson Gem and Mineral Show", min_price: 0.001, max_price: 0.003, ticket_price: 0.0015 },
  { title: "Desert Botanical Garden: Luminaria Nights", min_price: 0.003, max_price: 0.006, ticket_price: 0.004 },
  { title: "Arizona Opera: La Traviata", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Scottsdale ArtWalk: Thursday Night", min_price: 0.0005, max_price: 0.0015, ticket_price: 0.0008 },
  { title: "Grand Canyon South Rim Sunrise Photography Tour", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "The Improv Shop Comedy Showcase", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Spring Training Baseball: Cactus League Opener", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Metallica: M72 World Tour - Phoenix", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "The Phoenix Zoo Lights", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Cactus League Baseball History Seminar", min_price: 0.001, max_price: 0.002, ticket_price: 0.0015 },
  { title: "Arizona Diamondbacks vs LA Dodgers (MLB)", min_price: 0.0025, max_price: 0.006, ticket_price: 0.0035 },
  { title: "Portland Trail Blazers vs Golden State Warriors (NBA)", min_price: 0.003, max_price: 0.012, ticket_price: 0.006 },
  { title: "Pickathon Festival 2026", min_price: 0.006, max_price: 0.02, ticket_price: 0.01 },
  { title: "Portland Timbers vs Seattle Sounders (MLS)", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 },
  { title: "Voodoo Doughnut Late Night Tour", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Portland Art Museum (PAM): Modern Masters", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Portland Opera: The Barber of Seville", min_price: 0.0035, max_price: 0.009, ticket_price: 0.005 },
  { title: "Eugene Film Festival: Student Showcase", min_price: 0.001, max_price: 0.002, ticket_price: 0.0015 },
  { title: "Oregon Bach Festival 2026", min_price: 0.004, max_price: 0.012, ticket_price: 0.006 },
  { title: "A Conversation with Jeff Goldblum", min_price: 0.003, max_price: 0.009, ticket_price: 0.0045 },
  { title: "Portlandia Live! (Sketch Comedy)", min_price: 0.0025, max_price: 0.006, ticket_price: 0.0035 },
  { title: "Hood to Coast Relay 2026 (Spectator Pass)", min_price: 0.0005, max_price: 0.0015, ticket_price: 0.0008 },
  { title: "Oregon ZooLights: Holiday Display", min_price: 0.0015, max_price: 0.003, ticket_price: 0.002 },
  { title: "Tillamook Cheese Factory Tour", min_price: 0.0002, max_price: 0.0002, ticket_price: 0.0002 },
  { title: "Portland Beer Week: IPA Challenge", min_price: 0.002, max_price: 0.006, ticket_price: 0.003 },
  { title: "Shakespeare Festival: Romeo and Juliet", min_price: 0.003, max_price: 0.009, ticket_price: 0.005 }
];


async function updateEventTicketPrices(eventTitle, minPrice, maxPrice, ticketPrice) {
  try {
    // Event'i bul (case-insensitive)
    const event = await Event.findOne({ title: { $regex: new RegExp('^' + eventTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i') } });
    
    if (!event) {
      console.log(`❌ Event bulunamadı: "${eventTitle}"`);
      return { success: false, event: eventTitle };
    }

    console.log(`\n📍 Event bulundu: "${event.title}" (ID: ${event._id})`);

    // Event'e ait tüm ticket'ları bul
    const tickets = await Ticket.find({ event_id: event._id });
    
    if (tickets.length === 0) {
      console.log(`   ⚠️  Bu event için ticket bulunamadı`);
      return { success: false, event: eventTitle, reason: 'no_tickets' };
    }

    console.log(`   📋 ${tickets.length} adet ticket bulundu`);

    // Her ticket türüne göre farklı fiyat ata
    let updatedCount = 0;

    for (const ticket of tickets) {
      const ticketName = ticket.name || 'Standard';
      let newPrice;
      
      // Bilet türüne göre fiyat belirle
      if (ticketName.toLowerCase().includes('vip') || ticketName.toLowerCase().includes('premium')) {
        newPrice = maxPrice; // En pahalı
      } else if (ticketName.toLowerCase().includes('early') || ticketName.toLowerCase().includes('discount')) {
        newPrice = minPrice; // En ucuz
      } else {
        newPrice = ticketPrice; // Orta fiyat (General Admission vb.)
      }

      // Ticket'ı güncelle
      const oldPrice = ticket.price_eth || 0;
      await Ticket.findByIdAndUpdate(ticket._id, {
        price_eth: newPrice,
        price_usd: newPrice * 3000 // ETH/USD = ~3000 varsayımı
      });

      console.log(`   ✅ ${ticketName}: ${oldPrice.toFixed(4)} ETH → ${newPrice.toFixed(4)} ETH`);
      updatedCount++;
    }

    console.log(`   🎉 Toplam ${updatedCount} ticket güncellendi!`);
    return { success: true, event: eventTitle, updated: updatedCount };

  } catch (error) {
    console.error(`❌ Hata (${eventTitle}):`, error.message);
    return { success: false, event: eventTitle, error: error.message };
  }
}

/**
 * Ana fonksiyon
 */
async function main() {
  console.log('🚀 MongoDB Ticket Price Update Script Başlatıldı\n');
  console.log(`📡 MongoDB URI: ${MONGODB_URI}\n`);

  if (priceUpdates.length === 0) {
    console.log('⚠️  UYARI: priceUpdates dizisi boş!');
    console.log('Lütfen scripti düzenleyin ve verilerinizi ekleyin.\n');
    console.log('Örnek format:');
    console.log('{ title: "Event Title", min_price: 0.01, max_price: 0.03, ticket_price: 0.015 }');
    process.exit(1);
  }

  try {
    // MongoDB'ye bağlan
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✅ MongoDB bağlantısı başarılı\n');
    console.log('─'.repeat(80));

    const results = [];

    // Her event için fiyat güncelle
    for (const update of priceUpdates) {
      const result = await updateEventTicketPrices(
        update.title,
        update.min_price,
        update.max_price,
        update.ticket_price
      );
      results.push(result);
    }

    // Özet rapor
    console.log('\n' + '─'.repeat(80));
    console.log('\n📊 GÜNCELLEME ÖZETİ:\n');
    
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log(`✅ Başarılı: ${successful.length}`);
    console.log(`❌ Başarısız: ${failed.length}`);
    console.log(`📈 Toplam: ${results.length}`);

    if (failed.length > 0) {
      console.log('\n❌ Başarısız güncellemeler:');
      failed.forEach(f => {
        console.log(`   - ${f.event}${f.reason ? ` (${f.reason})` : ''}`);
      });
    }

  } catch (error) {
    console.error('❌ Kritik hata:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ MongoDB bağlantısı kapatıldı');
    console.log('🏁 Script tamamlandı\n');
  }
}

// Script'i çalıştır
main();
