const mongoose = require('mongoose');
const Event = require('../src/features/events/event.model');

const MONGODB_URI = 'mongodb://localhost:27018/ticketDapp';

const dateUpdates = [
  { "title": "Cirque du Soleil: Crystal", "date": "2026-03-15T19:30:00.000Z" },
  { "title": "Coachella Valley Music and Arts Festival 2026", "date": "2026-04-10T11:00:00.000Z" },
  { "title": "San Francisco 49ers vs Dallas Cowboys (NFL)", "date": "2025-12-28T13:25:00.000Z" },
  { "title": "Billie Eilish: Happier Than Ever Tour - San Diego", "date": "2026-02-08T19:00:00.000Z" },
  { "title": "Harry Styles: Love On Tour - MSG Finale", "date": "2025-11-29T20:00:00.000Z" },
  { "title": "Vegan Street Fair", "date": "2026-04-01T12:00:00.000Z" },
  { "title": "San Jose Tech Summit 2025", "date": "2026-01-22T09:00:00.000Z" },
  { "title": "The Book of Mormon Broadway Show", "date": "2026-03-01T19:00:00.000Z" },
  { "title": "Brooklyn Nets vs Los Angeles Lakers (NBA)", "date": "2025-12-10T19:30:00.000Z" },
  { "title": "New York Film Festival (NYFF) Gala Screening", "date": "2026-02-20T18:30:00.000Z" },
  { "title": "The Met Opera: La Bohème", "date": "2025-11-25T19:00:00.000Z" },
  { "title": "The Hollywood Bowl Orchestra: John Williams Tribute", "date": "2026-03-10T19:45:00.000Z" },
  { "title": "New York Giants vs New England Patriots (NFL)", "date": "2025-12-14T13:00:00.000Z" },
  { "title": "AfroFuture Music Festival", "date": "2026-01-31T17:00:00.000Z" },
  { "title": "New York City Ballet: The Nutcracker", "date": "2025-12-20T14:00:00.000Z" },
  { "title": "Comic Con Experience (CCXP) New York", "date": "2026-04-05T10:00:00.000Z" },
  { "title": "Coldplay: Music of the Spheres Tour", "date": "2026-04-20T20:00:00.000Z" },
  { "title": "Trevor Noah: New Material Stand-up", "date": "2026-02-25T20:00:00.000Z" },
  { "title": "A Conversation with Barack Obama", "date": "2025-12-05T18:00:00.000Z" },
  { "title": "Museum of Modern Art (SFMOMA) Late Night Viewing", "date": "2026-03-08T18:30:00.000Z" },
  { "title": "Whitney Museum Biennial", "date": "2026-03-01T10:30:00.000Z" },
  { "title": "Dave Chappelle Stand-up Special", "date": "2026-02-12T20:00:00.000Z" },
  { "title": "Golden State Warriors vs LA Clippers (NBA)", "date": "2025-11-30T19:00:00.000Z" },
  { "title": "Bad Bunny: El Último Tour del Mundo", "date": "2026-01-18T20:30:00.000Z" },
  { "title": "Rolling Loud Miami 2026", "date": "2026-04-18T14:00:00.000Z" },
  { "title": "Miami Dolphins vs Buffalo Bills (NFL)", "date": "2025-12-21T13:00:00.000Z" },
  { "title": "Universal Studios Grinchmas", "date": "2025-12-15T09:00:00.000Z" },
  { "title": "Art Basel Miami Beach 2025", "date": "2026-02-01T11:00:00.000Z" },
  { "title": "Florida Panthers vs Tampa Bay Lightning (NHL)", "date": "2025-12-08T19:00:00.000Z" },
  { "title": "Winter Village at Bryant Park Ice Skating", "date": "2026-01-05T10:00:00.000Z" },
  { "title": "Sebastian Maniscalco Stand-up", "date": "2025-12-02T20:00:00.000Z" },
  { "title": "SpaceX Starship Launch Viewing (Exclusive)", "date": "2026-03-20T07:00:00.000Z" },
  { "title": "Boca Raton Jazz Festival", "date": "2026-03-05T18:00:00.000Z" },
  { "title": "Disney's Halloween Party Nights", "date": "2025-11-22T19:00:00.000Z" },
  { "title": "The Book of Spells (Family Show)", "date": "2026-02-14T15:00:00.000Z" },
  { "title": "Jacksonville Jaguars vs Tennessee Titans (NFL)", "date": "2025-12-07T20:20:00.000Z" },
  { "title": "Sunset Cruise with Live Reggae", "date": "2026-01-10T17:00:00.000Z" },
  { "title": "Formula 1: United States Grand Prix", "date": "2026-04-22T14:00:00.000Z" },
  { "title": "George Strait: The Cowboy Rides Away Tour", "date": "2025-11-23T19:30:00.000Z" },
  { "title": "Miami International Film Festival", "date": "2026-03-01T14:00:00.000Z" },
  { "title": "Sleight of Hand Magic Night", "date": "2026-02-28T21:00:00.000Z" },
  { "title": "Monster Jam World Finals", "date": "2026-04-15T19:00:00.000Z" },
  { "title": "Houston Rockets vs San Antonio Spurs (NBA)", "date": "2025-12-01T19:00:00.000Z" },
  { "title": "South by Southwest (SXSW) Interactive", "date": "2026-03-13T09:00:00.000Z" },
  { "title": "The Texas State Fair", "date": "2025-11-24T10:00:00.000Z" },
  { "title": "Dallas Cowboys Cheerleaders Auditions", "date": "2026-04-12T10:00:00.000Z" },
  { "title": "The Rocky Horror Picture Show (Live Shadowcast)", "date": "2025-12-31T23:59:00.000Z" },
  { "title": "Houston Museum of Natural Science: Titanic Exhibition", "date": "2026-01-15T10:00:00.000Z" },
  { "title": "Houston Ballet: Swan Lake", "date": "2025-11-25T19:30:00.000Z" },
  { "title": "Post Malone: Runaway Tour", "date": "2026-01-20T20:00:00.000Z" },
  { "title": "Tech Transfer and Innovation Summit", "date": "2026-02-03T09:00:00.000Z" },
  { "title": "The Price Is Right Live!", "date": "2025-12-19T20:00:00.000Z" },
  { "title": "Dallas Symphony Orchestra: Holiday Pops", "date": "2025-12-26T19:30:00.000Z" },
  { "title": "Hamilton: An American Musical (Final Run)", "date": "2026-01-10T19:30:00.000Z" },
  { "title": "Chicago Jazz Festival 2026", "date": "2026-04-09T12:00:00.000Z" },
  { "title": "Chicago Bulls vs Boston Celtics (NBA)", "date": "2025-12-03T19:00:00.000Z" },
  { "title": "The Second City Mainstage Revue", "date": "2026-02-07T20:00:00.000Z" },
  { "title": "Riot Fest 2026", "date": "2026-04-19T11:00:00.000Z" },
  { "title": "Cubs vs Cardinals (MLB Playoff Series)", "date": "2025-11-22T19:00:00.000Z" },
  { "title": "Art Institute of Chicago: Van Gogh's Bedrooms", "date": "2026-02-11T10:30:00.000Z" },
  { "title": "The Chicago Architecture Cruise", "date": "2025-11-30T14:00:00.000Z" },
  { "title": "Chris Rock Stand-up: Ego Death", "date": "2026-01-25T20:00:00.000Z" },
  { "title": "Chicago Blackhawks vs Detroit Red Wings (NHL)", "date": "2025-12-06T19:30:00.000Z" },
  { "title": "Chicago Marathon 2026", "date": "2026-04-05T07:30:00.000Z" },
  { "title": "Jeff Tweedy (Wilco) Acoustic Night", "date": "2025-12-04T20:00:00.000Z" },
  { "title": "Science Museum 'Beyond Earth' Exhibit", "date": "2026-02-17T09:30:00.000Z" },
  { "title": "The Goodman Theatre: New Play Festival", "date": "2025-11-28T19:00:00.000Z" },
  { "title": "San Antonio Spurs Fiesta Night", "date": "2026-01-08T19:30:00.000Z" },
  { "title": "Chicago Bears vs Green Bay Packers (NFL)", "date": "2025-12-25T12:00:00.000Z" },
  { "title": "Texas Renaissance Festival", "date": "2025-11-26T09:00:00.000Z" },
  { "title": "Lady Gaga: Jazz & Piano Residency", "date": "2026-02-14T20:30:00.000Z" },
  { "title": "Absinthe: Circus Show", "date": "2026-03-12T22:00:00.000Z" },
  { "title": "UFC Pay-Per-View Fight Night", "date": "2025-12-13T19:00:00.000Z" },
  { "title": "Mariah Carey: The Christmas Queen Residency", "date": "2025-12-19T20:00:00.000Z" },
  { "title": "Electric Daisy Carnival (EDC) 2026", "date": "2026-04-17T19:00:00.000Z" },
  { "title": "Las Vegas Golden Knights vs LA Kings (NHL)", "date": "2025-12-11T19:00:00.000Z" },
  { "title": "Siegfried & Roy Secret Garden & Dolphin Habitat", "date": "2025-11-23T10:00:00.000Z" },
  { "title": "Life is Beautiful Festival 2026", "date": "2026-04-21T14:00:00.000Z" },
  { "title": "World Series of Poker Final Table", "date": "2026-01-12T14:00:00.000Z" },
  { "title": "New England Patriots vs Miami Dolphins (NFL)", "date": "2025-12-20T13:00:00.000Z" },
  { "title": "David Copperfield: Master Illusionist", "date": "2025-11-27T19:00:00.000Z" },
  { "title": "Boston Calling Music Festival 2026", "date": "2026-04-16T12:00:00.000Z" },
  { "title": "Boston Celtics vs LA Lakers (NBA)", "date": "2025-12-09T19:30:00.000Z" },
  { "title": "Cirque du Soleil: O", "date": "2026-01-05T19:30:00.000Z" },
  { "title": "Shear Madness (The Longest Running Play)", "date": "2026-02-04T18:00:00.000Z" },
  { "title": "Boston Film Festival: Independent Showcase", "date": "2026-03-02T17:00:00.000Z" },
  { "title": "Boston Symphony Orchestra: Handel's Messiah", "date": "2025-12-22T20:00:00.000Z" },
  { "title": "Harvard Lecture Series: Future of AI in Medicine", "date": "2026-02-10T17:30:00.000Z" },
  { "title": "Ice Sculpting Competition: Holiday Edition", "date": "2025-12-18T11:00:00.000Z" },
  { "title": "Red Sox vs Yankees (MLB Playoff Series)", "date": "2025-11-29T19:07:00.000Z" },
  { "title": "Boston Ballet: The Nutcracker", "date": "2025-12-27T19:00:00.000Z" },
  { "title": "The Sphere Experience: Postcard from Earth", "date": "2026-03-14T17:30:00.000Z" },
  { "title": "Dave Matthews Band Concert", "date": "2026-04-06T19:30:00.000Z" },
  { "title": "Boston Marathon 2026", "date": "2026-04-20T09:00:00.000Z" },
  { "title": "Museum of Fine Arts: Egyptian Treasures", "date": "2026-01-25T10:00:00.000Z" },
  { "title": "Las Vegas Comedy Festival", "date": "2026-04-01T18:00:00.000Z" },
  { "title": "The Improv Asylum: Best of Sketch", "date": "2026-02-19T21:00:00.000Z" },
  { "title": "Seattle Seahawks vs San Francisco 49ers (NFL)", "date": "2025-12-17T13:25:00.000Z" },
  { "title": "New Bedford Whaling Museum Tour", "date": "2026-03-03T11:00:00.000Z" },
  { "title": "Garth Brooks: Stadium Tour", "date": "2026-04-11T19:00:00.000Z" },
  { "title": "Bumbershoot Festival 2026", "date": "2026-04-04T11:00:00.000Z" },
  { "title": "Pearl Jam Reunion Concert", "date": "2026-04-20T19:30:00.000Z" },
  { "title": "Seattle Kraken vs Vancouver Canucks (NHL)", "date": "2025-12-16T19:00:00.000Z" },
  { "title": "Pike Place Market Culinary Tour", "date": "2026-02-22T10:00:00.000Z" },
  { "title": "Microsoft Developer Conference (Build)", "date": "2026-04-08T09:00:00.000Z" },
  { "title": "PAX West (Penny Arcade Expo) 2026", "date": "2026-04-04T10:00:00.000Z" },
  { "title": "Pacific Northwest Ballet: Cinderella", "date": "2025-12-30T19:00:00.000Z" },
  { "title": "Seattle Film Festival: Global Cinema", "date": "2026-03-25T17:00:00.000Z" },
  { "title": "Las Vegas Raiders vs Denver Broncos (NFL)", "date": "2026-01-03T17:05:00.000Z" },
  { "title": "Rufus Du Sol Live at the Gorge", "date": "2026-04-18T19:00:00.000Z" },
  { "title": "Trolley Pub Crawl: Capitol Hill", "date": "2026-02-15T18:00:00.000Z" },
  { "title": "Museum of Pop Culture (MoPOP) Exhibit: Sci-Fi Worlds", "date": "2026-01-18T10:00:00.000Z" },
  { "title": "Seattle Symphony: Holst's The Planets", "date": "2025-12-04T20:00:00.000Z" },
  { "title": "Denver Broncos vs Kansas City Chiefs (NFL)", "date": "2025-12-01T14:25:00.000Z" },
  { "title": "Telluride Bluegrass Festival 2026", "date": "2026-04-14T11:00:00.000Z" },
  { "title": "Denver Nuggets vs Golden State Warriors (NBA)", "date": "2025-12-08T20:00:00.000Z" },
  { "title": "Odesza: Red Rocks Concert", "date": "2026-04-13T19:00:00.000Z" },
  { "title": "Boulder International Film Festival (BIFF)", "date": "2026-03-05T17:00:00.000Z" },
  { "title": "Rocky Mountain National Park: Winter Wildlife Tour", "date": "2026-01-02T09:00:00.000Z" },
  { "title": "Colorado Avalanche vs Vegas Golden Knights (NHL)", "date": "2025-12-12T19:00:00.000Z" },
  { "title": "Denver Art Museum: Frida Kahlo Retrospective", "date": "2026-03-27T10:00:00.000Z" },
  { "title": "Comedy Works: Headliner Showcase", "date": "2026-02-23T20:30:00.000Z" },
  { "title": "Griz: Red Rocks Closing Night", "date": "2026-04-16T19:00:00.000Z" },
  { "title": "National Western Stock Show & Rodeo", "date": "2026-01-10T11:00:00.000Z" },
  { "title": "Colorado Ballet: Swan Lake", "date": "2025-11-26T19:30:00.000Z" },
  { "title": "Aspen Ideas Festival 2026", "date": "2026-04-03T09:00:00.000Z" },
  { "title": "Denver Symphony Orchestra: Harry Potter Score", "date": "2025-12-02T19:00:00.000Z" },
  { "title": "Made in America Festival 2026", "date": "2026-04-19T12:00:00.000Z" },
  { "title": "Philadelphia Eagles vs Dallas Cowboys (NFL)", "date": "2025-12-29T20:20:00.000Z" },
  { "title": "Breckenridge Ski Resort Opening Day Bash", "date": "2025-11-22T08:00:00.000Z" },
  { "title": "The Roots Picnic 2026", "date": "2026-04-02T12:00:00.000Z" },
  { "title": "Philadelphia 76ers vs Milwaukee Bucks (NBA)", "date": "2025-12-05T19:00:00.000Z" },
  { "title": "Gettysburg Battlefield Guided Tour", "date": "2026-03-06T10:00:00.000Z" },
  { "title": "The Philadelphia Orchestra: Mahler's 5th", "date": "2025-12-03T20:00:00.000Z" },
  { "title": "Hamilton: The Official North American Tour", "date": "2026-02-21T19:30:00.000Z" },
  { "title": "Philly Cheesesteak Festival", "date": "2026-01-11T11:00:00.000Z" },
  { "title": "Pittsburgh Steelers vs Baltimore Ravens (NFL)", "date": "2025-12-07T20:15:00.000Z" },
  { "title": "Rock and Roll Hall of Fame Ceremony (Special Broadcast)", "date": "2026-02-24T19:00:00.000Z" },
  { "title": "Pittsburgh Comic Convention", "date": "2026-04-10T10:00:00.000Z" },
  { "title": "Penn Museum: Secrets of the Silk Road", "date": "2026-01-19T10:00:00.000Z" },
  { "title": "Pittsburgh Ballet Theatre: The Nutcracker", "date": "2025-12-24T19:00:00.000Z" },
  { "title": "Independence Hall Guided Tour", "date": "2026-02-26T11:00:00.000Z" },
  { "title": "A Conversation with Malcolm Gladwell", "date": "2025-11-30T19:00:00.000Z" },
  { "title": "New Orleans Jazz & Heritage Festival 2026", "date": "2026-04-21T11:00:00.000Z" },
  { "title": "Mardi Gras Parade: Krewe of Endymion", "date": "2026-02-17T16:30:00.000Z" },
  { "title": "The House of Blues Gospel Brunch", "date": "2026-01-04T11:00:00.000Z" },
  { "title": "Preservation Hall Jazz Band", "date": "2025-12-09T20:00:00.000Z" },
  { "title": "Louisiana State University (LSU) vs Alabama (College Football)", "date": "2025-11-22T19:00:00.000Z" },
  { "title": "Voodoo Music + Arts Experience 2026", "date": "2026-04-22T14:00:00.000Z" },
  { "title": "New Orleans Saints vs Atlanta Falcons (NFL)", "date": "2026-01-17T12:00:00.000Z" },
  { "title": "French Quarter Haunted History Tour", "date": "2025-12-31T20:00:00.000Z" },
  { "title": "Emerald City Comic Con (ECCC) 2026", "date": "2026-03-28T10:00:00.000Z" },
  { "title": "Satchmo SummerFest 2026", "date": "2026-04-09T11:00:00.000Z" },
  { "title": "Tennessee Williams Play Festival", "date": "2026-03-07T19:30:00.000Z" },
  { "title": "New Orleans Museum of Art (NOMA): Photography Exhibit", "date": "2026-01-28T10:00:00.000Z" },
  { "title": "Swamp Airboat Tour", "date": "2025-12-15T14:00:00.000Z" },
  { "title": "Southern Decadence Festival", "date": "2026-04-15T18:00:00.000Z" },
  { "title": "New Orleans Pelicans vs Houston Rockets (NBA)", "date": "2025-12-13T19:00:00.000Z" },
  { "title": "Phoenix Lights Festival 2026", "date": "2026-03-09T17:00:00.000Z" },
  { "title": "Arizona Cardinals vs Seattle Seahawks (NFL)", "date": "2025-12-02T18:20:00.000Z" },
  { "title": "The Blue Room Supper Club: Vocal Jazz", "date": "2026-02-05T20:00:00.000Z" },
  { "title": "Mount Rainier Guided Climbing Expedition", "date": "2026-04-07T06:00:00.000Z" },
  { "title": "Phoenix Suns vs Denver Nuggets (NBA)", "date": "2025-11-25T19:00:00.000Z" },
  { "title": "Frank Lloyd Wright's Taliesin West Tour", "date": "2026-01-20T10:00:00.000Z" },
  { "title": "Desert Botanical Garden: Luminaria Nights", "date": "2026-01-09T17:30:00.000Z" },
  { "title": "Arizona Opera: La Traviata", "date": "2025-12-06T19:30:00.000Z" },
  { "title": "Tucson Gem and Mineral Show", "date": "2026-02-03T09:00:00.000Z" },
  { "title": "Scottsdale ArtWalk: Thursday Night", "date": "2026-01-16T19:00:00.000Z" },
  { "title": "The Improv Shop Comedy Showcase", "date": "2026-02-27T20:00:00.000Z" },
  { "title": "Grand Canyon South Rim Sunrise Photography Tour", "date": "2025-12-14T05:00:00.000Z" },
  { "title": "The Phoenix Zoo Lights", "date": "2026-01-01T18:00:00.000Z" },
  { "title": "Cactus League Baseball History Seminar", "date": "2026-02-19T15:00:00.000Z" },
  { "title": "Arizona Diamondbacks vs LA Dodgers (MLB)", "date": "2026-04-10T18:40:00.000Z" },
  { "title": "Portland Trail Blazers vs Golden State Warriors (NBA)", "date": "2025-11-29T19:00:00.000Z" },
  { "title": "Pickathon Festival 2026", "date": "2026-04-11T10:00:00.000Z" },
  { "title": "Portland Timbers vs Seattle Sounders (MLS)", "date": "2026-03-08T13:30:00.000Z" },
  { "title": "Spring Training Baseball: Cactus League Opener", "date": "2026-02-20T13:00:00.000Z" },
  { "title": "Voodoo Doughnut Late Night Tour", "date": "2026-01-21T23:00:00.000Z" },
  { "title": "Portland Opera: The Barber of Seville", "date": "2025-12-11T19:30:00.000Z" },
  { "title": "Portland Art Museum (PAM): Modern Masters", "date": "2026-02-06T10:00:00.000Z" },
  { "title": "Eugene Film Festival: Student Showcase", "date": "2026-03-01T18:00:00.000Z" },
  { "title": "Oregon Bach Festival 2026", "date": "2026-04-02T20:00:00.000Z" },
  { "title": "A Conversation with Jeff Goldblum", "date": "2025-12-18T19:00:00.000Z" },
  { "title": "Portlandia Live! (Sketch Comedy)", "date": "2026-01-22T20:00:00.000Z" },
  { "title": "Oregon ZooLights: Holiday Display", "date": "2025-12-23T17:30:00.000Z" },
  { "title": "Tillamook Cheese Factory Tour", "date": "2026-02-25T10:00:00.000Z" },
  { "title": "Portland Beer Week: IPA Challenge", "date": "2026-04-12T18:00:00.000Z" },
  { "title": "Hood to Coast Relay 2026 (Spectator Pass)", "date": "2026-04-04T09:00:00.000Z" },
  { "title": "Shakespeare Festival: Romeo and Juliet", "date": "2026-03-21T20:30:00.000Z" },
  { "title": "Metallica: M72 World Tour - Phoenix", "date": "2025-11-23T18:30:00.000Z" }
];

async function updateEventDates() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected\n');

    const totalEvents = dateUpdates.length;
    let successCount = 0;
    let notFoundCount = 0;

    console.log(`📊 Starting update for ${totalEvents} events\n`);

    for (const eventData of dateUpdates) {
      const result = await Event.findOneAndUpdate(
        { title: eventData.title },
        { $set: { date: new Date(eventData.date), updated_at: new Date() } },
        { new: true }
      );

      if (result) {
        successCount++;
        console.log(`✅ Updated: ${eventData.title}`);
      } else {
        notFoundCount++;
        console.log(`⚠️  Not found: ${eventData.title}`);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Summary:');
    console.log(`   Total events processed: ${totalEvents}`);
    console.log(`   ✅ Successfully updated: ${successCount}`);
    console.log(`   ⚠️  Not found in database: ${notFoundCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  }
}

updateEventDates();
