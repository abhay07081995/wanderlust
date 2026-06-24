const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index=async (req, res) => {
    const allListings = await Listing.find({});
    // console.log(allListings);
    res.render("listings/index",{allListings});
}


module.exports.renderNewForm=(req,res)=>{
    
    res.render("listings/new");

}


module.exports.showListing=async(req,res)=>{
    const {id}=req.params;
    const listing=await Listing.findById(id)
    .populate({path:"reviews"
    ,populate:{path:"author"},})
    .populate("owner");
    if(!listing){
        req.flash("error","Cannot find the listing");
        return res.redirect("/listings");
    }
    res.render("listings/show",{listing});
}


module.exports.createListing=async(req,res,next)=>{

    let response=await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
    })
  .send()
  
    // console.log(response.body.features[0].geometry);
    // res.send("done");

    let url=req.file.path;
    let filename=req.file.filename;
    let newListing=new Listing(req.body.listing);
        newListing.owner=req.user._id;
        newListing.image={url,filename};
        newListing.geometry=response.body.features[0].geometry;
        let saveListing=await newListing.save();
        console.log(saveListing);
        req.flash("success","Successfully created a new listing");
        res.redirect('/listings');
}


module.exports.renderEditForm=async(req,res)=>{
    const{id}=req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Cannot find the listing");
        return res.redirect("/listings");
    }
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/w_300");
    res.render("listings/edit",{listing,originalImageUrl});
}

module.exports.updateListing=async(req,res)=>{
    console.log(req.file);
    let {id}=req.params;

    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
    }).send();

    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing},{new:true});

    listing.geometry = response.body.features[0].geometry;

    if(typeof req.file !== "undefined"){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={url,filename};
    }
     await listing.save();
    req.flash("success","Successfully updated the listing");
    res.redirect(`/listings/${id}`);
}


module.exports.destroyListing=async(req,res)=>{
    const {id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Successfully deleted the listing");
    res.redirect("/listings");
}