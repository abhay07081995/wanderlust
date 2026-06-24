
if(process.env.NODE_ENV!=="production"){
    require('dotenv').config();
}

// console.log(process.env.SECRET);



const express = require('express');
const app = express();

const mongoose = require('mongoose');
const Listing = require('./models/listing.js');

const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const expressError=require("./utils/expressError.js");
const { listingSchema,reviewSchema} = require('./schema.js');
const Review=require('./models/review.js');
const cookieParser=require('cookie-parser');
const session = require('express-session')
const { MongoStore } = require('connect-mongo');
const flash = require('connect-flash');
const passport=require('passport');
const localStrategy=require('passport-local');
const User=require('./models/user.js');

const listings=require('./routes/listing.js');
const reviews=require('./routes/review.js');
const users=require('./routes/user.js');
const { maxHeaderSize } = require('http');

app.engine('ejs', ejsMate);




app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser("secretCode"));


// const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";
const dbUrl=process.env.ATLASDB_URL;


main().then(()=>{
    console.log("Connected to MongoDB");
}).catch((err)=>{
    console.log(err);
});

async function main() {
  await mongoose.connect(dbUrl);
}


console.log(MongoStore);


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error",(err)=>{
    console.log("ERROR in MONGO SESSION STORE",err);

})

const sessionOption={
    store:store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true, //cross script attack se bachav ke liye httpOnly true karna chahiye
    }
}




app.use(session(sessionOption));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    // console.log(res.locals.success);
    res.locals.currentUser=req.user;
    next();
})


// app.get("/", (req, res) => {
//     res.send("Hello World");
// });







// app.get("/testListings",  async(req, res) => {
//     const listing1 = new Listing({
//         title: "Beautiful Beach House",
//         description: "A stunning beach house with ocean views.",
//         images: "https://unsplash.com/photos/white-and-brown-concrete-building-under-blue-sky-during-daytime-_TPTXZd9mOo",
//         price: 250,
//         location: "Malibu",
//         country: "USA"
//     });
    
//     await listing1.save();
//     console.log("Listing saved to database");
//     res.send("Successfully added listing to database");
//     });


// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     });
//     let registerUser=await User.register(fakeUser,"password");
//    res.send(registerUser);

// })


app.use('/listings',listings);
app.use('/listings/:id/reviews',reviews);
app.use('/',users);




// If it annoys you, add this above the 404 handler:

app.use("/.well-known", (req, res) => {
    res.status(204).end();
});


app.use((req,res,next)=>{
    next(new expressError(404,"Page not found"));
});

app.use((err,req,res,next)=>{
    console.log(err);
    let{statusCode=500,message="Something went wrong"}=err;
    // res.send("Something went wrong");
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs", { message });
});




app.listen(8080, () => {
    console.log('Server is running on port 8080');
});
