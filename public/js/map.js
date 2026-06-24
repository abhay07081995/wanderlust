 console.log("Mapbox token:", mapToken);
 mapboxgl.accessToken =mapToken;
    const map = new mapboxgl.Map({
        container: 'map', // container ID
        style: 'mapbox://styles/mapbox/streets-v12', // style URL
        center: listing.geometry.coordinates, // starting position [lng, lat]. Note that lat must be set between -90 and 90
        zoom: 5 // starting zoom
    });

     // Create a default Marker and add it to the map.
    const marker = new mapboxgl.Marker({color: 'red'}) // Set marker color to red
    .setLngLat(listing.geometry.coordinates) // Set marker position [lng, lat]
    .setPopup( new mapboxgl.Popup({offset: 25}) // add popups
    .setHTML(`<h6> ${listing.title} </h6><p> exact location provided after boking. </p>`))
    .addTo(map);