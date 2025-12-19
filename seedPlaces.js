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

];

async function seed() {
    await Place.deleteMany();
    await Place.insertMany(places);
    console.log("Places added");
    mongoose.connection.close();
}

seed();
