const mongoose = require('mongoose');
const Place = require('./models/Place');

mongoose.connect('mongodb://127.0.0.1:27017/bit_project');

const places = [
    {
        name: "Cave Hill Walk",
        description: "Scenic hill walk overlooking Belfast",
        image: "img/cave_hill.jpg",
        category: "Trails",
        difficulty: "Easy",
        location: "Belfast",
        rating: 4.8,
        duration: "1–2 hours",
        ageGroup: "All Ages",
        distance: "2.9km",
    },
    {
        name: "Botanic Gardens",
        description: "A peaceful green oasis in the heart of Belfast, the Botanic Gardens feature beautiful glasshouses, vibrant flower displays, and walking paths perfect for a relaxing stroll",
        image: "img/botanic_gardens.jpg",
        category: "Family Friendly",
        difficulty: "Easy",
        duration: "1–2 hours",
        location: "Belfast",
        rating: 4.5,
        distance: "1.7km"
    },
    {
        name: "Titanic Quarter",
        description: "A dynamic waterfront district where Belfast’s shipbuilding heritage meets modern attractions, the Titanic Quarter is home to the world famous Titanic Belfast museum, historic docks, and lively restaurants ",
        image: "img/titanic_quarter.jpg",
        category: "Family Friendly",
        difficulty: "Easy",
        duration: "1–2 hours",
        location: "Belfast",
        rating: 4.4,
        distance: "2.5km"
    },
    {
        name: "Giants Causeway",
        description: "A stunning  World Heritage site featuring thousands of interlocking basalt columns formed by ancient volcanic activity along Northern Ireland’s rugged coast",
        image: "img/giants_causeway.jpg",
        category: "Adventure",
        difficulty: "Medium",
        duration: "2-3 hours",
        location: "North Coast",
        rating: 4.9,
        distance: "57km"
    },
    {
         name: "Mussendum Temple",
         description: "A dramatic cliff-top temple overlooking Downhill Beach, offering breathtaking views of the Atlantic Ocean and a glimpse into 18th-century architecture and history.",
         image: "img/mussendum_temple.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "1–2 hours",
         location: "North Coast",
         rating: 4.5,
         distance: "63km"
    },
    {
         name: "Ulster Museum",
         description: "The Ulster Museum in Belfast offers a fascinating journey through Northern Ireland’s art, history, and natural science, featuring everything from ancient artifacts and dinosaur skeletons to contemporary art.",
         image: "img/botanic_gardens.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "1–2 hours",
         location: "Belfast",
         rating: 4.7,
         distance: "1.2km"
    },
    {
         name: "Divis Mountain",
         description: "Offering panoramic views over Belfast and beyond, Divis Mountain is a scenic spot for hiking and photography, with well marked trails and breath-taking vistas of Northern Ireland’s landscape.",
         image: "img/divis_mountain.jpg",
         category: "Adventure",
         difficulty: "Medium",
         duration: "4-6 hours",
         location: "Belfast",
         rating: 4.6,
         distance: "4.3km"
    },
    {
         name: "Lagan Towpath",
         description: "A tranquil walking, running and cycling route along the River Lagan, the Towpath offers scenic views, wildlife spotting, and a peaceful escape connecting Belfast to the countryside",
         image: "img/lagan_towpath.jpg",
         category: "Nature & Trails",
         difficulty: "Medium",
         duration: "2-3 hours",
         location: "Belfast",
         rating: 4.2,
         distance: "1.2km"
    },
    {
         name: "Belfast Zoo",
         description: "Set on the scenic slopes of Cave Hill, Belfast Zoo is home to over 120 species from around the world, offering a fun and educational day out with stunning views over the city.",
         image: "img/belfast_zoo.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Belfast",
         rating: 4.5,
         distance: "5.7km"
    },
{
         name: "Carrick-a-Rede Rope Bridge",
         description: "UNESCO World Heritage Site of unique hexagonal basalt columns",
         image: "img/rope-bridge.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "North Coast",
         rating: 4.6,
         distance: "62km"
    },
{
         name: "Crumlin Road Gaol",
         description: "Historic Victorian jail offering guided tours",
         image: "img/crumlin_gaol.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Belfast",
         rating: 4.6,
         distance: "4.9km"
    },
{
         name: "Belfast Castle",
         description: "Picturesque castle with gardens & panoramic views.",
         image: "img/belfast_castle.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Belfast",
         rating: 4.2,
         distance: "7.1km"
    },
{
         name: "The dark hedges",
         description: "Beautiful tunnel of beech trees famed as a Game of Thrones backdrop.",
         image: "img/dark_hedges.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "1-2 hours",
         location: "Ballymoney",
         rating: 4.6,
         distance: "49km"
    },
{
         name: "Ballintoy Harbour",
         description: "Charming fishing harbour and coastal photo spot.",
         image: "img/ballintoy_harbour.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "3-4 hours",
         location: "Ballintoy - North Coast",
         rating: 4.8,
         distance: "61km"
    },
{
         name: "Mount Stewart",
         description: "Elegant stately home with world-class gardens",
         image: "img/mount_stewart.jpg",
         category: "Adventure",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Newtownards",
         rating: 4.2,
         distance: "19km"
    },
{
         name: "Oxford island Nature Reserve",
         description: "Wetland reserve ideal for birdwatching & walking.",
         image: "img/oxford_island.jpg",
         category: "Nature & trails",
         difficulty: "Easy",
         duration: "3-4 hours",
         location: "Craigavon",
         rating: 4.2,
         distance: "24km"
    },
{
         name: "Kinbane Castle",
         description: "Ruined clifftop castle with wild views",
         image: "img/kinbane_castle.jpg",
         category: "Adventure",
         difficulty: "Medium",
         duration: "2-3 hours",
         location: "BallyCastle - North Coast",
         rating: 4.4,
         distance: "59km"
    },
{
         name: "Game of thrones - Studio Tour",
         description: "Interactive Game of Thrones experience and sets.",
         image: "img/game_thrones.jpg",
         category: "Adventure",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Banbridge",
         rating: 4.6,
         distance: "28km"
    },
{
         name: "Marble Arch Caves",
         description: "Spectacular limestone cave system with guided tours.",
         image: "img/marble_caves.jpg",
         category: "Adventure",
         difficulty: "Medium",
         duration: "2-3 hours",
         location: "Enniskillen",
         rating: 4.3,
         distance: "44km"
    },
{
         name: "Derry Walls",
         description: "Historic 17th-century defensive walls with panoramic city views.",
         image: "img/derry_walls.jpg",
         category: "Adventure",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Londonderry",
         rating: 4.5,
         distance: "71km"
    },
{
         name: "Tollymore Forest Park",
         description: "Forested park with trails and Game of Thrones filming sites.",
         image: "img/tollymore.jpg",
         category: "Adventure",
         difficulty: "Medium",
         duration: "3-4 hours",
         location: "Newcastle",
         rating: 4.6,
         distance: "52km"
    },
{
         name: "Scrabo Tower",
         description: "19th-century tower with sweeping views over Strangford Lough.",
         image: "img/scrabo_tower.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "3-4 hours",
         location: "Newtownards",
         rating: 4.1,
         distance: "21km"
    },
{
         name: "Mourne Mountains",
         description: "Iconic mountain range with world-class hiking.",
         image: "img/mourne_mountains.jpg",
         category: "Nature & Trails",
         difficulty: "Hard",
         duration: "4-6 hours",
         location: "Newcastle",
         rating: 4.9,
         distance: "50km"
    },
{
         name: "St Georges Market",
         description: "Historic market with local food & crafts.",
         image: "img/georges_market.jpg",
         category: "Family Friendly",
         difficulty: "Easy",
         duration: "1-2 hours",
         location: "Belfast",
         rating: 4.6,
         distance: "4.3km"
    },
{
         name: "Delamont Country Park",
         description: "Woodland park with lough views & picnic spots.",
         image: "img/delamont.jpg",
         category: "Nature & Trails",
         difficulty: "Easy",
         duration: "3-4 hours",
         location: "Downpatrick",
         rating: 4.5,
         distance: "17km"
    },
{
         name: "Old Bushmills Distillery ",
         description: "Historic whiskey distillery with tours & tastings.",
         image: "img/bushmills_distillery.jpg",
         category: "Adventure",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Bushmills - North Coast",
         rating: 4.5,
         distance: "67km"
    },
{
         name: "Rathlin Island",
         description: "Peaceful island with seabirds, Puffins & lighthouse views.",
         image: "img/rathlin_island.jpg",
         category: "Adventure",
         difficulty: "Easy",
         duration: "4-6 hours",
         location: "Ballymoney",
         rating: 4.5,
         distance: "67km"
    },
{
          name: "Clare Glen Forest Park",
          description: "Forest & lakes with walks and picnic areas.",
          image: "img/clare_glen.jpg",
          category: "Nature & Trails",
          difficulty: "Easy",
          duration: "2-3 hours",
          location: "Armagh",
          rating: 4.9,
          distance: "38km"
    },
{
         name: "Carnfunnock Country Park",
         description: "Gardens, trails, and family outdoor activities.",
         image: "img/carnfunnock.jpg",
         category: "Nature & Trails",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Larne",
         rating: 4.5,
         distance: "23km"
    },
{
         name: "Antrim Castle Gardens",
         description: "Historic gardens next to picturesque ruins",
         image: "img/castle_gardens.jpg",
         category: "Nature & Trails",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Antrim",
         rating: 4.3,
         distance: "22km"
    },
{
         name: "Silent Valley Resevoir",
         description: "Scenic mountain reservoir and walks.",
         image: "img/silent_valley.jpg",
         category: "Nature & Trails",
         difficulty: "Easy",
         duration: "2-3 hours",
         location: "Newcastle",
         rating: 4.5,
         distance: "44km"
    },

];

async function seed() {
    await Place.deleteMany();
    await Place.insertMany(places);
    console.log("Places added");
    mongoose.connection.close();
}

seed();
