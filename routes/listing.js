const express=require('express');
const router=express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const expressError=require("../utils/expressError.js");
const { listingSchema,reviewSchema} = require('../schema.js');
const Listing = require('../models/listing.js');
const { isLoggedin,isOwner} = require('../middleware.js');
const listingController=require("../controllers/listing.js");
const multer  = require('multer')
const {storage}=require('../cloudConfig.js');
const upload = multer({ storage })


const valiadateListing=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
    if(error){
        const errMsg=error.details.map(el=>el.message).join(",");
        throw new expressError(400,errMsg);
    }else{
        next();
    }
};


router
    .route("/")
    .get(wrapAsync(listingController.index))   
    .post(
    valiadateListing,isLoggedin,
    upload.single('listing[image]'),
    wrapAsync(listingController.createListing)
    );
    // .post(upload.single('listing[image]'),(req,res)=>{
    //     res.send(req.file);
    // });

router.get("/new",isLoggedin,listingController.renderNewForm);    

router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(
    valiadateListing,isLoggedin,isOwner,
    upload.single('listing[image]'),
    wrapAsync(listingController.updateListing))
    .delete(isLoggedin,isOwner,wrapAsync(listingController.destroyListing));



//Index Route for Listings

// router.get("/",wrapAsync(listingController.index));


// Show Route for new listing




// SHow Route for individual listing

// router.get("/:id", wrapAsync(listingController.showListing));

//Create Route for new listing

// router.post("/",
//     valiadateListing,isLoggedin,
//     wrapAsync(listingController.createListing
        // if(!req.body || !req.body.listing){
        //     throw new expressError(400,"Invalid listing data");
        //     }

        //  let result=listingSchema.validate(req.body);
        //  if(result.error){
        //     throw new expressError(400,result.error);
        //  }
    // const{title,description,images,price,location,country}=req.body;
   
    // ));


//Edit Route for listing
router.get("/:id/edit",isLoggedin,isOwner,wrapAsync(listingController.renderEditForm));


//Update Route for listing

// router.put("/:id",
//     valiadateListing,isLoggedin,isOwner,
//     wrapAsync(listingController.updateListing
    // await Listing.findByIdAndUpdate(id,req.body.listing);
    // if(!req.body || !req.body.listing){
    //     throw new expressError(400,"Invalid listing data");
    // }
//    ));



// Delete Route for listing

// router.delete("/:id/",isLoggedin,isOwner,wrapAsync(listingController.destroyListing));


module.exports=router;