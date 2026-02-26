const Appointment = require('../models/Appointment');
const Hospital = require('../models/hospital');

exports.getAppointments = async (req,res) =>{
    let query;
    //general users can see only their appointments
    if(req.user.role !== 'admin'){
        query = Appointment.find({user:req.user.id}).populate({
            path:'hospital',
            select:'name province tel'
        });
    }else{
        if(req.params.hospitalId){
            console.log(req.params.hospitalId);
            query = Appointment.find({hospital:req.params.hospitalId}).populate({
                path:'hospital',
                select:'name province tel'
            });
        }else{
            query = Appointment.find().populate({
                path:'hospital',
                select:'name province tel'
            });
        }
    }
    try {
        const appointments = await query;
        res.status(200).json({
            success:true,
            count:appointments.length,
            data:appointments
        });
    } catch (error){
        console.log(error);
        return res.status(500).json({success:false, message:"can not find appointments"}); 
    }
};

exports.getAppointment = async (req,res,next) =>{
    try {
        const appointment = await Appointment.findById(req.params.id).populate({
            path:'hospital',
            select:'name province tel'
        });
        if(!appointment){
            return res.status(400).json({success:false, msg:'appointment not found'});  
        }
        res.status(200).json({success:true, data:appointment});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false, message:"can not find appointment"}); 
    }
};

exports.addAppointment = async (req,res,next) =>{
    try{
        req.body.hospital = req.params.hospitalId;

        const hospital = await Hospital.findById(req.params.hospitalId);
        
        if(!hospital){
            return res.status(400).json({success:false, msg:'hospital not found'});
        }

        //add user to req.body
        req.body.user = req.user.id;

        //check for existing appointment
        const existingAppointment = await Appointment.find({user:req.user.id});
        //if the user is not admin, they can only create 3 appointments per hospital
        if(existingAppointment.length >= 3 && req.user.role !== 'admin'){
            return res.status(400).json({success:false, msg:'You have already made 3 appointments for this hospital'});
        }

        const appointment = await Appointment.create(req.body);
        res.status(200).json({success:true, data:appointment});
    }catch (error) {
        console.log(error);
        return res.status(500).json({success:false, message:"can not create appointment", error:error.message});
    }
};

exports.updateAppointment = async (req,res,next) =>{
    try{
        let appointment = await Appointment.findById(req.params.id);

        if(!appointment){
            return res.status(400).json({success:false, msg:'appointment not found'});
        }


        //make sure user is appointment owner
        if(appointment.user.toString() !== req.user.id && req.user.role !== 'admin'){
            return res.status(401).json({success:false, msg:'You are not authorized to update this appointment'});
        }


        appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
            new:true,
            runValidators:true
        });

        res.status(200).json({success:true, data:appointment});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false, message:"can not update appointment", error:error.message});
    }
};

exports.deleteAppointment = async (req,res,next) =>{
    try{
        const appointment = await Appointment.findById(req.params.id);

        if(!appointment){
            return res.status(400).json({success:false, msg:'appointment not found'});
        }


        //make sure user is appointment owner
        if(appointment.user.toString() !== req.user.id && req.user.role !== 'admin'){
            return res.status(401).json({success:false, msg:'You are not authorized to delete this appointment'});
        }
    


        await appointment.deleteOne();
        res.status(200).json({success:true, data:{}});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false, message:"can not delete appointment", error:error.message});
    }
};