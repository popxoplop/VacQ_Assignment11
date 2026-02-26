const mongoose = require('mongoose');

const connectDB = async ()=>{

    mongoose.set('strictQuery',true);
    // Allow populating virtuals that aren't explicit schema paths (disable strict populate)
    mongoose.set('strictPopulate', false);
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB connected : ${conn.connection.host}`);
}

module.exports = connectDB;