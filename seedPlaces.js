const mongoose = require('mongoose');
const Place = require('./models/Place');

const places = [
  {
    name: "Cave Hill Walk",
    description: "Scenic hill walk overlooking Belfast",
    ext_description: "A walk up Cave Hill is a refreshing escape into nature with some of the best views in Belfast. The path winds steadily uphill through open grassland and rocky trails, with the landscape becoming more dramatic as you climb. Along the way, you’ll spot rugged cliffs, grazing animals, and wide stretches of sky that make the walk feel peaceful and expansive. Reaching the viewpoint at the top is especially rewarding, offering panoramic views across Belfast city, Belfast Lough, and on clear days, the distant coastline. It’s a perfect blend of gentle adventure, fresh air, and quiet reflection.",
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
    ext_description: "Botanic Gardens is a peaceful green space in the heart of Belfast, popular with locals and visitors alike. The park is ideal for relaxed walks, picnics, and enjoying seasonal flower displays. At its centre stands the historic Palm House, a beautifully restored Victorian glasshouse filled with tropical plants. Nearby, the Tropical Ravine offers a unique, jungle-like atmosphere with exotic species and flowing water. With open lawns, tree-lined paths, and a lively atmosphere close to cafés and the university area, Botanic Gardens is perfect for unwinding while still feeling connected to the city.",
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
    ext_description: "The Titanic Quarter is a modern waterfront area steeped in Belfast’s industrial and maritime history. Visitors can explore the award-winning Titanic Belfast museum, which tells the story of the ship’s design, construction, and tragic voyage. The surrounding docks and slipways give a sense of the scale of shipbuilding that once dominated the area. There are also walking paths along the water, public art installations, and cafés overlooking the marina. It’s a place where history and modern development meet, offering both education and leisure.",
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
    ext_description: "The Giant’s Causeway is one of Northern Ireland’s most iconic natural landmarks. Made up of thousands of interlocking basalt columns formed by volcanic activity, the landscape feels otherworldly. Visitors can walk along the stones, explore coastal paths, and take in dramatic views of the Atlantic Ocean. The site is rich in folklore, particularly the legend of the giant Finn McCool, which adds to its magic. With clifftop walks, a visitor centre, and constantly changing light and weather, it’s an unforgettable experience.",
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
    ext_description: "Mussenden Temple sits dramatically on the edge of a cliff overlooking the Atlantic Ocean and Downhill Strand. Inspired by classical architecture, the small circular building offers stunning panoramic views of the coastline and sea below. The surrounding area is ideal for walking, photography, and quiet reflection. On clear days, you can see far along the coast, and the sound of the waves adds to the sense of calm. It’s a striking blend of natural beauty and historic elegance.",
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
    ext_description: "The Ulster Museum is a diverse and engaging attraction located beside Botanic Gardens in Belfast. Inside, visitors can explore exhibitions on art, history, archaeology, and natural sciences. From ancient artefacts and Irish history to modern art and dinosaur fossils, there is something for all ages. Interactive displays and temporary exhibitions keep the experience fresh and educational. The museum is free to enter, making it an accessible and enriching stop for anyone interested in culture, learning, and discovery.",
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
    ext_description: "Divis Mountain offers a rugged and rewarding walking experience just outside Belfast. The paths lead across open hills and moorland, with sweeping views over the city, Belfast Lough, and beyond. On clear days, you can see as far as Scotland. The area feels wild and exposed, making it ideal for those who enjoy fresh air and dramatic scenery. It’s a great spot for walking, photography, and experiencing a sense of space and freedom close to the city.",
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
    ext_description: "The Carrick-a-Rede Rope Bridge is a thrilling attraction on the north coast. Suspended high above the sea, the bridge connects the mainland to a small rocky island once used by salmon fishermen. Crossing it offers dramatic views of crashing waves, cliffs, and the open ocean. The surrounding coastal paths are equally impressive, with opportunities for walking and wildlife spotting. It’s an exciting experience that combines adrenaline, history, and breathtaking scenery.",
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
    ext_description: "The Dark Hedges is a hauntingly beautiful avenue of beech trees that forms a natural tunnel over the road. Planted centuries ago, the twisted branches create an atmospheric setting that changes with the seasons. It’s a popular spot for photography and quiet walks, especially early in the morning or evening. The location gained fame through film and television, adding to its mystique. Despite its popularity, it retains a sense of mystery and timeless charm.",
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
    ext_description: "The Mourne Mountains are a vast and stunning mountain range offering some of the best outdoor experiences in Northern Ireland. With a network of trails, the area is perfect for hiking, climbing, and exploring. Granite peaks rise sharply from the surrounding countryside, and many routes offer views of the sea. The mountains feel wild and peaceful, making them ideal for adventure and escape. Whether tackling a summit or enjoying a gentle walk, the Mournes are truly inspiring.",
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
      ext_description: "Dunluce Castle is a dramatic medieval ruin perched on a cliff above the sea. The castle’s location gives it a powerful and slightly haunting presence, with waves crashing below. Visitors can explore the remains of towers, courtyards, and walls while learning about its turbulent history. The views along the coast are spectacular, making it a favourite for photography. Dunluce Castle perfectly captures the rugged beauty and rich history of the north coast.",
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
       ext_description: "Belfast City Hall is a grand Edwardian building located at the heart of the city. Surrounded by landscaped gardens, it’s a popular meeting point and place to relax. Inside, visitors can take guided tours to learn about Belfast’s history and architecture. The memorials and exhibitions add depth to the experience. At night, the building is often illuminated in different colours, giving it a striking presence. It’s both a civic landmark and a welcoming public space.",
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
       ext_description: "Rathlin Island offers a peaceful escape off the north coast of Northern Ireland. Reached by ferry, the island is known for its wildlife, especially seabirds and seals. Walking and cycling routes allow visitors to explore cliffs, beaches, and quiet lanes. The slower pace of life makes it ideal for relaxation and nature appreciation. With stunning coastal views and a strong sense of community, Rathlin Island feels remote yet deeply rewarding.",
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
         ext_description: "Marble Arch Caves is an underground cave system formed by water flowing through limestone. Guided tours take visitors through chambers filled with stalactites, stalagmites, and flowing rivers. The experience is both educational and awe-inspiring, revealing a hidden world beneath the landscape. Above ground, the surrounding parkland offers scenic walks and picnic areas. It’s a fascinating destination that combines geology, adventure, and natural beauty.",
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
         ext_description: "Kilbroney Park is a scenic park set against the backdrop of the Mourne Mountains near Rostrevor. It offers walking and cycling trails, forest paths, and open spaces for picnics. The famous Cloughmore Stone is nearby, offering panoramic views over Carlingford Lough. The park is ideal for families, outdoor enthusiasts, and anyone seeking fresh air. Its mix of woodland, mountain scenery, and coastal views makes it especially appealing.",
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
         ext_description: "Quoile Castle is a small but striking 16th-century tower house set in a tranquil riverside location. The surrounding area is ideal for walking, birdwatching, and enjoying nature. Although the castle itself is not open inside, its exterior and setting make it a charming stop. The nearby paths follow the River Quoile, offering peaceful views and wildlife. It’s a quiet place that blends history with natural surroundings.",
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
         ext_description: "Carrickfergus Castle is one of the best-preserved medieval castles in Northern Ireland. Located on the shore of Belfast Lough, it offers impressive views of the sea and surrounding area. Visitors can explore thick stone walls, towers, and exhibitions detailing centuries of history. The castle’s strategic position highlights its importance in defending the town. It’s an engaging mix of history, architecture, and coastal scenery.",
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
         ext_description: "Scrabo Tower stands high above the surrounding countryside, offering sweeping views of Strangford Lough and beyond. Reached by a short walk, the tower is a striking landmark and a rewarding viewpoint. The surrounding woods and trails make it ideal for walking and exploring. On clear days, the views stretch far across land and water. It’s a peaceful place that combines light exercise with impressive scenery.",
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
         ext_description: "Slieve Gullion is a volcanic mountain offering scenic walks and panoramic views across South Armagh. Trails wind through forested areas and open hillsides, leading to viewpoints that overlook lakes and countryside. The mountain is steeped in mythology, adding a sense of mystery to the experience. It’s popular with walkers seeking a rewarding climb without extreme difficulty. The mix of legend, nature, and views makes it a memorable destination.",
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
         ext_description: "Ardboe High Cross is an impressive early Christian monument located beside a peaceful churchyard near Lough Neagh. The cross is richly carved with biblical scenes and intricate designs. Visitors can walk around the site and enjoy the quiet, reflective atmosphere. The nearby lakeshore adds to the sense of calm and history. It’s a meaningful place that connects art, faith, and heritage.",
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
         ext_description: "Bushmills Distillery is one of the oldest licensed whiskey distilleries in the world. Visitors can take guided tours to learn about the whiskey-making process, from grain to glass. Tastings offer a chance to sample different varieties, while the shop sells exclusive products. Set in a historic village near the north coast, the distillery blends tradition with craftsmanship. It’s a must-visit for those interested in Irish whiskey and local heritage.",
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
         ext_description: "The Ulster Folk Museum offers an immersive journey into Northern Ireland’s past. Set in a rural landscape, it features traditional buildings, farms, and workshops. Costumed guides demonstrate old crafts and daily life, bringing history to life. Visitors can explore at their own pace, enjoying both indoor and outdoor exhibits. It’s an engaging and educational experience for all ages.",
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
         ext_description: "The Londonderry Walls are the only completely intact city walls in Ireland. Walking the walls offers views over the city, River Foyle, and surrounding areas. Information panels explain key historical events, including the famous Siege of Derry. The route is easy to follow and full of character. It’s a powerful way to experience the city’s history while enjoying a scenic walk.",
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
           ext_description: "Castle Ward is a unique historic estate set on the shores of Strangford Lough, offering a mix of culture, scenery, and outdoor activity. Visitors can explore the contrasting architectural styles of the house, stroll through landscaped gardens, or enjoy walking and cycling trails that wind through woodland and along the water’s edge. The estate is also popular for canoeing and scenic picnics. Its wide open spaces and peaceful setting make it ideal for relaxed exploration, while its use as a filming location adds extra interest for visitors.",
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
           ext_description: "Castlewellan Forest Park is a spacious woodland park known for its scenic trails and views of the Mourne Mountains. It is ideal for walking, cycling, and family outings, with well-maintained paths suitable for all abilities. The Peace Maze, one of the largest hedge mazes in the world, is a popular attraction within the park. Open lawns and forested areas provide plenty of space to relax and unwind. The combination of outdoor activity and natural beauty makes it a favourite destination year-round.",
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
           ext_description: "Glenariff Forest Park is famous for its lush woodland scenery and impressive waterfalls. A network of trails leads visitors through forests, along rivers, and past cascading falls, offering beautiful viewpoints throughout the walk. The park is suitable for both short strolls and longer hikes, with picnic areas available along the way. The sound of flowing water and the dense greenery create a calm, refreshing atmosphere. Often referred to as the ‘Queen of the Glens’, it showcases the best of Northern Ireland’s natural landscapes.",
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
           ext_description: "Whiterocks Beach is a wide sandy beach backed by striking white limestone cliffs along the north coast. It is a popular spot for walking, relaxing, and enjoying sea views, with plenty of open space to explore. The beach is also known for its dramatic rock formations and caves, which add character to the coastline. Surfers are often seen in the water, while photographers enjoy capturing the scenery at sunset. The fresh sea air and open horizon make it an ideal coastal escape.",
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
           ext_description: "Carnfunnock Country Park is a well-kept park offering a mix of gardens, woodland walks, and open green areas. It is particularly suited to families, with features such as a maze, playground, and picnic spots. Scenic paths lead through landscaped areas with seasonal flowers and coastal views. The park provides a relaxed environment for gentle walks or a day outdoors. Its combination of activities and natural surroundings makes it an enjoyable destination for visitors of all ages.",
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
           ext_description: "The Glens of Antrim are a collection of beautiful valleys stretching from the mountains down to the coast. Each glen offers its own scenery, with rivers, forests, farmland, and small villages along the way. The area is ideal for scenic drives, walking, and photography, with constantly changing landscapes. The glens feel peaceful and unspoilt, offering a strong connection to nature. Exploring the area at a slow pace allows visitors to fully appreciate its charm and natural beauty.",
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
           ext_description: "Cushendun is a small coastal village set between rolling hills and the sea. Known for its traditional white cottages and quiet atmosphere, it is a great place for peaceful walks and relaxation. Coastal paths lead to nearby caves and scenic viewpoints overlooking the water. The village has a timeless feel, with little traffic and a strong sense of calm. Cushendun is ideal for visitors looking to escape busy areas and enjoy a slower pace of life.",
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
           ext_description: "Silent Valley Reservoir is a tranquil area located within the Mourne Mountains, surrounded by dramatic peaks and open countryside. A well-maintained path circles the reservoir, making it ideal for easy walks with scenic views. The calm water reflects the surrounding mountains, creating excellent photo opportunities. The area is quiet and peaceful, perfect for picnics, walking, or simply enjoying the surroundings. Its natural setting makes it a popular destination for those seeking fresh air and relaxation.",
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
           ext_description: "Killyleagh Castle is a striking landmark overlooking Strangford Lough, easily recognised by its tall turrets and distinctive shape. Although privately owned, the castle’s exterior can be admired from the nearby village and shoreline. The surrounding area is pleasant to explore on foot, with views across the lough and local boats. The castle adds a fairy-tale feel to the landscape and is a popular spot for photographs. It remains an eye-catching feature of the local area.",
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
           ext_description: "Clare Glen is a peaceful woodland area ideal for gentle walks and quiet exploration. A narrow path follows a river through the glen, crossing small bridges and passing beneath tall trees. The sound of flowing water and birds creates a calming atmosphere throughout the walk. It is especially attractive during spring and summer when the area is full of colour. Clare Glen is perfect for visitors seeking a relaxing nature walk away from busy locations.",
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
           ext_description: "Gortin Glens Forest Park offers a range of forest trails suitable for walking, cycling, and family outings. The routes vary in length, allowing visitors to choose a walk that suits their pace. Streams and small waterfalls add interest along the paths, while picnic areas provide places to rest. The park is well maintained and accessible, making it welcoming for all ages. Its forest setting provides a refreshing outdoor experience in a calm environment.",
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
           ext_description: "Armagh Observatory and Planetarium is a science-based attraction focused on astronomy and space. Visitors can enjoy interactive exhibits, educational displays, and planetarium shows that explain the universe in an engaging way. The surrounding grounds offer pleasant walks and views of the city. The attraction is suitable for all ages, combining learning with entertainment. It provides a unique experience that inspires curiosity and interest in science and space.",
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
           ext_description: "The Ards Peninsula Coastal Route is a scenic drive that follows the coastline, offering views of the sea, farmland, and small settlements. Along the route are beaches, historical sites, and walking spots that encourage exploration. The drive is relaxed and varied, with frequent opportunities to stop and take in the scenery. It is ideal for a day trip, allowing visitors to experience coastal landscapes at an unhurried pace.",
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
           ext_description: "Ballintoy Harbour is a small, traditional harbour surrounded by cliffs and rugged coastline. It is a popular location for photography, with dramatic views of the sea and rocky shore. Visitors can explore the harbour area or follow nearby coastal paths for elevated viewpoints. The setting feels wild and atmospheric, especially in changing weather. Ballintoy Harbour captures the raw beauty of Northern Ireland’s north coast.",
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
           ext_description: "Lurgan Park is a large public park offering open green spaces, walking paths, and a central lake. It is well suited to jogging, casual walks, or relaxing outdoors. The park changes with the seasons, providing colourful scenery and opportunities to spot wildlife. Benches and open areas make it ideal for picnics or quiet breaks. As an urban park, it provides a calm escape within the town.",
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
           ext_description: "Oxford Island Nature and Discovery Centre is located on the shores of Lough Neagh and focuses on wildlife and conservation. Visitors can explore walking trails, lakeside paths, and birdwatching areas. The centre features interactive exhibits that explain local ecosystems and nature. It is both educational and relaxing, making it suitable for families and nature enthusiasts. The peaceful setting encourages visitors to slow down and connect with the natural environment.",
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
