const Hospital = require('../models/hospital');
const Appointment = require('../models/Appointment');


exports.getHospitals = async (req,res, next)=>{
    let query;
    
    //copy req.query
    const reqQuery = {...req.query};

    //Field to exclude
    const removeFields = ['select','sort','page','limit'];

    //Loop over removeFields and delete them from reqQuery
    removeFields.forEach(param => delete reqQuery[param]);
    console.log(reqQuery);

    //Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    query = Hospital.find(JSON.parse(queryStr)).populate('appointments');

    //Select fields
    if(req.query.select){
        const fields = req.query.select.split(',').join(' ');
        query = query.select(fields);
    }
    //Sort
    if(req.query.sort){
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('-createdAt');
    }
    
    //pagination
    const page = parseInt(req.query.page,10) || 1;
    const limit =parseInt(req.query.limit,10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
   
    

    try {
        //total documents in collection
        const total = await Hospital.countDocuments();
        query = query.skip(startIndex).limit(limit);

        //add req.query for filtering, sorting, pagination
        const hospitals = await query
        //pagination result
        const pagination = {};
        if(endIndex < total){
            pagination.next = {
                page: page + 1,
                limit
            }
        }
        if(startIndex > 0){
            pagination.prev = {
                page: page - 1,
                limit
            }
        }

        res.status(200).json({success:true, count:hospitals.length, pagination , data:hospitals});
    } catch (err) {
        res.status(400).json({success:false, msg:err.message});
    }
    // res.status(200).json({success:true,msg:'show all hospitals'});
};

exports.getHospital = async (req,res) =>{

    try {
        const hospital = await Hospital.findById(req.params.id);
        if(!hospital){ 
            return res.status(400).json({success:false, msg:'hospital not found'});
        }
        res.status(200).json({success:true, data:hospital});
    } catch (err) {
        res.status(400).json({success:false, msg:err.message});
    }
    // res.status(200).json({success:true,msg:`show hospitals ${req.params.id}`});
};

exports.createHospital = async (req,res,next) => {
    try {
        const hospital = await Hospital.create(req.body);
        return res.status(201).json({success:true, data:hospital});
    } catch (err) {
        // Validation error
        if (err.name === 'ValidationError') {
            return res.status(400).json({success:false, msg: err.message});
        }
        // Duplicate key error
        if (err.code === 11000) {
            const field = Object.keys(err.keyValue || {})[0];
            const value = err.keyValue ? err.keyValue[field] : undefined;
            return res.status(400).json({success:false, msg: `Duplicate value for '${field}': ${value}`});
        }
        // Generic server error — return only the message to avoid circular JSON
        console.error(err);
        return res.status(500).json({success:false, msg: err.message});
    }
};

exports.updateHospital = async (req,res,next) => {
    try {
        const hospital = await Hospital.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if(!hospital){
            return res.status(400).json({success:false, msg:'hospital not found'});
        }
        res.status(200).json({success:true, data:hospital});
    } catch (err) {
        res.status(400).json({success:false, msg:err.message});
    }
    // res.status(200).json({success:true,msg:`Update hospitals ${req.params.id}`});
};

exports.deleteHospital = async (req,res,next) =>{
    try {
        const hospital = await Hospital.findById(req.params.id);

        if(!hospital){
            return res.status(400).json({success:false, msg:'hospital not found'});
        }
        
        await Appointment.deleteMany({hospital:req.params.id});
        await Hospital.deleteOne({_id:req.params.id});
        
        res.status(200).json({success:true, data:{}});
    } catch (err) {
        res.status(400).json({success:false, msg:err.message});
    }
    // res.status(200).json({success:true,msg:`Delete hospital ${req.params.id}`});
};