const User = require('../models/User');
//get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) =>{
    const token = user.getSignedJwtToken();
    const options = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        httpOnly: true
    }
    if(process.env.NODE_ENV === 'production'){
        options.secure = true;
    }
    res.status(statusCode).cookie('token', token, options).json({success:true, token});
}
exports.register = async (req,res,next) =>{
    try {
        const {name,email,password,role} = req.body;
        
        // Validate required fields
        if(!name || !email || !password){
            return res.status(400).json({success:false,error:'Please provide name, email and password'});
        }

        const user = await User.create({
            name,
            email,
            password,
            role
        });
        //jwt token
        // const token = user.getSignedJwtToken();
        // res.status(200).json({success:true,token});
        sendTokenResponse(user, 200, res);
    } catch (error) {
        console.log(error);
        
        // Handle duplicate email error
        if(error.code === 11000){
            return res.status(400).json({
                success: false,
                error: 'Email already exists'
            });
        }
        
        res.status(400).json({
            success: false,
            error: error.message
    });
    }

}   

exports.login = async (req,res,next) =>{
    try{
        const {email,password} = req.body;

        if(!email || !password){
            return res.status(400).json({success:false,error:'Please provide an email and password'});
        }

        //check for user
        const user = await User.findOne({email}).select('+password');
        if(!user){
            return res.status(400).json({success:false,error:'Invalid credentials'});
        }

        //check if password matches
        const isMatch = await user.matchPassword(password);
        if(!isMatch){
            return res.status(400).json({success:false,error:'Invalid credentials'});
        }

        //create token
        // const token = user.getSignedJwtToken();
        // res.status(200).json({success:true,token});
        sendTokenResponse(user, 200, res);
    }catch(error){
        return res.status(400).json({success:false,msg : 'Can not convert email or password to string'});
    }
    
};

//get current logged in user
exports.getMe = async (req,res,next) =>{
    const user = await User.findById(req.user.id);
    res.status(200).json({success:true, data:user});
};

//@desc Log user out / clear cookie
//@route GET /api/v1/auth/logout
//@access Private

exports.logout = async (req,res,next) =>{
    res.cookie('token', 'none', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });

    res.status(200).json({
        success: true,
        data: {}
    });
};