const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const auth = require('./routes/auth');
const mongoSanitize = require('@exortek/express-mongo-sanitize');
const helmet=require('helmet');
const {xss}=require('express-xss-sanitizer');
const rateLimit=require('express-rate-limit');
const cors=require('cors');
const hpp=require('hpp');
const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

dotenv.config({path:'./config/config.env'});

connectDB();

//Route files
const swaggerOptions = {
    swaggerDefinition: {
        openapi: '3.0.0',
        info: {
            title: 'Library API',
            version: '1.0.0',
            description: 'A simple Express VacQ API'
        }
        ,
        servers: [
            {
                url: 'http://localhost:5000/api/v1'
            }
        ]
    },
    apis: ['./routes/*.js']
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);

const hospitals = require('./routes/hospitals');
const appointments = require('./routes/appointments');

const app = express();
// Middleware must come BEFORE routes
app.use(express.json());
app.use(cookieParser());
app.use(mongoSanitize());
app.use(helmet());
app.use(xss());
app.use(cors());
//Prevent http param pollutions 
app.use(hpp());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));
//Rate Limiting 
const limiter=rateLimit({ 
        windowsMs:10*60*1000,//10 mins 
        max: 100 }); 
app.use(limiter);

//mount routers
app.use('/api/v1/hospitals', hospitals);
app.use('/api/v1/auth',auth);
app.use('/api/v1/appointments',appointments);

app.set('query parser','extended');


app.get('/',(req,res) =>{
    res.status(200).json({sucess:true,data:{id:1}});

});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT,console.log('Server running in ',process.env.NODE_ENV, ' mode on PORT : ',PORT));

process.on('unhandledRejection',(err,Promise) =>{
    console.log(`Error ${err.message}`);
    server.close(()=>process.exit(1));
});