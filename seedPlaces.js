const mongoose = require('mongoose');
const Place = require('./models/Place');

const places = [
  {
    name: "Cave Hill Walk",
    description: "Scenic hill walk overlooking Belfast",
    image: "img/cave_hill.jpg",
    category: "Trails",
    difficulty: "Easy",
    location: "Belfast",
    geo: { type: "Point", coordinates: [-5.9505, 54.6239] },
    rating: 4.8,
    duration: "1–2 hours",
    ageGroup: "All Ages",
    distance: "2.9km"
  },
  {
    name: "Botanic Gardens",
    description: "A peaceful green oasis in the heart of Belfast",
    image: "img/botanic_gardens.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "Belfast",
    geo: { type: "Point", coordinates: [-5.9346, 54.5806] },
    rating: 4.5,
    duration: "1–2 hours",
    distance: "1.7km"
  },
  {
    name: "Titanic Quarter",
    description: "Historic shipbuilding district",
    image: "img/titanic_quarter.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "Belfast",
    geo: { type: "Point", coordinates: [-5.9078, 54.6079] },
    rating: 4.4,
    duration: "1–2 hours",
    distance: "2.5km"
  },
  {
    name: "Giants Causeway",
    description: "World Heritage basalt columns",
    image: "img/giants_causeway.jpg",
    category: "Adventure",
    difficulty: "Medium",
    location: "North Coast",
    geo: { type: "Point", coordinates: [-6.5116, 55.2408] },
    rating: 4.9,
    distance: "57km"
  },
  {
    name: "Mussendum Temple",
    description: "Cliff-top temple above Downhill Beach",
    image: "img/mussendum_temple.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "North Coast",
    geo: { type: "Point", coordinates: [-6.7895, 55.1894] },
    rating: 4.5,
    distance: "63km"
  },
  {
    name: "Ulster Museum",
    description: "Art, history & science museum",
    image: "img/botanic_gardens.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "Belfast",
    geo: { type: "Point", coordinates: [-5.9351, 54.5803] },
    rating: 4.7,
    distance: "1.2km"
  },
  {
    name: "Divis Mountain",
    description: "Panoramic views over Belfast",
    image: "img/divis_mountain.jpg",
    category: "Adventure",
    difficulty: "Medium",
    location: "Belfast",
    geo: { type: "Point", coordinates: [-6.0066, 54.6154] },
    rating: 4.6,
    distance: "4.3km"
  },
  {
    name: "Carrick-a-Rede Rope Bridge",
    description: "Famous rope bridge",
    image: "img/rope-bridge.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "North Coast",
    geo: { type: "Point", coordinates: [-6.3316, 55.2402] },
    rating: 4.6,
    distance: "62km"
  },
  {
    name: "The Dark Hedges",
    description: "Beech tree avenue",
    image: "img/dark_hedges.jpg",
    category: "Family Friendly",
    difficulty: "Easy",
    location: "Ballymoney",
    geo: { type: "Point", coordinates: [-6.3796, 55.1341] },
    rating: 4.6,
    distance: "49km"
  },
  {
    name: "Mourne Mountains",
    description: "Iconic mountain range",
    image: "img/mourne_mountains.jpg",
    category: "Nature & Trails",
    difficulty: "Hard",
    location: "Newcastle",
    geo: { type: "Point", coordinates: [-6.0350, 54.1750] },
    rating: 4.9,
    distance: "50km"
  },
  {
      name: "Dunluce Castle",
      description: "Dramatic medieval cliffside castle",
      image: "img/dunluce_castle.jpg",
      category: "Adventure",
      difficulty: "Easy",
      location: "Bushmills",
      geo: { type: "Point", coordinates: [-6.571, 55.202] },
      rating: 4.9,
      distance: "50km"
    },
  {
       name: "Belfast City Hall",
       description: "Iconic civic building",
       image: "img/city_hall.jpg",
       category: "Family Friendly",
       difficulty: "Easy",
       location: "Belfast",
       geo: { type: "Point", coordinates: [-5.9300, 54.5970] },
       rating: 4.9,
       distance: "50km"
    },
  {
       name: "Rathlin Island",
       description: "Rugged offshore island known for seabirds",
       image: "img/rathlin_island.jpg",
       category: "Adventure",
       difficulty: "Easy",
       location: "North Coast",
       geo: { type: "Point", coordinates: [-6.3333, 55.3000] },
       rating: 4.9,
       distance: "50km"
  },
  {
         name: "Marble Arch Caves",
         description: "Geological and heritage site straddling",
         image: "img/marble_caves.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Fermanagh",
         geo: { type: "Point", coordinates: [-7.7667, 54.4667] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Kilbroney Park",
         description: "Park near Rostrevor with scenic walks",
         image: "img/kilbroney.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Rostrevor",
         geo: { type: "Point", coordinates: [-6.1960, 54.1170] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Quoile Castle",
         description: "Town house near Downpatrick",
         image: "img/quoile_castle.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Downpatrick",
         geo: { type: "Point", coordinates: [-5.7080, 54.3270] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Carrickfergus Castle",
         description: "One of Ireland’s best‑preserved medieval Norman castles, overlooking Belfast Lough.",
         image: "img/carrickfergus_castle.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Carrickfergus",
         geo: { type: "Point", coordinates: [-5.8200, 54.7160] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Scrabo Tower",
         description: "19th‑century folly & lookout giving wide views over Strangford Lough and surrounding countryside.",
         image: "img/scrabo_tower.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Newtownards",
         geo: { type: "Point", coordinates: [-6.3333, 55.3000] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Slieve Gullion",
         description: "Highest point in County Armagh, with ancient burial cairns and mythic landscapes",
         image: "img/slieve_gullion.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Armagh",
         geo: { type: "Point", coordinates: [-6.4540, 54.2050] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Ardboe High Cross",
         description: "Tallest high cross in Northern Ireland, dating to the 9th–10th centuries",
         image: "img/ardboe_high_cross.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Ardboe, Tyrone",
         geo: { type: "Point", coordinates: [-6.6667, 54.6167] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Bushmills Distillery",
         description: "World’s oldest licensed whiskey distillery (est. 1784); tours & tastings",
         image: "img/bushmills_distillery.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Bushmills, North Coast",
         geo: { type: "Point", coordinates: [-6.5114, 55.2025] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Ulster Folk Museum",
         description: "Large open‑air museums showcasing NI’s traditional life and transport heritage",
         image: "img/folks_museum.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Cultra",
         geo: { type: "Point", coordinates: [-5.6972, 54.6510] },
         rating: 4.9,
         distance: "50km"
    },
  {
         name: "Londonderry Walls",
         description: "Exceptionally intact historic city walls surrounding NI’s second city",
         image: "img/londonderry_walls.jpg",
         category: "Adventure",
         difficulty: "Easy",
         location: "Londonderry",
         geo: { type: "Point", coordinates: [-7.3092, 54.9977] },
         rating: 4.9,
         distance: "50km"
    },
  {
           name: "Castle Ward",
           description: "Historic National Trust estate known for dual architectural styles and Game of Thrones location",
           image: "img/castle_ward.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Strangford",
           geo: { type: "Point", coordinates: [-5.5325, 54.4481] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Castlewellan Forest Park",
           description: "Scenic forest park with one of the world’s largest hedge mazes",
           image: "img/castlewellan_park.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Castlewellan",
           geo: { type: "Point", coordinates: [-5.7890, 54.1840] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Glenariff Forest Park",
           description: "Known as the “Queen of the Glens,” with scenic waterfall trails",
           image: "img/glenariff_park.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Glenariff",
           geo: { type: "Point", coordinates: [-6.1920, 55.0890] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Whiterocks Beach",
           description: "Striking limestone cliffs and broad sandy beach on the Causeway Coastal Route near Portrush; great for photos, walks, and dolphin sightings.",
           image: "img/whiterocks.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Portrush, North Coast",
           geo: { type: "Point", coordinates: [-6.6610, 55.2040] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Carnfunnock Country Park",
           description: "Large park with woodland walks, gardens, playgrounds, and coastal viewpoints between Larne and Ballygally",
           image: "img/carnfunnock.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Larne",
           geo: { type: "Point", coordinates: [-5.8110, 54.8690] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Glens of Antrim",
           description: "Nine lush valleys stretching from the Antrim Plateau to the sea, full of waterfalls, trails, and scenic villages",
           image: "img/glens_antrim.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Antrim",
           geo: { type: "Point", coordinates: [-6.2700, 55.1250] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Cushendun Village",
           description: "Charming coastal village with pretty harbour, sandy beach, and historic cottages; named among UK’s beautiful villages",
           image: "img/cushendun.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Cushendun, Antrim",
           geo: { type: "Point", coordinates: [-6.0260, 55.0770] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Silent Valley Resevoir",
           description: "Scenic upland reservoir fringed by peaks and the Mourne Wall; peaceful walks with mountain views",
           image: "img/silent_valley.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Newcastle",
           geo: { type: "Point", coordinates: [-6.1850, 54.1560] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Killyleagh Castle",
           description: "Picturesque castle sitting beside Strangford Lough with fine gardens and historic interiors",
           image: "img/killyleagh_castle.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Killyleagh",
           geo: { type: "Point", coordinates: [-5.5570, 54.6130] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Clare Glen",
           description: "Forest park with trails, scenic viewpoint spots, and distinctive outdoor area",
           image: "img/clare_glen.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Scarva",
           geo: { type: "Point", coordinates: [-6.43, 54.34] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Gortin Glens Forest Park",
           description: "Forest park with trails, scenic viewpoint spots, and distinctive outdoor area in the Sperrin Mountains",
           image: "img/gortin_glens.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Gortin, Tyrone",
           geo: { type: "Point", coordinates: [-7.0800, 54.8760] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Armagh Observatory & Planetarium",
           description: "Historic observatory and popular educational attraction with astronomy shows",
           image: "img/armagh_planetarium.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Armagh",
           geo: { type: "Point", coordinates: [-6.6490, 54.3550] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Ards Peninsula Coastal Route",
           description: "Scenic drive along Irish Sea coast with beaches, villages, and countryside views",
           image: "img/ards_peninsula.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Donaghadee",
           geo: { type: "Point", coordinates: [-5.50, 54.60] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Ballintoy Harbour",
           description: "Pretty harbour with clifftop views and quiet charm, also near GOT filming spots",
           image: "img/ballintoy_harbour.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Ballintoy",
           geo: { type: "Point", coordinates: [-6.3360, 55.2440] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Lurgan Park",
           description: "One of Ireland’s largest public parks with lakes, woodland paths, picnic areas, historic features, and seasonal gardens — perfect for family walks",
           image: "img/lurgan_park.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Lurgan",
           geo: { type: "Point", coordinates: [-6.32, 54.47] },
           rating: 4.9,
           distance: "50km"
      },
  {
           name: "Oxford island nature and discovery centre",
           description: "National Nature Reserve on the shores of Lough Neagh with bird hides, walking trails, wildlife exhibits, and panoramic lake views",
           image: "img/oxford_island.jpg",
           category: "Adventure",
           difficulty: "Easy",
           location: "Craigavon",
           geo: { type: "Point", coordinates: [-6.41, 54.48] },
           rating: 4.9,
           distance: "50km"
      },
];

async function seed() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/bit_project');
    console.log("Connected to MongoDB");

    await Place.deleteMany({});
    await Place.insertMany(places);
    console.log("Places added");
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.connection.close();
  }
}

seed();
