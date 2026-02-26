const mongoose = require('mongoose');
const { create } = require('./User');

const AppointmentSchema = new mongoose.Schema({
    apptDate:{
        type : Date,
        required: [true,'Please add an appointment date']
    },
    user:{
        type : mongoose.Schema.ObjectId,
        ref : 'User',
        required : true
    },
    hospital:{
        type : mongoose.Schema.ObjectId,
        ref: 'Hospital',
        required : true
    },
    createAt:{
        type : Date,
        default : Date.now
    }
});

module.exports = mongoose.model('Appointment',AppointmentSchema)