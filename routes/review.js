const express=require('express');
const router=express.Router({mergeParams:true});
const wrapAsync = require('../utils/wrapAsync.js');
const expressError=require("../utils/expressError.js");
const { listingSchema,reviewSchema} = require('../schema.js');
const Review=require('../models/review.js');
const Listing = require('../models/listing.js');
const {isLoggedin,isReviewAuthor}=require("../middleware.js");
const reviewController=require("../controllers/review.js");


const valiadateReview=(req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
        const errMsg=error.details.map(el=>el.message).join(",");
        throw new expressError(400,errMsg);
    }else{
        next();
    }
};


//Review Route for listing

router.post("/",isLoggedin,valiadateReview,wrapAsync(reviewController.createReview));

//Delete Route for review

router.delete("/:reviewId", isLoggedin,isReviewAuthor,wrapAsync(reviewController.destroyReview));

module.exports=router;