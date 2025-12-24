// View
var view = new ol.View({
    zoom: 7,
    center: [8740410.570496075, 1124711.6162325153], //state view
    enableRotation: true,
    extent: [7700000, 500000, 9700000, 1900000]

});
/* MAP */
/*******/
const map = new ol.Map({
    target: 'map',
    attribution: false,
    view,
});
const zoomControl = map.getControls().getArray().filter(control => control instanceof ol.control.Zoom)[0];
if (zoomControl) {
    map.removeControl(zoomControl);
}

// Function to remove basemaps by 'type'
function removeBasemapByType(type) {
    map.getLayers().forEach(layer => {
        if (layer && layer.get('type') === type) {
            map.removeLayer(layer); // Remove all layers with the specified type
        }
    });
}

// Function to change basemap based on the selected type
function changeBasemap(type, basemap) {
    if (type == 'basemap') {
        // Remove existing base maps of the same type
        removeBasemapByType(type);
    }

    let basemapLayer;
    // Define basemaps based on the type
    switch (basemap) {
        case 'cadastral_xyz':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'https://tngis.tn.gov.in/data/xyz_tiles/cadastral_xyz/{z}/{x}/{y}.png', // Terrain layer URL
                    attributions: [
                        '© TNGIS'
                    ],
                }),
                baseLayer: false,
                zIndex: 1,
                type: type, // This is a basemap type
                id: 'cadastral-xyz',
            });
            break;
        case 'osm':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.OSM({
                    attributions: [
                        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    ],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap', // This is a basemap type
                id: 'osm-basemap',
            });
            break;
        case 'satellite':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', // Replace with your satellite tile URL
                    attributions: [
                        '© Google'
                    ],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap', // This is a basemap type
                id: 'satellite-basemap',
            });
            break;
        case 'terrain':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png', // Terrain layer URL
                    attributions: [
                        '© OpenTopoMap contributors'
                    ],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap', // This is a basemap type
                id: 'terrain-basemap',
            });
            break;
        case 'kanchidrone':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'https://tngis.tnega.org/xyz_tiles/drone_image_xyz_kancheepuram/{z}/{x}/{y}.png', 
                    attributions: [
                        '© TNGIS'
                    ],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap', // This is a basemap type
                id: 'kanchidrone-basemap',
            });
            break;
        case 'roadmap':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'http://mt0.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}', 
                    attributions: [
                        '© Google Map'
                    ],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap', // This is a basemap type
                id: 'roadmap-basemap',
            });
            break;        
        case 'nomap':
            basemapLayer = new ol.layer.Tile({
                source: new ol.source.XYZ({
                    url: 'https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png', // Terrain layer URL
                    attributions: ['© OpenTopoMap contributors'],
                }),
                baseLayer: true,
                zIndex: -1,
                type: 'basemap',         // Basemap type
                id: 'terrain-basemap',
                visible: false           // Initially hidden
            });
            break;
        
        default:
            return;
    }

    // Add the new basemap layer
    map.addLayer(basemapLayer);
    if (type == 'basemap') {
        // highlightSelectedButton(basemap);
    }
}
let buildingOwnership = '';

let stopLandetails = false;
let pattaViewstatus = false;
let fmbViewstatus = false;
let ecViewstatus = false;
const cropSeasonData = {
    rabi: null,
    kharif: null
};
const cropSeasonLoading = {
    rabi: false,
    kharif: false
};
let tslrViewStatus = false;
let CURRENT_USER_ID = '2';
const STORAGE_KEY = window.STORAGE_KEY || "APP_BOOKMARKS";
let theGeomData = {};
let theLandDetails = {};
var layerConfig = {};
var geojsonSource = new ol.source.Vector();
var selectionGeojsonSource = new ol.source.Vector(); // Create new source
var selectionUtilitiesGeojsonSource = new ol.source.Vector();
var geojsonFormat = new ol.format.GeoJSON();
var geojsonLayer = new ol.layer.Vector({
    name: "Buffer Circle",
    source: geojsonSource,
    type: 'vector',
    zIndex: 10,
    visible: false, // Initially hidden
    style: new ol.style.Style({
        fill: new ol.style.Fill({
            color: 'rgba(0, 0, 255, 0.1)'
        }),
        stroke: new ol.style.Stroke({
            color: "CYAN",
            width: 6
        }),
    }),
});

var boundarygeojsonLayer = new ol.layer.Vector({
    name: "Selection Layer",
    source: selectionGeojsonSource,
    type: 'vector',
    zIndex: 11, // Higher than Buffer Circle layer
    visible: true,
    style: new ol.style.Style({
        fill: new ol.style.Fill({
            color: 'rgba(0, 0, 255, 0.1)'
        }),
        stroke: new ol.style.Stroke({
            color: "rgb(39, 7, 169)",
            width: 4
        }),
    }),
});
map.addLayer(boundarygeojsonLayer);

var utilitiesgeojsonLayer = new ol.layer.Vector({
    name: "Selection Layer",
    source: selectionUtilitiesGeojsonSource,
    type: 'vector',
    zIndex: 11, // Higher than Buffer Circle layer
    visible: true,
    style: new ol.style.Style({
        fill: new ol.style.Fill({
            color: 'rgba(0, 0, 255, 0.1)'
        }),
        stroke: new ol.style.Stroke({
            color: "rgb(39, 7, 169)",
            width: 4
        }),
    }),
});
map.addLayer(utilitiesgeojsonLayer);

let isVisible = true;

// Blinking blue circle icon style
const locationIconStyle = new ol.style.Style({
  zIndex: 9999999999999999999,
  image: new ol.style.Circle({
    radius: 8,
    fill: new ol.style.Fill({ color: 'blue' }),
    stroke: new ol.style.Stroke({ color: 'white', width: 2 }),
  }),
});

const locationFeature = new ol.Feature();
const locationLayer = new ol.layer.Vector({
  source: new ol.source.Vector({ features: [locationFeature] }),
  style: () => {
    locationIconStyle.getImage().setOpacity(isVisible ? 1 : 0);
    return locationIconStyle;
  },
});

map.addLayer(locationLayer);


// UnMatched with Spatial
var cadastral_with_ulpin_source = new ol.source.TileWMS({
    url: `${GEOSERVER_URL}`,
    params: {
        'LAYERS': ' cadastral_information_new' + ':' + 'fmb_ulpin',
        'STYLES': '',
    },
    serverType: 'geoserver'
});
const cadastral_with_ulpin = new ol.layer.Tile({
    title: 'ULPIN',
    type: 'wms',
    source: cadastral_with_ulpin_source,
    name: "ULPIN",
    visible: false,
    zIndex: 9,
    displayInLayerSwitcher: false,
});

// Function to check zoom level and add WMS layer
function updateWMSLayerVisibility() {
    const currentZoom = map.getView().getZoom();
    if (currentZoom >= 13 && !map.getLayers().getArray().includes(cadastral_with_ulpin)) {
        map.addLayer(cadastral_with_ulpin); // Add WMS layer if zoom level is 16 or higher
    } else if (currentZoom < 16 && map.getLayers().getArray().includes(cadastral_with_ulpin)) {
        map.removeLayer(cadastral_with_ulpin); // Remove WMS layer if zoom level is less than 16
    }
}


let kanchee_rural_source = new ol.source.TileWMS({
    url: `${GEOSERVER_URL}`,
    params: {
        'LAYERS': 'land_stack' + ':' + 'rural_village',
        'STYLES': '',
    },
    serverType: 'geoserver'
});
const kanchee_rural_view = new ol.layer.Tile({
    title: 'Kanchee Rural',
    type: 'wms',
    source: kanchee_rural_source,
    name: "Kanchee Rural",
    visible: true,
    zIndex: 9,
    displayInLayerSwitcher: false,
});
map.addLayer(kanchee_rural_view);

let kanchee_urban_source = new ol.source.TileWMS({
    url: `${GEOSERVER_URL}`,
    params: {
        'LAYERS': 'land_stack' + ':' + 'urban_village',
        'STYLES': '',
    },
    serverType: 'geoserver'
});
const kanchee_urban_view = new ol.layer.Tile({
    title: 'Kanchee Rural',
    type: 'wms',
    source: kanchee_urban_source,
    name: "Kanchee Rural",
    visible: true,
    zIndex: 9,
    displayInLayerSwitcher: false,
});
map.addLayer(kanchee_urban_view);


let south_states_source = new ol.source.TileWMS({
    url: `${GEOSERVER_URL}`,
    params: {
        'LAYERS': 'land_stack' + ':' + 'south_states',
        'STYLES': '',
    },
    serverType: 'geoserver'
});
const south_states_view = new ol.layer.Tile({
    title: 'Kanchee Rural',
    type: 'wms',
    source: south_states_source,
    name: "Kanchee Rural",
    visible: true,
    zIndex: 9,
    displayInLayerSwitcher: false,
});
// map.addLayer(south_states_view);

let oceans_landstack_source = new ol.source.TileWMS({
    url: `${GEOSERVER_URL}`,
    params: {
        'LAYERS': 'land_stack' + ':' + 'oceans_landstack',
        'STYLES': '',
    },
    serverType: 'geoserver'
});
const oceans_landstack_view = new ol.layer.Tile({
    title: 'Kanchee Rural',
    type: 'wms',
    source: oceans_landstack_source,
    name: "Kanchee Rural",
    visible: true,
    zIndex: 9,
    displayInLayerSwitcher: false,
});
// map.addLayer(oceans_landstack_view);

// Listen to the moveend event to detect when zoom changes
map.on('moveend', updateWMSLayerVisibility);

// Add interactivity for navigation buttons
document.getElementById('zoomIn').addEventListener('click', () => {
    const view = map.getView();
    view.setZoom(view.getZoom() + 1);
});

document.getElementById('zoomOut').addEventListener('click', () => {
    const view = map.getView();
    view.setZoom(view.getZoom() - 1);
});

document.getElementById('extent').addEventListener('click', () => {
    var zoomtoExtentValue = [8395626.451712506, 892078.6691354283, 9167334.689279644, 1557386.5633296024];
    const view = map.getView();
    view.fit(zoomtoExtentValue, { size: map.getSize() });
});

// --- Define marker layer and add it to the map ---
const markerSource = new ol.source.Vector();
const markerLayer = new ol.layer.Vector({
    source: markerSource,
    style: new ol.style.Style({
        image: new ol.style.Icon({
            anchor: [0.5, 1],
            src: 'https://maps.google.com/mapfiles/kml/paddle/red-circle.png', // you can replace with your own icon
            scale: 0.7,
        }),
    }),
    zIndex: 9999999999999999,
});
map.addLayer(markerLayer);


const facilitiesMarkerSource = new ol.source.Vector();
const facilitiesMarkerLayer = new ol.layer.Vector({
    source: facilitiesMarkerSource,
    style: new ol.style.Style({
        image: new ol.style.Icon({
            anchor: [0.5, 1],
            src: 'https://maps.google.com/mapfiles/kml/paddle/red-circle.png', // you can replace with your own icon
            scale: 0.7,
        }),
    }),
    zIndex: 99999999999999999,
});
map.addLayer(facilitiesMarkerLayer);


// Function to toggle the menu visibility
function toggleMenu() {
    const menu = document.getElementById('menu');
    menu.classList.toggle('show');
    menu.classList.toggle('hidden');
}



loadDistrict();
siteVisitorsCount();
// Click event listener on the map

$("#longitude").val('');
$("#latitude").val('');
map.on('singleclick', function (evt) {
    if(stopLandetails == true){
        return
    }
    $(".error-message").empty().hide();
    // Add click listener to map to close the panel when clicking on the map
    geojsonSource.clear();
    map.removeLayer(vertexLayer);
    clearVectorBoundarySourceData();
    facilitiesMarkerSourceClear();
    markerSource.clear();
    facilitiesMarkerSourceClear();
    // simplifiedHidePanel();
    const coordinates = ol.proj.toLonLat(evt.coordinate);
    const lon = coordinates[0].toFixed(6);
    const lat = coordinates[1].toFixed(6);

    $("#longitude").val(lon.trim());
    $("#latitude").val(lat.trim());
    
    

    markerSource.clear();
    const markerFeature = new ol.Feature({
        geometry: new ol.geom.Point(evt.coordinate)
    });
    markerSource.addFeature(markerFeature);

    
    landDetailsShow(lat,lon);
    // $('#panelHandle').trigger('click');
    
    
});

var currentRequest = null;

function landDetailsShow(lat,lon){
    pattaViewstatus = false;
    fmbViewstatus = false;
    ecViewstatus = false;
    tslrViewStatus = false;
    $("#parcelSubPanel").removeClass("active");
    $("#msgBox").hide();
    $("#latlongpoints").html(`${lat}, ${lon}`);
    
    var allowRequest = null;
    if (currentRequest != null) {
        currentRequest.abort();
    }
    let userPermission = 0;
    userPermission = $("#permissionHandle").val();
    allowRequest = true;
    currentRequest = $.ajax({
        // url: `${GI_VIEWER_API_URL}/rate_limit_land_details`,
        url: `https://tngis.tnega.org/api-gateway/public/api/tngis/land-details`,
        method: 'POST',
        headers: {
            'X-APP-NAME': 'demo'
        },
        data: {
            latitude: lat,
            longitude: lon,
            up: userPermission? userPermission : '',
        },
        beforeSend:function(){
            landParcelToggleLoader("active");
        },
        success: function (response) {
            var responseMessage = '';
            if (response.success) {
                if(response.success == 1){
                    var response_data = response.data;
                    let areaType = response_data.rural_urban;
                    if(areaType == 'rural'){
                        // loadDistrict(response_data.district_code,response_data.taluk_code,response_data.village_code,response_data.survey_number,response_data.sub_division,areaType);

                    }else if(areaType == 'urban'){
                        // loadDistrict(response_data.district_code,response_data.taluk_code,response_data.village_code,response_data.survey_number,response_data.sub_division,areaType,response_data.revenue_town_code , response_data.firka_ward_number , response_data.urban_block_number); 
                    }else{
                        
                    }
                    addGeoJsonLayer(response_data.geojson_geom)
                    theGeomData = response_data.geojson_geom;
                    theLandDetails = response_data;
                    displaySimplifiedInfo(response_data, lat, lon)
                    $(".error-message").empty().hide();
                }else{
                    responseMessage = response.message;
                    // $("#infohintdiv").text(responseMessage);
                    // $("#infoHint").show().fadeIn(500);
                    
                    var response = {
                        "success": response.success,
                        "message": "No Land Details Found",
                        "data": {
                            "district_code": "",
                            "taluk_code": "",
                            "village_code": "",
                            "survey_number": "",
                            "sub_division": "",
                            "is_fmb": 1,
                            "ulpin": "",
                            "rural_urban": "",
                            "district_name": "",
                            "district_tamil_name": "",
                            "taluk_name": "",
                            "taluk_tamil_name": "",
                            "lgd_village_code": "",
                            "lgd_district_code": "",
                            "lgd_taluk_code": "",
                            "village_name": "",
                            "village_tamil_name": "",
                            "admin_type": "",
                            "centroid": "",
                            "geojson_geom": ""
                        }
                    }
                    displaySimplifiedInfo(response, lat, lon)
                }
                
            } else if(response.error == 0){
                $(".error-message").empty().text(response.message).show();
                landParcelToggleLoader("inactive");
                
            }else {
                $(".error-message").empty().text(response.message).show();
                var response = {
                    "success": response.success,
                    "message": "No Land Details Found",
                    "data": {
                        "district_code": "",
                        "taluk_code": "",
                        "village_code": "",
                        "survey_number": "",
                        "sub_division": "",
                        "is_fmb": 1,
                        "ulpin": "",
                        "rural_urban": "",
                        "district_name": "",
                        "district_tamil_name": "",
                        "taluk_name": "",
                        "taluk_tamil_name": "",
                        "lgd_village_code": "",
                        "lgd_district_code": "",
                        "lgd_taluk_code": "",
                        "village_name": "",
                        "village_tamil_name": "",
                        "admin_type": "",
                        "centroid": "",
                        "geojson_geom": ""
                    }
                }
                displaySimplifiedInfo(response, lat, lon)
                landParcelToggleLoader("inactive");
            }
            landParcelToggleLoader("inactive");
        },
        error: function (xhr, status, error) {
            landParcelToggleLoader("inactive");
        }
    });
    
}

$(document).ready(function () {
    let jSBRequest = null;
    $(document).on('click', '.JSB-icon-card', function () {
        // Remove old detail divs
        
        $('#JSB-info-container .detail, #facility-info-container .detail').remove();
        const JSBCardElement = document.querySelector('.JSB-icon-card');
        const layerCode = this.getAttribute('layer_id');
        const priorityOrder = this.getAttribute('priority_order');
        let selectedTitle = this.getAttribute('title');
        if(selectedTitle == 'TANGEDCO'){
            selectedTitle = 'TNPDCL';
        }else if(selectedTitle == 'Revenue Divisional Office'){
            selectedTitle = 'District Revenue Officer';
        }
        const layerType = this.getAttribute('layer_type');
        const lat = $("#latitude").val();
        const long = $("#longitude").val();
        let selected_facilities = [
            {
                layer_code: layerCode,
                priority_order: priorityOrder,
                layer_type: layerType,
            }
        ];

        let formatedata = {
            user_id: 7505,
            session_id: 'pm384s2oir7as1e2f43kbevs5f2025042512541904',
            type: 'nearest',
            longitude: long,
            latitude: lat,
            selected_facilities: JSON.stringify(selected_facilities)
        };

        if (jSBRequest && jSBRequest.readyState !== 4) {
            jSBRequest.abort();
        }
        
        jSBRequest = $.ajax({
            url: 'https://tngis.tn.gov.in/apps/mugavari_api/api/nearest',
            method: 'POST',
            headers: { 'x-app-key': 'en-arukil' },
            data: formatedata,
            success: function (response) {
                if (response[0].success == 1) {
                    const facilities = response[0].data[layerCode];
                    const iconUrls = [
                        'assets/icons/marker1.svg',
                        'assets/icons/marker2.svg',
                        'assets/icons/marker3.svg',
                        'assets/icons/marker4.svg',
                        'assets/icons/marker5.svg',
                      ];
                    // Create a container for the list
                    const detailDiv = $('<div class="detail mt-2 p-2 border rounded" style="background:#fff;color:#1a3d5b;"></div>');
        
                    // Create a list of facilities
                    const list = $('<ul class="facility-list" style="font-size:12px;list-style:none; padding:0; margin:0;"></ul>');
                    if(layerType == 'assets'){
                        $("#selected-facilities").html("Nearby Facilities Information For <span style='font-size:10px'>("+selectedTitle+ ")</span");
                        facilitiesMarkerSourceClear();
                        clearVectorBoundarySourceData();
                        facilities.forEach((facility, index) => {
                            var coordinates = [
                                [long, lat],
                                [facility.longitude, facility.latitude]
                            ];
                            var direction = generateLink(coordinates);
                        
                            const feature = new ol.Feature({
                                geometry: new ol.geom.Point(ol.proj.fromLonLat([facility.longitude, facility.latitude])),
                                name: facility.label,
                                object_id: facility.object_id,
                                link: generateLink([
                                    [long, lat],
                                    [facility.longitude, facility.latitude]
                                ])
                            });
                        
                            const iconUrl = iconUrls[index % iconUrls.length]; // Now index is defined
                        
                            const style = new ol.style.Style({
                                image: new ol.style.Icon({
                                    anchor: [0.5, 1],
                                    src: iconUrl,
                                    scale: 0.02,
                                    
                                })
                            });
                        
                            feature.setStyle(style);
                            facilitiesMarkerSource.addFeature(feature);
                        
                            const listItem = $(`
                                <li class="facility-item" style="margin-bottom: 3px;font-family: 'Poppins', sans-serif;">
                                    <div class="d-flex facilities-details">
                                        <div class="facility-serial" style="width: 18px;">${index + 1}.</div>
                                        <div class="facility-name" style="flex: 1;">${facility.label ? facility.label: '-'}</div>
                                        <div class="facility-distance">${facility.distance ? facility.distance: '-'} ${facility.distance_unit ? facility.distance_unit: '-'}</div>
                                        <div class="facility-action">
                                            <a href="${direction}" target="_blank">
                                                <i class='fas fa-directions info-icon-img-style' style='font-size: 20px;color: #314ec7;margin-left: 6px;' alt='Direction'></i>
                                            </a>
                                        </div>
                                    </div>
                                </li>
                            `);
                            list.append(listItem);
                            
                        });
                        
                        detailDiv.append(list);
                        $('#facility-info-container').append(detailDiv);
                        $(".error-message").empty().hide();
                    }else{
                        clearVectorBoundarySourceData();
                        let infoDetailes = '';
                        $("#selected-boundary").html("Boundary Information For <span style='font-size:10px'>("+selectedTitle+")</span");
                        
                       
                        facilities.forEach(facility => {
                            // Generate HTML content for key-value pairs
                            let infoDetails = '';
                            const excludedKeys = ['geometry', 'object_id', 'layer_id', 'district_name', 'taluk_name','district_code','e_district_code','ed_taluk_code','district_lgd_code','block_lgd_code','village_lgd_code','dcode'];

                            // Define pairs of code-name keys to merge
                            const mergeFields = {
                                region_code: 'region_name',
                                circle_code: 'circle_name',
                                division_code: 'division_name',
                                subdivision_code: 'subdivision_name',
                                section_code: 'section_name',
                                police_station_code: 'police_station_name',
                                assembly_constituency_code: 'assembly_constituency_name',
                                parliamentary_constituency_code: 'parliamentary_constituency_name'
                            };
                            let layerId = facility.data.layer_id;
                            for (const [key, value] of Object.entries(facility.data)) {
                                if (!excludedKeys.includes(key) && typeof value !== 'object') {
                                    let label = formatKeyName(key);
                                    if(key == 'village_name'){
                                        label = 'Village Panchayat';
                                    }
                                    if(key == 'sro_name'){
                                        label = 'Sub Registrar Office';
                                    }
                                    if(key == 'sro_district'){
                                        label = 'District Registrar Office';
                                    }
                                    if(key == 'deo_jurisdiction'){
                                        label = 'District Education Office';
                                    }
                                    let displayValue = value;
                            
                                    // If this is a code and its corresponding name exists, merge and skip name later
                                    if (mergeFields[key] && facility.data[mergeFields[key]]) {
                                        displayValue = `${value} - ${facility.data[mergeFields[key]]}`;
                                        label = formatKeyName(mergeFields[key]); // Use the name's label
                                    }
                            
                                    // If this is a name key and its corresponding code has already been handled, skip it
                                    else if (Object.values(mergeFields).includes(key)) {
                                        const codeKey = Object.keys(mergeFields).find(code => mergeFields[code] === key);
                                        if (facility.data[codeKey]) {
                                            continue; // Already displayed with code
                                        }
                                    }
                            
                                    let imageTag = '';
                                    if (key === 'beat_name' ) {
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'section_code' && layerId == '1553'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'region_boundary' && layerId == '1500'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'circle_name' && layerId == '1062'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'police_station_code' && layerId == '1050'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'village_name' && layerId == '1014'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'assembly_constituency_code' && layerId == '1025'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'sro_name'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }else if(key === 'deo_jurisdiction'){
                                        imageTag = `<img src="assets/icons/boundary-icons.svg" alt="Boundary" style="width:22px; height:22px; margin-left:5px;">`;
                                    }
                                    

                                    infoDetails += `<div><strong>${label}:</strong> ${displayValue} ${imageTag}</div>`;

                                    // infoDetails += `<div><strong>${label}:</strong> ${displayValue}</div>`;
                                }
                            }
                            

                            
                            // Create list item with the generated content
                            const listItem = $(`
                                <li class="facility-item" style="margin-bottom: 3px;">
                                    <div class="d-flex facilities-details">
                                        <div class="facility-name">${infoDetails}</div>
                                    </div>
                                </li>
                            `);
                            list.append(listItem);
                        
                            // Log geometry
                            // Feature handling
                            if (layerType === 'boundary') {
                                const boundary = geojsonFormat.readFeature(facility.data.geometry);
                                boundary.getGeometry().transform('EPSG:4326', 'EPSG:3857');
                                selectionGeojsonSource.addFeature(boundary);
                            } else {
                                nearest_feature_source.addFeatures(features);
                            }
                        
                            // Map view fit
                            const padding = [10, 0, 10, 0];
                            if (layerType === 'boundary') {
                                map.getView().fit(boundarygeojsonLayer.getSource().getExtent(), {
                                    size: map.getSize(),
                                    duration: 2000,
                                    maxZoom: 12,
                                    padding: padding
                                });
                                boundarygeojsonLayer.setVisible(true);
                            } else {
                                map.getView().fit(nearest_feature_layer.getSource().getExtent(), {
                                    size: map.getSize(),
                                    duration: 2000,
                                    maxZoom: 8,
                                    padding: padding
                                });
                                nearest_feature_layer.setVisible(true);
                            }
                        });
                        
                        detailDiv.append(list);
                        
                        $('#JSB-info-container').append(detailDiv);
                        $(".error-message").empty().hide();
                        
                    }
                } else {
                    $(".error-message").empty().text(response[0].message).show();
                }
            },
            error: function (xhr, status, error) {
                if (status !== 'abort') {
                    console.error('Error in fetching AREG - ', error);
                }
            }
        });
        
    });
    $('#current-location').on('click', function () {
        if (!navigator.geolocation) {
          alert("Geolocation is not supported by your browser.");
          return;
        }
      
        if (navigator.permissions) {
          navigator.permissions.query({ name: 'geolocation' }).then(function (permissionStatus) {
            if (permissionStatus.state === 'granted' || permissionStatus.state === 'prompt') {
                initializeLocation();
            } else if (permissionStatus.state === 'denied') {
              alert("Location permission denied. Please enable it in browser settings.");
            }
      
            permissionStatus.onchange = function () {
              if (permissionStatus.state === 'granted') {
                initializeLocation();
              }
            };
          }).catch(() => {
            initializeLocation();
          });
        } else {
            initializeLocation();
        }
        moveToCurrentLocation();
      });
      
      // Auto-locate if permission is already granted
      if (navigator.permissions) {
        navigator.permissions.query({ name: 'geolocation' }).then(function (status) {
          if (status.state === 'granted') {
            initializeLocation();
          }
        });
      }
      initializeLocation();

      
});

function initializeLocation() {
    map.once('rendercomplete', function () {
      locationLayer.setZIndex(999); // Ensure locationLayer is on top
      getLocation();
    });
  }

$(document).on("click", ".district-icon", function () {
    // Remove active class from all district icon images
    $(".district-icon img").removeClass("district-icon-active");

    // Add active class to the clicked button's image
    $(this).find("img").addClass("district-icon-active");
});

$(document).on("click", ".JSB-icon-card", function () {
    // Remove active class from all district icon images
    $(".JSB-icon-card img").removeClass("JSB-icon-card-active");

    // Add active class to the clicked button's image
    $(this).find("img").addClass("JSB-icon-card-active");
});

$(document).on("click", ".nearby-icon-card", function () {
    // Remove active class from all district icon images
    $(".nearby-icon-card img").removeClass("nearby-icon-card-active");

    // Add active class to the clicked button's image
    $(this).find("img").addClass("nearby-icon-card-active");
});

$(document).on("click", ".masterplan-icon-card", function () {
    // Remove active class from all district icon images
    $(".masterplan-icon-card img").removeClass("JSB-icon-card-active");

    // Add active class to the clicked button's image
    $(this).find("img").addClass("JSB-icon-card-active");
});

function formatKeyName(key) {
    return key
        .replace(/_/g, ' ') // Replace underscores with spaces
        .replace(/\b\w/g, char => char.toUpperCase()); // Capitalize first letter of each word
}

// thematic boundary information
function makePremiumInfoCard(items){
    let html = `<div class="premium-info-wrap">`;

    items.forEach(it => {
        html += `
        <div class="premium-info-card">
            <div class="premium-info-label">${it.label}</div>
            <div class="premium-info-value">${it.value}</div>
        </div>`;
    });

    html += `</div>`;
    return html;
}
// thematic boundary information 


$(document).on('click', '.thematic-icon-card', function () {
    let currentController = null;
    let currentPopulationRequest = null;

    const selectedLayerTitle = this.title;
    const lat = $("#latitude").val();
    const lon = $("#longitude").val();

    const THEME_LAYERS = {
        'Elevation': 'generic_viewer:elevation_raster',
        'Slope': 'generic_viewer:tn_slope',
        'Aspect': 'generic_viewer:tn_aspect'
    };

    const EXTERNAL_LAYERS = ['Population Theme', 'TN-Land Type', 'TN-Land Ownership','Geology','Geo morphology','Cattle Population','Landuse 2019','Soil Map'];

    $('.thematic-icon-card').removeClass('active');
    $(this).addClass('active'); 
    // Remove old detail divs
    $('#thematic-info-container .detail').remove();

    $("#selected-thematic").html(
        `Thematic Information For <span style='font-size:10px'>(${selectedLayerTitle})</span>`
    );

    const showError = msg => {
        $('#thematic-info-container .detail').remove();
        $('#thematic-info-container').append(`
            <div class="detail mt-2 p-2 border rounded" style="background: #fff2f2;color: #7a1313;border-color: #ffcccc;border-left: 2px solid #e63e3e;">
                <b>Error:</b> ${msg}
            </div>
        `);
    };

    const showResult = html => {
        $('#thematic-info-container').append(`
            <div class="detail mt-3 p-2 bgcolordiv" style="padding: 6px 14px;border-radius: 14px;border: 1px solid #dbe3ff;background: #fff;
    transition: 0.25s ease;">
                ${html}
            </div>
        `);
    };

    if (!EXTERNAL_LAYERS.includes(selectedLayerTitle)) {
        const layerName = THEME_LAYERS[selectedLayerTitle];
        if (!layerName) return showError('Layer not supported or not defined.');
        
        const coord = ol.proj.fromLonLat([lon, lat], 'EPSG:3857');
        const res = 10, halfSize = 50 * res;
        const [minX, minY, maxX, maxY] = [
            coord[0] - halfSize,
            coord[1] - halfSize,
            coord[0] + halfSize,
            coord[1] + halfSize
        ];

        const url = `${GEOSERVER_URL}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo` +
            `&FORMAT=image/png&TRANSPARENT=true&QUERY_LAYERS=${layerName}&LAYERS=${layerName}` +
            `&INFO_FORMAT=application/json&I=50&J=50&WIDTH=101&HEIGHT=101&CRS=EPSG:3857&BBOX=${minX},${minY},${maxX},${maxY}`;
    
        if (currentController) currentController.abort();
        currentController = new AbortController();
        
        fetch(url, { signal: currentController.signal })
            .then(res => {
                if (!res.ok) throw new Error(`Status: ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (!data.features?.length) throw new Error("No features found.");
                    const props = data.features[0].properties;
                let grayIndex = props.GRAY_INDEX ?? null;
                let grayIndexValue = 'No valid data';

                switch (selectedLayerTitle) {
                    case 'Elevation':
                        grayIndexValue = grayIndex !== null ? `${Math.floor(grayIndex)} M` : grayIndexValue;
                        break;
                    case 'Slope':
                        grayIndexValue = grayIndex !== null ? `${Math.floor(grayIndex)} °` : grayIndexValue;
                        break;
                    case 'Aspect':
                        grayIndex = Math.floor(grayIndex);
                        const directions = [
                            { min: 0, max: 22.5, label: 'N' },
                            { min: 22.5, max: 67.5, label: 'NE' },
                            { min: 67.5, max: 112.5, label: 'E' },
                            { min: 112.5, max: 157.5, label: 'SE' },
                            { min: 157.5, max: 202.5, label: 'S' },
                            { min: 202.5, max: 247.5, label: 'SW' },
                            { min: 247.5, max: 292.5, label: 'W' },
                            { min: 292.5, max: 337.5, label: 'NW' },
                            { min: 337.5, max: 360, label: 'N' }
                        ];
                        const aspectValue = directions.find(d => grayIndex > d.min && grayIndex <= d.max);
                        grayIndexValue = grayIndex <= -1 ? `${grayIndex} Flat` :
                            aspectValue ? `${grayIndex} ${aspectValue.label}` : 'Unknown Direction';
                        break;
                }

                showResult(`Selected <b>${selectedLayerTitle}</b> of the point: ${grayIndexValue}`);
            })
            .catch(err => {
                if (err.name !== 'AbortError') showError(`No data found for selected ${selectedLayerTitle}.`);
            });

    } else {
        let getfeatureDetailsUrl = GI_VIEWER_API_URL+ '/getFeatureInfo';
        const apiConfig = {
            'TN-Land Type': { layer: 'tamilnilam_land_tpe', url: IGR_URL },
            'TN-Land Ownership': { layer: 'tamilnilam_ownership', url: IGR_URL },
            'Population Theme': { layer: 'population', url: POPULATION_URL },
            'Soil Map': { layer: 'soil_map', url: getfeatureDetailsUrl },
            'Geology': { layer: 'geology', url: getfeatureDetailsUrl },
            'Geo morphology': { layer: 'geo_morphology', url: getfeatureDetailsUrl },
            'Landuse 2019': { layer: 'landuse_2019', url: getfeatureDetailsUrl },
            'Cattle Population': { layer: 'cattle_population', url: getfeatureDetailsUrl },
        };

        const { layer, url } = apiConfig[selectedLayerTitle];
        const urbanParams = { latitude: lat, longitude: lon, layer_name: layer };

        if (currentPopulationRequest && currentPopulationRequest.readyState !== 4) {
            currentPopulationRequest.abort();
        }
        let headers = {};
        if(selectedLayerTitle == 'Population Theme' || selectedLayerTitle == 'TN-Land Ownership' || selectedLayerTitle == 'TN-Land Type'){
            headers = { 'X-APP-ID': 'te$t' };
        }else{
            headers = { 'X-APP-NAME': 'demo' };
        }
        currentPopulationRequest = $.ajax({
            url,
            method: 'POST',
            headers: headers,
            data: urbanParams,
            success: function (response) {
                if (response.success != 1) return showError(response.message || 'Unknown error');

                let content = '';
                const data = response.data;
                

                if (selectedLayerTitle === 'TN-Land Type') {
                    const items = [
                        { label: "Land Type", value: data.type_cate || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'TN-Land Ownership') {
                    const items = [
                        { label: "Government Land Type", value: data.government_land_type || "-" },
                        { label: "Classified Land Type", value: data.classified_land_type || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Population Theme') {
                    const d = data[0];
                    const items = [
                        { label: "Village", value: `${d.vill_name || '-'} (${d.type || '-'})` },
                        { label: "Total Population", value: d.tot_p || "-" },
                        { label: "Households", value: d.no_hh || "-" },
                        { label: "Male Population", value: d.tot_m || "-" },
                        { label: "Female Population", value: d.tot_f || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Soil Map') {
                    const d = data[0];
                    const items = [
                        { label: "Description", value: d.descriptio || "-" },
                        { label: "Taxonomic", value: d.taxonomic_ || "-" },
                        { label: "Area", value: d.area__in__ || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Geology') {
                    const d = data[0];
                    const items = [
                        { label: "Rock Type", value: d.rock_type || "-" },
                        { label: "Rock Group", value: d.rock_gr || "-" },
                        { label: "Lith Unit", value: d.lith_unit || "-" },
                        { label: "Stratigraphy", value: d.stratigrap || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Geo morphology') {
                    const d = data[0];

                    const items = [
                        { label: "Description 1", value: d.descr_l1 || "-" },
                        { label: "Description 2", value: d.descr_l2 || "-" },
                        { label: "Description 3", value: d.descr_l3 || "-" },
                        { label: "Description 4", value: d.descr_l4 || "-" },
                        { label: "Description 5", value: d.descr_l5 || "-" }
                    ];

                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Landuse 2019') {
                    const d = data[0];
                    const items = [
                        { label: "Land Use", value: d.level_iv || "-" },
                        { label: "Area (sq.km)", value: d.area_sqkm || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }
                else if (selectedLayerTitle === 'Cattle Population') {
                    const d = data[0];
                    const items = [
                        { label: "Village", value: d.village_name || "-" },
                        { label: "Cattle", value: d.cattle || "-" },
                        { label: "Buffalo", value: d.buffalo || "-" },
                        { label: "Sheep", value: d.sheep || "-" },
                        { label: "Goat", value: d.goat || "-" },
                        { label: "Pig", value: d.pig || "-" },
                        { label: "Poultry", value: d.poultry || "-" },
                        { label: "Total Live", value: d.total_live || "-" }
                    ];
                    content = makePremiumInfoCard(items);
                }


                showResult(content);
            },
            error: function (xhr, status) {
                if (status !== 'abort') showError('Failed to retrieve thematic data.');
                }
        });
            }
});

map.on('pointermove', function (e) {
    var lonlat = ol.proj.toLonLat(e.coordinate);
    $("#lon").html(lonlat[0].toFixed(6));
    $("#lat").html(lonlat[1].toFixed(6));
});

// Close button event listener
let mapJsonData = {};
function displaySimplifiedInfo(data = {}, lat = null, long = null) {
    mapJsonData = data;
    if (mapJsonData.success == 2) {

        let outOfTamilnadu = 'Given coordinates are outside Tamil Nadu boundary';

        // Insert animated floating alert
        $(".parcel-content").empty().html(`
            <div class="floating-alert mx-2">
                <div class="floating-alert-box">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <span>${outOfTamilnadu}</span>
                </div>
            </div>
        `);

        $("#exportPassbookBtn1").hide();
        return;
    }

    $(".parcel-info-mini").remove();
    $("#exportPassbookBtn1").show();
    try {
        // --- Clear any error messages or geojson layers ---
        if (data.message != 'No valid land data found' && data.success != 0) {
        $(".error-message").empty().hide();
        } else if (typeof geojsonSource !== 'undefined' && geojsonSource?.clear) {
        geojsonSource.clear();
        }

        // --- Target static parcel-content container ---
        const parcelContent = document.querySelector('.parcel-body .parcel-content');
        if (!parcelContent) {
        console.error('parcel-content element not found!');
        return;
        }

        // --- 1️⃣ Empty previous dynamic content ---
        parcelContent.innerHTML = '';

        // --- 2️⃣ Prepare fresh content ---
        const isUrban = String(data.rural_urban || '').toLowerCase() === 'urban';

        // --- Info Section ---
        const infoDiv = document.createElement('div');
        infoDiv.className = 'parcel-info-compact pb-0';

        // Row 1: District & Taluk
        const row1 = document.createElement('div');
        row1.className = 'loc-row';
        row1.innerHTML = `
        <div class="loc-item">
            <label>District/மாவட்டம்</label>
            <div>${data.district_name || '-'} <span class="tam"> / ${data.district_tamil_name || ''}</span></div>
        </div>
        <div class="loc-item">
            <label>Taluk/தாலுகா</label>
            <div>${data.taluk_name || '-'} <span class="tam"> / ${data.taluk_tamil_name || ''}</span></div>
        </div>
        `;
        infoDiv.appendChild(row1);

        // Row 2: Village or Town/Ward/Block
        const row2 = document.createElement('div');
        row2.className = 'loc-row';
        if (!isUrban) {
        row2.innerHTML = `
            <div class="loc-item full">
            <label>Village/கிராமம்</label>
            <div>${data.village_name || '-'} <span class="tam"> / ${data.village_tamil_name || ''}</span></div>
            </div>
        `;
        } else {
        row2.innerHTML = `
            <div class="loc-item full urban_group">
            <div>
                <span class="colorspan">Town/நகரம்:</span> ${data.revenue_town_name || '-'} <span class="tam"> / ${data.revenue_town_tamil_name || ''}</span>
                <span class="colorspan">R.Ward/வார்டு:</span> ${data.revenue_ward_name || '-'}<span class="tam"> / ${data.revenue_ward_tamil_name || ''}</span>
                <span class="colorspan">R.Block:</span> ${data.revenue_block_name}<span class="tam"> / ${data.revenue_block_tamil_name || '-'}</span></div>
            </div>
        `;
        }
        infoDiv.appendChild(row2);

        // Meta Info Section
        const meta = document.createElement('div');
        meta.className = 'meta-compact';
        let lgdcodeDisplay = '';
        if(data.rural_urban == "rural"){
            lgdcodeDisplay = 'display:flex';
        }else{
            lgdcodeDisplay = 'display:none';
        }
        meta.innerHTML = `
            <div style="${lgdcodeDisplay}">
                <i class="fa-solid fa-code-branch"></i> 
                <span>Village LGD Code:</span>
                <strong>${data.lgd_village_code || '-'}</strong> 
                <small>(${data.rural_urban || '-'})</small>
            </div>

            <div style="display:flex; gap:4px; align-items:center;">
                
                <div>
                <i class="fa-solid fa-hashtag"></i> 
                <span>Survey No:</span> 
                <strong>${data.survey_number || '-'}</strong>
                </div>

                <div id='subdivisionid'>
                <i class="fa-solid fa-diagram-next"></i> 
                <span>Sub Division:</span> 
                <strong id="subDivs">${data.sub_division || '-'}</strong>
                </div>

            </div>

            <div id="subdivision_info" class="info-warning"></div>
            `;

        infoDiv.appendChild(meta);

        // Add infoDiv to parcel-content
        parcelContent.appendChild(infoDiv);

        // --- Info Hint ---
        const infoHint = document.createElement('div');
        infoHint.className = 'info-hint px-2';
        infoHint.innerHTML = `
        <i class="fa-solid fa-circle-info me-1"></i>
        Click on the icons below to view more details.
        `;
        // parcelContent.appendChild(document.createElement('hr'));
        parcelContent.appendChild(infoHint);

        // --- Action Icons ---
        const actions = document.createElement('div');
        actions.className = 'parcel-actions px-2';

        const icons = [
            ['fa-landmark', 'Patta/Sketch', 'patta', () => openAregInfo?.(data, lat, long)],
            ['fa-coins', 'G-Value/EC', 'g-value', () => openIGRInfo?.(data, lat, long)],
            ['fa-solid fa-file-invoice-dollar', 'Property Tax/Utility', 'properties', () => propertyTaxInfo?.(data, lat, long)],
            ['fa-map', 'M Plan', 'm-plan', () => masterPlanView?.(data)],
            ['fa-solid fa-stamp', 'Layout', 'layout', () => laoutApprovalInfo?.(data, lat, long)],
            ['fa-chart-area', 'Thematic / Crop', 'thematic', () => loadThematicIconsFromJson?.(data, lat, long)],
            // ['fa-vector-square', 'Vertex', 'vertex', () => highlightVertices?.(data.geojson_geom, data)],
            ['fa-hospital', 'N Facility', 'n-facility', () => nearByView?.(data, lat, long)],
            ['fa-draw-polygon', 'Boundary', 'boundary', () => JSBIconInfo?.(data, lat, long)],
            // ['fa-map-location-dot', 'FMB', 'fmb', () => openFMBSketchInfo?.(data, lat, long)],
            // ['fa-file-contract', 'EC', 'ec', () => openECInfo?.(data, lat, long)],
            // ['fa-seedling', 'Crop', 'crop', () => cropDetails?.(data)],
            // ['fa-plug-circle-bolt', 'Utilities', 'utilities', () => loadUtilityIconsPanel?.(data, lat, long)],
        ];

        icons.forEach(([icon, label, panel, handler]) => {
            const item = document.createElement('div');
            item.className = 'action-item';
            item.dataset.panel = panel; // <-- ✅ set data-panel attribute
            item.innerHTML = `<i class="fa-solid ${icon}"></i><span>${label}</span>`;
            item.addEventListener('click', handler);
            actions.appendChild(item);
        });


        parcelContent.appendChild(actions);

        // --- Animate newly added icons ---
        animateParcelItems(parcelContent);

        // --- Show panel (if Bootstrap Offcanvas used) ---
        if ($('#offcanvasScrolling-left').length) {
        $('#offcanvasScrolling-left').offcanvas('show');
        }



        // Create subpanel element (DOM approach - safe)
        const subPanelEl = document.createElement('div');
        subPanelEl.className = 'parcel-info-mini';

        // helper to safe-text a value
        const safe = v =>
        (v === null || v === undefined || v === '') ? '-' : String(v);

        // grid
        const grid = document.createElement('div');
        grid.className = 'pim-grid';

        const makeItem = (labelHtml, value, extraClass = '') => {
        const item = document.createElement('div');
        item.className = 'pim-item' + (extraClass ? ' ' + extraClass : '');

        const label = document.createElement('label');
        label.innerHTML = labelHtml;

        const span = document.createElement('span');
        // value can be a Node (for rich formatting) or plain text
        if (value instanceof Node) {
            span.appendChild(value);
        } else {
            span.textContent = safe(value);
        }

        item.appendChild(label);
        item.appendChild(span);
        return item;
        };

        // ⭐ helper creates DOM node with English bold + Tamil normal (single line)
        const strongBi = (eng, tam) => {
        const node = document.createElement('span');
        const e = safe(eng).trim();
        const t = (tam || '').trim();

        if (!e && !t) {
            node.textContent = '-';
            return node;
        }

        if (e) {
            const s = document.createElement('strong');
            s.textContent = e;
            node.appendChild(s);
        }

        if (e && t) {
            node.appendChild(document.createTextNode(' / '));
        }

        if (t) {
            node.appendChild(document.createTextNode(t));
        }

        return node;
        };

        if (!isUrban) {
            // Rural: also use strong for English
            grid.appendChild(makeItem('<i class="fa-solid fa-landmark"></i> District/மாவட்டம்',strongBi(data.district_name, data.district_tamil_name)));
            grid.appendChild(makeItem('<i class="fa-solid fa-building-columns"></i> Taluk/தாலுகா',strongBi(data.taluk_name, data.taluk_tamil_name)));
            grid.appendChild(makeItem('<i class="fa-solid fa-tree-city"></i> Village/கிராமம்',strongBi(data.village_name, data.village_tamil_name),'full'));
        } else {
            // Urban
            grid.appendChild(makeItem('<i class="fa-solid fa-landmark"></i> District/மாவட்டம்',strongBi(data.district_name, data.district_tamil_name)));
            grid.appendChild(makeItem('<i class="fa-solid fa-building-columns"></i> Taluk/தாலுகா',strongBi(data.taluk_name, data.taluk_tamil_name)));

            grid.appendChild(
                makeItem(
                    '',
                    (() => {
                    const node = document.createElement('span');

                    // Town
                    const townLabel = document.createElement('span');
                    townLabel.textContent = 'Town/நகரம்: ';
                    townLabel.style.color = '#2f4cc1';
                    townLabel.style.fontWeight = '700';
                    node.appendChild(townLabel);
                    node.appendChild(
                        strongBi(
                        data.revenue_town_name,
                        data.revenue_town_tamil_name
                        )
                    );

                    // Ward
                    const wardLabel = document.createElement('span');
                    wardLabel.textContent = ' R.Ward/வார்டு: ';
                    wardLabel.style.color = '#2f4cc1';
                    wardLabel.style.fontWeight = '700';
                    node.appendChild(wardLabel);
                    node.appendChild(
                        strongBi(
                        data.revenue_ward_name,
                        data.revenue_ward_tamil_name
                        )
                    );

                    // Block
                    const blockLabel = document.createElement('span');
                    blockLabel.textContent = ' R.Block: ';
                    blockLabel.style.color = '#2f4cc1';
                    blockLabel.style.fontWeight = '700';
                    node.appendChild(blockLabel);
                    node.appendChild(
                        strongBi(
                        data.revenue_block_name,
                        data.revenue_block_tamil_name
                        )
                    );

                    return node;
                    })(),
                    'full'
                )
                );

        }

        subPanelEl.appendChild(grid);

        // meta area
        const meta1 = document.createElement('div');
        meta1.className = 'pim-meta';

        const metaRow = (iconHtml, labelText, value) => {
        const row = document.createElement('div');

        const iconSpan = document.createElement('span');
        iconSpan.className = 'meta-icon';
        iconSpan.innerHTML = iconHtml || '';
        row.appendChild(iconSpan);

        row.appendChild(document.createTextNode(' '));

        const labelSpan = document.createElement('span');
        labelSpan.textContent = labelText + ':';
        row.appendChild(labelSpan);

        row.appendChild(document.createTextNode(' '));

        const strong = document.createElement('strong');
        if (value instanceof Node) {
            strong.appendChild(value);
        } else {
            strong.textContent = safe(value);
        }
        row.appendChild(strong);

        return row;
        };
        if(data.rural_urban == 'rural'){
            meta1.appendChild(metaRow('<i class="fa-solid fa-code-branch"></i>','LGD',data.lgd_village_code));
        }
        meta1.appendChild(metaRow('<i class="fa-solid fa-hashtag"></i>','Survey',data.survey_number));

        const subDivSpan = document.createElement('span');
        subDivSpan.id = 'subdivelement';
        subDivSpan.style.color = '#111';
        subDivSpan.style.fontWeight = '800';
        subDivSpan.textContent = data.sub_division ?? '-';

        meta1.appendChild(
        metaRow(
            '<i class="fa-solid fa-diagram-next"></i>',
            'Sub Div',
            subDivSpan
        )
        );

        subPanelEl.appendChild(meta1);


        // insert above the subPanelContent element (outside + above)
        const subPanelContentEl = document.getElementById('subPanelContent');
        if (subPanelContentEl) {
            
            subPanelContentEl.before(subPanelEl);
        } else {
        console.warn('No #subPanelContent found to insert before');
        }



    } catch (err) {
        console.error('displaySimplifiedInfo() error:', err);
    }

        findFeaturesAtLatLon(
            null,
            parseFloat(lat),
            parseFloat(long),
            {
                tileUrlTemplate: "https://tngis.tnega.org/vector-tiles/utilities/building/{z}/{x}/{y}.pbf",
                gisIdProp: "gis_id",
                tileSize: 512,
                tryTMS: true,
                debug: true
            }
            )
            .then(res => {
            if (res.length > 0) {
                console.log(res[0].props.owner_department);
                $("#buildingOwnership").val(res[0].props.owner_department);
            } else {
                // console.log('No feature found');
            }
            })
            .catch(err => {
                console.error(err);
            });

}

// Animation for icons
function animateParcelItems(container) {
  const items = container.querySelectorAll(".action-item");
  items.forEach((item, index) => {
    setTimeout(() => {
      item.classList.add("show");
    }, index * 100); // stagger effect (0.1s per item)
  });
}



// Close button event listener


function addGeoJsonLayer(geojson) {
    // Load GeoJSON
    var features = geojsonFormat.readFeatures(geojson, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857'
    });

    geojsonSource.clear();
    geojsonSource.addFeatures(features);

    var extent = geojsonSource.getExtent();

    // ----------------------------
    // Smaller extent = zoom in
    // ----------------------------
    var scaleFactor = 1.50; // 85% → smooth zoom-in

    var minX = extent[0];
    var minY = extent[1];
    var maxX = extent[2];
    var maxY = extent[3];

    var centerX = (minX + maxX) / 2;
    var centerY = (minY + maxY) / 2;

    var newWidth = (maxX - minX) * scaleFactor;
    var newHeight = (maxY - minY) * scaleFactor;

    var scaledExtent = [
        centerX - newWidth / 2,
        centerY - newHeight / 2,
        centerX + newWidth / 2,
        centerY + newHeight / 2
    ];

    // ----------------------------
    // Smooth zoom + smooth move
    // ----------------------------
    map.getView().fit(scaledExtent, {
        duration: 1900,       // smooth movement + zoom
        padding: [18, 18, 18, 18]
    });

    geojsonLayer.setVisible(true);
}

    

$("#closeParcel").on("click", function(){
    clearVertexLabels();
    geojsonSource.clear();
    map.removeLayer(vertexLayer);
    markerSource.clear();
    facilitiesMarkerSourceClear();
    clearVectorBoundarySourceData();
    $("#panelHandleleft").hide();
});

// Global variable to hold reference to the vertex layer
let vertexLayer = null;

// Function to handle vertex extraction, highlighting, and coordinate display
function highlightVertices(sgeojsonGeom) {
    $(".error-message").empty().hide();

    // Remove old vertex layer
    if (vertexLayer) {
        map.removeLayer(vertexLayer);
    }

    const geojsonGeom = JSON.parse(sgeojsonGeom);
    const vertices = extractVertices(geojsonGeom);

    // Create vertex features
    const vertexFeatures = vertices.map((vertex, index) => {
        const feature = new ol.Feature({
            geometry: new ol.geom.Point(ol.proj.fromLonLat(vertex)),
            coordinates: vertex
        });

        feature.setStyle(
            new ol.style.Style({
                image: new ol.style.Circle({
                    radius: 6,
                    fill: new ol.style.Fill({ color: 'blue' }),
                    stroke: new ol.style.Stroke({ color: 'white', width: 1 })
                }),
                text: new ol.style.Text({
                    text: `${index + 1}`,
                    font: '12px Arial',
                    fill: new ol.style.Fill({ color: 'black' }),
                    backgroundFill: new ol.style.Fill({ color: 'white' }),
                    padding: [2, 2, 2, 2],
                    offsetY: -15
                })
            })
        );

        return feature;
    });

    const vertexSource = new ol.source.Vector({
        features: vertexFeatures
    });

    vertexLayer = new ol.layer.Vector({
        source: vertexSource,
        zIndex: 1007
    });

    map.addLayer(vertexLayer);

    displayVertexDetails(vertices);
    enableSubPannelView();

    // ----------------------------
    // FIT TO EXTENT (FINAL FIXED)
    // ----------------------------

    const extent = vertexSource.getExtent();

    // Case: Only one vertex
    if (vertexFeatures.length === 1) {
        const coord = vertexFeatures[0].getGeometry().getCoordinates();
        map.getView().setCenter(coord);
        map.getView().setZoom(19);
        return;
    }

    // Buffer for visibility (20m works better)
    const bufferedExtent = ol.extent.buffer(extent, 20);

    // Delay fit() so UI/layout changes are applied (CRITICAL)
    setTimeout(() => {
        map.updateSize(); // Force map to recalc size before fit

        map.getView().fit(bufferedExtent, {
            duration: 600,
            padding: [40, 40, 40, 40],
            maxZoom: 19,
            constrainResolution: false   // KEY FIX: allows perfect fitting
        });

    }, 150); // small delay ensures perfect fit
}


function displayVertexDetails(vertices) {
    $(".error-message").empty().hide();
    $("#vertexView").empty();
    const vertexParent = document.querySelector('#vertexView');
    const iconSection = document.querySelector('.info-icons');

    // Choose where to insert the vertex info
    const parentTarget = vertexParent || iconSection;
    if (!parentTarget) {
        console.warn('No .vertexContainer or .info-icons element found to attach vertex details.');
        return;
    }

    // Remove any existing vertex info container
    document.getElementById('vertex-info-container')?.remove();

    // Create the container for the vertex info
    const vertexContainer = document.createElement('div');
    vertexContainer.id = 'vertex-info-container';
    vertexContainer.className = 'position-relative';
    vertexContainer.style.maxHeight = '400px';   // Max height for scrollable content
    vertexContainer.style.overflowY = 'auto';    // Vertical scroll bar
    vertexContainer.style.background = '#f9f9f9';
    vertexContainer.style.border = '1px solid #ddd';

    // // Add the title with a close button
    // const panelTitle = document.createElement('div');
    // panelTitle.className = 'd-flex justify-content-between align-items-center';
    // panelTitle.innerHTML = `
    //     <h6 class="m-0"><i class="fa-solid fa-vector-square"></i> Vertex Information (${vertices.length} Vertices)</h6>
    // `;

    const panelTitle = document.createElement('div');
    panelTitle.className = 'vertex-header-container';

    panelTitle.innerHTML = `
        <h6 class="vertex-header position-relative ps-4 m-0">
            <i class="fa-solid fa-vector-square vertex-header-icon"></i>
            Vertex Information (${vertices.length} Vertices)
        </h6>
    `;   

    // Create the table content
    let vertexTableContent = `
        <table class="table table-bordered table-striped mt-2">
            <thead class="table-dark">
                <tr>
                    <th>Vertex Number</th>
                    <th>Latitude</th>
                    <th>Longitude</th>
                </tr>
            </thead>
            <tbody>
    `;

    vertices.forEach((vertex, index) => {
        vertexTableContent += `
            <tr onclick="zoomToVertex(${vertex[0]}, ${vertex[1]})" style="cursor: pointer;">
                <td>${index + 1}</td>
                <td>${vertex[1].toFixed(6)}</td>
                <td>${vertex[0].toFixed(6)}</td>
            </tr>
        `;
    });

    vertexTableContent += `
            </tbody>
        </table>
    `;

    // Append the title and table content
    vertexContainer.appendChild(panelTitle);

    const infoContent = document.createElement('div');
    infoContent.innerHTML = vertexTableContent;
    vertexContainer.appendChild(infoContent);

    // Append the vertex container inside the chosen parent
    if (vertexParent) {
        vertexParent.appendChild(vertexContainer);
        vertexContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
        iconSection.insertAdjacentElement('afterend', vertexContainer);
    }
}



// Utility function to extract vertices and remove the last point if it's a duplicate (Polygon/MultiPolygon)
function extractVertices(geojsonGeom) {
    const vertices = [];
    const coordinates = geojsonGeom.coordinates;

    if (geojsonGeom.type === 'Polygon' || geojsonGeom.type === 'MultiPolygon') {
        const flattenedCoords = geojsonGeom.type === 'Polygon' ? [coordinates] : coordinates;

        flattenedCoords.forEach((polygon) => {
            polygon.forEach((ring) => {
                ring.forEach((coord, index) => {
                    if (index !== ring.length - 1) { // Skip last point to avoid redundancy
                        vertices.push(coord);
                    }
                });
            });
        });
    } else if (geojsonGeom.type === 'LineString' || geojsonGeom.type === 'MultiLineString') {
        const lines = geojsonGeom.type === 'LineString' ? [coordinates] : coordinates;
        lines.forEach((line) => {
            line.forEach((coord) => {
                vertices.push(coord);
            });
        });
    } else if (geojsonGeom.type === 'Point') {
        vertices.push(coordinates);
    }

    return vertices;
}

// Function to clear the labels and remove the vertex layer from the map
function clearVertexLabels() {
    if (vertexLayer) {
        map.removeLayer(vertexLayer); // Remove the layer containing the vertex features
        vertexLayer = null; // Clear the reference to the layer
    }

   
}

// Function to close the info panel when the close button is clicked
function closeInfoPanel() {
    
    clearVertexLabels();  // Remove the vertex labels (optional)
}

// Function to zoom to the vertex with dynamic zoom level
function zoomToVertex(longitude, latitude) {
    const currentCenter = ol.proj.toLonLat(map.getView().getCenter());
    const distance = getDistance(currentCenter, [longitude, latitude]); // Get distance between current center and target vertex

    // Set a dynamic zoom level based on distance
    let zoomLevel;
    if (distance < 500) {
        zoomLevel = 20; // Very close, high zoom
    } else if (distance < 1000) {
        zoomLevel = 18; // Close
    } else if (distance < 5000) {
        zoomLevel = 16; // Medium
    } else {
        zoomLevel = 14; // Far away, low zoom
    }

    // Convert the target vertex to map projection
    const coordinate = ol.proj.fromLonLat([longitude, latitude]);

    // Animate the zoom and center to the target vertex
    map.getView().animate({
        center: coordinate,
        zoom: zoomLevel,
        duration: 1000 // Zoom duration
    });

    // Highlight the vertex on the map
    highlightVertex(coordinate);
}

// Function to calculate the distance (in meters) between two points
function getDistance(coord1, coord2) {
    const from = ol.proj.fromLonLat(coord1); // Convert to map projection
    const to = ol.proj.fromLonLat(coord2);
    const line = new ol.geom.LineString([from, to]);
    return line.getLength(); // Returns the distance in meters
}

// Function to highlight the vertex with a distinct style
function highlightVertex(coordinate) {
    // Create a feature for the vertex
    const vertexFeature = new ol.Feature({
        geometry: new ol.geom.Point(coordinate)
    });

    // Apply a distinct style to highlight the vertex
    vertexFeature.setStyle(
        new ol.style.Style({
            image: new ol.style.Circle({
                radius: 8,
                fill: new ol.style.Fill({ color: 'yellow' }), // Highlight color
                stroke: new ol.style.Stroke({ color: 'black', width: 2 })
            })
        })
    );

    // Create a source and layer for the highlighted vertex
    const highlightSource = new ol.source.Vector({
        features: [vertexFeature]
    });

    const highlightLayer = new ol.layer.Vector({
        source: highlightSource,
        zIndex: 1008 // Higher layer for visibility
    });

    // Add the highlight layer to the map
    map.addLayer(highlightLayer);

    // Remove the highlight after 1.5 seconds (adjust as needed)
    setTimeout(() => {
        map.removeLayer(highlightLayer);
    }, 1500);
}

/** Areg Info Panel Creation Start*/

function openAregInfo(data) {
    facilitiesMarkerSourceClear();
    $(".error-message").empty().hide();
    

    let sub_division_numbers = '';
    var lapad_district_codes = LpadAdding(data.district_code,'district');
    var lapad_taluk_codes = LpadAdding(data.taluk_code,'taluk');
    if (data.rural_urban === "rural") {
        verifySubDivision(data)
        .then(result => {
            
            $("#verifiedSubDivision").val('');
            if (result.success == 1) {
                if (result.data && result.data.length >= 1) {
                    sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';
                } else {
                    sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';

                    const params = {
                        district_code: lapad_district_codes,
                        taluk_code: lapad_taluk_codes,
                        village_code: data.village_code,
                        survey_number: data.survey_number,
                        sub_division_number: sub_division_numbers,
                        land_type: data.rural_urban,
                        code_type: ADMIN_CODE_TYPE,
                        search_type: AREG_SEARCH_TYPE
                    };
                    fetchAreg(params);
                }
                $("#subdivision_info").empty().hide();
            } else if (result.success == 2) {
                if (result.count > 0 && result.message == 'Sub division Details Found') {
                    if(result.data.length == 1){
                        $("#subDivs").text(result.data.subdiv_no);
                        

                        sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';

                        const params = {
                            district_code: lapad_district_codes,
                            taluk_code: lapad_taluk_codes,
                            village_code: data.village_code,
                            survey_number: data.survey_number,
                            sub_division_number: sub_division_numbers,
                            land_type: data.rural_urban,
                            code_type: ADMIN_CODE_TYPE,
                            search_type: AREG_SEARCH_TYPE
                        };
                        fetchAreg(params);
                        $("#subdivision_info").empty().hide();
                    }else{
                        generateDropdown(result);
                        $("#verifiedSubDivision").val('no_subdivision_areg');

                        // Attach an event listener to wait for user selection
                    
                        sub_division_numbers = $("#subdivisionDropdown").val();
                        if(sub_division_numbers != ''){
                            const params = {
                                district_code: data.district_code,
                                taluk_code: lapad_taluk_codes,
                                village_code: data.village_code,
                                survey_number: data.survey_number,
                                sub_division_number: sub_division_numbers,
                                land_type: data.rural_urban,
                                code_type: ADMIN_CODE_TYPE,
                                search_type: AREG_SEARCH_TYPE
                            };
                            fetchAreg(params);
                            // Get reference to the dropdown and its parent
                            const dropdown = document.getElementById("subdivisionDropdown");
                            const selectedValue = dropdown.options[dropdown.selectedIndex].text; // or .value if needed

                            // Create a new span element
                            const span = document.createElement("strong");
                            span.id = "subDivs";
                            span.style.color = "red";
                            span.textContent = selectedValue !== "Select Subdivision" ? selectedValue : ""; // Set selected value

                            // Replace dropdown with span
                            dropdown.parentNode.replaceChild(span, dropdown);
                            $(".error-message").empty().text('').hide();
                        }else{
                            // alert('Please select the sub division dropdown and get the result');
                            // showToast('info', `Please select the sub division dropdown and get the result`)
                            $("#subdivisionid #subDivs").remove();

                            let dropdown = $("#subdivisionDropdown");
                            dropdown.focus();

                            // Add animation class
                            dropdown.addClass("animated-border");

                            // Remove animation after selection
                            dropdown.on("change", function () {
                                $(this).removeClass("animated-border");
                            });
                        }
                    }
                    
                        
                }
            } else {
                enableSubPannelView();
                $(".pattaContainer").html('<div id="msgBox" class="message-box"></div>');
                showMessage("info", "No sub divisions found in Areg for the selected location");
            }
        })
        .catch(error => {
            console.error("Request failed:", error);
        });
    } else {
        
        verifySubDivision(data)
        .then(result => {
            
            $("#verifiedSubDivision").val('');
            if (result.success == 1) {
                if (result.data && result.data.length >= 1) {
                    sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';
                } else {
                    sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';

        const urbanParams = {
            district_code: data.district_code,
            taluk_code: lapad_taluk_codes,
            town_code: data.revenue_town_code,
            ward_code: data.firka_ward_number ? data.firka_ward_number : 0,
            block_code: data.urban_block_number,
            survey_number: data.survey_number,
                        // sub_division_number: data.is_fmb == 1 ? (data.sub_division != null ? data.sub_division : 0) : 0,
                        sub_division_number: data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-',
                        areaType: data.rural_urban
                    };
                    fetchAregForUrban(urbanParams);
                }
                $("#subdivision_info").empty().hide();
            } else if (result.success == 2) {
                if (result.count > 0 && result.message == 'Sub division Details Found') {
                    if(result.data.length == 1){
                        $("#subDivs").text(result.data.subdiv_no);
                        
                        sub_division_numbers = data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-';

                        const urbanParams = {
                            district_code: data.district_code,
                            taluk_code: lapad_taluk_codes,
                            town_code: data.revenue_town_code,
                            ward_code: data.firka_ward_number ? data.firka_ward_number : 0,
                            block_code: data.urban_block_number,
                            survey_number: data.survey_number,
                            // sub_division_number: data.is_fmb == 1 ? (data.sub_division != null ? data.sub_division : 0) : 0,
                            sub_division_number: data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '-') : '-',
                            areaType: data.rural_urban
                        };
                        fetchAregForUrban(urbanParams);
                        $("#subdivision_info").empty().hide();
                    }else{
                        generateDropdown(result);
                        $("#verifiedSubDivision").val('no_subdivision_areg');

                        // Attach an event listener to wait for user selection
                    
                        sub_division_numbers = $("#subdivisionDropdown").val();
                        if(sub_division_numbers != ''){
                            const urbanParams = {
                                district_code: data.district_code,
                                taluk_code: lapad_taluk_codes,
                                town_code: data.revenue_town_code,
                                ward_code: data.firka_ward_number ? data.firka_ward_number : 0,
                                block_code: data.urban_block_number,
                                survey_number: data.survey_number,
                                sub_division_number: sub_division_numbers,
                                areaType: data.rural_urban
                            };
                            fetchAregForUrban(urbanParams);
                            // Get reference to the dropdown and its parent
                            const dropdown = document.getElementById("subdivisionDropdown");
                            const selectedValue = dropdown.options[dropdown.selectedIndex].text; // or .value if needed

                            // Create a new span element
                            const span = document.createElement("span");
                            span.id = "subDivs";
                            span.style.color = "red";
                            span.textContent = selectedValue !== "Select Subdivision" ? selectedValue : ""; // Set selected value

                            // Replace dropdown with span
                            dropdown.parentNode.replaceChild(span, dropdown);
                            $(".error-message").empty().text('').hide();
                        }else{
                            // alert('Please select the sub division dropdown and get the result');
                            // showToast('info', `Please select the sub division dropdown and get the result`)
                            $("#subdivisionid #subDivs").remove();

                            let dropdown = $("#subdivisionDropdown");
                            dropdown.focus();

                            // Add animation class
                            dropdown.addClass("animated-border");

                            // Remove animation after selection
                            dropdown.on("change", function () {
                                $(this).removeClass("animated-border");
                            });
                        }
                    }
                    
                        
                }
            } else {
                console.log('No sub divisions found in Areg');
                $(".error-message").empty().text('No sub divisions found in Areg').show();
            }
        })
        .catch(error => {
            console.error("Request failed:", error);
        });


        
    }
}


function fetchAreg(params){
    enableSubPannelView();
    $.ajax({
    url: `${AREG_SEARCH_URL}`,
        method: 'POST',
        headers: { 'X-APP-NAME': 'demo' },
    data: params,
        beforeSend: function(){
            toggleLoader('active');
            $(".loadingText1").text('');
            $(".loadingText1").text('Land Ownership Data Loading....');
        },
        success: function (response) {
        const responseData = response;
            populateInfoPanel(responseData);
            toggleLoader('inactive');
            $(".loadingText1").text('');
        },
        error: function (xhr, status, error) {
            console.error('Error in fetching AREG - ', error);
            let responseDetails = {
                success:0,
                message:"Error in fetching AREG",
                error:error
            }
            populateInfoPanel(responseDetails);
            toggleLoader('inactive');
            $(".loadingText1").text('');
        }
    });
    $("#subdivision_info").empty().hide();
}


function fetchAregForUrban(urbanParams){
    
    var landType = urbanParams.areaType;
    enableSubPannelView();
    $(".pattaContainer").empty();
    $.ajax({
            url: `${BASE_URL}/v1/tamil_nillam_urban_ownership`,
        method: 'POST',
        headers: { 'X-APP-NAME': 'demo' },
            data: urbanParams,
        beforeSend: function(){
            toggleLoader('active');
            $(".loadingText1").text('');
            $(".loadingText1").text('Land Ownership Data Loading....');
        },
        success: function (response) {
                
            populateInfoPanel(response,landType);
            toggleLoader('inactive');
            $(".loadingText1").text('');
        },
        error: function (xhr, status, error) {
            console.error('Error in fetching AREG - ', error);
            populateInfoPanel(response,landType);
            toggleLoader('inactive');
            $(".loadingText1").text('');
        }
    });
}

function populateInfoPanel(response, landType) {
    $(".pattaContainer").empty();
    let aregResponse = response;
    if(aregResponse.success != 1){
        $(".pattaContainer").html('<div id="msgBox" class="message-box"></div>');
        showMessage('error',aregResponse.message);
        return;
    }else if(aregResponse.success == 1 && aregResponse.data[0] == 'Land Detail is Not Found'){
        $(".pattaContainer").html('<div id="msgBox" class="message-box"></div>');
        showMessage('info',aregResponse.data[0]);
        // return;
    }
  // helper to find pattaContainer inside the subpanel area
  function findPattaContainer() {
    const subPanelContent = document.getElementById('subPanelContent');
    if (!subPanelContent) return null;
    return subPanelContent.querySelector('.pattaContainer') || null;
  }

  // helper to pick probable URL field from the landDetail object
  function pickPattaUrl(details) {
    if (!details) return null;
    return details.pattaUrl || details.pdfUrl || details.filePath || details.url || null;
  }

  if (landType != 'urban') {
    if (response.success === 1) {
      const landDetail = response.data.land_detail;
      const ownershipDetails = response.data.ownership_detail;
      // Select the .info-icons div as fallback insertion point
      const iconSection = document.querySelector('.info-icons');

      // Remove existing tab container if it exists
      const existingTabContainer = document.getElementById('areg-tab-container');
      if (existingTabContainer) {
        existingTabContainer.remove();
      }

      // Create the tab container
      const tabContainer = document.createElement('div');
      tabContainer.id = 'areg-tab-container';
      tabContainer.className = 'mt-1 position-relative';

      

      // Create tab navigation (no inline onclick)
      const tabNav = document.createElement('ul');
      tabNav.className = 'nav nav-tabs';
      tabNav.innerHTML = `
        <li class="nav-item">
          <button class="nav-link active" id="ownership-tab" title="Land Ownership" data-bs-toggle="tab" data-bs-target="#ownership" type="button" role="tab" aria-controls="ownership" aria-selected="true">
              <i class="fa-solid fa-user-shield me-1"></i> Ownership
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link" id="land-tab" data-bs-toggle="tab" title="Land Details" data-bs-target="#land" type="button" role="tab" aria-controls="land" aria-selected="false">
              <i class="fa-solid fa-tree-city me-1"></i> Land
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link" id="fmb-download-tab" data-bs-toggle="tab" title="FMB Sketch"data-bs-target="#fmb" type="button" role="tab" aria-controls="fmb" aria-selected="false" data-details='${JSON.stringify(landDetail)}'onclick='openFMBSketchInfo(${JSON.stringify(mapJsonData)})'>
              <i class="fa-solid fa-map-location-dot me-1"></i> FMB
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link" id="patta-download-tab" data-bs-toggle="tab" data-bs-target="#patta" type="button" role="tab" aria-controls="patta" aria-selected="false" data-details='${JSON.stringify(landDetail)}'onclick='searchPattaNumber(this)'>
              <i class="fa-solid fa-file-lines me-1"></i> Patta
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link vertex-tab" id="vertex-tab" data-bs-toggle="tab" data-bs-target="#vertexView" type="button" role="tab" aria-controls="vertexView" aria-selected="false" onclick='highlightVertices(${JSON.stringify(theGeomData)});'>
              <i class="fa-solid fa-map-location-dot me-1"></i> Vertex
          </button>
        </li>
        
      `;

      // Create the tab content container with scrollable area
      const tabContent = document.createElement('div');
      tabContent.className = 'tab-content mt-2';
      tabContent.style.maxHeight = '55vh'; // Set max height
      tabContent.style.overflowY = 'auto'; // Add vertical scroll bar
      tabContent.style.background = '#f9f9f9';
      tabContent.style.border = '1px solid #ddd';

      // Ownership Details Tab (first tab)
      const ownershipTabPane = document.createElement('div');
      ownershipTabPane.className = 'tab-pane fade show active';
      ownershipTabPane.id = 'ownership';
      ownershipTabPane.role = 'tabpanel';
      ownershipTabPane.innerHTML = `
        <table class="table table-bordered table-striped mt-2">
          <thead class="table-dark">
            <tr><th>#</th><th>Owner</th><th>Relative</th><th>Relation</th></tr>
          </thead>
          <tbody id="ownership-details-table"></tbody>
        </table>
      `;

      // Land Details Tab (second tab)
      const landTabPane = document.createElement('div');
      landTabPane.className = 'tab-pane fade';
      landTabPane.id = 'land';
      landTabPane.role = 'tabpanel';
      landTabPane.innerHTML = `
        <table class="table table-bordered table-striped mt-2">
          <thead class="table-dark">
            <tr><th>Field</th><th>Value</th></tr>
          </thead>
          <tbody id="land-details-table"></tbody>
        </table>
      `;

      // Patta Tab
      const pattaTabPane = document.createElement('div');
      pattaTabPane.className = 'tab-pane fade';
      pattaTabPane.id = 'patta';
      pattaTabPane.role = 'tabpanel';
    
      // Append elements

      const fmbTabPane = document.createElement('div');
      fmbTabPane.className = 'tab-pane fade';
      fmbTabPane.id = 'fmb';
      fmbTabPane.role = 'tabpanel';

      const vertexTabPane = document.createElement('div');
      vertexTabPane.className = 'tab-pane fade';
      vertexTabPane.id = 'vertexView';
      vertexTabPane.role = 'tabpanel';

      tabContainer.appendChild(tabNav);
      tabContainer.appendChild(tabContent);
      tabContent.appendChild(ownershipTabPane);
      tabContent.appendChild(landTabPane);
      tabContent.appendChild(pattaTabPane);
      tabContent.appendChild(fmbTabPane);
      tabContent.appendChild(vertexTabPane);

      // Prefer inserting into the pattaContainer (inside subPanelContent) if available,
      // so the UI lives inside the subpanel. Fallback to after .info-icons
      const pattaContainer = findPattaContainer();
      if (pattaContainer) {
        // clear previous content inside pattaContainer (optional)
        pattaContainer.innerHTML = '';
        pattaContainer.appendChild(tabContainer);
      } else if (iconSection) {
        iconSection.insertAdjacentElement('afterend', tabContainer);
      } else {
        // as ultimate fallback, append to body
        document.body.appendChild(tabContainer);
      }

      // Programmatically bind patta button click to fill iframe (no inline onclick and no JSON-in-attribute)
      const pattaBtn = tabNav.querySelector('#patta-download-tab');
      if (pattaBtn) {
        pattaBtn.addEventListener('click', () => {
          // when patta tab activated, try to set iframe src from landDetail
          const iframe = tabContainer.querySelector('#pattaViewerFrame');
          const url = pickPattaUrl(landDetail);
          if (iframe && url) {
            iframe.src = url;
            // persist details for later (fullscreen fallback etc.)
            try { iframe.dataset._pattaDetails = JSON.stringify(landDetail); } catch (e) {}
          }
        });
      }

      // Fullscreen button handler (delegated)
      tabContainer.addEventListener('click', (ev) => {
        const el = ev.target;
        if (el && el.id === 'fullscreenPattaBtn') {
          const iframe = tabContainer.querySelector('#pattaViewerFrame');
          if (!iframe) return;
          if (iframe.requestFullscreen) {
            iframe.requestFullscreen();
          } else if (iframe.webkitRequestFullscreen) {
            iframe.webkitRequestFullscreen();
          } else if (iframe.msRequestFullscreen) {
            iframe.msRequestFullscreen();
          } else {
            // fallback: open src in new tab
            if (iframe.src) window.open(iframe.src, '_blank');
          }
        }
      });

      // Fields to Exclude
      const excludedFields = [
        "districtCode", "talukCode", "villCode",
        "surveyNo", "subdivNo", "osurveyNo"
      ];

      // Populate Land Details Table excluding specified fields
      const landDetailsTable = tabContainer.querySelector("#land-details-table");
      if (landDetailsTable) landDetailsTable.innerHTML = ''; // Clear previous data
      for (const [key, value] of Object.entries(landDetail || {})) {
        if (!excludedFields.includes(key)) {
          if (key === "govtPriEng") {
            const tamil = landDetail["govtPriTamil"];
            const tamilValue = tamil !== null && String(tamil).trim() !== "" ? tamil : "-";
            const combined = `${value} / ${tamilValue}`;
            const row = document.createElement("tr");
            row.innerHTML = `<td>Land Type</td><td>${combined}</td>`;
            landDetailsTable.appendChild(row);
            continue;
          }
          if (key === "govtPriTamil") continue;

          let displayValue = "-";
          if (typeof value === "boolean") {
            displayValue = value ? "Yes" : "No";
          } else if (value !== null && String(value).trim() !== "") {
            displayValue = value;
          }

          const formattedKey = addSpaceBeforeCaps(key);
          const row = document.createElement("tr");
          row.innerHTML = `<td>${formattedKey}</td><td>${displayValue}</td>`;
          landDetailsTable.appendChild(row);
        }
      }

      // Populate Ownership Details Table
      const ownershipDetailsTable = tabContainer.querySelector("#ownership-details-table");
      if (ownershipDetailsTable) ownershipDetailsTable.innerHTML = ''; // Clear previous data
      if (!ownershipDetails || ownershipDetails.length === 0) {
        const row = document.createElement("tr");
        row.innerHTML = `<td colspan="4" style="text-align: center;">No owners found</td>`;
        ownershipDetailsTable.appendChild(row);
      } else {
        ownershipDetails.forEach((owner, index) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${index + 1}</td>
            <td>${owner.Owner ? owner.Owner.trim() : ''}</td>
            <td>${owner.Relative ? owner.Relative.trim() : ''}</td>
            <td>${owner.Relation ? owner.Relation.trim() : ''}</td>
          `;
          ownershipDetailsTable.appendChild(row);
        });
      }

    } else {
      $(".error-message").empty().text('No Ownership Details Found for the Selected Land Parcel').show();
    }
    $("#subdivelement").html(response.data.land_detail.subdivNo);
    
  } else {
    // urban branch (unchanged behavior aside from placing into pattaContainer if present)
    $(".error-message").empty();
    if (response.data != 'Land Detail is Not Found') {
      const landDetail = response.data.UaregData || {}; // Corrected data path for land details
      let ownershipDetailsRaw = response.data.UchittaNatham?.owner ? response.data.UchittaNatham.owner : '-';
      let ownershipDetails = [];

      // Select the .info-icons div fallback
      const iconSection = document.querySelector('.info-icons');

      // Remove existing tab container if it exists
      const existingTabContainer = document.getElementById('areg-tab-container');
      if (existingTabContainer) {
        existingTabContainer.remove();
      }

      // Create the tab container
      const tabContainer = document.createElement('div');
      tabContainer.id = 'areg-tab-container';
      tabContainer.className = 'mt-1 position-relative';

      // Create tab navigation
      const tabNav = document.createElement('ul');
      tabNav.className = 'nav nav-tabs';
      tabNav.innerHTML = `
        <li class="nav-item">
          <button class="nav-link active" id="ownership-tab" data-bs-toggle="tab" 
              data-bs-target="#ownership" type="button" role="tab" aria-controls="ownership" aria-selected="true">
              Ownership
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link" id="land-tab" data-bs-toggle="tab" 
              data-bs-target="#land" type="button" role="tab" aria-controls="land" aria-selected="false">
              Land
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link" id="fmb-download-tab" data-bs-toggle="tab" data-bs-target="#fmb" type="button" role="tab" aria-controls="fmb" aria-selected="false" data-details='${JSON.stringify(landDetail)}'onclick='openFMBSketchInfo(${JSON.stringify(mapJsonData)})'>
              <i class="fa-solid fa-map-location-dot me-1"></i> FMB
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link" id="tslr-download-tab" data-bs-toggle="tab" data-bs-target="#tslr" type="button" role="tab" aria-controls="tslr" aria-selected="false" data-details='${JSON.stringify(landDetail)}'onclick='openTslrInfo(${JSON.stringify(mapJsonData)})'>
              <i class="fa-solid fa-map-location-dot me-1"></i> TSLR Extract
          </button>
        </li>
        <li class="nav-item mx-1">
          <button class="nav-link vertex-tab" id="vertex-tab" data-bs-toggle="tab" data-bs-target="#vertexView" type="button" role="tab" aria-controls="vertexView" aria-selected="false">
              <i class="fa-solid fa-map-location-dot me-1"></i> Vertex
          </button>
        </li>
      `;

      // Create the tab content container
      const tabContent = document.createElement('div');
      tabContent.className = 'tab-content mt-2';
      tabContent.style.maxHeight = '55vh';
      tabContent.style.overflowY = 'auto';
      tabContent.style.background = '#f9f9f9';
      tabContent.style.border = '1px solid #ddd';

      // Ownership Tab
      const ownershipTabPane = document.createElement('div');
      ownershipTabPane.className = 'tab-pane fade show active';
      ownershipTabPane.id = 'ownership';
      ownershipTabPane.role = 'tabpanel';
      ownershipTabPane.innerHTML = `
        <table class="table table-bordered table-striped mt-2">
          <thead class="table-dark">
            <tr><th>#</th><th>Owner Details</th></tr>
          </thead>
          <tbody id="ownership-details-table"></tbody>
        </table>
      `;

      // Land Tab
      const landTabPane = document.createElement('div');
      landTabPane.className = 'tab-pane fade';
      landTabPane.id = 'land';
      landTabPane.role = 'tabpanel';
      landTabPane.innerHTML = `
        <table class="table table-bordered table-striped mt-2">
          <thead class="table-dark">
            <tr><th>Field</th><th>Value</th></tr>
          </thead>
          <tbody id="land-details-table"></tbody>
        </table>
      `;

      const fmbUrbanTabPane = document.createElement('div');
      fmbUrbanTabPane.className = 'tab-pane fade';
      fmbUrbanTabPane.id = 'fmb';
      fmbUrbanTabPane.role = 'tabpanel';

      const tslrUrbanTabPane = document.createElement('div');
      tslrUrbanTabPane.className = 'tab-pane fade';
      tslrUrbanTabPane.id = 'tslr';
      tslrUrbanTabPane.role = 'tabpanel';

      const vertexTabPane = document.createElement('div');
      vertexTabPane.className = 'tab-pane fade';
      vertexTabPane.id = 'vertexView';
      vertexTabPane.role = 'tabpanel';
      
      // Append all
      tabContainer.appendChild(tabNav);
      tabContainer.appendChild(tabContent);
      tabContent.appendChild(ownershipTabPane);
      tabContent.appendChild(landTabPane);
      tabContent.appendChild(fmbUrbanTabPane);
      tabContent.appendChild(tslrUrbanTabPane);
      tabContent.appendChild(vertexTabPane);

      // Prefer inserting into the pattaContainer if present, else after .info-icons
      const pattaContainer = findPattaContainer();
      if (pattaContainer) {
        pattaContainer.innerHTML = '';
        pattaContainer.appendChild(tabContainer);
      } else if (iconSection) {
        iconSection.insertAdjacentElement('afterend', tabContainer);
      } else {
        document.body.appendChild(tabContainer);
      }

      // Fields to exclude
      const excludedFields = [
        "Taluk", "Town", "Ward", "Block", "District_t",
        "Taluk_t", "Town_t", "Ward_t", "Block_t", "SurveyNo", "SubDivNo",
        "SourceOfIrrigationAndClass", "District", "Street"
      ];

      // Populate Land Details
      const landDetailsTable = tabContainer.querySelector("#land-details-table");
      if (landDetailsTable) landDetailsTable.innerHTML = '';
      for (const [key, value] of Object.entries(landDetail || {})) {
        if (!excludedFields.includes(key)) {
          if (key === "govtPriEng") {
            const tamil = landDetail["govtPriTamil"];
            const combined = `${value} / ${(tamil && String(tamil).trim()) || '-'}`;
            const row = document.createElement("tr");
            row.innerHTML = `<td>Land Type</td><td>${combined}</td>`;
            landDetailsTable.appendChild(row);
            continue;
          }
          if (key === "govtPriTamil") continue;

          let displayValue = "-";
          if (typeof value === "boolean") {
            displayValue = value ? "Yes" : "No";
          } else if (value !== null && String(value).trim() !== "") {
            displayValue = value;
          }

          const formattedKey = addSpaceBeforeCaps(key);
          const row = document.createElement("tr");
          row.innerHTML = `<td>${formattedKey}</td><td>${displayValue}</td>`;
          landDetailsTable.appendChild(row);
        }
      }

      // Populate Ownership Details
      const owners = ownershipDetailsRaw
        .replace(/\[|\]/g, '') // Remove square brackets
        .split(','); // Split only by commas

      const ownershipDetailsTable = tabContainer.querySelector("#ownership-details-table");
      if (ownershipDetailsTable) ownershipDetailsTable.innerHTML = '';

      if (owners.length === 0 || owners[0].trim() === '') {
        const row = document.createElement("tr");
        row.innerHTML = `<td colspan="4" style="text-align: center;">No owners found</td>`;
        ownershipDetailsTable.appendChild(row);
      } else {
        owners.forEach((owner, index) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${index + 1}</td>
            <td>${owner.trim()}</td>
          `;
          ownershipDetailsTable.appendChild(row);
        });
      }

    } else {
      $(".error-message").empty().text('No Ownership Details Found for the Selected Land Parcel').show();
    }
    $("#subdivelement").html(response.data.UaregData.subdivNo);
  }
    
}

/** FMB Sketch Info Panel Creation Start*/

function openFMBSketchInfo(data) {
    if(fmbViewstatus){
        return;
    }
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    $(".error-message").empty().hide();
    
    var lapad_taluk_codes = LpadAdding(data.taluk_code,'taluk');
    var lapad_town_codes = LpadAdding(data.revenue_town_code,'town');
    var lapad_ward_codes = LpadAdding(data.firka_ward_number,'ward');
    var lapad_block_codes = LpadAdding(data.urban_block_number,'block');
    let params={};
    let fmbApiUrl = '';
    if(data.rural_urban == 'rural'){
        params = {
            districtCode: data.district_code,
            talukCode: lapad_taluk_codes,
            villageCode: data.village_code,
            surveyNumber: data.survey_number,
            subdivisionNumber: data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '') : '',
            type: data.rural_urban,
        };
        fmbApiUrl = FMB_SKETCH_URL;
    }else if(data.rural_urban == 'urban'){
        params = {
            districtCode: data.district_code,
            talukCode: lapad_taluk_codes,
            townCode:lapad_town_codes,
            wardCode:lapad_ward_codes,
            blockCode:lapad_block_codes,
            surveyNumber: data.survey_number,
            subdivisionNumber: data.is_fmb == 1 ? ($("#subDivs").text() != null ? $("#subDivs").text() : '') : '',
            type: data.rural_urban,
        };
        fmbApiUrl = FMB_SKETCH_URBAN_URL;
    }
    
    enableSubPannelView();
    $(".fmbContainer").empty();
    $.ajax({
        url: `${FMB_SKETCH_URL}`,
        method: 'POST',
        data: params,
        beforeSend: function(){
            toggleLoader('active');
            $(".loadingText1").text('');
            $(".loadingText1").text('FMB Sketch Data Loading....');
        },
        success: function (response) {
            if (response.success == 1) {
                // Decode base64 data
                try {
                    const fileContent = atob(response.data);
                    const byteArray = new Uint8Array(fileContent.length);

                    // Convert the base64 string back to a binary file
                    for (let i = 0; i < fileContent.length; i++) {
                        byteArray[i] = fileContent.charCodeAt(i);
                    }
                    // Create a Blob from the binary data
                    const blob = new Blob([byteArray], { type: 'application/pdf' });

                    // Check if the Blob is a valid PDF
                    const fileReader = new FileReader();
                    fileReader.onloadend = function () {
                        try {
                            // Check the file type by reading the first few bytes (PDF signature)
                            const byteArray = new Uint8Array(fileReader.result);
                            const pdfSignature = '%PDF-';

                            if (String.fromCharCode.apply(null, byteArray.slice(0, 5)) !== pdfSignature) {
                                throw new Error('Invalid PDF');
                            }
                            const pdfURL = URL.createObjectURL(blob);
                            displayFMBSketch(pdfURL);
                            

                        } catch (error) {
                            console.error("Caught error in onloadend:", error);
                            $(".error-message").empty().text('FMB Sketch could not be downloaded for visualization. Please contact the Revenue Surveyor in taluk office.').show();

                        }
                    };

                    // Read the blob content as ArrayBuffer to check for PDF signature
                    fileReader.readAsArrayBuffer(blob);
                } catch (error) {
                    $(".error-message").empty().text('FMB Sketch could not be downloaded for visualization. Please contact the Revenue Surveyor in taluk office.').show();
                    console.error('Error while loading PDF:', error);
                    // You can display a custom message here, e.g., "Invalid PDF data."
                }
            } else {
                $(".error-message").empty().text(response.message).show();

            }
            toggleLoader('inactive');
            $(".loadingText1").text('');
            fmbViewstatus = true;
        },
        error: function (xhr, status, error) {
            $(".error-message").empty().text('Unable to fetch data from NIC. ', error).show();
            let fmbpaloads={
                message:'Unable to fetch data from NIC.',
                success:0
            }
            displayFMBSketch(fmbpaloads);
            toggleLoader('inactive');
            $(".loadingText1").text('');
            fmbViewstatus = true;
        }
    });
}

function displayFMBSketch(fmbSketchUrl) {

    $("#fmb").empty();
    
    let pdfSrc = null;

    if (typeof fmbSketchUrl === 'string' && fmbSketchUrl.trim() !== '') {
        pdfSrc = fmbSketchUrl;
    } else if (fmbSketchUrl && typeof fmbSketchUrl === 'object' && Number(fmbSketchUrl.success) === 1) {
        if (typeof fmbSketchUrl.url === 'string' && fmbSketchUrl.url.trim() !== '') {
            pdfSrc = fmbSketchUrl.url;
        } else if (typeof fmbSketchUrl.data === 'string' && fmbSketchUrl.data.trim() !== '') {
            pdfSrc = fmbSketchUrl.data;
        }
    }

    if (!pdfSrc) {   
        $("#fmb").html('<div id="msgBox" class="message-box"></div>');
        const msg = (fmbSketchUrl && typeof fmbSketchUrl === 'object' && fmbSketchUrl.message)
            ? String(fmbSketchUrl.message)
            : 'FMB sketch not found.';
        
        try { showMessage('error', msg); }
        catch { $('#msgBox').text(msg); }
        return;
    }

    // Insert thumbnail structure
    $("#fmb").html(`
        <div class="text-center" style="padding:30px;">
            <div class="pdf-thumb-wrapper text-center">
                <canvas id="fmbThumb" style="cursor:pointer; border: 4px solid #2f4cc1b3; border-radius:6px;"></canvas>
                <div class="pdf-hover-text">Click to View / Download</div>
            </div>
        </div>
    `);

    let pdfDocPromise;

    // base64 input
    if (pdfSrc.startsWith('data:application/pdf;base64,')) {
        const clean = pdfSrc.replace(/^data:application\/pdf;base64,/, '');
        const pdfBytes = base64ToUint8Array(clean);
        pdfDocPromise = pdfjsLib.getDocument({ data: pdfBytes }).promise;
    }
    // Raw base64 string
    else if (/^[A-Za-z0-9+/=]+$/.test(pdfSrc) && !pdfSrc.startsWith('http')) {
        const pdfBytes = base64ToUint8Array(pdfSrc);
        pdfDocPromise = pdfjsLib.getDocument({ data: pdfBytes }).promise;
    }
    // URL
    else {
        pdfDocPromise = pdfjsLib.getDocument({ url: pdfSrc }).promise;
    }

    // Render thumbnail
    pdfDocPromise.then(pdf => pdf.getPage(1)).then(page => {
        const canvas = document.getElementById('fmbThumb');
        const context = canvas.getContext('2d');
        const viewport = page.getViewport({ scale: 0.25 });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        page.render({
            canvasContext: context,
            viewport: viewport
        });
    });

    // Click → open PDF viewer
    $("#fmbThumb").on("click", function () {
        viewPDF(pdfSrc);
    });
}

function openTslrInfo(data) {
    if (tslrViewStatus) {
        return;
    }
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    $(".error-message").empty().hide();

    const lapad_taluk_codes = LpadAdding(data.taluk_code, 'taluk');
    const lapad_town_codes  = LpadAdding(data.revenue_town_code, 'town');
    const lapad_ward_codes  = LpadAdding(data.firka_ward_number, 'ward');
    const lapad_block_codes = LpadAdding(data.urban_block_number, 'block');

    // TSLR is urban-only service (urbantamilnilam)
    if (data.rural_urban !== 'urban') {
        $(".error-message")
            .text('TSLR extract is available only for urban records.')
            .show();
        return;
    }

    const params = {
        district:  data.district_code,
        taluk:     lapad_taluk_codes,
        town:      lapad_town_codes,
        ward:      lapad_ward_codes,
        block:     lapad_block_codes,
        surveyno:  data.survey_number,
        subdivno:  data.is_fmb == 1
            ? ($("#subDivs").text() != null ? $("#subDivs").text() : '')
            : ''
    };

    enableSubPannelView();
    $(".fmbContainer").empty();

    $.ajax({
        url: 'https://tngis.tnega.org/generic_api/v2/urbanTslrExtract',
        method: 'POST',
        headers: { 'X-APP-NAME': 'demo' },
        data: params,
        dataType: 'json',
        beforeSend: function () {
            toggleLoader('active');
            $(".loadingText1").text('');
            $(".loadingText1").text('TSLR Data Loading....');
        },
        success: function (response) {
            // --- NORMALIZE NIC FORMAT HERE ---
            let normalized = null;

            // Case 1: NIC format { status:1, data:[{ Filevalue, Title, ... }] }
            if (response && response.status === 1 && Array.isArray(response.data) && response.data.length) {
                const item = response.data[0] || {};
                normalized = {
                    success: 1,
                    data: item.Filevalue || '',
                    title: item.Title || 'TSLR Extract'
                };
            }
            // Case 2: Old style { success:1, url: '...', data: '...' }
            else if (response && (response.status === 1 || response.success === 1)) {
                normalized = response.data || response;
                if (normalized && typeof normalized === 'object' && !('success' in normalized)) {
                    normalized.success = 1;
                }
            }

            if (normalized) {
                displayTSLRView(normalized);
            } else {
                $(".error-message")
                    .text(response.message || 'Unable to fetch TSLR Extract.')
                    .show();
            }

            toggleLoader('inactive');
            $(".loadingText1").text('');
            tslrViewStatus = true;
        },
        error: function (xhr, status, error) {
            console.error('TSLR error:', error);
            $(".error-message")
                .text('Unable to fetch TSLR Extract from NIC.')
                .show();

            const tslrPayload = {
                message: 'Unable to fetch TSLR Extract from NIC.',
                success: 0
            };
            if (typeof displayTSLRView === 'function') {
                displayTSLRView(tslrPayload);
            }

            toggleLoader('inactive');
            tslrViewStatus = true;
            $(".loadingText1").text('');
        }
    });
}


function displayTSLRView(tslrPayload) {

    $("#tslr").empty();

    let pdfSrc = null;

    // 1. If backend directly sends a string (URL or base64)
    if (typeof tslrPayload === 'string' && tslrPayload.trim() !== '') {
        pdfSrc = tslrPayload.trim();
    }
    // 2. Object handling (success/url/data OR NIC status/data[0].Filevalue)
    else if (tslrPayload && typeof tslrPayload === 'object') {

        // 2a. New NIC format: { status:1, data:[{ Filevalue, Title, ... }] }
        if (!pdfSrc && tslrPayload.status === 1 &&
            Array.isArray(tslrPayload.data) && tslrPayload.data.length) {

            const item = tslrPayload.data[0] || {};

            if (typeof item.Filevalue === 'string' && item.Filevalue.trim() !== '') {
                pdfSrc = item.Filevalue.trim();
            }
        }

        // 2b. Old/normalized format: { success:1, url:'...', data:'...' }
        if (!pdfSrc && Number(tslrPayload.success) === 1) {
            if (typeof tslrPayload.url === 'string' && tslrPayload.url.trim() !== '') {
                pdfSrc = tslrPayload.url.trim();
            } else if (typeof tslrPayload.data === 'string' && tslrPayload.data.trim() !== '') {
                pdfSrc = tslrPayload.data.trim();
            }
        }
    }

    // If still no pdfSrc → show message and exit
    if (!pdfSrc) {
        $("#tslr").html('<div id="msgBoxTSLR" class="message-box"></div>');
        const msg = (tslrPayload && typeof tslrPayload === 'object' && tslrPayload.message)
            ? String(tslrPayload.message)
            : 'TSLR extract not found.';
        
        try { showMessage('error', msg); }
        catch { $('#msgBoxTSLR').text(msg); }
        return;
    }

    // Thumbnail structure (same as FMB)
    $("#tslr").html(`
        <div class="text-center" style="padding:30px;">
            <div class="pdf-thumb-wrapper text-center">
                <canvas id="tslrThumb" style="cursor:pointer; border: 4px solid #2f4cc1b3; border-radius:6px;"></canvas>
                <div class="pdf-hover-text">Click to View / Download</div>
            </div>
        </div>
    `);

    let pdfDocPromise;

    // data:application/pdf;base64,...
    if (pdfSrc.startsWith('data:application/pdf;base64,')) {
        const clean = pdfSrc.replace(/^data:application\/pdf;base64,/, '');
        const pdfBytes = base64ToUint8Array(clean);
        pdfDocPromise = pdfjsLib.getDocument({ data: pdfBytes }).promise;
    }
    // Raw base64 (no http)
    else if (/^[A-Za-z0-9+/=]+$/.test(pdfSrc) && !pdfSrc.startsWith('http')) {
        const pdfBytes = base64ToUint8Array(pdfSrc);
        pdfDocPromise = pdfjsLib.getDocument({ data: pdfBytes }).promise;
    }
    // URL
    else {
        pdfDocPromise = pdfjsLib.getDocument({ url: pdfSrc }).promise;
    }

    pdfDocPromise
        .then(pdf => pdf.getPage(1))
        .then(page => {
            const canvas = document.getElementById('tslrThumb');
            const context = canvas.getContext('2d');
            const viewport = page.getViewport({ scale: 0.25 });

            canvas.width = viewport.width;
            canvas.height = viewport.height;

            page.render({
                canvasContext: context,
                viewport: viewport
            });
        })
        .catch(err => {
            console.error('PDF render error (TSLR):', err);
            $('#tslr').html('<div class="message-box">Unable to render TSLR PDF.</div>');
        });

    $("#tslr").off('click', '#tslrThumb'); // safety
    $("#tslrThumb").on("click", function () {
        viewPDF(pdfSrc); // reuse your existing viewPDF
    });
}





/** IGR Info Panel */
function openIGRInfo(data, lat, long) {
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active', 'show'));
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    const defaultTab = document.querySelector('#guideline-tab');
    if (defaultTab) {
        new bootstrap.Tab(defaultTab).show();
    }
    
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    let params = {};
    if (data.rural_urban !== "rural") {
        params = {
            latitude: lat,
            longitude: long,
            type: data.rural_urban
        };
    }else{
        params = {
            latitude: lat,
            longitude: long,
            type: data.rural_urban
        };
    }

    enableSubPannelView();

    $.ajax({
        url: `${IGR_URL}`,
        method: 'POST',
        headers: { 'X-APP-ID': 'te$t' },
        data: JSON.stringify(params),
        beforeSend: function(){
            toggleLoader("active");
            $(".loadingText1").text('');
            $(".loadingText1").text('Guide Line Value Data Loading....');
        },
        success: function (response) {
            $("#guideline").empty();

            // make sure data is an array and contains at least one non-null object
            if (
                !(response &&
                  response.success &&
                  Array.isArray(response.data) &&
                  response.data.some(d => d && typeof d === 'object'))
            ) {
                $("#guideline").html('<div id="msgBox" class="message-box"></div>');
                showMessage('error', 'Guideline Value not found for the selected Land');
                toggleLoader("inactive");
                return;
            }

            // choose first non-null object (defensive)
            const item = response.data.find(d => d && typeof d === 'object') || {};

            const formatRupees = amt => {
                const n = Number(amt);
                if (!Number.isFinite(n)) return '-';
                return `₹${new Intl.NumberFormat('en-IN').format(n)}`;
            };
            let streetName = '';
            let hectare = '';

            if (data.rural_urban == 'urban') {
                streetName = `
                    <div class="igr-item">
                        <div class="igr-icon"><i class="fa-solid fa-road"></i></div>
                        <div class="igr-text">
                            <div class="igr-title">Street Name</div>
                            <div class="igr-value">${item.road_name ?? "-"}</div>
                        </div>
                    </div>
                `;
            } else {
                hectare = `
                    <div class="igr-item">
                        <div class="igr-icon"><i class="fa-solid fa-landmark"></i></div>
                        <div class="igr-text">
                            <div class="igr-title">Price per Hectare</div>
                            <div class="igr-value">${item.price_per_hect != null ? formatRupees(item.price_per_hect) : "-"}</div>
                        </div>
                    </div>
                `;
            }   

            const cardHTML = `
                <div class="igr-card-wrapper">
                    <div class="igr-card-header d-flex align-items-center">
                        <i class="fa-solid fa-file-lines igr-header-icon me-2"></i>
                        Guide Line Value from Registration Department
                    </div>

                    ${streetName}

                    <div class="igr-item">
                        <div class="igr-icon"><i class="fa-solid fa-seedling"></i></div>
                        <div class="igr-text">
                            <div class="igr-title">Land Type</div>
                            <div class="igr-value">${item.land_name ?? "-"}</div>
                        </div>
                    </div>

                    <div class="igr-item">
                        <div class="igr-icon"><i class="fa-solid fa-layer-group"></i></div>
                        <div class="igr-text">
                            <div class="igr-title">Classification of Land Type</div>
                            <div class="igr-value">${item.land_name_type ?? "-"}</div>
                        </div>
                    </div>

                    <div class="igr-item">
                        <div class="igr-icon"><i class="fa-solid fa-indian-rupee-sign"></i></div>
                        <div class="igr-text">
                            <div class="igr-title">Metric Rate</div>
                            <div class="igr-value">${item.metric_rate != null ? formatRupees(item.metric_rate) : "-"}</div>
                        </div>
                    </div>

                    ${hectare}
                </div>
            `;   


            $("#guideline").append(cardHTML);
            toggleLoader("inactive");
            $(".loadingText1").text('');
        },
        error: function (xhr, status, error) {
            $("#guideline").html('<div id="msgBox" class="message-box"></div>');
            showMessage('info', 'Error fetching IGR Land Value ' + error);
            toggleLoader("inactive");
            $(".loadingText1").text('');
        }
    });
}



    function loadThematicIconsFromJson() {
        clearVertexLabels();
        facilitiesMarkerSourceClear();
        $(".error-message").empty().hide();
        enableSubPannelView();
        $("#thematicContainer").empty();
        const iconSection = document.querySelector('.info-icons');
        const thematicParent = document.querySelector('#thematicContainer');
        userPermission = $("#permissionHandle").val();

        document.getElementById('thematic-info-container')?.remove();

        document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active', 'show'));
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));

        const defaultTab = document.querySelector('#thematic-tab');
        if (defaultTab) {
            new bootstrap.Tab(defaultTab).show();
        }

        fetch(thematicJsonFilePath)
            .then(response => response.json())
            .then(data => {
                const thematicContainer = document.createElement('div');
                thematicContainer.id = 'thematic-info-container';
                thematicContainer.className = 'thematic-info-panel';

                const panelTitle = document.createElement('div');
                panelTitle.className = 'panel-title mb-2';
                panelTitle.textContent = 'Boundary Information For';
                thematicContainer.appendChild(panelTitle);

                const grid = document.createElement('div');
                grid.className = 'thematic-grid';

                let hasValidData = false;

                data.forEach(category => {
                    if (!Array.isArray(category.layers)) return;

                    category.layers.forEach(layer => {

                        if (
                            (layer.name === "Land Anomolies" ||
                            layer.name === "TN-Land Type" ||
                            layer.name === "TN-Land Ownership") &&
                            userPermission != 3
                        ) return;

                        const excluded = ["Contours", "Land Type", "Land Anomolies", "Proposed", "existing",
                            "IGR Land Type", "Soil Map", "Landuse 2016", "Landuse 2012", "Landuse 2006","Rabi","Kharif"
                        ];
                        if (excluded.includes(layer.name)) return;

                        hasValidData = true;

                        const card = document.createElement('div');
                        card.className = 'thematic-icon-card';
                        card.title = layer.title || layer.name;

                        // STORE LAYER NAME IN ATTRIBUTE
                        card.dataset.layername = layer.name;

                        const iconBox = document.createElement('div');
                        iconBox.className = 'thematic-card-icon';

                        const inner = document.createElement('div');
                        inner.className = 'inner';

                        let isImage = false;
                        if (typeof layer.icon === 'string') {
                            if (layer.icon.match(/\.(png|jpg|jpeg|svg)$/i) || layer.icon.includes('/')) {
                                isImage = true;
                            }
                        }

                        if (isImage) {
                            const img = document.createElement('img');
                            img.src = layer.icon;
                            img.alt = layer.name;
                            inner.appendChild(img);
                        } else if (layer.icon) {
                            inner.innerHTML = `<span style="font-size:20px">${layer.icon}</span>`;
                        }

                        iconBox.appendChild(inner);

                        const label = document.createElement('div');
                        label.className = 'thematic-card-label';
                        label.innerHTML = layer.name;

                        card.appendChild(iconBox);
                        card.appendChild(label);
                        grid.appendChild(card);

                        // 🔥 CLICK EVENT FOR ACTIVE HIGHLIGHT
                        card.addEventListener('click', function () {

                            document.querySelectorAll('.thematic-icon-card').forEach(el =>
                                el.classList.remove('active')
                            );

                            this.classList.add('active');

                            console.log("Selected Layer:", this.dataset.layername);
                        });

                    });
                });

                if (hasValidData) {
                    thematicContainer.appendChild(grid);

                    if (thematicParent) {
                        thematicParent.appendChild(thematicContainer);
                    } else if (iconSection) {
                        iconSection.insertAdjacentElement('afterend', thematicContainer);
                    } else {
                        document.body.appendChild(thematicContainer);
                    }

                    thematicContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });

                } else {
                    $(".error-message").text('No layer data available.').show();
                }
            })
            .catch(err => {
                console.error('Error loading thematic JSON:', err);
                $(".error-message").text('Error loading thematic data.').show();
            });
    }



(function () {
    // ---------- Global state ----------
    window._currentPropertyData = window._currentPropertyData || [];
    window._defaultBuilding = window._defaultBuilding || null;
    window._defaultAssessment = window._defaultAssessment || null;
    window._mainClosesPanel = !!window._mainClosesPanel;
    window._selectedAssessmentId = null;
    window._selectedBuildingKey = null;
    window._currentGisId = window._currentGisId || null;
    window._intersectionBuildings = window._intersectionBuildings || null;

    // ---------- small helpers ----------
    function ensureNoBuildingsStyles() {
        if (!$('#noBuildingsStyles').length) {
            $('head').append(`
                <style id="noBuildingsStyles">
                    /* layout */
                    .no-buildings-card{ margin-top:0.75rem; padding:1rem 1.25rem; border-radius:12px; background:#f6f9ff; border:1px dashed rgba(47,95,184,0.35); font-size:0.85rem; color:#35405f; }
                    .property-layout{ display:flex; gap:0.75rem; margin-top:0.75rem; }
                    .building-list-panel{ min-width:220px; max-width:260px; overflow:auto; max-height:540px; }
                    .assessment-list-panel{ flex:1; }

                    /* building cards */
                    .building-header{ padding:0.6rem 0.75rem; border-radius:10px; border:1px solid rgba(47,95,184,0.12); background:#fff; margin-bottom:0.5rem; cursor:pointer; display:flex; align-items:center; justify-content:space-between; box-shadow:0 6px 14px rgba(15,30,80,0.03);}
                    .building-header .left{ display:flex; gap:0.6rem; align-items:center; }
                    .building-header.selected{ border-color:#2f5fb8; background:#eef4ff; }

                    /* accordion styling - cleaner / formal */
                    .accordion .accordion-item { border: 1px solid rgba(0,0,0,0.04); border-radius:10px; overflow:hidden; box-shadow:0 6px 12px rgba(15,30,80,0.03); margin-bottom:0.6rem; }
                    .accordion-button { font-weight:600; color:#21305a; padding:10px 8px; }
                    .accordion-button::after { transform: rotate(0deg); transition: transform .15s; }
                    .accordion-button:not(.collapsed)::after { transform: rotate(180deg); }
                    .accordion-body { padding:0.85rem 5px; background:linear-gradient(180deg,#fff,#fbfdff); }

                    /* detail card inside accordion */
                    .assessment-card { border-radius:10px; background:#fff; border:1px solid rgba(47,95,184,0.06); box-shadow: 0 8px 18px rgba(47,95,184,0.04); }
                    .assessment-meta { display:flex; gap:1rem; align-items:center; margin-bottom:0.5rem; }
                    .assessment-meta .aid { font-size:1rem; font-weight:700; color:#133064; }
                    .assessment-meta .usage { font-weight:600; color:#556; margin-left:auto; }

                    /* details grid (rows) */
                    .detail-grid { display:block; margin-top:0.6rem; }
                    .detail-row { display:flex; gap:0.6rem; padding:0.45rem 0; border-bottom:1px dashed rgba(0,0,0,0.03); align-items:flex-start; }
                    .detail-row:last-child{ border-bottom:none; }
                    .detail-label { min-width:40%; font-weight:700; color:#1f2b63; }
                    .detail-value { color:#333; flex:1; white-space:pre-wrap; min-width: 60%;}

                    @media (max-width:560px) {
                        .detail-label { min-width:40%; font-size:0.9rem; }
                    }
                </style>
            `);
        }
    }

    function ensureMsgBox(panel) {
        const $panel = panel && panel.length ? panel : $("#parcelSubPanel111");
        if (!$panel.find('#msgBox').length) {
            $panel.prepend('<div id="msgBox" class="message-box"></div>');
        }
    }

    function extractGisId(record) {
        if (!record) return null;
        return record.gis_id || record.gisId || record.GIS_ID ||
               record.parcel_id || record.parcel || record.id || null;
    }

    function escapeHtml(s) {
        if (typeof s !== 'string') return s;
        return s.replace(/[&<>\"'`]/g, function (m) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;', '`': '&#96;' })[m];
        });
    }

    // ---------- ENTRY API ----------
    async function propertyTaxInfo(data) {
        // reset tabs
        document.querySelectorAll('.tab-pane').forEach(el => el.classList.remove('active', 'show'));
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
        const defaultTab = document.querySelector('#tab-tax');
        if (defaultTab) new bootstrap.Tab(defaultTab).show();

        if (typeof clearVertexLabels === 'function') clearVertexLabels();
        if (typeof facilitiesMarkerSourceClear === 'function') facilitiesMarkerSourceClear();
        if (typeof enableSubPannelView === 'function') enableSubPannelView();

        window._selectedAssessmentId = null;
        window._selectedBuildingKey = null;
        window._currentGisId = null;
        window._currentPropertyData = [];
        window._intersectionBuildings = null;

        const panel = $("#parcelSubPanel111");
        panel.empty();

        try {
            const buildings = await loadPropertyTaxData(data);

            if (!Array.isArray(buildings) || buildings.length === 0) {
                ensureNoBuildingsStyles();
                panel.html(`<div id="msgBox" class="message-box"></div>`);
                showMessage('info', 'No building data found for the selected location.');
                return;
            }

            window._intersectionBuildings = buildings.slice();

            // always start by showing building list (as you requested)
                showGisSelection(buildings);
        } catch (err) {
            console.error('propertyTaxInfo flow failed:', err);
            $("#parcelSubPanel111").html('<div id="msgBox" class="message-box"></div>');
            showMessage('error', typeof err === 'string' ? err : 'Failed to fetch building data or GIS ID.');
            window._currentPropertyData = [];
        }
    }

    // ---------- APIs ----------
    function loadPropertyTaxData(data) {
        return new Promise(function (resolve, reject) {
            const container = $("#parcelSubPanel111");
            let geojsonData = data && (data.geojson_geom || data.geojson) || null;
            if (!geojsonData) {
                container.html('');
                ensureMsgBox(container);
                showMessage('warning', 'No geojson provided for property search.');
                return reject('No geojson provided for property search.');
            }

            const payload = {
                type: "buildings",
                geojson: (typeof geojsonData === 'string') ? JSON.parse(geojsonData) : geojsonData
            };

            let buildingOwnership = $("#buildingOwnership").val();
            buildingOwnership = buildingOwnership === '' ? 'GCC' : buildingOwnership;

            $.ajax({
                url: "https://tngis.tnega.org/generic_api/land_stack/intersection_api",
                method: "POST",
                headers: { "Owner-Department": buildingOwnership, "Content-Type": "application/json" },
                beforeSend: function(){ toggleLoader("active"); },
                data: JSON.stringify(payload),
                dataType: "json",
                success: function (response) {
                    toggleLoader("inactive");
                    if (!response || typeof response !== 'object' || response.status !== 200 || !Array.isArray(response.data)) {
                        ensureMsgBox(container);
                        showMessage('error', 'Intersection service returned an invalid response.');
                        resolve([]);
                        return;
                    }
                    if (response.data.length === 0) {
                        ensureMsgBox(container);
                        showMessage('info', 'No buildings found for the selected location.');
                        resolve([]);
                        return;
                    }
                    resolve(response.data);
                },
                error: function (xhr, status, error) {
                    toggleLoader("inactive");
                    console.error('intersection_api error', status, error);
                    container.html('');
                    ensureMsgBox(container);
                    showMessage('error', 'Failed to fetch building data from intersection API.');
                    reject('Failed to fetch building data from intersection API.');
                }
            });
        });
    }

    // fetch assessments for a building (send buildingNo = gisId if present)
    function fetchAndRenderAssessmentsForBuilding(buildingVal, gisId) {
        return new Promise(function (resolve, reject) {
            const panel = $("#parcelSubPanel111");
            if (!buildingVal && !gisId) {
                ensureMsgBox(panel);
                showMessage('warning', 'No building id or GIS id provided.');
                return reject('No building id or GIS id');
            }

            // Prepare UI: replace current view with header + assessment container
            panel.html('');
            ensureNoBuildingsStyles();
            panel.append('<nav id="breadcrumbContainer" class="breadcrumb-container" aria-label="breadcrumb"></nav>');

            // Breadcrumbs: only three steps
            renderBreadcrumbs([
                { label: 'PropertyTax/Utility', id: 'main' },
                { label: 'Building List', id: 'buildingslist' },
                { label: 'Assessment List', id: 'assessmentlist' }
            ]);

            const headerHtml = `
                <div class="property-header" style="margin-top:8px;">
                    <div class="property-info">
                        <i class="fa-solid fa-house-chimney"></i>
                        <div><h5>Building: ${escapeHtml(String(buildingVal || (gisId || 'Unknown')))}</h5></div>
                    </div>
                </div>
            `;
            panel.append(headerHtml);

            const content = $(`
                <div class="assessment-view" style="margin-top:0.6rem;">
                    <div id="assessmentList" class="assessment-list"></div>
                </div>
            `);
            panel.append(content);

            // if ($("#assessmentList").length) $("#assessmentList").html('<div style="padding:0.6rem">Loading assessments...</div>');

            let buildingOwnership = $("#buildingOwnership").val();
            buildingOwnership = buildingOwnership === '' ? 'GCC' : buildingOwnership;

            const valueToSend = gisId || buildingVal;
            const postData = $.param({ buildingNo: String(valueToSend) });

            $.ajax({
                url: 'https://tngis.tnega.org/generic_api/v2/buildingAssessmentDetails',
                method: 'POST',
                headers: { 'x-app-name': 'demo', 'Owner-Department': buildingOwnership },
                data: postData,
                dataType: 'json',
                contentType: 'application/x-www-form-urlencoded; charset=UTF-8',
                beforeSend: function () { 
                    toggleLoader('active'); 
                    $(".loadingText1").text('Assessment Data Loading....');
                },
                success: function (resp) {
                    toggleLoader('inactive');
                    $(".loadingText1").text('');
                    if (!resp || (parseInt(resp.success || 0) !== 1 && resp.status !== 'success')) {
                        const msg = (resp && (resp.message || resp.msg)) ? resp.message || resp.msg : 'No assessments found.';
                        $("#assessmentList").html('<div style="padding:0.6rem;color:#6b708a;">' + escapeHtml(String(msg)) + '</div>');
                        return resolve([]);
                    }

                    const list = (resp.data && Array.isArray(resp.data.PropertyList)) ? resp.data.PropertyList : [];
                    if (!list.length) {
                        $("#assessmentList").append('<div style="padding:0.6rem;color:#6b708a;">No assessments found for this building.</div>');
                        return resolve([]);
                    }

                    // normalize & store data
                    window._currentPropertyData = (window._currentPropertyData || []).filter(Boolean);
                    list.forEach(rec => {
                        const aid = rec.AssesmentNo || '';
                        const normalized = normalizeAssessmentRecord(rec, aid, buildingVal, gisId);
                        window._currentPropertyData = window._currentPropertyData.filter(it => String(it.assessment_id || it.AssesmentNo || '') !== String(aid));
                        window._currentPropertyData.push(normalized);
                    });

                    renderAssessmentsAccordionInsideDetails(list, buildingVal, gisId);
                    resolve(list);
                },
                error: function (xhr, status, err) {
                    toggleLoader('inactive');
                    $(".loadingText1").text('');
                    console.error('buildingAssessmentDetails error', status, err);
                    $("#assessmentList").html('<div style="padding:0.6rem;color:#a00;">Failed to load assessments.</div>');
                    showMessage('error', 'Failed to fetch assessments for building.');
                    reject(err);
                }
            });
        });
    }

    // Render accordion where each panel's body contains the full details (no separate details pane)
    function renderAssessmentsAccordionInsideDetails(list, buildingKey, gisId) {
        const $assessmentList = $('#assessmentList');
        $assessmentList.empty();

        if (!Array.isArray(list) || list.length === 0) {
            $assessmentList.append(`<div style="font-size:0.8rem;color:#6b708a;">No assessments found for this building.</div>`);
            return;
        }

        const accId = `assessAccordion_${Math.random().toString(36).substr(2,6)}`;
        const $acc = $(`<div class="accordion" id="${accId}"></div>`);

        list.forEach((rec, idx) => {
            const aid = rec.AssesmentNo || (`A-${idx+1}`);
            const headerId = `${accId}_h_${idx}`;
            const collapseId = `${accId}_c_${idx}`;

            const usage = rec.Usage || rec.AssesmentType || '';
            const owner = rec.OwnerName || '';
            const demand = rec.TotalDemand || rec.halfYearTax || '';

            // Build accordion item; body will be populated with full details immediately (or on show event)
            const $item = $(`
                <div class="accordion-item">
                    <h2 class="accordion-header" id="${headerId}">
                        <button class="accordion-button collapsed" type="button"
                            data-bs-toggle="collapse" data-bs-target="#${collapseId}"
                            aria-expanded="false" aria-controls="${collapseId}" style="font-size:12px;">
                            <div style="display:flex; width:100%; align-items:center;">
                                <div style="color:#123057;">Assessment Id:${escapeHtml(String(aid))}</div>
                            </div>
                        </button>
                    </h2>

                    <div id="${collapseId}" class="accordion-collapse collapse" aria-labelledby="${headerId}" data-bs-parent="#${accId}">
                        <div class="accordion-body" data-assessment="${escapeHtml(String(aid))}">
                            <!-- details will be rendered here -->
                        </div>
                    </div>
                </div>
            `);

            // On show (when panel opens), populate its body with the full details card
            $item.find(`#${collapseId}`).on('show.bs.collapse', function () {
                const $body = $(this).find('.accordion-body');
                $body.empty();

                // Use rec (current record) to render full details
                const normalized = normalizeAssessmentRecord(rec, aid, buildingKey, gisId);

                const $card = $(`
                    <div class="assessment-card">
                        <div class="detail-grid"></div>
                    </div>
                `);

                // fields to show (ordered)
                const fields = [
                    { label: 'Owner Name', value: normalized.OwnerName },
                    { label: 'Address', value: normalized.Address },
                    { label: 'Usage', value: normalized.Usage },
                    { label: 'Assessment Type', value: rec.AssesmentType || '' },
                    { label: 'Survey No', value: normalized.surveyNo || '' },
                    { label: 'Zone', value: normalized.ZoneName || '' },
                    { label: 'Ward', value: normalized.WardName || '' },
                    { label: 'Total Area', value: normalized.TotalArea || '' },
                    { label: 'Annual Rental Value', value: normalized.AnnualRentalValue || '' },
                    { label: 'Half Year Tax', value: normalized.half_year || '' },
                    { 
                        label: 'Total Demand (₹)', 
                        value: `${normalized.TotalDemand || ''} <a href="https://chennaicorporation.gov.in/gcc/online-payment/property-tax/property-tax-online-payment/" target="_blank" style="margin-left:25px;">Pay</a>`,
                        isHtml: true 
                    },
                    { 
                        label: 'Total Due (₹)', 
                        value: `${normalized.TotalDue || normalized.balance || ''} `,
                        // isHtml: true 

                    },
                    { label: 'Assesment Status', value: normalized.AssesmentStatus || '' },
                    { label: 'Mobile No', value: normalized.MobileNo || '' },
                    { label: 'Government Flag', value: normalized.GovernmentFlag || '' },
                    { label: 'Plan Approval No', value: normalized.PlanApprovalNo || '' },
                    { label: 'UGD No', value: normalized.UGDNo || '' },
                    { label: 'UGD Demand (₹)', value: normalized.UGDDemand || '' },

                    // ⭐ FIXED — HTML allowed
                    { 
                        label: 'UGD Due (₹)', 
                        value: `${normalized.UGDDue || ''} `,
                        // isHtml: true
                    },

                    { label: 'Water Connection No', value: normalized.WaterConnectionNo || '' },
                    { label: 'Water Connection Demand', value: normalized.WaterConnectionDemand || '' },
                    { label: 'Water Connection Due', value: normalized.WaterConnectionDue || '' }
                ];


                const $grid = $card.find('.detail-grid');

                fields.forEach(f => {
                    const value = f.isHtml ? (f.value || '—') : escapeHtml(f.value || '—');

                    $grid.append(`
                        <div class="detail-row">
                            <div class="detail-label">${escapeHtml(f.label)}</div>
                            <div class="detail-value">${value}</div>
                        </div>
                    `);
                });


                $body.append($card);

                // set selected assessment
                window._selectedAssessmentId = aid;
            });

            $acc.append($item);
        });

        $assessmentList.append($acc);
    }

    function normalizeAssessmentRecord(rec, aid, buildingKey, gisId) {
        const out = {};
        out.assessment_id = aid;
        out.AssesmentNo = rec.AssesmentNo || aid;
        out.OwnerName = (rec.OwnerName || rec.Owner || rec.owner_name || '').trim();
        out.Address = rec.Address || rec.address || '';
        out.Usage = rec.Usage || rec.AssesmentType || '';
        out.TotalArea = rec.TotalArea || '';
        out.TotalDemand = rec.TotalDemand || rec.total || '';
        out.half_year = rec.halfYearTax || rec.half_year || '';
        out.collected = rec.TotalDue || rec.collected || 0;
        out.balance = rec.TotalDue || rec.TotalDue || rec.TotalDue || '';
        out.gis_id = gisId || rec.gis_id || null;
        out.buildingKey = buildingKey || null;
        out.surveyNo = rec.SurveyNo || rec.surveyNo || '';
        out.ZoneName = rec.ZoneName || '';
        out.WardName = rec.WardName || '';
        out.MobileNo = rec.MobileNo || '';
        out.GovernmentFlag = rec.GovernmentFlag || '';
        out.PlanApprovalNo = rec.PlanApprovalNo || '';
        out.TotalDue = rec.TotalDue || '';
        out.UGDNo = rec.UGDNo || '';
        out.UGDDemand = rec.UGDDemand || '';
        out.UGDDue = rec.UGDDue || '';
        out.WaterConnectionNo = rec.WaterConnectionNo || '';
        out.WaterConnectionDemand = rec.WaterConnectionDemand || '';
        out.WaterConnectionDue = rec.WaterConnectionDue || '';
        out.AnnualRentalValue = rec.AnnualRentalValue || '';
        out.AssesmentStatus = rec.AssesmentStatus || '';
        return out;
    }

    // fetch+render for GIS flow (existing path). Keep for compatibility.
    function fetchAndRenderAssessmentsForGis(gisId, options) {
        options = options || {};
        const buildingLabel = options.buildingLabel || '';
        
        return new Promise(function (resolve, reject) {
            const panel = $("#parcelSubPanel111");
            if (!gisId) {
                ensureMsgBox(panel);
                showMessage('warning', 'No GIS ID provided for that selection.');
                if (Array.isArray(window._intersectionBuildings) && window._intersectionBuildings.length > 0) {
                    showGisSelection(window._intersectionBuildings);
                }
                return reject('No GIS ID provided');
            }

            window._currentGisId = gisId;
            window._selectedAssessmentId = null;
            window._selectedBuildingKey = buildingLabel || null;

            panel.html('');
            panel.append('<nav id="breadcrumbContainer" class="breadcrumb-container" aria-label="breadcrumb"></nav>');
            renderBreadcrumbs([
                { label: 'PropertyTax/Utility', id: 'main' },
                { label: 'Building List', id: 'buildingslist' }
            ]);
            const contentSection = $('<div id="assessmentSelectedSection"></div>');
            panel.append(contentSection);

            let buildingOwnership = $("#buildingOwnership").val();
            buildingOwnership = buildingOwnership === '' ? 'GCC' : buildingOwnership;

            $.ajax({
                url: `https://tngis.tnega.org/generic_api/land_stack/gis_assessment_api?gis_id=${encodeURIComponent(gisId)}`,
                method: "GET",
                headers: { "Owner-Department": buildingOwnership },
                dataType: "json",
                beforeSend:function(){ toggleLoader("active"); },
                success: function (response) {
                    toggleLoader("inactive");
                    function showNoAssessmentsMessage() {
                        ensureNoBuildingsStyles();
                        contentSection.html(`<div id="msgBox" class="message-box"></div>`);
                        showMessage('info', 'No assessment details are available for the selected building.');
                        window._currentPropertyData = [];
                    }
                    if (response && (response.status === 404 || (response.message && /no records found/i.test(response.message)))) {
                        setTimeout(() => { showNoAssessmentsMessage(); }, 300);
                        return resolve();
                    }
                    if (!response || response.status !== 200 || !Array.isArray(response.data) || response.data.length === 0) {
                        showNoAssessmentsMessage();
                        return resolve();
                    }
                    window._currentPropertyData = response.data;
                    renderPropertyTaxUIFromDataArray(response.data, gisId, { useDefaults: false, overrideBuildingKey: buildingLabel || null });
                    resolve();
                },
                error: function (xhr, status, err) {
                    toggleLoader("inactive");
                    console.error('gis_assessment_api error', status, err);
                    contentSection.html('<div id="msgBox" class="message-box"></div>');
                    showMessage('error', 'Failed to fetch property tax details.');
                    window._currentPropertyData = [];
                    if (Array.isArray(window._intersectionBuildings) && window._intersectionBuildings.length) {
                        showGisSelection(window._intersectionBuildings);
                    }
                    reject('Failed to fetch property tax details.');
                }
            });
        });
    }

    // ---------- MULTI-GIS / BUILDING LIST ----------
    function showGisSelection(buildings) {
        const container = $("#parcelSubPanel111");
        container.empty();
        ensureNoBuildingsStyles();

        window._intersectionBuildings = Array.isArray(buildings) ? buildings.slice() : [];

        // breadcrumbs: show only PropertyTax/Utility -> Building List
        container.append('<nav id="breadcrumbContainer" class="breadcrumb-container" aria-label="breadcrumb"></nav>');
        renderBreadcrumbs([
            { label: 'PropertyTax/Utility', id: 'main' },
            { label: 'Building List', id: 'buildingslist' }
        ]);

        const wrapper = $(`
            <div class="gis-select-wrapper" style="margin-top:8px;">
                <div id="gisSelectionList" class="gis-selection-grid" role="list"></div>
            </div>
        `);
        container.append(wrapper);
        const listEl = $("#gisSelectionList");

        if (!$("#gisSelectionGridStyles").length) {
            $("head").append(`
                <style id="gisSelectionGridStyles">
                    .gis-selection-grid { display:block; gap:0.6rem; margin-top:6px;overflow:auto; padding-right:4px;}
                    .gis-property { border-radius: 12px; background: #fff; padding: 0.1rem; box-shadow: 0 6px 14px rgba(15,30,80,0.04); margin-bottom:0.6rem;}
                    .gis-building-row { display:flex; align-items:center; justify-content:space-between; border-radius:10px; padding:0.25rem; border:1px solid rgba(47,95,184,0.08); cursor:pointer; background:#f7fbff;}
                    .b-title { font-weight:700; color:#123057; }
                </style>
            `);
        }

        buildings.forEach((b, idx) => {
            const buildingVal = (b.building_id || b.building || b.block || b.structure || `Building-${idx + 1}`);
            const chosenGis = extractGisId(b);
            const propertyBlock = $(`
                <div class="gis-property" role="article" aria-labelledby="prop-${idx}">
                    <div class="gis-building-row" role="button" tabindex="0" data-idx="${idx}" data-gis="${escapeHtml(String(chosenGis || ''))}" data-building="${escapeHtml(String(buildingVal))}">
                        <div style="display:flex; gap:0.6rem; align-items:center;">
                            <div class="b-icon" style="font-size:18px; color:#2f5fb8;"><i class="fa-solid fa-building"></i></div>
                            <div>
                                <div class="b-title">Building ID: ${escapeHtml(String(buildingVal))}</div>
                        </div>
                    </div>

                    </div>
                </div>
            `);

            propertyBlock.find('.gis-building-row').on('click keydown', async function (e) {
                if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();

                const chosenGisLocal = $(this).attr('data-gis') || extractGisId(b);
                const buildingValLocal = $(this).attr('data-building') || buildingVal;
                if (!chosenGisLocal) {
                    ensureMsgBox(container);
                    showMessage('warning', 'Selected record has no GIS ID. Please choose another building.');
                    return;
                }

                // Replace view with assessment list for this building; pass gis id to POST
                await fetchAndRenderAssessmentsForBuilding(buildingValLocal, chosenGisLocal);
            });

            listEl.append(propertyBlock);
        });
    }

    // ---------- BREADCRUMBS ----------
    function renderBreadcrumbs(trail) {
        const container = $("#parcelSubPanel111");
        if (!container.length) return;

        let bc = container.find('#breadcrumbContainer');
        if (!bc.length) {
            bc = $('<nav id="breadcrumbContainer" class="breadcrumb-container" aria-label="breadcrumb"></nav>');
            container.prepend(bc);
        }
        bc.data('trail', trail);
        bc.empty();

        trail.forEach((t, i) => {
            const isLast = i === trail.length - 1;
            const pillHtml = `<span class="bc-pill ${isLast ? 'bc-current' : ''}" role="button" data-id="${escapeHtml(String(t.id || ''))}">${escapeHtml(t.label)}</span>`;
            const pill = $(pillHtml);
            pill.data('meta', t);
            if (isLast && t.clickableLast) pill.addClass('bc-clickable-last');
            bc.append(pill);
            if (!isLast) bc.append('<span class="breadcrumb-sep"> / </span>');
        });

        bc.off('click.breadcrumb').on('click.breadcrumb', '.bc-pill', function () {
            const $p = $(this);
            const id = $p.attr('data-id');
            const meta = $p.data('meta') || {};
            const isLast = $p.hasClass('bc-current');
            if (isLast && !meta.clickableLast) return;
            handleBreadcrumbClick(id, meta);
        });
    }

    function handleBreadcrumbClick(id, meta) {
        if (!id) return;
        if (id === 'main') {
            if ($('#closeSubPanel').length) $('#closeSubPanel').trigger('click');
            return;
        }
        if (id === 'buildingslist') {
            if (Array.isArray(window._intersectionBuildings) && window._intersectionBuildings.length > 0) {
                showGisSelection(window._intersectionBuildings);
                return;
            }
                $("#parcelSubPanel111").html('<div id="msgBox" class="message-box"></div>');
                showMessage('info', 'No building selection available. Please click on the map to select a property.');
                return;
            }
        if (id === 'assessmentlist') {
            const bKey = window._selectedBuildingKey;
            const g = window._currentGisId || null;
            if (bKey) {
                fetchAndRenderAssessmentsForBuilding(bKey, g).catch(()=>{});
            }
            return;
        }
    }

    // ---------- MAIN property UI (used by GIS-assessment path) ----------
    function renderPropertyTaxUIFromDataArray(dataArray, gisId, opts) {
        opts = opts || {};
        const overrideBuildingKey = opts.overrideBuildingKey || null;
        _selectedAssessmentId = null;
        _selectedBuildingKey = null;

        const container = $("#parcelSubPanel111");
        container.empty();
        ensureNoBuildingsStyles();

        const byBuilding = {};
        (dataArray || []).forEach(item => {
            const possibleBuilding = item.building_id || item.building || item.block || item.structure || 'Building-1';
            const key = String(overrideBuildingKey || possibleBuilding || 'Building-1');
            if (!byBuilding[key]) byBuilding[key] = [];
            byBuilding[key].push(item);
        });

        const buildingKeys = Object.keys(byBuilding);
        const buildingCount = buildingKeys.length;

        container.append('<nav id="breadcrumbContainer" class="breadcrumb-container" aria-label="breadcrumb"></nav>');
        renderBreadcrumbs([
            { label: 'PropertyTax/Utility', id: 'main' },
            { label: 'Building List', id: 'buildingslist' }
        ]);

        if (buildingCount === 0) {
            container.append(`<div class="no-buildings-card"><h6>No buildings found for this property</h6></div>`);
            return;
        }

        const headerHtml = `<div class="property-header"><div class="property-info"><i class="fa-solid fa-house-chimney"></i><div><h5>Building:${escapeHtml(String(buildingCount))} (${escapeHtml(gisId || 'Unknown')})</h5></div></div></div>`;
        container.append(headerHtml);

        // Show building list (user requested flow)
        const layout = $(`<div class="property-layout"><div class="building-list-panel"><div id="buildingList"></div></div></div>`);
        container.append(layout);
        const $buildingList = layout.find('#buildingList');

        buildingKeys.forEach(buildingKey => {
            const assessments = byBuilding[buildingKey] || [];
            const sampleGis = (assessments[0] && (assessments[0].gis_id || assessments[0].GIS_ID || assessments[0].gisId)) || gisId || '';
            const buildingNode = $(`
                <div class="building-header" data-building-key="${escapeHtml(buildingKey)}" data-gis="${escapeHtml(String(sampleGis || ''))}">
                    <div class="left"><i class="fa-solid fa-building" style="color:#2f5fb8;"></i><span class="building-title" style="margin-left:8px;">Building ID: ${escapeHtml(buildingKey)}</span></div>
                    <div class="right"><span class="badge" style="background:#eef2ff;color:#2f5fb8;font-weight:700;padding:0.35rem 0.55rem;border-radius:12px;">${assessments.length}</span></div>
                </div>
            `);

            buildingNode.on('click', function () {
                const bKey = $(this).attr('data-building-key');
                const g = $(this).attr('data-gis') || null;
                window._selectedBuildingKey = bKey;
                window._currentGisId = g || window._currentGisId;
                fetchAndRenderAssessmentsForBuilding(bKey, g).catch(()=>{});
            });

            $buildingList.append(buildingNode);
        });
    }

    // ----- expose -----
    window.propertyTaxInfo = propertyTaxInfo;
    window.openBuildingAndSelectAssessment = function (buildingKey, assessmentId) {
        fetchAndRenderAssessmentsForBuilding(buildingKey, window._currentGisId).then(() => {
            setTimeout(() => {
                const $target = $(`#assessmentList .accordion-body[data-assessment="${escapeHtml(String(assessmentId))}"]`);
                if ($target.length) {
                    const collapse = $target.closest('.accordion-collapse');
                    if (collapse.length) collapse.collapse('show');
                }
            }, 150);
        }).catch(()=>{});
    };

    console.debug('[property-tax-ui-accordion v4 - details INSIDE panels] loaded');
})();




function laoutApprovalInfo() {
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    enableSubPannelView();

    const lat = $("#latitude").val();
    const long = $("#longitude").val();

    const container = $(".layoutApprovalContainer");
    container.empty().append(`<p>Loading...</p>`);

    $.ajax({
        url: "https://tngis.tnega.org/generic_api/v2/layoutDetails",
        method: "POST",
        headers: { 'X-APP-NAME': 'demo' },
        data: { latitude: lat, longitude: long },

        success: function (res) {
            console.log("API Response:", res);
            container.empty(); 

            // ---------------------------
            // 1️⃣ DATABASE ERROR / FAILED
            // ---------------------------
            if (!res || res.success === 0) {
                container.append(`<p class="error-msg">${res.message || "Server error occurred."}</p>`);
                return;
            }

            // ---------------------------
            // 2️⃣ NO LAYOUT FOUND
            // success = 2
            // ---------------------------
            if (res.success === 2) {
                
                container.append(`<div id="msgBox" class="message-box"></div>`);
                showMessage('info','No layout details found for the selected location.');
                return;
            }

            // ---------------------------
            // 3️⃣ LAYOUT FOUND BUT NO APPROVAL DATA
            // success = 3
            // ---------------------------
            if (res.success === 3) {
                const b = res.data.layout_basic;
                container.append(`
                    <div class="layout-approval-card">
                        <div class="la-header">
                            <i class="fa-solid fa-file-signature"></i>
                            <h5> Layout Identified</h5>
                        </div>

                        <p>Layout found, but no approval details available.</p>

                    </div>
                `);
                return;
            }

            // ---------------------------
            // 4️⃣ FULL LAYOUT + APPROVAL DETAILS
            // success = 1
            // ---------------------------
            if (res.success === 1) {
                const d = res.data.approval_detail;

                container.append(`
                    <div class="layout-approval-card">
                        <div class="la-header">
                            <i class="fa-solid fa-file-signature"></i>
                            <h5>Layout Approval Details</h5>
                        </div>
                        <div class="layout-content">
                        
                        <div class="la-grid">
                            <div class="la-item">
                                <label>Approval Number</label>
                                <span>${d.approval_no || '-'}</span>
                            </div>

                            <div class="la-item">
                                <label>Applicant Name</label>
                                <span>${d.applicant_name || '-'}</span>
                            </div>

                            <div class="la-item full">
                                <label>Survey Numbers</label>
                                <div class="survey-tags">
                                    ${(d.s_f_nos || '').split(',').map(sn => `<span>${sn}</span>`).join('')}
                                </div>
                            </div>

                            <div class="la-item">
                                <label>Village Name</label>
                                <span>${d.village_name || '-'}</span>
                            </div>

                            <div class="la-item">
                                <label>Site Area (sq.ft)</label>
                                <span>${d.site_area || '-'}</span>
                            </div>

                            <div class="la-item">
                                <label>Centage (₹)</label>
                                <span>${d.centage || '-'}</span>
                            </div>

                            <div class="la-item">
                                <label>OSR Charge (₹)</label>
                                <span>${d.osr_charges || '-'}</span>
                            </div>

                            <div class="la-item full la-plan">
                                <label>Layout Plan</label>
                                <a href="${d.pdf_url}" target="_blank" class="la-link">
                                    <i class="fa-solid fa-file-pdf"></i> View Approved Plan (PDF)
                                </a>
                            </div>

                        </div>
                        </div>
                    </div>
                `);
            }
        },

        error: function (err) {
            console.log(err);
            container.empty().append(`<p>Error fetching layout approval details</p>`);
        }
    });
}


function closeIGRInfoPanel(){
    const infoPanel = document.getElementById("igr-info-panel");
    if (infoPanel) {
        infoPanel.style.display = "none";
    }
    
}

// Layer configuration from JSON

const layerControl = document.getElementById('accordionPanelsStayOpenExample');
const layerControlThematic = document.getElementById('accordionPanelsStayOpenExampleThematic');
const layers = {};

// SIMPLIFIED script for your JSON data structure with vector support
fetch(jsonFilePath)
  .then(response => {
    if (!response.ok) throw new Error('Failed to load JSON file');
    return response.json();
  })
  .then(jsonData => {
    // target container for accordion
    const layerControl = document.getElementById('section-layers') || document.querySelector('.layer-section');
    if (!layerControl) {
      console.warn('Layer control container not found (#section-layers or .layer-section)');
      return;
    }

    const sanitizeId = (s) => ('' + (s || '')).toString().replace(/\s+/g, '-').replace(/[^A-Za-z0-9-_:.]/g, '').toLowerCase();

    // create accordion container
    const layerAccordion = document.createElement('div');
    layerAccordion.className = 'accordion';
    layerAccordion.id = 'layerAccordion';

    // stores
    const layers = {};
    const layerMetadata = {};
    const layerRegistry = {}; // bookkeeping: originalIndex, _visible, _failed
    window.layers = layers;
    window.layerMetadata = layerMetadata;
    window.layerRegistry = layerRegistry;

    // group display names
    const groupTitles = {
      tneb: "TNEB",
      master_plan: "Master Plan",
      waterbodies: "Waterbodies",
      infrastructure: "Infrastructure",
      admin_boundries: "Admin Boundaries",
      cmwssb: "CMWSSB",
      regulations: "Regulations",
    };

    function isLayerOnMap(layer) {
      try {
        const arr = map.getLayers().getArray();
        return arr.indexOf(layer) !== -1;
      } catch (err) {
        return false;
      }
    }

    // default style creator for vector layers
    function createStyle(layerInfo) {
      const strokeWidth = (layerInfo.style && layerInfo.style.strokeWidth) || 2;
      const strokeColor = (layerInfo.style && layerInfo.style.strokeColor) || '#ffd633ff';
      const fillColor = (layerInfo.style && layerInfo.style.fillColor) || 'rgba(255, 51, 51, 0.2)';
      const radius = (layerInfo.style && layerInfo.style.radius) || 6;

      return new ol.style.Style({
        stroke: new ol.style.Stroke({ width: strokeWidth, color: strokeColor }),
        fill: new ol.style.Fill({ color: fillColor }),
        image: new ol.style.Circle({
          radius,
          stroke: new ol.style.Stroke({ color: strokeColor }),
          fill: new ol.style.Fill({ color: fillColor })
        })
      });
    }

    // create vector layer (GeoJSON / VectorTile)
    function createVectorLayer(layerInfo) {
      const type = layerInfo.type ? layerInfo.type.toString().toLowerCase() : null;

      // Vector Tile (.pbf)
      if (layerInfo.url && layerInfo.url.includes('.pbf')) {
        const vtSource = new ol.source.VectorTile({
          format: new ol.format.MVT(),
          url: layerInfo.url
        });
        return new ol.layer.VectorTile({
          source: vtSource,
          style: typeof layerInfo.styleFunction === 'function' ? layerInfo.styleFunction : createStyle(layerInfo),
          visible: !!layerInfo.defaultVisibility,
          opacity: typeof layerInfo.defaultOpacity === 'number' ? layerInfo.defaultOpacity : 1
        });
      }

      // GeoJSON vector
      const format = new ol.format.GeoJSON();
      let source;

      if (layerInfo.url) {
        source = new ol.source.Vector({
          url: layerInfo.url,
          format: format
        });
      } else if (layerInfo.data) {
        const data = layerInfo.data;
        const features = format.readFeatures(data, {
          featureProjection: map.getView().getProjection()
        });
        source = new ol.source.Vector({ features });
      } else {
        console.warn('No data or URL provided for vector layer:', layerInfo.id);
        return null;
      }

      if (layerInfo.cluster) {
        const clusterSource = new ol.source.Cluster({
          distance: typeof layerInfo.clusterDistance === 'number' ? layerInfo.clusterDistance : 40,
          source
        });
        return new ol.layer.Vector({
          source: clusterSource,
          style: typeof layerInfo.styleFunction === 'function' ? layerInfo.styleFunction : createStyle(layerInfo),
          visible: !!layerInfo.defaultVisibility,
          opacity: typeof layerInfo.defaultOpacity === 'number' ? layerInfo.defaultOpacity : 1
        });
      }

      return new ol.layer.Vector({
        source,
        style: typeof layerInfo.styleFunction === 'function' ? layerInfo.styleFunction : (layerInfo.style ? createStyle(layerInfo) : undefined),
        visible: !!layerInfo.defaultVisibility,
        opacity: typeof layerInfo.defaultOpacity === 'number' ? layerInfo.defaultOpacity : 1
      });
    }

    // factory to create and register a layer + UI
    function createAndRegisterLayer(layerInfo, uniqueSuffix, fallbackKey) {
      let olLayer;
      const type = layerInfo && layerInfo.type ? layerInfo.type.toString().toLowerCase() : null;

      try {
        if (type === 'wms') {
          olLayer = new ol.layer.Tile({
            source: new ol.source.TileWMS({
              url: layerInfo.url,
              params: layerInfo.params,
              serverType: 'geoserver',
            }),
            opacity: typeof layerInfo.defaultOpacity === 'number' ? layerInfo.defaultOpacity : 1,
            visible: !!layerInfo.defaultVisibility
          });
        } else if (type === 'xyz') {
          olLayer = new ol.layer.Tile({
            source: new ol.source.XYZ({
              url: layerInfo.url,
            }),
            opacity: layerInfo.defaultOpacity,
            visible: layerInfo.defaultVisibility
          });
        } else if (type === 'vector') {
          olLayer = createVectorLayer(layerInfo);
        } else {
          console.warn('Unsupported layer type:', type, 'for layer:', layerInfo.id);
          olLayer = null;
        }
      } catch (err) {
        console.error('Error creating layer for', layerInfo.id, err);
        olLayer = null;
      }

      const rawId = layerInfo.id || sanitizeId(fallbackKey || `layer-${Math.random().toString(36).slice(2,9)}`);

      // Add to map at creation so initial state reflects defaultVisibility.
      // We'll track the index so we can re-insert at the same position when toggled back on.
      if (olLayer) {
        try {
          map.addLayer(olLayer);
          const arr = map.getLayers().getArray();
          const idx = arr.indexOf(olLayer);
          layerRegistry[rawId] = { originalIndex: idx >= 0 ? idx : null, _failed: false, _visible: !!olLayer.getVisible() };
          layers[rawId] = olLayer;
          layerMetadata[rawId] = { ...layerInfo, _idUsed: rawId };
        } catch (err) {
          console.warn('Failed to add layer to map', rawId, err);
          layerRegistry[rawId] = { originalIndex: null, _failed: true, _visible: false };
          layerMetadata[rawId] = { ...layerInfo, _idUsed: rawId, _failed: true };
        }
      } else {
        layerRegistry[rawId] = { originalIndex: null, _failed: true, _visible: false };
        layerMetadata[rawId] = { ...layerInfo, _idUsed: rawId, _failed: true };
      }

      // Build UI element
      const layerItem = document.createElement('div');
      layerItem.className = 'layer-item d-flex align-items-start mb-1';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'layer-check me-2';
      checkbox.id = rawId;
      checkbox.checked = typeof layerInfo.defaultVisibility === 'boolean' ? !!layerInfo.defaultVisibility :
                         !!(olLayer && olLayer.getVisible && olLayer.getVisible());
      checkbox.style.marginTop = '6px';

      const label = document.createElement('label');
      label.setAttribute('for', rawId);
      label.style.display = 'flex';
      label.style.alignItems = 'center';
      label.style.cursor = 'pointer';
      label.style.flex = '1';

      const iconDiv = document.createElement('div');
      iconDiv.className = 'layer-icon me-2';
      const iconI = document.createElement('i');
      iconI.className = 'fa-solid fa-map';
      iconDiv.appendChild(iconI);

      const infoDiv = document.createElement('div');
      infoDiv.className = 'layer-info';

      const titleDiv = document.createElement('div');
      titleDiv.className = 'layer-title';
      titleDiv.textContent = layerInfo.title || layerInfo.name || layerInfo.id || 'Untitled Layer';

      const descDiv = document.createElement('div');
      descDiv.className = 'layer-desc small text-muted';
      descDiv.textContent = layerInfo.description || '';

      infoDiv.appendChild(titleDiv);
      if (descDiv.textContent) infoDiv.appendChild(descDiv);

      label.appendChild(iconDiv);
      label.appendChild(infoDiv);

      layerItem.appendChild(checkbox);
      layerItem.appendChild(label);

      if (!olLayer) {
        checkbox.disabled = true;
        checkbox.title = 'Layer failed to load or unsupported type';
        layerItem.style.opacity = '0.5';
        layerItem.title = 'Layer unavailable';
      }

      // Checkbox handler: remove/add to map (preserve z-order via originalIndex)
      checkbox.addEventListener('change', (e) => {
        const visible = !!e.target.checked;

        if (!olLayer) {
          console.warn('No olLayer present for', rawId);
          if (layerMetadata[rawId]) layerMetadata[rawId]._visible = visible;
          if (typeof updateAllLegends === 'function') {
            try { updateAllLegends(jsonData); } catch (err) { console.warn('updateAllLegends error', err); }
          }
          return;
        }

        // TURN OFF: remove from map & setVisible(false)
        if (!visible) {
          try {
            if (isLayerOnMap(olLayer)) {
              // remember current index
              const arr = map.getLayers().getArray();
              const currentIdx = arr.indexOf(olLayer);
              if (currentIdx >= 0) {
                layerRegistry[rawId] = Object.assign({}, layerRegistry[rawId], { originalIndex: currentIdx });
              }
              map.removeLayer(olLayer);
            }
            if (typeof olLayer.setVisible === 'function') olLayer.setVisible(false);
          } catch (err) {
            console.warn('removeLayer error for', rawId, err);
            try { if (typeof olLayer.setVisible === 'function') olLayer.setVisible(false); } catch(e){}
          }
        } else {
          // TURN ON: re-insert at originalIndex if available, else append
          try {
            if (!isLayerOnMap(olLayer)) {
              const targetIdx = layerRegistry[rawId] && typeof layerRegistry[rawId].originalIndex === 'number'
                ? layerRegistry[rawId].originalIndex
                : null;

              const layersCollection = map.getLayers();
              const len = layersCollection.getLength();

              if (targetIdx !== null && targetIdx >= 0 && targetIdx <= len) {
                layersCollection.insertAt(targetIdx, olLayer);
              } else {
                map.addLayer(olLayer);
              }
            }
            if (typeof olLayer.setVisible === 'function') olLayer.setVisible(true);
          } catch (err) {
            console.warn('addLayer error for', rawId, err);
            try { if (!isLayerOnMap(olLayer)) map.addLayer(olLayer); } catch(e){}
            try { if (typeof olLayer.setVisible === 'function') olLayer.setVisible(true); } catch(e){}
          }
        }

        // Refresh source if available when turning on
        try {
          const src = olLayer && olLayer.getSource && olLayer.getSource();
          if (visible && src && typeof src.refresh === 'function') {
            src.refresh();
          }
        } catch (err) { /* ignore */ }

        // Zoom to extent for vector layers if specified
        if (visible && layerInfo.zoomToExtentOnLoad && olLayer && type === 'vector') {
          try {
            const src = olLayer.getSource && olLayer.getSource();
            const extent = src && typeof src.getExtent === 'function' ? src.getExtent() : null;
            if (extent && !ol.extent.isEmpty(extent)) {
              map.getView().fit(extent, {
                padding: [20, 20, 20, 20],
                maxZoom: layerInfo.maxZoom || 16
              });
            }
          } catch (err) { /* ignore */ }
        }

        // Update registry & metadata
        layerRegistry[rawId] = Object.assign({}, layerRegistry[rawId], { _visible: visible });
        if (layerMetadata[rawId]) layerMetadata[rawId]._visible = visible;

        // Update legends
        if (typeof updateAllLegends === 'function') {
          try { updateAllLegends(jsonData); } catch (err) { console.warn('updateAllLegends error', err); }
        }
      });

      return { olLayer, uiElement: layerItem, idUsed: rawId };
    }

    // Process categories
    jsonData.forEach((category, cIdx) => {
      const accordionItem = document.createElement('div');
      accordionItem.className = 'accordion-item';

      const headerId = `layerHeader-${cIdx}`;
      const collapseId = `layerCollapse-${cIdx}`;

      const header = document.createElement('h2');
      header.className = 'accordion-header';
      header.id = headerId;

      const button = document.createElement('button');
      button.className = 'accordion-button collapsed';
      button.type = 'button';
      button.setAttribute('data-bs-toggle', 'collapse');
      button.setAttribute('data-bs-target', `#${collapseId}`);
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', collapseId);
      button.textContent = category.category || `Category ${cIdx + 1}`;

      header.appendChild(button);

      const collapse = document.createElement('div');
      collapse.id = collapseId;
      collapse.className = 'accordion-collapse collapse';
      collapse.setAttribute('aria-labelledby', headerId);
      collapse.setAttribute('data-bs-parent', '#layerAccordion');

      const body = document.createElement('div');
      body.className = 'accordion-body p-2';

      const listings = document.createElement('div');
      listings.className = 'layer-list';

      if (Array.isArray(category.layers) && category.layers.some(l => l.groupby)) {
        const grouped = category.layers.reduce((acc, layer) => {
          const key = layer.groupby || 'ungrouped';
          if (!acc[key]) acc[key] = [];
          acc[key].push(layer);
          return acc;
        }, {});

        Object.keys(grouped).forEach(groupKey => {
          const groupDiv = document.createElement('div');
          groupDiv.className = 'mb-2';

          if (Object.keys(grouped).length > 1 || groupKey !== 'ungrouped') {
            const groupHeader = document.createElement('h6');
            groupHeader.style.fontWeight = '600';
            groupHeader.style.marginBottom = '8px';
            groupHeader.style.fontSize = '14px';
            groupHeader.style.color = '#555';
            groupHeader.textContent = groupTitles[groupKey] ||
              groupKey.replace(/[-_]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
            groupDiv.appendChild(groupHeader);
          }

          grouped[groupKey].forEach((layerInfo, lIdx) => {
            const { uiElement, olLayer, idUsed } = createAndRegisterLayer(
              layerInfo,
              `${cIdx}-${groupKey}-${lIdx}`,
              `${category.category || 'cat'}-${groupKey}-${lIdx}`
            );
            if (olLayer) layers[idUsed] = olLayer;
            groupDiv.appendChild(uiElement);
          });

          listings.appendChild(groupDiv);
        });
      } else if (Array.isArray(category.layers)) {
        category.layers.forEach((layerInfo, lIdx) => {
          const { uiElement, olLayer, idUsed } = createAndRegisterLayer(
            layerInfo,
            `${cIdx}-${lIdx}`,
            `${category.category || 'cat'}-${lIdx}`
          );
          if (olLayer) layers[idUsed] = olLayer;
          listings.appendChild(uiElement);
        });
      }

      body.appendChild(listings);
      collapse.appendChild(body);
      accordionItem.appendChild(header);
      accordionItem.appendChild(collapse);
      layerAccordion.appendChild(accordionItem);
    });

    // Replace existing accordion
    const existing = document.getElementById('layerAccordion');
    if (existing) existing.remove();
    layerControl.appendChild(layerAccordion);

    // Update legends after a short delay
    setTimeout(() => {
      if (typeof updateAllLegends === 'function') {
        try { updateAllLegends(jsonData); } catch (err) { console.warn('updateAllLegends error', err); }
      }
    }, 500);

    // Expose layers globally
    if (!window.myAppLayers) window.myAppLayers = {};
    Object.assign(window.myAppLayers, layers);

  })
  .catch(error => console.error('Error loading JSON:', error));


// call this where you want to load thematics

fetch(thematicJsonFilePath)
    .then(response => {
        if (!response.ok) throw new Error('Failed to load JSON file: ' + response.statusText);
        return response.json();
    })
    .then(jsonData => {
        const userPermission = Number($("#permissionHandle").val());
        const accordionRoot = document.getElementById('themeAccordion') || layerControlThematic;
        if (!accordionRoot) {
            console.error('themeAccordion not found.');
            return;
        }
        // Optionally clear existing content (uncomment if you want fresh render each time)
        // accordionRoot.innerHTML = '';

        jsonData.forEach((category, index) => {
            // permission check: skip Land Resource unless permission === 3
            if (category.category === "Land Resource" && userPermission !== 3) return;

            // create safe ids (slugified)
            const safeCat = String(category.category || `cat-${index}`)
                .replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase();
            const headerId = `thematic-header-${index}-${safeCat}`;
            const collapseId = `thematic-collapse-${index}-${safeCat}`;

            // build accordion item (keeps your theme-grid / theme-card structure)
            const accordionItem = document.createElement('div');
            accordionItem.className = 'accordion-item';

            accordionItem.innerHTML = `
                <h2 class="accordion-header" id="${headerId}">
                    <button class="accordion-button collapsed" type="button"
                        data-bs-toggle="collapse" data-bs-target="#${collapseId}"
                        aria-expanded="false" aria-controls="${collapseId}">
                        ${category.category}
                    </button>
                </h2>
                <div id="${collapseId}" class="accordion-collapse collapse" aria-labelledby="${headerId}" data-category="${category.category}" data-bs-parent="#themeAccordion">
                    <div class="accordion-body">
                        <div class="theme-grid compact-theme row"></div>
                    </div>
                </div>
            `;

            const grid = accordionItem.querySelector('.theme-grid');

            (category.layers || []).forEach(layerInfo => {
                if (!layerInfo || !layerInfo.id) return;

                // safe defaults
                const defaultOpacity = typeof layerInfo.defaultOpacity === 'number' ? layerInfo.defaultOpacity : 1;
                const defaultVisibility = !!layerInfo.defaultVisibility;
                const clickDisabled = !!layerInfo.clickDisabled;

                // create layer object
                let layer;
                try {
                    if (layerInfo.type === 'wms') {
                        layer = new ol.layer.Tile({
                            source: new ol.source.TileWMS({
                                url: layerInfo.url,
                                params: layerInfo.params || {},
                                serverType: layerInfo.serverType || 'geoserver'
                            }),
                            opacity: defaultOpacity,
                            visible: defaultVisibility
                        });
                        layer.type = 'wms';
                    } else if (layerInfo.type === 'xyz') {
                        layer = new ol.layer.Tile({
                            source: new ol.source.XYZ({ url: layerInfo.url }),
                            opacity: defaultOpacity,
                            visible: defaultVisibility
                        });
                        layer.type = 'xyz';
                    } else {
                        console.warn('Unknown layer type:', layerInfo.type);
                        return;
                    }

                    
                    map.addLayer(layer);
                    layers[layerInfo.id] = layer;
                } catch (err) {
                    console.error('Error creating layer', layerInfo.id, err);
                    return;
                }

                // build theme-card element
                const cardWrap = document.createElement('div');
                cardWrap.className = 'theme-card';
                cardWrap.style.cursor = clickDisabled ? 'not-allowed' : 'pointer';
                cardWrap.style.userSelect = 'none';

                const iconWrap = document.createElement('div');
                iconWrap.className = 'theme-icon';

                const iconImg = document.createElement('img');
                iconImg.src = layerInfo.icon || 'assets/img/elevation.svg';
                iconImg.alt = layerInfo.title || layerInfo.name || layerInfo.id;
                iconImg.width = 28;
                iconImg.height = 28;
                iconImg.style.cursor = clickDisabled ? 'not-allowed' : 'pointer';
                iconImg.style.border = (layers[layerInfo.id] && layers[layerInfo.id].getVisible()) ? '2px solid #007bff' : '2px solid transparent';
                iconImg.style.borderRadius = '6px';
                iconImg.setAttribute('data-layer-id', layerInfo.id);
                iconImg.setAttribute('data-category', category.category);
                iconImg.setAttribute('title', layerInfo.title || layerInfo.name || layerInfo.id);

                if (clickDisabled) iconImg.classList.add('icon-disabled');

                iconWrap.appendChild(iconImg);

                const titleDiv = document.createElement('div');
                titleDiv.className = 'theme-title';
                titleDiv.textContent = layerInfo.name || layerInfo.title || layerInfo.id;
                titleDiv.style.fontSize = '0.75rem';
                titleDiv.style.marginTop = '6px';

                cardWrap.appendChild(iconWrap);
                cardWrap.appendChild(titleDiv);
                grid.appendChild(cardWrap);

                // shared toggle function for icon & whole card
                const toggleLayer = () => {
                    if (clickDisabled) return;

                    const selectedId = layerInfo.id;
                    const isSelectedActive = !!(layers[selectedId] && layers[selectedId].getVisible());

                    // keep single-selection behavior: selected toggles, all others hidden
                    jsonData.forEach(cat => {
                        (cat.layers || []).forEach(l => {
                            const shouldBeVisible = (l.id === selectedId) ? !isSelectedActive : false;
                            if (layers[l.id]) {
                                layers[l.id].setVisible(shouldBeVisible);
                                const imgEl = document.querySelector(`img[data-layer-id="${l.id}"]`);
                                if (imgEl) imgEl.style.border = shouldBeVisible ? '2px solid #007bff' : '2px solid transparent';
                            }
                        });
                    });

                    updateAllLegends(jsonData);
                };

                // wire clicks (icon & card)
                iconImg.addEventListener('click', (e) => {
                    e.stopPropagation(); // prevent card's click duplicates
                    toggleLayer();
                });

                cardWrap.addEventListener('click', () => {
                    toggleLayer();
                });

            });

            // append item to accordion
            accordionRoot.appendChild(accordionItem);

            // collapse: hide all layers in this category when closed
            const collapseEl = document.getElementById(collapseId) || accordionItem.querySelector('.accordion-collapse');
            if (collapseEl) {
                collapseEl.addEventListener('hidden.bs.collapse', () => {
                    (category.layers || []).forEach(l => {
                        if (layers[l.id]) {
                            layers[l.id].setVisible(false);
                            const iconElem = document.querySelector(`img[data-layer-id="${l.id}"]`);
                            if (iconElem) iconElem.style.border = '2px solid transparent';
                        }
                    });
                    updateAllLegends(jsonData);
                });
            } else {
                console.warn('Collapse element not found for', collapseId);
            }
        });

        // final legend update after all categories are added
        updateAllLegends(jsonData);
    })
    .catch(error => console.error('Error loading thematic JSON:', error));




function updateAllLegends(layerConfig) {
  const legendContent = document.getElementById('legendItems');
  if (!legendContent) {
    console.warn('Legend container #legendItems not found');
    return;
  }

  legendContent.innerHTML = ''; // Clear previous legends

  if (!Array.isArray(layerConfig)) {
    console.warn('updateAllLegends: layerConfig is not an array');
    return;
  }

  // Use global layer registry created in both base + thematic code
  const allLayers = window.layers || {};

  let totalLegendItems = 0;

  // ---- Helper: render legend_color object (common for WMS + XYZ) ----
  function appendLegendColorItems(legendDiv, legendColor) {
    if (!legendColor || typeof legendColor !== 'object') return;

    Object.entries(legendColor).forEach(([label, colorData]) => {
      const item = document.createElement('div');
      item.style.display = 'flex';
      item.style.alignItems = 'center';
      item.style.marginBottom = '4px';

      const swatch = document.createElement('div');
      swatch.style.width = '18px';
      swatch.style.height = '18px';
      swatch.style.marginRight = '6px';

      // Special case – same as your previous logic
      if (label === 'Un-connected') {
        swatch.style.border = '2px solid #80ff10';
        swatch.style.backgroundColor = 'transparent';
      } else if (typeof colorData === 'string') {
        // Simple hex / rgba string
        swatch.style.backgroundColor = colorData;
        swatch.style.border = '1px solid #ccc';
      } else if (typeof colorData === 'object' && colorData !== null) {
        // { fill: ..., stroke: ... } style object
        swatch.style.backgroundColor = colorData.fill || '#000';
        swatch.style.border = `1px solid ${colorData.stroke || '#ccc'}`;
      }

      const text = document.createElement('span');
      text.textContent = label;
      text.style.fontSize = '10px';
      text.style.color = '#3054e6';

      item.appendChild(swatch);
      item.appendChild(text);
      legendDiv.appendChild(item);
    });
  }

  layerConfig.forEach((category) => {
    if (!category || !Array.isArray(category.layers) || !category.layers.length) return;

    // Only visible layers in this category
    const visibleLayers = category.layers.filter((layerInfo) => {
      const id = layerInfo.id;
      const layer = allLayers[id];
      return layer && typeof layer.getVisible === 'function' && layer.getVisible();
    });

    if (!visibleLayers.length) return;

    // ---- Category title ----
    if (category.category) {
      const categoryHeader = document.createElement('div');
      categoryHeader.className = 'legend-category-title';
      categoryHeader.textContent = category.category;
      legendContent.appendChild(categoryHeader);
    }

    // ---- Legends for visible layers ----
    visibleLayers.forEach((layerInfo) => {
      const layer = allLayers[layerInfo.id];
      if (!layer) return;

      const type = (layerInfo.type || '').toString().toLowerCase();

      const legendDiv = document.createElement('div');
      legendDiv.className = 'legend-item';
      legendDiv.style.marginBottom = '8px';

      const legendLabel = document.createElement('div');
      legendLabel.style.color = '#3054e6';
      legendLabel.style.fontSize = '10.5px';
      legendLabel.style.fontWeight = '700';
      legendLabel.style.marginBottom = '2px';
      legendLabel.textContent = layerInfo.title || layerInfo.name || layerInfo.id;
      legendDiv.appendChild(legendLabel);

      const hasLegendColor =
        layerInfo.legend_color && typeof layerInfo.legend_color === 'object';

      // ===== WMS legend =====
      if (type === 'wms') {

        // (A) If legend_color present -> use color swatches
        if (hasLegendColor) {
          appendLegendColorItems(legendDiv, layerInfo.legend_color);
        }
        // (B) Otherwise fallback to GetLegendGraphic image
        else {
          const params = layerInfo.params || {};
          const baseUrl = layerInfo.url;
          const layerName = params.LAYERS || params.layers;

          if (baseUrl && layerName) {
            const legendUrl =
              `${baseUrl}?SERVICE=WMS` +
              `&REQUEST=GetLegendGraphic` +
              `&VERSION=1.1.1` +
              `&FORMAT=image/png` +
              `&TRANSPARENT=true` +
              `&LAYER=${encodeURIComponent(layerName)}`;

            const img = document.createElement('img');
            img.src = legendUrl;
            img.alt = `${layerInfo.title || layerName} Legend`;
            img.style.maxWidth = '100%';
            img.style.height = 'auto';

            legendDiv.appendChild(img);
          } else {
            const msg = document.createElement('div');
            msg.className = 'text-muted';
            msg.style.fontSize = '11px';
            msg.textContent = 'Legend not available (missing URL or LAYER name).';
            legendDiv.appendChild(msg);
          }
        }
      }

      // ===== XYZ legend =====
      else if (type === 'xyz') {
        // (1) legend_color object – for thematic Elevation / Slope etc.
        if (hasLegendColor) {
          appendLegendColorItems(legendDiv, layerInfo.legend_color);
        }
        // (2) Fallback image legends – for your other XYZ layers
        else {
          const imgMap = {
            'Marshlandbuckingham_canal_tile': 'Marshlandbuckingham_canal_tile.jpeg',
            'encroachment_in_kaliveli_land': 'encroachment_in_kaliveli_land.jpeg',
            'government_land_tile': 'government_land_tile.jpeg',
            'grazing_land_tile': 'grazing_land_tile.jpeg',
            'land_alloted_to_other_department': 'land_alloted_to_other_department.png',
            'Pallikaranai_marshland_waterbody': 'Pallikaranai_marshland_waterbody.png',
            'Patta_Land_tile': 'Patta_Land_tile.jpeg',
            'proposal_for_sport_city': 'proposal_for_sport_city.png',
            'remains_as_kaliveli_conversion_land': 'remains_as_kaliveli_conversion_land.png',
            'remaining_kaliveli_land': 'remaining_kaliveli_land.png',
            'salt_pan_tile': 'salt_pan_tile.jpeg',
            'Veerangal_Odai_tile': 'Veerangal_Odai_tile.jpeg',
            'kaliveli_land_buffer_30m_tile': 'kaliveli_land_buffer_30m_tile.jpeg',
            'kaliveli_land_buffer_50m_tile': 'kaliveli_land_buffer_50m_tile.jpeg',
            'kaliveli_land_buffer_1km_tile': 'kaliveli_land_buffer_1km_tile.jpeg',
            'marshland': 'marshland.jpeg',
            'buffer': 'marshland_buffer.jpeg',
            'default': 'cadastral_map_legend.png'
          };

          const fileName = imgMap[layerInfo.id] || imgMap['default'];
          const fallbackImage = document.createElement('img');
          fallbackImage.src = `assets/icons/${fileName}`;
          fallbackImage.alt = `${layerInfo.title || layerInfo.id} Legend`;
          fallbackImage.style.height = 'auto';

          if (fileName === imgMap['default']) {
            fallbackImage.style.width = '190px';
          } else if (layerInfo.id === 'buffer') {
            fallbackImage.style.width = '48px';
          } else if (layerInfo.id === 'grazing_land_tile') {
            fallbackImage.style.width = '27px';
          } else {
            fallbackImage.style.width = '100%';
          }

          legendDiv.appendChild(fallbackImage);
        }
      }

      legendContent.appendChild(legendDiv);
      totalLegendItems++;
    });
  });

  // If nothing visible -> message
  if (!totalLegendItems) {
    const empty = document.createElement('div');
    empty.className = 'legend-empty text-muted';
    empty.style.fontSize = '11px';
    empty.style.padding = '4px 0';
    empty.textContent = 'No visible layers to show in legend.';
    legendContent.appendChild(empty);
  }
}




// Populate District Dropdown
async function loadDistrict(districtCode, talukCode = null, villageCode = null, surveyNumber = null, subdivision = null, areaType = null, townCode = null, wardCode = null, blockCode = null) {
    try {
        const response = await ajaxPromise({
            url: `${apiGateway}/district-dropdown`,
            method: 'GET',
            data: { 'request_type': 'district' },
            headers: { 'X-APP-NAME': 'demo' },
            dataType: 'json'
        });

        populateDropdown('district-dropdown', response, {
            defaultText: 'Select District',
            valueKey: 'district_code',
            textKey: 'district_english_name',
            errorCallback: (message) =>console.log(message),
            preselectValue: districtCode,
            triggerChange: !!districtCode,
            onComplete: async () => {
                if (!districtCode) return;

                const talukResponse = await ajaxPromise({
                    url: `${apiGateway}/taluk-dropdown`,
                    method: 'GET',
                    data: { district_code: districtCode, request_type: 'taluk' },
                    headers: { 'X-APP-NAME': 'demo' },
                    dataType: 'json'
                });

                populateDropdown('taluk-dropdown', talukResponse, {
                    defaultText: 'Select Taluk',
                    valueKey: 'taluk_code',
                    textKey: 'taluk_english_name',
                    errorCallback: (message) =>console.log(message),
                    preselectValue: talukCode,
                    triggerChange: !!talukCode,
                    onComplete: async () => {
                        if (!talukCode) return;

                        if (areaType === 'rural') {
                            const villageResponse = await ajaxPromise({
                                url: `${apiGateway}/village-dropdown`,
                                method: 'GET',
                                data: {
                                    district_code: districtCode,
                                    taluk_code: talukCode,
                                    request_type: 'revenue_village'
                                },
                                headers: { 'X-APP-NAME': 'demo' },
                                dataType: 'json'
                            });

                            populateDropdown('village-dropdown', villageResponse, {
                                defaultText: 'Select Village',
                                valueKey: 'village_code',
                                textKey: 'village_english_name',
                                errorCallback: (message) =>console.log(message),
                                preselectValue: villageCode,
                                triggerChange: !!villageCode,
                                onComplete: async () => {
                                    if (!villageCode) return;

                                    const surveyResponse = await ajaxPromise({
                                        url: `${apiGateway}/survey-dropdown`,
                                        method: 'GET',
                                        data: {
                                            district_code: districtCode,
                                            taluk_code: talukCode,
                                            revenue_village_code: villageCode,
                                            area_type: areaType,
                                            data_type: 'cadastral',
                                            request_type: 'survey_number'
                                        },
                                        headers: { 'X-APP-NAME': 'demo' },
                                        dataType: 'json'
                                    });

                                    populateDropdown('survey-number-dropdown', surveyResponse, {
                                        defaultText: 'Select Survey Number',
                                        valueKey: 'survey_number',
                                        textKey: 'survey_number',
                                        errorCallback: (message) =>console.log(message),
                                        preselectValue: surveyNumber,
                                        triggerChange: !!surveyNumber,
                                        onComplete: async () => {
                                            if (!surveyNumber) return;

                                            const subdivResponse = await ajaxPromise({
                                                url: `${apiGateway}/subdivision-dropdown`,
                                                method: 'GET',
                                                data: {
                                                    district_code: districtCode,
                                                    taluk_code: talukCode,
                                                    village_code: villageCode,
                                                    survey_number: surveyNumber,
                                                    sub_division_number: 'jjj',
                                                    area_type:'rural'
                                                },
                                                headers: { 'X-APP-NAME': 'demo' },
                                                dataType: 'json'
                                            });

                                            populateDropdown('sub-division-dropdown', subdivResponse, {
                                                defaultText: 'Select Sub Division',
                                                valueKey: 'subdiv_no',
                                                textKey: 'subdiv_no',
                                                errorCallback: (message) =>console.log(message),
                                                preselectValue: subdivision,
                                                triggerChange: !!subdivision
                                            });
                                        }
                                    });
                                }
                            });

                        } else if (areaType === 'urban') {
                            const townResponse = await ajaxPromise({
                                url: `${apiGateway}/town-dropdown`,
                                method: 'GET',
                                data: { request_type: 'town', district_code: districtCode, taluk_code: talukCode },
                                headers: { 'X-APP-NAME': 'demo' },
                                dataType: 'json'
                            });

                            populateDropdown('town-dropdown', townResponse, {
                                defaultText: 'Select Town',
                                valueKey: 'town_code',
                                textKey: 'town_english_name',
                                errorCallback: (message) =>console.log(message),
                                preselectValue: townCode,
                                triggerChange: !!townCode,
                                onComplete: async () => {
                                    if (!townCode) return;

                                    const wardResponse = await ajaxPromise({
                                        url: `${apiGateway}/ward-dropdown`,
                                        method: 'GET',
                                        data: { request_type: 'ward', district_code: districtCode, taluk_code: talukCode, town_code: townCode },
                                        headers: { 'X-APP-NAME': 'demo' },
                                        dataType: 'json'
                                    });

                                    populateDropdown('ward-dropdown', wardResponse, {
                                        defaultText: 'Select Ward',
                                        valueKey: 'ward_code',
                                        textKey: 'ward_english_name',
                                        errorCallback: (message) =>console.log(message),
                                        preselectValue: wardCode,
                                        triggerChange: !!wardCode,
                                        onComplete: async () => {
                                            if (!wardCode) return;

                                            const blockResponse = await ajaxPromise({
                                                url: `${apiGateway}/block-dropdown`,
                                                method: 'GET',
                                                data: {
                                                    request_type: 'revenue_block',
                                                    district_code: districtCode,
                                                    taluk_code: talukCode,
                                                    town_code: townCode,
                                                    ward_code: wardCode
                                                },
                                                headers: { 'X-APP-NAME': 'demo' },
                                                dataType: 'json'
                                            });

                                            populateDropdown('block-dropdown', blockResponse, {
                                                defaultText: 'Select Block',
                                                valueKey: 'block_code',
                                                textKey: 'block_english_name',
                                                errorCallback: (message) =>console.log(message),
                                                preselectValue: blockCode,
                                                triggerChange: !!blockCode,
                                                onComplete: async () => {
                                                    if (!blockCode) return;

                                                    const surveyResponse = await ajaxPromise({
                                                        url: `${apiGateway}/survey-dropdown`,
                                                        method: 'GET',
                                                        data: {
                                                            request_type: 'survey_number',
                                                            district_code: districtCode,
                                                            taluk_code: talukCode,
                                                            town_code: townCode,
                                                            ward_code: wardCode,
                                                            block_code: blockCode,
                                                            area_type: areaType
                                                        },
                                                        headers: { 'X-APP-NAME': 'demo' },
                                                        dataType: 'json'
                                                    });

                                                    populateDropdown('urban-survey-number-dropdown', surveyResponse, {
                                                        defaultText: 'Select Survey Number',
                                                        valueKey: 'survey_number',
                                                        textKey: 'survey_number',
                                                        errorCallback: (message) =>console.log(message),
                                                        preselectValue: surveyNumber,
                                                        triggerChange: !!surveyNumber,
                                                        onComplete: async () => {
                                                            if (!surveyNumber) return;

                                                            const subdivResponse = await ajaxPromise({
                                                                url: `${apiGateway}/subdivision-dropdown`,
                                                                method: 'GET',
                                                                data: {
                                                                    district_code: districtCode,
                                                                    taluk_code: talukCode,
                                                                    town_code: townCode,
                                                                    ward_code: wardCode,
                                                                    block_code: blockCode,
                                                                    survey_number: surveyNumber,
                                                                    sub_division_number: 'jjj',
                                                                    area_type:'urban'
                                                                },
                                                                headers: { 'X-APP-NAME': 'demo' },
                                                                dataType: 'json'
                                                            });

                                                            populateDropdown('sub-division-dropdown', subdivResponse, {
                                                                defaultText: 'Select Sub Division',
                                                                valueKey: 'subdiv_no',
                                                                textKey: 'subdiv_no',
                                                                errorCallback: (message) =>console.log(message),
                                                                preselectValue: subdivision,
                                                                triggerChange: !!subdivision
                                                            });
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                    });
                                }
                            });
                        }
                    }
                });
            }
        });

    } catch (error) {
        console.error('Async Error:', error);
    }
}

// Update Taluks based on District
$('#district-dropdown').change(async function () {
    try {
        var districtCode = $(this).val();
        if (districtCode) {
            const response = await ajaxPromise({
                url: `${apiGateway}/taluk-dropdown`,
                method: 'GET',
                data: { 'district_code': districtCode, 'request_type': 'taluk' },
                headers: { 'X-APP-NAME': 'demo' },
                dataType: 'json'
            });
            console.log('Async Taluk Response:', response);
            populateDropdown('taluk-dropdown', response, {
                defaultText: 'Select Taluk',
                valueKey: 'taluk_code',
                textKey: 'taluk_english_name',
                errorCallback: (message) =>console.log(message),
                triggerChange: false
            });
            fetchGeometry('district', districtCode, null, null,null,null);
        } else {
            // resetDropdown('taluk-dropdown', 'Select Taluk');
        }
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', error)
    }
})

// Update Villages based on Taluk
$('#taluk-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $(this).val();
        var area_type = getSelectedAreaType();
        // console.log(area_type);
        if (area_type == 'rural') {
            loadRevenueVillage(district_code, taluk_code, area_type);
        } else if (area_type == 'urban') {
            loadTown(district_code, taluk_code, area_type);
        }
        fetchGeometry('taluk', district_code, taluk_code, null,null);
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', `${error}`)
    }
});

async function loadTown(district_code,taluk_code) {
    try {
        const response = await ajaxPromise({
            url: `${apiGateway}/town-dropdown`,
            method: 'GET',
            data: { 'request_type': 'town','district_code':district_code,'taluk_code':taluk_code },
            headers: { 'X-APP-NAME': 'demo' },
            dataType: 'json'
        });
        console.log('Async Response District:', response);

        populateDropdown('town-dropdown', response, {
            defaultText: 'Select Town',
            valueKey: 'town_code',
            textKey: 'town_english_name',
            errorCallback: (message) =>console.log(message),
            triggerChange: false
        });
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', response.message);
    }
}
$('#town-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var town_code = $(this).val();
        var area_type = getSelectedAreaType();
        // console.log(area_type);
        if (area_type == 'rural') {
            loadRevenueVillage(district_code, taluk_code, area_type);
        } else if (area_type == 'urban') {
            urbanWardRevenueCode(district_code, taluk_code,town_code,area_type);
        }
        fetchGeometryUrban('revenue_town', district_code, taluk_code, town_code,null);
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', `${error}`)
    }
});

async function urbanWardRevenueCode(district_code, taluk_code,town_code,area_type) {
    try {
        const response = await ajaxPromise({
            url: `${apiGateway}/ward-dropdown`,
            method: 'GET',
            data: { 'request_type': 'ward','district_code':district_code,'taluk_code':taluk_code,'town_code':town_code },
            headers: { 'X-APP-NAME': 'demo' },
            dataType: 'json'
        });
        console.log('Async Response District:', response);

        populateDropdown('ward-dropdown', response, {
            defaultText: 'Select Ward',
            valueKey: 'ward_code',
            textKey: 'ward_english_name',
            errorCallback: (message) =>console.log(message),
            triggerChange: false
        });
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', response.message);
    }
}

$('#ward-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var town_code = $("#town-dropdown").val();
        var ward_code = $(this).val();
        var area_type = getSelectedAreaType();
        // console.log(area_type);
        if (area_type == 'rural') {
            loadRevenueVillage(district_code, taluk_code, area_type);
        } else if (area_type == 'urban') {
            urbanBlockRevenueCode(district_code, taluk_code,town_code,ward_code,area_type);
        }
        fetchGeometryUrban('revenue_ward', district_code, taluk_code, town_code,ward_code);
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', `${error}`)
    }
});

async function urbanBlockRevenueCode(district_code, taluk_code,town_code,ward_code) {
    try {
        const response = await ajaxPromise({
            url: `${apiGateway}/block-dropdown`,
            method: 'GET',
            data: { 'request_type': 'revenue_block','district_code':district_code,'taluk_code':taluk_code,'town_code':town_code,'ward_code':ward_code },
            headers: { 'X-APP-NAME': 'demo' },
            dataType: 'json'
        });
        console.log('Async Response District:', response);

        populateDropdown('block-dropdown', response, {
            defaultText: 'Select Block',
            valueKey: 'block_code',
            textKey: 'block_english_name',
            errorCallback: (message) =>console.log(message),
            triggerChange: false
        });
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', response.message);
    }
}

$('#block-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var town_code = $("#town-dropdown").val();
        var ward_code = $("#ward-dropdown").val();
        var block_code = $(this).val();
        var area_type = getSelectedAreaType();
        // console.log(area_type);
        if (area_type == 'rural') {
            loadRevenueVillage(district_code, taluk_code, area_type);
        } else if (area_type == 'urban') {
            urbanSurveyNumberRevenueCode(district_code, taluk_code,town_code,ward_code,block_code,area_type);
        }
        fetchGeometryUrban('revenue_block', district_code, taluk_code, town_code,ward_code,block_code);
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', `${error}`)
    }
});

async function urbanSurveyNumberRevenueCode(district_code, taluk_code,town_code,ward_code,block_code,area_type) {
    try {
        const response = await ajaxPromise({
            url: `${apiGateway}/survey-dropdown`,
            method: 'GET',
            data: { 'request_type': 'survey_number','district_code':district_code,'taluk_code':taluk_code,'town_code':town_code,'ward_code':ward_code,'block_code':block_code,'area_type':area_type },
            headers: { 'X-APP-NAME': 'demo' },
            dataType: 'json'
        });
        console.log('Async Response District:', response);

        populateDropdown('urban-survey-number-dropdown', response, {
            defaultText: 'Select Survey Number',
            valueKey: 'survey_number',
            textKey: 'survey_number',
            errorCallback: (message) =>console.log(message),
            triggerChange: false
        });
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', response.message);
    }
}
$('#urban-survey-number-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var town_code = $("#town-dropdown").val();
        var ward_code = $("#ward-dropdown").val();
        var block_code = $("#block-dropdown").val();
        var survey_number = $(this).val();
        var area_type = getSelectedAreaType();
        if (district_code && taluk_code && town_code && ward_code && block_code && survey_number && area_type ) {
            const response = await ajaxPromise({
                url: `${apiGateway}/subdivision-dropdown`,
                method: 'GET',
                data: { 'district_code': district_code, 'taluk_code': taluk_code, 'town_code': town_code, 'ward_code': ward_code, 'block_code':block_code, 'survey_number': survey_number, 'sub_division_number':'jjj',area_type:area_type },
                headers: { 'X-APP-NAME': 'demo' },
                dataType: 'json'
            });
            console.log('Async Sub Division Response:', response);
            populateDropdown('urban-sub-division-dropdown', response, {
                defaultText: 'Select Sub Division',
                valueKey: 'subdiv_no',
                textKey: 'subdiv_no',
                errorCallback: (message) =>console.log(message),
                // triggerChange: true
            });
            // var villageCode = village_code.replace(/^0+/, '');
            fetchGeometry('survey_number', district_code, taluk_code, village_code,survey_number,);
        } else {
            resetDropdown('urban-sub-division-dropdown', 'Select Sub Division');
        }
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', `${error}`)
    }
});
async function loadRevenueVillage(district_code, taluk_code, area_type) {
    try {
        if (district_code && taluk_code) {
            const response = await ajaxPromise({
                url: `${apiGateway}/village-dropdown`,
                method: 'GET',
                data: { 'district_code': district_code, 'taluk_code': taluk_code, 'request_type': 'revenue_village' },
                headers: { 'X-APP-NAME': 'demo' },
                dataType: 'json'
            });
            console.log('Async Revenue Village Response:', response);
            populateDropdown('village-dropdown', response, {
                defaultText: 'Select Village',
                valueKey: 'village_code',
                textKey: 'village_english_name',
                errorCallback: (message) =>console.log(message),
                // triggerChange: true
            });
        } else {
            resetDropdown('village-dropdown', 'Select Village');
            // showToast('warning', 'Select District & Taluk Dropdown')
        }
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', error)
    }
}


// Update Survey Numbers based on Village
$('#village-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var village_code = $(this).val();
        var area_type = getSelectedAreaType();
        // var data_type = getDataFetchType();
        if (district_code && taluk_code && village_code && area_type ) {
            const response = await ajaxPromise({
                url: `${apiGateway}/survey-dropdown`,
                method: 'GET',
                data: { 'district_code': district_code, 'taluk_code': taluk_code, 'revenue_village_code': village_code, 'area_type': area_type, 'data_type': 'cadastral', 'request_type': 'survey_number' },
                headers: { 'X-APP-NAME': 'demo' },
                dataType: 'json'
            });
            console.log('Async Survey Number Response:', response);
            populateDropdown('survey-number-dropdown', response, {
                defaultText: 'Select Survey Number',
                valueKey: 'survey_number',
                textKey: 'survey_number',
                errorCallback: (message) =>console.log(message),
                // triggerChange: true
            });
            // var villageCode = village_code.replace(/^0+/, '');
            fetchGeometry('revenue_village', district_code, taluk_code, village_code,null,null);
        } else {
            resetDropdown('survey-number-dropdown', 'Select Survey Number');
        }
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', error)
    }
});


$('#survey-number-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var village_code = $("#village-dropdown").val();
        var survey_number = $(this).val();
        var area_type = getSelectedAreaType();
        // var data_type = getDataFetchType();
        if (district_code && taluk_code && village_code && survey_number && area_type ) {
            const response = await ajaxPromise({
                url: `${apiGateway}/subdivision-dropdown`,
                method: 'GET',
                data: { 'district_code': district_code, 'taluk_code': taluk_code, 'village_code': village_code, 'survey_number': survey_number, 'sub_division_number':'jjj',area_type:area_type },
                headers: { 'X-APP-NAME': 'demo' },
                dataType: 'json'
            });
            console.log('Async Sub Division Response:', response);
            populateDropdown('sub-division-dropdown', response, {
                defaultText: 'Select Sub Division',
                valueKey: 'subdiv_no',
                textKey: 'subdiv_no',
                errorCallback: (message) =>console.log(message),
                // triggerChange: true
            });
            // var villageCode = village_code.replace(/^0+/, '');
            fetchGeometry('survey_number', district_code, taluk_code, village_code,survey_number,);
        } else {
            resetDropdown('sub-division-dropdown', 'Select Sub Division');
        }
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', error)
    }
});

$('#sub-division-dropdown').change(async function () {
    try {
        var district_code = $("#district-dropdown").val();
        var taluk_code = $("#taluk-dropdown").val();
        var village_code = $("#village-dropdown").val();
        var survey_number = $("#survey-number-dropdown").val();
        var sub_division_number = $(this).val();
        
        
        fetchGeometry('sub_division_number', district_code, taluk_code, village_code,survey_number,sub_division_number);
       
    } catch (error) {
        console.error('Async Error:', error);
        // showToast('error', error)
    }
});

// Function to get current selected Area Type
function getSelectedAreaType() {
    const activeButton = document.querySelector('.filter-btn.active');
    return activeButton ? activeButton.getAttribute('data-mode') : null;
}

// Select all buttons inside .nav-item
const navButtons = document.querySelectorAll('.nav-item .nav-link');

navButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove 'active' class from all nav-links, nav-items, and info-icons
        document.querySelectorAll('.nav-item, .nav-link, .info-icons').forEach(item => {
            item.classList.remove('active');
        });

        // Add 'active' class to the clicked nav-link and its parent nav-item
        button.classList.add('active');
        const parentNavItem = button.closest('.nav-item');
        if (parentNavItem) {
            parentNavItem.classList.add('active');
        }

        // Add 'active' class to the .info-icons container
        const infoIcons = button.closest('.info-icons');
        if (infoIcons) {
            infoIcons.classList.add('active');
        }
    });
});


function openECInfo(data) {
    if(ecViewstatus){
        return;
    }
    var result = data || {};

    // normalize area string
    let selectedArea = (result.rural_urban || '').toString().toLowerCase();

    // helper: sub-division text
    const subDivText = function () {
        let el = $("#subDivs");
        if (el && el.length && $.trim(el.text()) !== '') return $.trim(el.text());
        if (result.sub_division_number && result.sub_division_number.toString().trim() !== '')
            return result.sub_division_number.toString().trim();
        return '';
    };

    // ---------- INPUT VALIDATIONS ----------

    // 1) District + Taluk + Survey
    if (!result.district_code || !result.taluk_code || !result.survey_number) {
        $("#ecview").html('<div id="msgBox" class="message-box"></div>');
        showMessage(
            'error',
            'District, Taluk and Survey Number are mandatory to fetch Encumbrance Certificate.'
        );
        return;
    }

    // 2) Area type
    if (!selectedArea || (selectedArea !== 'rural' && selectedArea !== 'urban')) {
        $("#ecview").html('<div id="msgBox" class="message-box"></div>');
        showMessage(
            'error',
            'Invalid area type. Please select Rural or Urban and try again.'
        );
        return;
    }

    // ---------- BUILD PAYLOAD ----------
    let payloadObj = {
        revDistrictCode: result.district_code,
        revTalukCode: result.taluk_code,
        survey_number: result.survey_number,
        sub_division_number: subDivText(),
        type: selectedArea
    };

    if (selectedArea === 'rural') {
        if (!result.village_code) {
            $("#ecview").html('<div id="msgBox" class="message-box"></div>');
            showMessage(
                'error',
                'For Rural area, Village selection is mandatory to fetch Encumbrance Certificate.'
            );
            return;
        }
        payloadObj.revVillageCode = result.village_code;
    } else if (selectedArea === 'urban') {
        if (!result.revenue_town_code && !result.revTownCode) {
            $("#ecview").html('<div id="msgBox" class="message-box"></div>');
            showMessage(
                'error',
                'For Urban area, Revenue Town is mandatory to fetch Encumbrance Certificate.'
            );
            return;
        }
        payloadObj.revTownCode = result.revenue_town_code || result.revTownCode;
        payloadObj.revWardCode = result.firka_ward_number || '-';
        payloadObj.revBlockCode = result.urban_block_number || '-';
        if (result.village_code) payloadObj.revVillageCode = result.village_code; // optional
    }

    let payLoad = JSON.stringify(payloadObj);

    // ---------- UI PREP ----------
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    enableSubPannelView();

    $("#ecview").html('<div id="msgBox" class="message-box"></div>');
    // showMessage('info', 'Fetching Encumbrance Certificate. Please wait...');

    // ---------- AJAX CALL ----------
    $.ajax({
        url: 'https://tngis.tnega.org/generic_api/land_stack/encumbrance_certificate',
        type: "POST",
        headers: { 'X-APP-NAME': 'demo' },
        dataType: 'json',
        contentType: 'application/json',
        data: payLoad,
        beforeSend: function () {
            toggleLoader("active");
            $(".loadingText1").text('');
            $(".loadingText1").text('Encumbrance Data Loading....');
        },
        success: function (response) {
            try {
                // Always reset message box for final message
                $("#ecview").html('<div id="msgBox" class="message-box"></div>');

                const ec = response && response.EC ? response.EC : null;

                if (response && response.status === 'success' && ec) {
                    const ec_status = Number(ec.statusCode);
                    const txId = ec.transactionID ? ` (Ref ID: ${ec.transactionID})` : '';
                    const apiMsg = ec.statusMessage || ec.message || '';

                    if (ec_status === 100 && ec.Base64String) {
                        // ✅ EC available
                        displayEncumbranceCertificate(ec.Base64String, payloadObj, txId);
                        // success message is handled inside displayEncumbranceCertificate
                    } else if (ec_status === 1004) {
                        showMessage('warning', 'No Encumbrance Certificate data found for selected survey/subdivision');
                    } else {
                        // Other status codes
                        const msg =
                            (apiMsg && apiMsg.trim() !== '')
                                ? apiMsg
                                : 'No Encumbrance Certificate data found for selected survey/subdivision';
                        showMessage('error', msg + txId);
                    }
                    ecViewstatus = true;
                } else {

                    showMessage(
                        'error',
                        response.message
                    );
                    ecViewstatus = false;
                }
            } catch (e) {
                $("#ecview").html('<div id="msgBox" class="message-box"></div>');
                showMessage(
                    'error',
                    response.message
                );
                ecViewstatus = false;
                toggleLoader("inactive");
            } finally {
                toggleLoader("inactive");
                ecViewstatus = false;
            }
            
            $(".loadingText1").text('');
        },
        error: function (xhr, status, error) {
            $("#ecview").html('<div id="msgBox" class="message-box"></div>');
            showMessage(
                'error',
                'Unable to connect to Encumbrance Certificate service. Please try again later.'
            );
            toggleLoader("inactive");
            ecViewstatus = false;
            $(".loadingText1").text('');
        }
    });
}


/**
 * Show EC panel with info + success message
 * @param {string} base64String - EC PDF base64
 */
function displayEncumbranceCertificate(base64String) {

    const ecParent = document.querySelector('#ecview') || document.querySelector('.info-icons');
    if (!ecParent) {
        console.warn("No #ecview or .info-icons found to display EC.");
        return;
    }

    // Clean base64
    let clean = base64String.replace(/^data:application\/pdf;base64,/, '');
    const dataUrl = `data:application/pdf;base64,${clean}`;

    // Insert thumbnail container
    ecParent.innerHTML = `
        <div class="text-center d-flex" style="padding:10px;flex-direction: column;">
            <div class="info-box">
                <span class="star">*</span> Last 200 transactions will be fetched
            </div>
            <div>
                <div class="pdf-thumb-wrapper text-center">
                    <canvas id="ecThumb" style="cursor:pointer; border: 4px solid #2f4cc1b3; border-radius:6px;"></canvas>
                    <div class="pdf-hover-text">Click to View / Download</div>
                </div>
            </div>
            
        </div>
    `;

    // PDF.js load
    const pdfBytes = base64ToUint8Array(clean);
    const pdfPromise = pdfjsLib.getDocument({ data: pdfBytes }).promise;

    pdfPromise.then(pdf => pdf.getPage(1)).then(page => {
        const canvas = document.getElementById('ecThumb');
        if (!canvas) return;
        const context = canvas.getContext('2d');

        const viewport = page.getViewport({ scale: 0.25 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        page.render({ canvasContext: context, viewport });
    });

    // click → open
    $("#ecThumb").on("click", function () {
        viewPDF(dataUrl);
    });
}

// Per-season cache + loading flags


function cropDetails() {
    clearVertexLabels();
    facilitiesMarkerSourceClear();

    enableSubPannelView();
    $("#cropContent").empty();

    const cropParent = document.querySelector('#cropContent');
    const iconSection = document.querySelector('.info-icons');

    // Create main container
    const cropContainer = document.createElement('div');
    cropContainer.id = 'crop-info-container';
    cropContainer.className = 'position-relative bg-white';
    Object.assign(cropContainer.style, {
        maxHeight: '48vh',
        overflow: 'auto',
        border: '1px solid #ddd',
        borderRadius: '15px',
        marginBottom: '8px',
        padding: '6px 4px'
    });   

    if (cropParent) {
        cropParent.appendChild(cropContainer);
        cropContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (iconSection) { 
        iconSection.insertAdjacentElement('afterend', cropContainer);
    } else {
        document.body.appendChild(cropContainer);
    }

    // Rabi & Kharif rows
    const seasons = [
        { key: 'rabi', label: 'RABI - 2024' },
        { key: 'kharif', label: 'KHARIF - 2024' }
    ];

    // icons for each season
    const seasonIcons = {
        rabi: "fa-wheat-awn",   // (wheat)
        kharif: "fa-seedling"   // (seedling)
    };

    seasons.forEach(s => {
        const card = document.createElement('div');
        card.className = 'crop-premium-card mb-2';

        // Premium Header
        const header = document.createElement('div');
        header.className = 'crop-header-premium';

        // Left section (icon + title)
        const left = document.createElement('div');
        left.className = 'crop-header-left';

        const icon = document.createElement('i');
        icon.className = `fa-solid ${seasonIcons[s.key]} crop-header-icon`;   // <--- ADDED
        left.appendChild(icon);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'crop-header-title';
        nameSpan.textContent = s.label;
        left.appendChild(nameSpan);

        header.appendChild(left);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'crop-header-toggle season-toggle';
        btn.setAttribute('data-season', s.key);
        btn.innerHTML = `<i class="bi bi-eye me-1"></i><span>View</span>`;
        header.appendChild(btn);

        const body = document.createElement('div');
        body.className = 'px-3 py-2 d-none season-body';
        body.id = `crop-${s.key}-body`;

        card.appendChild(header);
        card.appendChild(body);
        cropContainer.appendChild(card);
    });


    $(cropContainer).on('click', '.season-toggle', function () {
        const season = $(this).data('season');
        const $btn  = $(this);
        const $icon = $btn.find('i');
        const $text = $btn.find('span:last');
        const $body = $(`#crop-${season}-body`);

        if ($body.is(':visible')) {
            $body.addClass('d-none');
            $icon.removeClass('bi-eye-slash').addClass('bi-eye');
            $text.text('View');
            return;
        }

        if ($body.data('loaded')) {
            $body.removeClass('d-none');
            $icon.removeClass('bi-eye').addClass('bi-eye-slash');
            $text.text('Hide');
            return;
        }

        if (cropSeasonLoading[season]) return;

        const lat = parseFloat($("#latitude").val());
        const lon = parseFloat($("#longitude").val());

        cropSeasonLoading[season] = true;
        toggleLoader("active");
        $btn.prop('disabled', true);

        $.ajax({
            url: 'https://tngis.tnega.org/gi_viewer_api/api/crop_details1',
            type: "POST",
            headers: { 'X-APP-NAME': 'demo' },
            dataType: "json",
            data: {
                latitude: lat,
                longitude: lon,
                type: season  
            },
            beforeSend: function(){
                $(".loadingText1").text('');
                $(".loadingText1").text('Crops Data Loading....');
            },
            success: function (response) {
                cropSeasonLoading[season] = false;
                toggleLoader("inactive");
                $(".loadingText1").text('');
                $btn.prop('disabled', false);

                if (response.success === 1 && response.data) {
                    cropSeasonData[season] = response.data;
                    renderSeasonDetails(cropSeasonData[season], $body);
                    $body.data('loaded', true);
                    $body.removeClass('d-none');
                    $icon.removeClass('bi-eye').addClass('bi-eye-slash');
                    $text.text('Hide');
                } else if (response.success === 2) {
                    $body.html('<div class="text-muted">No data available for this season.</div>');
                    $body.data('loaded', true);
                    $body.removeClass('d-none');
                    $icon.removeClass('bi-eye').addClass('bi-eye-slash');
                    $text.text('Hide');
                } else {
                    const alert = document.createElement('div');
                    alert.className = 'alert alert-danger text-center p-2 mt-2';
                    alert.textContent = response.message || 'Failed to fetch crop data.';
                    cropContainer.appendChild(alert);
                }
            },
            error: function () {
                cropSeasonLoading[season] = false;
                toggleLoader("inactive");
                $btn.prop('disabled', false);

                const alert = document.createElement('div');
                alert.className = 'alert alert-danger text-center p-2 mt-2';
                alert.textContent = 'Failed to fetch crop data from the server.';
                cropContainer.appendChild(alert);
            }
        });
    });
}



function renderSeasonDetails(cropData, $body) {
    $body.empty();

    const safe = (v) => (v !== null && v !== undefined && v !== '') ? v : '-';

    if (!cropData) {
        $body.append('<div class="text-muted">No data available for this season.</div>');
        return;
    }

    const html = `
        <div class="crop-premium-card mb-3 fullwidthbox">
            <!-- Classification line (no box, top) 
             <div class="crop-item mb-1">
                 <span class="fw-bold d-block w-100">Classification:</span>
                 <span>${safe(cropData.crop_classification_type)}</span>
             </div> --> 

            <div class="crop-item crop-classification mb-2">
                <div class="crop-label">Classification:</div>
                <div class="crop-value">${safe(cropData.crop_classification_type)}</div>
            </div> 


            <!-- Crop Name row -->
            <div class="crop-item mb-1">
                <span class="fw-bold">Crop Name:</span>
                <span>${safe(cropData.crop_name)}</span>
            </div>

            <!-- Crop Area row -->
            <div class="crop-item mb-1">
                <span class="fw-bold">Crop Area:</span>
                <span>${safe(cropData.crop_area)}</span>
            </div>

            <!-- Land Area row -->
            <div class="crop-item mb-1">
                <span class="fw-bold">Land Area:</span>
                <span>${safe(cropData.land_area)}</span>
            </div>

            ${
                cropData.data_source
                    ? `<div class="crop-source text-center py-2">Source: ${safe(cropData.data_source)}</div>`
                    : ''
            }
        </div>
    `;

    $body.append(html);
}



function masterPlanView(){
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    $(".error-message").empty().hide();

    enableSubPannelView();
    $(".mPlanContainer").empty();
    const iconSection = document.querySelector('.info-icons');
    const mPlanParent = document.querySelector('.mPlanContainer'); // preferred parent

    const masterContainer = document.createElement('div');
    masterContainer.id = 'masterplan-info-container';
    masterContainer.className = 'position-relative bg-white';
    masterContainer.style.maxHeight = '400px';
    masterContainer.style.overflow = 'hidden';
    

    const sourceText = $('<div>').addClass('text-muted font12 mt-1').css('visibility', 'hidden');
    const closeBtn = $('<button>').addClass('btn-close ms-2').attr('aria-label', 'Close').on('click', () => {
        masterContainer.remove();
        if (window.$) $('.district-icon img').removeClass('district-icon-active');
    });
    const headerRow = $('<div>').addClass('d-flex justify-content-between align-items-start mb-2');
    // headerRow.append(sourceText, closeBtn);
    $(masterContainer).append(headerRow);

    // const heading = $('<h6>')
    //     .addClass('text-center mb-2 mp-header')
    //     .text('Master Plan Information for selected location');
    // $(masterContainer).append(heading);

    const heading = $('<h6>')
    .addClass('text-center mb-2 mp-header position-relative')
    .html(`
        <i class="fa-solid fa-diagram-project"></i>
        Master Plan Information for selected location
    `);

    $(masterContainer).append(heading);


    // Insert into preferred parent (.mPlanContainer) or fallback
    if (mPlanParent) {
        mPlanParent.appendChild(masterContainer);
        masterContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (iconSection) {
        iconSection.insertAdjacentElement('afterend', masterContainer);
    } else {
        document.body.appendChild(masterContainer);
    }

    const lat = parseFloat($("#latitude").val());
    const lon = parseFloat($("#longitude").val());

    $.ajax({
        url: GI_VIEWER_API_URL + '/master_plan_feature_extract',
        type: "POST",
        headers: { 'X-APP-NAME': 'demo' },
        data: { latitude: lat, longitude: lon },
        beforeSend:function(){
            toggleLoader("active");
            $(".loadingText1").text('');
            $(".loadingText1").text('Master Plan Data Loading....');
        },
        success: function (response) {
            const safe = (v) => (v !== null && v !== undefined && v !== '') ? v : '-';

            if (response.success === 1) {
                const data = response.data;

                const lpa = data.lpa_boundary;
                const lpaName = safe(lpa.planning_authority || lpa.lpa_name || lpa.local_body);
                const lpaSource = safe(lpa.source);

                // $('<div>')
                //     .addClass('masterplan-item mb-1')
                //     .html(`<span class="fw-bold">Local Planning Authority:</span> ${lpaName}`)
                //     .appendTo(masterContainer);

                $('<div>')
                    .addClass('mp-item mb-2')
                    .html(`
                        <div class="mp-icon"><i class="fa-solid fa-building-circle-check"></i></div>
                        <div class="mp-text">
                            <div class="mp-title">Local Planning Authority</div>
                            <div class="mp-value">${lpaName}</div>
                        </div>
                    `)
                    .appendTo(masterContainer);   


                if (lpaSource !== '-') {
                    sourceText.text(`Source: ${lpaSource}`).css('visibility', 'visible');
                }

                let hasDetail = false;

                // Proposed Layer
                if (data.proposed_landuse) {
                    hasDetail = true;
                    const proposed = data.proposed_landuse;
                    const landuse = safe(proposed.landuse);
                    const status = safe(proposed.status);
                    const year = safe(proposed.year);
                    const statusYear = (status !== '-' || year !== '-') ? `${status}/${year}` : '-';

                    // $('<div>')
                    //     .addClass('masterplan-item mb-1')
                    //     .html(`<span class="fw-bold">Proposed Land Use:</span> ${landuse}`)
                    //     .appendTo(masterContainer);

                    $('<div>')
                    .addClass('mp-item mb-2')
                    .html(`
                        <div class="mp-icon"><i class="fa-solid fa-map-location-dot"></i></div>
                        <div class="mp-text">
                            <div class="mp-title">Proposed Land Use</div>
                            <div class="mp-value">${landuse}</div>
                        </div>
                    `)
                    .appendTo(masterContainer);


                    // $('<div>')
                    //     .addClass('masterplan-item mb-1')
                    //     .html(`<span class="fw-bold">Stages/Year:</span> ${statusYear}`)
                    //     .appendTo(masterContainer);

                    $('<div>')
                    .addClass('mp-item mb-2')
                    .html(`
                        <div class="mp-icon"><i class="fa-solid fa-calendar-check"></i></div>
                        <div class="mp-text">
                            <div class="mp-title">Stages / Year</div>
                            <div class="mp-value">${statusYear}</div>
                        </div>
                    `)
                    .appendTo(masterContainer);   

                }

                // Existing Layer
                if (data.existing_landuse) {
                    hasDetail = true;
                    const existing = data.existing_landuse;
                    const landuse = safe(existing.landuse);
                    const status = safe(existing.status);
                    const year = safe(existing.year);
                    const statusYear = (status !== '-' || year !== '-') ? `${status}/${year}` : '-';

                    // $('<div>')
                    //     .addClass('masterplan-item mb-1')
                    //     .html(`<span class="fw-bold">Existing Land Use:</span> ${landuse}`)
                    //     .appendTo(masterContainer);

                    $('<div>')
                    .addClass('mp-item mb-2')
                    .html(`
                        <div class="mp-icon"><i class="fa-solid fa-layer-group"></i></div>
                        <div class="mp-text">
                            <div class="mp-title">Existing Land Use</div>
                            <div class="mp-value">${landuse}</div>
                        </div>
                    `)
                    .appendTo(masterContainer);   


                    // $('<div>')
                    //     .addClass('masterplan-item mb-1')
                    //     .html(`<span class="fw-bold">Stages/Year:</span> ${statusYear}`)
                    //     .appendTo(masterContainer);
                }

                if (!hasDetail) {
                    $('<div>')
                        .addClass('alert-warning text-center p-3')
                        .text('No data found for the selected location.')
                        .appendTo(masterContainer);
                }
            } else if (response.success === 2) {
                $('<div>')
                    .addClass('alert-danger text-center p-3')
                    .text('The selected location is not covered by any local planning authority.')
                    .appendTo(masterContainer);
            } else {
                $('<div>')
                    .addClass('alert-danger text-center p-3')
                    .text('An unexpected error occurred.')
                    .appendTo(masterContainer);
            }
            toggleLoader("inactive");
            $(".loadingText1").text('');
        },
        error: function () {
            $('<div>')
                .addClass('alert-danger text-center p-3')
                .text('Failed to fetch master plan data from the server.')
                .appendTo(masterContainer);
                toggleLoader("inactive");
                $(".loadingText1").text('');
        }
    });
}

function addSpaceBeforeCaps(str) {
    return str
        .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space before capital letters
        .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2') // Handle consecutive capitals (e.g., govtPriCode)
        .replace(/\s+/g, ' ') // Replace multiple spaces with one
        .trim() // Trim leading/trailing spaces
        .replace(/\b\w/g, char => char.toUpperCase()); // Capitalize first letter of each word
}

function verifySubDivision(response) {
    let Paramas = {};
    if(response.rural_urban == 'rural'){
        Paramas = {
            district_code: response.district_code,
            taluk_code: response.taluk_code,
            village_code: response.village_code,
            survey_number: response.survey_number,
            sub_division_number: $("#subDivs").text() ? $("#subDivs").text() : 'jjjj',
            area_type: response.rural_urban
        } 
    }else{
        Paramas = {
            district_code: response.district_code,
            taluk_code: response.taluk_code,
            town_code:response.revenue_town_code,
            ward_code:response.firka_ward_number,
            block_code:response.urban_block_number,
            survey_number: response.survey_number,
            sub_division_number: $("#subDivs").text() ? $("#subDivs").text() : 'jjjj',
            area_type: response.rural_urban
        } 
    }
    return new Promise((resolve, reject) => {
        $.ajax({
            url: checkAregUrl,
            type: "GET",
            data: Paramas,
            success: function(data) {
                resolve(data); // Return the data
            },
            error: function(xhr, status, error) {
                reject(error); // Return the error
            }
        });
    });
}

function generateDropdown(result) {
    if (!result || !result.data || result.data.length === 0) {
        console.error("No subdivision data found");
        return;
    }

    let container = document.getElementById("subdivisionid");
    
    // Get the currently selected value if it exists
    let existingDropdown = document.getElementById("subdivisionDropdown");
    let selectedValue = existingDropdown ? existingDropdown.value : "";

    // Remove existing dropdown if present
    if (existingDropdown) {
        container.removeChild(existingDropdown);
    }

    // Create the select element
    let select = document.createElement("select");
    select.id = "subdivisionDropdown";
    select.className = "form-select";

    // Create a default "Select" option
    let defaultOption = document.createElement("option");
    defaultOption.text = "Select";
    defaultOption.value = "";
    select.appendChild(defaultOption);

    // Loop through result.data and add options
    result.data.forEach(item => {
        let option = document.createElement("option");
        option.value = item.subdiv_no;
        option.text = `${item.subdiv_no}`;
        if (item.subdiv_no === selectedValue && selectedValue !== "") {
            option.selected = true; // Retain previous selection if it's not the default
        }
        select.appendChild(option);
    });

    // Append the dropdown to the container
    container.appendChild(select);
    $("#subdivision_info").empty().html(`<i class="fa-solid fa-triangle-exclamation"></i>
        <span>
            For the selected location, the map contents are not updated.<br />
            Please select the <strong>Survey/Sub division</strong> from the dropdown (land records) & proceed further.
        </span>`).show();
}


$("#backto").on("click", function(){
    const Offcanvas = document.getElementById('offcanvasScrolling-right');
    Offcanvas.classList.remove('show');
    const Offcanvas1 = document.getElementById('offcanvasScrolling-right1');
    Offcanvas1.classList.remove('show');
})


function LpadAdding(code, type) {
    if (code === null || code === undefined) {
        return "";
    }

    let value = code.toString();

    switch (type) {
        case 'district':
        case 'taluk':
            return value.padStart(2, "0");

        case 'village':
        case 'town':
        case 'ward':
            return value.padStart(3, "0");

        case 'block':
            return value.padStart(4, "0");

        default:
            return value;
    }
}


function closever(){
    clearVertexLabels();
}

function siteVisitorsCount(){
    $.ajax({
        url: `${BASE_URL}/v2/site_visitors_track`,
        method: 'GET',
        success: function (response) {
            var responseDetails = response.stats;
            let totalVisitors = formatIndianNumber(responseDetails.total_visitors);
            let OnlineUsers = formatIndianNumber(responseDetails.currently_online);
            $("#total_visitors").html(totalVisitors);
            $("#online_viewer").html(OnlineUsers);
        },
        error: function (xhr, status, error) {
            console.error('Error in fetching AREG - ', error);
        }
    });
}

const generateLink = (coordinates) => {
    let link = "https://www.google.com/maps/dir/?api=1&origin=";
    coordinates.forEach((coordinate, index) => {
        if (index === 0) {
            link += `${coordinate[1]},${coordinate[0]}`;
        } else {
            link += `&destination=${coordinate[1]},${coordinate[0]}`;
        }
    });
    return link;
};
function clearVectorSourceData() {
    
    geojsonSource.clear();
}
function clearVectorBoundarySourceData() {
    selectionGeojsonSource.clear();
}
function facilitiesMarkerSourceClear() {
    facilitiesMarkerSource.clear();
}
$("#district-icon").on("click", function() {
    // First remove 'active' class from all images inside #district-icon
    $("#district-icon img").removeClass('active');
    
    // Then add 'active' class to the clicked one
    $(this).find("img").addClass('district-icon-active');
});

function goToLocation() {
    const latInput = document.getElementById('latitude_div').value.trim();
    const lngInput = document.getElementById('longitude_div').value.trim();

    // Check for empty input
    if (!latInput || !lngInput) {
        // showToast('warning', 'Latitude and Longitude cannot be empty');
        return;
    }

    // Check if input is a valid number
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);

    if (isNaN(lat) || isNaN(lng)) {
        // showToast('warning', 'Latitude and Longitude must be valid numbers');
        return;
    }

    // Check global latitude/longitude range
    if (lat < -90 || lat > 90) {
        // showToast('warning', 'Latitude must be between -90 and 90');
        return;
    }

    if (lng < -180 || lng > 180) {
        // showToast('warning', 'Longitude must be between -180 and 180');
        return;
    }

    // Tamil Nadu boundary check (approximate bounding box)
    const tnLatMin = 8.0, tnLatMax = 13.5;
    const tnLngMin = 76.0, tnLngMax = 80.5;

    if (lat < tnLatMin || lat > tnLatMax || lng < tnLngMin || lng > tnLngMax) {
        // showToast('warning', 'Location is outside Tamil Nadu boundary');
        return;
    }

    // Clear existing markers
    markerSource.clear();

    // Project coordinates and create marker
    const coord = ol.proj.fromLonLat([lng, lat]);
    const markerFeature = new ol.Feature({
        geometry: new ol.geom.Point(coord)
    });

    markerSource.addFeature(markerFeature);

    // Call function to load land details
    landDetailsShow(latInput, lngInput);
    $("#latitude").val(latInput);
    $("#longitude").val(lngInput);
    $("#parcelPopup").show();
    $("#panelHandleleft").show();
}

let watchId = null;
let lastLat = null;
let lastLon = null;

const MIN_DISTANCE_METERS = 30; // Only update if moved more than 30 meters

function getLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
      }
    
    // Clear any existing watch to avoid duplicates
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }

    watchId = navigator.geolocation.watchPosition(
        function (position) {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          const accuracy = position.coords.accuracy;
    
            // Ignore small movements (noise)
            if (lastLat !== null && lastLon !== null) {
                const movedDistance = getDistanceFromLatLonInMeters(lastLat, lastLon, lat, lon);
                if (movedDistance < MIN_DISTANCE_METERS) {
                    return;
                }
            }

            lastLat = lat;
            lastLon = lon;

            $("#currentlocationlat").val(lat);
            $("#currentlocationlong").val(lon);
            // console.log("Moved to:", lat, lon, `Accuracy: ${accuracy} meters`);
    
          const coords = ol.proj.fromLonLat([lon, lat]);

            // Always clear previous location and update with the latest one
            locationLayer.getSource().clear();
          locationFeature.setGeometry(new ol.geom.Point(coords));
            locationLayer.getSource().addFeature(locationFeature);

            // Mobile: Auto-zoom and center on the current location
            const width = window.innerWidth;
            if (width < 992) {
                map.getView().animate({
                    center: coords,
                    zoom: 18,
                    duration: 500
                });
            }

            // Keep the blinking animation
          if (window.blinkInterval) clearInterval(window.blinkInterval);
          window.blinkInterval = setInterval(() => {
            isVisible = !isVisible;
            locationLayer.changed();
          }, 400);

            // Reverse geocode and store location data
            // getLocationName(lat, lon, (locationName) => {
            //     const storedLat = localStorage.getItem("storedLat");
            //     const storedLon = localStorage.getItem("storedLon");
            //     const storedName = localStorage.getItem("storedLocationName");

            //     if (
            //         storedLat !== lat.toString() ||
            //         storedLon !== lon.toString() ||
            //         storedName !== locationName
            //     ) {
            //         localStorage.setItem("storedLat", lat);
            //         localStorage.setItem("storedLon", lon);
            //         localStorage.setItem("storedLocationName", locationName);
            //     }
            // });
        },
        function (error) {
          console.warn("Geolocation failed:", error.message);
        },
        {
            enableHighAccuracy: true,  // IMPORTANT for accuracy
            maximumAge: 0,            // Force fresh positions
            timeout: Infinity         // No timeout
        }
    );
}

// Haversine formula to calculate distance between two lat/lon in meters
function getDistanceFromLatLonInMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function toRad(deg) {
    return deg * Math.PI / 180;
}

// Reverse geocode and return location name via callback
function getLocationName(lat, lon, callback) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data && data.display_name) {
                const locationName = data.display_name;
                $("#currentlocationname").val(locationName);
                if (typeof callback === "function") callback(locationName);
            } else {
                console.warn("Location name not found.");
                if (typeof callback === "function") callback("");
            }
        })
        .catch(err => {
            console.error("Reverse geocoding failed:", err);
            if (typeof callback === "function") callback("");
        });
}

// Move to current location on button click (Desktop)
function moveToCurrentLocation() {
    if (lastLat !== null && lastLon !== null) {
        const coords = ol.proj.fromLonLat([lastLon, lastLat]);

        // Always clear previous location features
        locationLayer.getSource().clear();

        // Add the current location feature
        locationLayer.getSource().addFeature(locationFeature);

        // Animate map view
        map.getView().animate({
            center: coords,
            zoom: 18,  // Adjust zoom level as you like
            duration: 1000
        });
    }
  }
  

  function searchPattaNumber(){
    
    if(pattaViewstatus){
        return;
    }
    const tabEl = document.getElementById('patta-download-tab');
    const responseData = JSON.parse(tabEl.getAttribute('data-details'));

    let pattaNo = responseData.pattaNo;
    $.ajax({
    url: TAMIL_NILAM_API_URL + '/pattacopy',
    type: 'POST',
        headers: { 'X-APP-USER-ID': 12 },
    data: {
        district_code: responseData.districtCode,
        taluk_code: responseData.talukCode,
        village_code: responseData.villCode,
        patta_number: pattaNo
    },
    beforeSend: function(){
        toggleLoader("active");
        $(".loadingText1").text('');
        $(".loadingText1").text('Patta Data Loading....');
    },
    success: function (response) {
        if (typeof response === 'string') {
            try { response = JSON.parse(response); } 
            catch (e) { console.error(e); return; }
        }

        if (response.success === '1') {
                const base64PDF = response.data;
                if (!base64PDF) return console.error("Invalid base64 PDF");
                viewPattaPDF(base64PDF);
        } else if (response.success === '2') {
                Swal.fire({ icon: 'error', title: 'Patta Details Not Found', text: response.message || 'Check patta number.' });
        } else if (response.success === '3') {
                Swal.fire({ icon: 'warning', title: 'Inappropriate API Response', text: response.message || 'The API returned an inappropriate response.' });
        } else {
        console.error("Unexpected response:", response);
        }
        toggleLoader("inactive");
        pattaViewstatus = true;
        $(".loadingText1").text('');
    },
    error: function (xhr, status, error) {
        console.error('Error:', error);
        toggleLoader("inactive");
        $(".loadingText1").text('');
    }
    });
  }

  function viewPattaPDF(base64PDF) {
    const pdfData = base64PDF.replace(/^data:application\/pdf;base64,/, '');

    let pattaDesignElement = `
        <div class="text-center" style="padding:30px;">
            <div class="pdf-thumb-wrapper">
                <canvas id="pattaThumb" style="cursor:pointer; border: 4px solid #2f4cc1b3; border-radius:6px;"></canvas>
                <div class="pdf-hover-text">Click to View / Download</div>
            </div>
        </div>
        
    `;
    
    $("#patta").empty().append(pattaDesignElement);

    const pdfBytes = base64ToUint8Array(pdfData);

    pdfjsLib.getDocument({ data: pdfBytes }).promise.then(function (pdf) {
        pdf.getPage(1).then(function (page) {
            const scale = 0.25;
            const viewport = page.getViewport({ scale: scale });

            const canvas = document.getElementById('pattaThumb');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            page.render({ canvasContext: context, viewport: viewport });
        });
    });

    $("#pattaThumb").on("click", function () {
        viewPDF(base64PDF);
    });
}

function base64ToUint8Array(base64) {
    const raw = atob(base64);
    const len = raw.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
}

function enableSubPannelView(){
    const subPanel = document.getElementById('parcelSubPanel');
    subPanel.classList.add('active');
}
 document.addEventListener("DOMContentLoaded", () => {
    $(document).on('click', '#ec-tab', function (e) {
        openECInfo(mapJsonData);
    })
    $(document).on('click', '#crop-tab', function (e) {
        cropDetails();
    })
    $(document).on('click', '.vertex-tab', function (e) {
        highlightVertices(theGeomData);
    })
})

$(document).on('click', '.parcel-actions .action-item', function (e) {
    const $clicked = $(this);

    // 1. Toggle active class (only the clicked item gets active)
    $('.parcel-actions .action-item').removeClass('active');
    $clicked.addClass('active');

    // 2. Determine which panel should be shown
    const panelKey = $clicked.data('panel'); // e.g. "patta", "g-value", "m-plan", "n-facility"
    // console.log('clicked panelKey:', panelKey);

    // 3. Mapping from data-panel value --> container selector inside #subPanelContent
    const panelMap = {
      'patta': '.pattaContainer',
    //   'fmb': '.fmbContainer',
      'vertex': '.vertexContainer',
      'g-value': '.gValueContainer',
    //   'ec': '.ECContainer',
      'boundary': '.boundaryContainer',
      'thematic': '.thematicContainer',
      'crop': '.cropContainer',
      'm-plan': '.mPlanContainer',
      'n-facility': '.nearbyfacilitiesContainer',
      'utilities': '.utilitiesContainer',
      'properties': '.propertyTaxContainer',
      'layout': '.layoutApprovalContainer'
    };
    const lat = parseFloat($("#latitude").val());
    const lon = parseFloat($("#longitude").val());
    $("#subPanelTitle").html(panelKey.charAt(0).toUpperCase() + panelKey.slice(1) + " Information <span style='font-size:12px;'>("+lat+", "+lon+")</span>");

    // 4. Hide all sub panels, then show the matched one (if any)
    const $subPanels = $('#subPanelContent').children();
    $subPanels.hide();                 // hide everything first
    const selector = panelMap[panelKey];
    if (selector) {
      $('#subPanelContent').find(selector).show();
      $("#parcelSubPanel").attr("style", "display: block !important");
      
      

    } else {
      // If no mapping, optionally do nothing or show a default
      console.warn('No container mapped for panelKey:', panelKey);
    }
});

function showMessage(type, text) {

  // Capitalize first letter
  text = text.charAt(0).toUpperCase() + text.slice(1);

  const msgBox = document.getElementById("msgBox");
  msgBox.className = "message-box"; // reset

  if (type === "info") msgBox.classList.add("message-info");
  if (type === "warning") msgBox.classList.add("message-warning");
  if (type === "error") msgBox.classList.add("message-error");

  msgBox.innerHTML = text;
  msgBox.style.display = "block";
}

// load only once, when the dropdown is opened the first time

function escapeHtml(str){
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function toggleLoader(state) {
    const loader = document.getElementById("appmenuLoader");
    if (!loader) return;

    if (state === "active" || state === true) {
        loader.classList.add("active");
    } else if (state === "inactive" || state === false) {
        loader.classList.remove("active");
    }
}
function landParcelToggleLoader(state) {
    const loader = document.getElementById("appmenuLoader1");
    if (!loader) return;

    if (state === "active" || state === true) {
        loader.classList.add("active");
    } else if (state === "inactive" || state === false) {
        loader.classList.remove("active");
    }
}

$(document).ready(function () {

  /* ---------------- COMMON CACHE ---------------- */

  const $electricalDropdown = $("#electricalDropdown");
  const $waterDropdown      = $("#waterDropdown");
  const $sewerDropdown      = $("#sewerDropdown");
  const $utilitiesFilters   = $(".utilities-filters");

  const $liMain   = $('#infoMain');    // <li id="infoMain">
  const $liList   = $('#crumbList');   // <li id="crumbList">
  const $liDetail = $('#crumbDetail'); // <li id="crumbDetail">

  const $utilityListView        = $('#utilityListView');
  const $utilityDetailsContainer = $('#utilityDetailsContainer');
  const $utilityDetailsContent   = $('#utilityDetailsContent');

  // Map dropdown id => intersection_api "type"
  const API_TYPES = {
    electricalDropdown: "consumer_location",
    waterDropdown:      "water_supply_consumer_location",
    sewerDropdown:      "sewer_consumer_connection"
  };

  // flag to avoid change handlers firing when we clear other dropdowns
  let suppressChange = false;

  /* ---------------- HELPERS ---------------- */

  function escapeHtml(str) {
    return $('<div>').text(str).html();
  }

  // mapping for displayed fields in electrical details
  const labelMapping = {
    sc_no: "Service Connection No",
    region_id: "Region ID",
    name: "Consumer Name",
    tariff_code: "Tariff Code",
    connection_type: "Connection Type",
    door_no: "Door Number",
    street_name: "Street Name",
    location_name: "Location Name",
    town_name: "Town Name"
  };

  // render mapped consumer details into a formal table
function renderConsumerDetails(obj) {
    let html = '<div class="utility-services">';

    Object.keys(labelMapping).forEach(function (key) {
        if (!obj.hasOwnProperty(key)) return;

        const value = obj[key];
        if (value === null || value === undefined || value === '') return;

        html += `
            <div class="utility-block">
                <div class="utility-label">${labelMapping[key]}</div>
                <div class="utility-value">${escapeHtml(String(value))}</div>
            </div>
        `;
    });

    html += '</div>';
    return html;
}


  // helper to create Main link inside the first breadcrumb li
  function makeMainLink() {
    // avoid double-binding: always replace li content with a fresh <a>
    $liMain.html('<a href="#" id="infoMainLink" class="infoMainLink">Property Tax/Utility</a>');
    $('#infoMainLink').off('click').on('click', function (e) {
      e.preventDefault();
      $('#closeSubPanel').trigger('click');
      showListView();
    });
  }

  // clear other selects helper (no change handlers triggered)
  function clearOther(selectId) {
    const ids = ['#waterDropdown', '#sewerDropdown', '#electricalDropdown'];
    suppressChange = true;
    ids.forEach(id => {
      if (id !== selectId) {
        const $ddl = $(id);
        $ddl.val(null).trigger('change.select2'); // update Select2 UI
        $ddl.data("loaded", false);              // force reload next time
      }
    });
    suppressChange = false;
  }

  /* ---------------- BREADCRUMB + VIEW TOGGLING ---------------- */

  // Hide detail crumb by default
  $liDetail.addClass('d-none');

  // show list view: Main (link) > Utility List (active) > Utility Details hidden
  function showListView() {
    makeMainLink();

    // Utility List -> active plain text (no anchor inside)
    $liList
      .removeClass()
      .addClass('breadcrumb-item active')
      .attr('aria-current', 'page')
      .text('Utility List');

    // Hide Utility Details entirely on list view
    $liDetail
      .removeClass()
      .addClass('breadcrumb-item d-none')
      .removeAttr('aria-current')
      .text('');

    // show/hide UI
    $utilityListView.removeClass('d-none');
    $utilityDetailsContainer.addClass('d-none');

    // reset dropdowns + details content
    resetAllUtilitiesFilters();
    $utilityDetailsContent.empty();
  }

  // show details view: Main (link) > Utility List (link) > Utility Details (active)
  function showDetailsView(title, html) {
    makeMainLink();

    // Utility List becomes a clickable link
    $liList
      .removeClass()
      .addClass('breadcrumb-item')
      .removeAttr('aria-current')
      .html('<a href="#" id="crumbListLink">Utility List</a>');

    $('#crumbListLink').off('click').on('click', function (e) {
      e.preventDefault();
      showListView();
    });

    // Unhide Utility Details and make it active with title
    $liDetail
      .removeClass()
      .addClass('breadcrumb-item active')
      .attr('aria-current', 'page')
      .removeClass('d-none')
      .text(title + ' Details');

    // show/hide UI
    $utilityListView.addClass('d-none');
    $utilityDetailsContainer.removeClass('d-none');
    $utilityDetailsContent.html(html || '');
  }

  // Bind initial click on crumbList li anchor if present
  $liList.find('a').off('click').on('click', function (e) {
    e.preventDefault();
    showListView();
  });

  // Bind Main li click (fallback; makeMainLink will also inject <a>)
  $liMain.off('click').on('click', function (e) {
    e.preventDefault();
    $('#closeSubPanel').trigger('click');
    showListView();
  });

  /* ---------------- SELECT2 + LAZY LOAD FOR ALL 3 ------------- */

  // Initialize Select2 for all utilities once
  $utilitiesFilters.select2({
    width: "100%",
    placeholder: "-- Select --"
  });

  // Initialize individual dropdown to initial state (no data loaded)
  function initUtilityDropdown($ddl) {
    $ddl.val(null).trigger('change.select2');
    $ddl.data("loaded", false);
    $ddl.data("loading", false);
    $ddl.prop("disabled", false);
    $ddl.empty().append('<option value=""> -- Select -- </option>');

    // remove previous lazy handler (if any)
    $ddl.off("select2:opening.lazyLoad");

    // re-bind lazy-load handler
    $ddl.on("select2:opening.lazyLoad", handleUtilityLazyOpen);
  }

  // Lazy-load handler for any utility dropdown
  function handleUtilityLazyOpen(e) {
    const dropdown = $(this);

    // already loaded -> allow normal open and remove lazy handler
    if (dropdown.data("loaded")) {
      dropdown.off("select2:opening.lazyLoad");
      return;
    }

    // stop open while we load
    e.preventDefault();

    dropdown.prop("disabled", true);
    dropdown.empty().append('<option value="">Loading...</option>');

    const ddlId  = dropdown.attr("id");
    const apiType = API_TYPES[ddlId];
    if (!apiType) {
      dropdown.prop("disabled", false);
      dropdown.empty().append('<option disabled>Invalid configuration</option>');
      dropdown.data("loaded", true);
      dropdown.off("select2:opening.lazyLoad");
      return;
    }

    const geojson = (typeof theGeomData === "string")
      ? JSON.parse(theGeomData)
      : theGeomData;

    const payload = { type: apiType, geojson: geojson };
    const buildingOwnership = $("#buildingOwnership").val() || "GCC";

    $.ajax({
      url: "https://tngis.tnega.org/generic_api/land_stack/intersection_api",
      method: "POST",
      contentType: "application/json; charset=utf-8",
      data: JSON.stringify(payload),
      dataType: "json",
      headers: { "Owner-Department": buildingOwnership },

      success: function (response) {
        dropdown.empty();

        if (!response ||
          response.status !== 200 ||
          !Array.isArray(response.data) ||
          response.data.length === 0) {

          dropdown.append('<option disabled selected>No records found</option>');
        } else {
          dropdown.append('<option value=""> -- Select -- </option>');

          response.data.forEach((item, idx) => {
                let lab = "";
                const ddlId = dropdown.attr("id");

                if (ddlId === "electricalDropdown") {
                    lab = item.sc_no || idx;
                }
                else if (ddlId === "sewerDropdown") {
                    lab = item.sewer_consumer_id || item.connection_no || idx;
                }
                else if (ddlId === "waterDropdown") {
                    lab = item.consumer_id || item.connection_no || idx;
                }
                else {
                    lab = item.sc_no || item.connection_no || idx;
                }

                dropdown.append(
                    `<option value="${escapeHtml(String(lab))}">${escapeHtml(String(lab))}</option>`
                );
            });

        }

        dropdown.prop("disabled", false);
        dropdown.data("loaded", true);

        // IMPORTANT: remove lazy handler BEFORE opening to avoid recursion
        dropdown.off("select2:opening.lazyLoad");

        // auto-open after data is appended
        setTimeout(() => {
          dropdown.select2("open");
        }, 0);
      },

      error: function () {
        dropdown.empty().append('<option disabled>Error loading data</option>');
        dropdown.prop("disabled", false);
        dropdown.data("loaded", true);

        dropdown.off("select2:opening.lazyLoad");

        setTimeout(() => {
          dropdown.select2("open");
        }, 0);
      }
    });
  }

  // Reset all utilities dropdowns (for list view or map click)
  function resetAllUtilitiesFilters() {
    initUtilityDropdown($electricalDropdown);
    initUtilityDropdown($waterDropdown);
    initUtilityDropdown($sewerDropdown);
  }

  // expose reset for map click if needed
  window.resetUtilityDropdowns = resetAllUtilitiesFilters;

  /* ---------------- CHANGE HANDLERS ---------------- */

  // WATER selection (simple details)
  $waterDropdown.on('change', function () {
    if (suppressChange) return;

    const val = $(this).val();
    clearOther('#waterDropdown');

    if (!val) {
      showListView();
      return;
    }

    const safeVal = escapeHtml(String(val));
    const html =
      '<div class="p-1">Water Connection No: ' + safeVal + '</div>' +
      '<div class="p-1">Water Connection: Yes</div> <div class="p-1">Consumer Name: Raja</div></div> <div class="p-1">Charges Amount: 300</div><div class="p-1">Address: 126, north street, Block-1, netteri, Kancheepuram</div>';

    showDetailsView('Water', html);
  });

  // SEWER selection (simple details)
  $sewerDropdown.on('change', function () {
    if (suppressChange) return;

    const val = $(this).val();
    clearOther('#sewerDropdown');

    if (!val) {
      showListView();
      return;
    }

    const safeVal = escapeHtml(String(val));
    const html = '<div class="p-1">Sewer: ' + safeVal + '</div><div class="p-1">Consumer Name: Raja</div></div> <div class="p-1">Address: 126, north street, Block-1, netteri, Kancheepuram</div>';

    showDetailsView('Sewer', html);
  });

  // ELECTRICAL selection (details from consumer_details API)
  $electricalDropdown.on('change', function () {
    if (suppressChange) return;

    const ebConnection_number = $(this).val();
    clearOther('#electricalDropdown');

    if (!ebConnection_number) {
      showListView();
      return;
    }

    // show loading state in details
    showDetailsView('Electrical', '<div class="p-3"></div>');

    const payload = {
      type: 'service_connection',
      connection_number: ebConnection_number
    };

    let buildingOwnership = $("#buildingOwnership").val();
    buildingOwnership = buildingOwnership === '' ? 'GCC' : buildingOwnership;

    $.ajax({
      url: "https://tngis.tnega.org/generic_api/land_stack/consumer_details",
      method: "POST",
      contentType: "application/json; charset=utf-8",
      data: JSON.stringify(payload),
      dataType: "json",
      headers: { "Owner-Department": buildingOwnership },
      beforeSend: function () {
        toggleLoader("active");
        $(".loadingText1").text('');
        $(".loadingText1").text('Utilities Data Loading....');
      },
      success: function (response) {
        const consumer = response && response.data && response.data.consumer_details;
        if (consumer && typeof consumer === 'object') {
          const html = renderConsumerDetails(consumer);
          showDetailsView('Electrical', html);
        } else {
          showDetailsView('Electrical', '<div class="p-3">No consumer details found</div>');
        }
        toggleLoader("inactive");
        $(".loadingText1").text('');
      },
      error: function (jqXHR, textStatus, errorThrown) {
        const msg = 'Error: ' + (errorThrown || textStatus);
        showDetailsView(
          'Electrical',
          '<div class="p-3 text-danger">' + escapeHtml(msg) + '</div>'
        );
        toggleLoader("inactive");
        $(".loadingText1").text('');
      }
    });
  });

  /* ---------------- INITIAL VIEW ---------------- */

  // initialize list view on load
  showListView();

});


  
// Grid initial view -> click a card -> nearby list -> click facility -> redirect
(function () {

    /* ---------------- Helpers ---------------- */

    function renderBreadcrumb(segments = []) {
        const bc = document.getElementById('facility-breadcrumb');
        if (!bc) return;

        bc.innerHTML = '';

        segments.forEach((seg, idx) => {
            const isLast = idx === segments.length - 1;

            const item = document.createElement('span');
            item.className = 'facility-breadcrumb-item' + (isLast ? ' is-active' : '');
            item.setAttribute('data-bc-index', idx);
            item.textContent = seg;
            item.style.cursor = isLast ? 'default' : 'pointer';

            bc.appendChild(item);

            if (!isLast) {
                const sep = document.createElement('span');
                sep.className = 'facility-breadcrumb-separator';
                sep.textContent = '/';
                bc.appendChild(sep);
            }
        });
    }

    function showFacilityTypeGrid(types) {
        if (!document.getElementById('facility-info-container')) return;

        $('#facility-info-container .detail, #facility-info-container .facility-types-grid, #facility-info-container .facility-types-list').remove();

        const gridWrapper = $('<div class="facility-types-grid mt-2"></div>');
        Object.assign(gridWrapper[0].style, {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
            gap: '6px',
            marginTop: '12px'
        });

        types.forEach(t => {
            const displayName = t.layer_display_name === "Revenue Divisional Office"
                ? "District Revenue Officer"
                : t.layer_display_name;
            const imgUrl = (t.display_image_url || '') + (t.display_image_name || '');
            const card = $(`
                <div class="facility-type-card nearby-icon-card rounded"
                     data-layer-id="${t.layer_code}"
                     data-layer-type="${t.type}"
                     data-priority="${t.priority_order}"
                     data-title="${displayName}"
                     style="background:#fff;border:1px solid #eee;border-radius:8px;
                            padding:10px;display:flex;flex-direction:column;
                            align-items:center;justify-content:center;cursor:pointer;
                            text-align:center;min-height:90px;">
                    <img src="${imgUrl}" alt="${displayName}"
                         style="width:34px;height:34px;object-fit:contain;margin-bottom:6px;">
                    <div style="font-size:11px;line-height:1.1;width:100%;overflow-wrap:break-word;">
                        ${displayName}
                    </div>
                </div>
            `);
            gridWrapper.append(card);
        });

        $('#facility-info-container').append(gridWrapper);

        $('#selected-facilities').text('Facility List');
        renderBreadcrumb(['N-Facilities', 'Facility List']);
    }

    function showNearbyFacilitiesList(facilities, selectedTitle, layerType) {
        if (!document.getElementById('facility-info-container')) return;

        $('#facility-info-container .detail, #facility-info-container .nearby-list').remove();
        $('#facility-info-container .facility-types-grid').hide();

        const detailDiv = $('<div class="nearby-list detail mt-2 p-2 border rounded" style="background:#fff;color:#1a3d5b;"></div>');
        const list = $('<ul class="facility-list" style="font-size:0.75rem;list-style:none; padding:0; margin:0;"></ul>');

        $('#selected-facilities').html(`Nearby Facilities For <span style='font-size:10px'>(${selectedTitle})</span`);

        renderBreadcrumb(['N-Facilities', 'Facility List', selectedTitle || 'Details']);

        facilities.forEach((facility, index) => {
            const name = facility.label ? facility.label : '-';
            const distance = facility.distance ? `${facility.distance} ${facility.distance_unit ? facility.distance_unit : ''}` : '-';
            const li = $(`
                <li class="nearby-item d-flex align-items-center"
                    style="padding:8px 6px; border-bottom:1px solid #eee; cursor:pointer;"
                    data-index="${index}">
                    <div style="width:20px;">${index + 1}.</div>
                    <div style="flex:1; padding:0 8px;" class="nearby-name">${name}</div>
                    <div style="padding-right:8px;" class="nearby-distance">${distance}</div>
                    <div>
                        <a class="nearby-directions" href="#" data-lat="${facility.latitude || ''}" data-lon="${facility.longitude || ''}" title="Directions">
                            <i class="fas fa-directions" style="font-size:16px;color:#314ec7"></i>
                        </a>
                    </div>
                </li>
            `);
            li.data('facility', facility);
            list.append(li);
        });

        detailDiv.append(list);
        $('#facility-info-container').append(detailDiv);
        $('#facility-info-container')[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /* ---------------- Main function ---------------- */

    function nearByView() {
        try { clearVertexLabels(); } catch (e) {}
        try { facilitiesMarkerSourceClear(); } catch (e) {}
        $(".error-message").empty().hide();
        try { enableSubPannelView(); } catch (e) {}
        $(".nearbyfacilitiesContainer").empty();

        const old = document.getElementById("facility-info-container");
        if (old) old.remove();

        const rootInsert = document.querySelector(".nearbyfacilitiesContainer")
            || document.querySelector(".info-icons")
            || document.body;

        const JSBContainer = document.createElement("div");
        JSBContainer.id = "facility-info-container";
        Object.assign(JSBContainer.style, {
            background: "#f9f9f9",
            border: "1px solid #ddd",
            marginBottom: "4px",
            padding: "10px 16px 14px 16px",
            borderRadius: "8px",
            overflowY: "auto",
            height: "450px"
        });

        // TITLE AT TOP
        const header = document.createElement("div");
        header.className = "facility-header d-flex justify-content-between align-items-center";
        header.style.marginBottom = '4px';
        header.innerHTML = `<h6 class="m-0" id="selected-facilities">Facility List</h6>`;
        JSBContainer.appendChild(header);

        // BREADCRUMB BELOW TITLE
        const bc = document.createElement('nav');
        bc.id = 'facility-breadcrumb';
        bc.className = 'facility-breadcrumb';
        bc.style.marginBottom = '4px';
        JSBContainer.appendChild(bc);

        try {
            rootInsert.appendChild(JSBContainer);
        } catch (err) {
            document.body.appendChild(JSBContainer);
        }

        fetch("https://tngis.tn.gov.in/apps/mugavari/assets/scripts/layers.json")
            .then(r => r.json())
            .then(data => {
                const layers = Array.isArray(data)
                    ? data.filter(f => f && f.status === "active" && f.type === "assets")
                    : [];
                if (!layers.length) {
                    $(".error-message").text("No data available.").show();
                    return;
                }
                $('#facility-info-container').data('cachedTypes', layers);
                showFacilityTypeGrid(layers);
            })
            .catch(err => {
                $(".error-message").text("Failed to load layer data.").show();
            });
    }

    window.nearByView = nearByView;

    /* -------------- Click handlers -------------- */

    let jSBRequest = null;

    $(document).on('click', '.nearby-icon-card', function (e) {
        e.preventDefault();
        const layerCode = this.getAttribute('data-layer-id') || this.getAttribute('layer_id');
        const priorityOrder = this.getAttribute('data-priority') || this.getAttribute('priority_order');
        let selectedTitle = this.getAttribute('data-title') || this.getAttribute('title') || '';
        const layerType = 'assets';

        const lat = $("#latitude").val();
        const long = $("#longitude").val();

        if (selectedTitle == 'TANGEDCO') selectedTitle = 'TNPDCL';
        if (selectedTitle == 'Revenue Divisional Office') selectedTitle = 'District Revenue Officer';

        const selected_facilities = [{
            layer_code: layerCode,
            priority_order: priorityOrder,
            layer_type: layerType
        }];

        const formatedata = {
            user_id: 7505,
            session_id: 'pm384s2oir7as1e2f43kbevs5f2025042512541904',
            type: 'nearest',
            longitude: long,
            latitude: lat,
            selected_facilities: JSON.stringify(selected_facilities)
        };

        if (jSBRequest && jSBRequest.readyState !== 4) jSBRequest.abort();

        jSBRequest = $.ajax({
            url: 'https://tngis.tn.gov.in/apps/mugavari_api/api/nearest',
            method: 'POST',
            headers: { 'x-app-key': 'en-arukil' },
            data: formatedata,
            success: function (response) {
                if (response && response[0] && response[0].success == 1) {
                    const facilities = response[0].data[layerCode] || [];

                    $('#facility-info-container').data('cachedFacilities', facilities);
                    $('#facility-info-container').data('cachedTitle', selectedTitle);
                    $('#facility-info-container').data('cachedLayerType', layerType);

                    try { facilitiesMarkerSourceClear(); } catch (e) {}
                    try { clearVectorBoundarySourceData(); } catch (e) {}

                    const iconUrls = [
                        'assets/icons/marker1.svg',
                        'assets/icons/marker2.svg',
                        'assets/icons/marker3.svg',
                        'assets/icons/marker4.svg',
                        'assets/icons/marker5.svg',
                    ];
                    facilities.forEach((facility, index) => {
                        try {
                            const feat = new ol.Feature({
                                geometry: new ol.geom.Point(ol.proj.fromLonLat([facility.longitude, facility.latitude])),
                                name: facility.label,
                                object_id: facility.object_id
                            });
                            const iconUrl = iconUrls[index % iconUrls.length];
                            feat.setStyle(new ol.style.Style({
                                image: new ol.style.Icon({ anchor: [0.5, 1], src: iconUrl, scale: 0.02 })
                            }));
                            facilitiesMarkerSource.addFeature(feat);
                        } catch (e) {}
                    });
                    try {
                        map.getView().fit(nearest_feature_layer.getSource().getExtent(), {
                            size: map.getSize(),
                            duration: 800,
                            maxZoom: 10,
                            padding: [10, 0, 10, 0]
                        });
                        nearest_feature_layer.setVisible(true);
                    } catch (e) {}

                    showNearbyFacilitiesList(facilities, selectedTitle, layerType);
                    $(".error-message").empty().hide();

                } else {
                    $(".error-message").empty().text((response && response[0] && response[0].message) || 'No data').show();
                }
            }
        });
    });

    $(document).on('click', '.nearby-item, .nearby-item .nearby-directions', function (e) {
        const $li = $(this).closest('.nearby-item');
        const fac = $li.data('facility');
        if (!fac) return;

        let url = '';
        if (typeof generateLink === 'function') {
            try {
                const coords = [
                    [$("#longitude").val(), $("#latitude").val()],
                    [fac.longitude || fac.lon || '', fac.latitude || fac.lat || '']
                ];
                url = generateLink(coords);
            } catch (e) { url = ''; }
        }
        if (!url) {
            const lat = fac.latitude || fac.lat || '';
            const lon = fac.longitude || fac.lon || '';
            if (lat && lon) url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
        }

        if (url) window.open(url, '_blank');
    });

    $(document).on('click', '#facility-breadcrumb .facility-breadcrumb-item', function (e) {
        if (this.style.cursor === 'default') return;

        const idx = parseInt($(this).attr('data-bc-index'), 10);
        if (isNaN(idx)) return;

        const $container = $('#facility-info-container');

        if (idx === 0) {
            try {
                if (typeof closeSubPannelView === 'function') {
                    closeSubPannelView();
                } else {
                    $('#closeSubPanelBtn, .close-subpanel, .subpanel-close').trigger('click');
                }
            } catch (e) {}
            return;
        }

        if (idx === 1) {
            const cachedTypes = $container.data('cachedTypes');
            if (cachedTypes && Array.isArray(cachedTypes)) {
                showFacilityTypeGrid(cachedTypes);
                $('#facility-info-container .facility-types-grid').show();
                $('#selected-facilities').text('Facility List');
            } else {
                fetch("https://tngis.tn.gov.in/apps/mugavari/assets/scripts/layers.json")
                    .then(r => r.json())
                    .then(data => {
                        const layers = Array.isArray(data)
                            ? data.filter(f => f && f.status === "active" && f.type === "assets")
                            : [];
                        $('#facility-info-container').data('cachedTypes', layers);
                        showFacilityTypeGrid(layers);
                    });
            }
            return;
        }
    });

    window.nearByView = nearByView;

})();

 // IIFE end

function findFeaturesAtLatLon(layerOrNull, lat, lon, options = {}) {
  return new Promise(async (resolve, reject) => {
    try {
      // convert and validate floats
      lat = parseFloat(lat);
      lon = parseFloat(lon);
      if (!isFinite(lat) || !isFinite(lon)) {
        return reject(new Error("Latitude and Longitude must be valid floating-point numbers."));
      }

      const GIS_ID_PROP = options.gisIdProp || 'gis_id';
      const TILE_SIZE = options.tileSize || 512;
      const urlTemplateOpt = options.tileUrlTemplate || null;
      const tryTMS = options.tryTMS === true;
      const debug = options.debug === true;

      // ensure global map
      if (typeof map === "undefined" || !map || typeof map.getView !== 'function') {
        return reject(new Error("Global 'map' (ol.Map) not found. Create map before calling this function."));
      }
      const viewProj = map.getView().getProjection();
      const coord = ol.proj.fromLonLat([lon, lat], viewProj);

      function log(...args) { 
        if (debug) {
            // console.log('[findFeaturesAtLatLon]', ...args); 
        }
    }

      function geomContains(feature, c) {
        try {
          const g = feature.getGeometry && feature.getGeometry();
          if (!g) return false;
          if (typeof g.intersectsCoordinate === 'function') return g.intersectsCoordinate(c);
          const ext = g.getExtent && g.getExtent();
          return ext ? ol.extent.containsCoordinate(ext, c) : false;
        } catch (e) {
          if (debug) console.warn('geomContains error', e);
          return false;
        }
      }

      // If a vector layer is provided and is ol.layer.Vector, scan its features
      if (layerOrNull && layerOrNull instanceof ol.layer.Vector) {
        const src = layerOrNull.getSource && layerOrNull.getSource();
        if (!src || typeof src.getFeatures !== 'function') return resolve([]);
        const feats = src.getFeatures();
        const results = [];
        for (const f of feats) {
          if (geomContains(f, coord)) {
            const props = Object.assign({}, f.getProperties());
            if (props.geometry) delete props.geometry;
            const gid = props[GIS_ID_PROP] || props.gid || props.id || null;
            results.push({ feature: f, props, gid, tile: null });
          }
        }
        return resolve(results);
      }

      // For VectorTile lookup we need a template: from options or from provided VectorTile layer
      let urlTemplate = urlTemplateOpt || null;
      if (!urlTemplate && layerOrNull && layerOrNull instanceof ol.layer.VectorTile) {
        const src = layerOrNull.getSource && layerOrNull.getSource();
        if (src) {
          try {
            if (typeof src.getUrls === 'function') {
              const urls = src.getUrls();
              if (Array.isArray(urls) && urls.length) urlTemplate = urls[0];
            }
            if (!urlTemplate && typeof src.getUrl === 'function') {
              const u = src.getUrl();
              if (u) urlTemplate = u;
            }
            if (!urlTemplate && src.url) urlTemplate = src.url;
          } catch (e) { /* ignore */ }
        }
      }
      if (!urlTemplate) {
        return reject(new Error("tileUrlTemplate required (pass via options.tileUrlTemplate) when not scanning a Vector layer."));
      }

      // tile grid + zoom (no MAX_Z check)
      const tileGrid = ol.tilegrid.createXYZ({ tileSize: TILE_SIZE });
      let z = Math.floor(map.getView().getZoom());
      if (!isFinite(z) || z < 0) z = 0;

      const baseTile = tileGrid.getTileCoordForCoordAndZ(coord, z);
      if (!baseTile) {
        log('No base tile for coord at z', z);
        return resolve([]);
      }

      let [tz, tx, ty] = baseTile;
      // wrap X so global tiles work across dateline
      const worldSize = Math.pow(2, tz);
      tx = ((tx % worldSize) + worldSize) % worldSize;

      // build tiles to try (center + 8 neighbors)
      const tiles = [];
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          tiles.push({ z: tz, x: tx + dx, y: ty + dy });
        }
      }

      const mvt = new ol.format.MVT();

      async function tryFetchTile(tz_, tx_, ty_, useTmsY = false) {
        // if useTmsY true, flip y: tmsY = (2^z - 1) - y
        let yToUse = ty_;
        if (useTmsY) yToUse = (Math.pow(2, tz_) - 1) - ty_;
        // wrap x for this z
        const world = Math.pow(2, tz_);
        const xToUse = ((tx_ % world) + world) % world;
        const url = urlTemplate.replace('{z}', tz_).replace('{x}', xToUse).replace('{y}', yToUse);
        if (debug) log('Fetching tile URL', url, ' (tmsY=', useTmsY, ')');
        let resp;
        try {
          resp = await fetch(url, { method: 'GET' });
        } catch (e) {
          if (debug) console.warn('Fetch failed', url, e);
          throw e;
        }
        if (!resp.ok) {
          if (debug) log('Tile fetch returned', resp.status, url);
          // return null for not-ok
          return null;
        }
        const buffer = await resp.arrayBuffer();
        const tileExtent = tileGrid.getTileCoordExtent([tz_, tx_, ty_]);
        const features = mvt.readFeatures(buffer, {
          extent: tileExtent,
          featureProjection: viewProj
        });
        return features || [];
      }

      const results = [];
      // Try each tile. If none found and tryTMS enabled, try the same tile indices with TMS flipped y.
      for (const t of tiles) {
        try {
          // first try XYZ y
          const feats = await tryFetchTile(t.z, t.x, t.y, false);
          if (feats && feats.length) {
            for (const f of feats) {
              if (geomContains(f, coord)) {
                const props = Object.assign({}, f.getProperties());
                if (props.geometry) delete props.geometry;
                const gid = props[GIS_ID_PROP] || props.gid || props.id || null;
                results.push({ feature: f, props, gid, tile: { z: t.z, x: t.x, y: t.y } });
              }
            }
          }
          // if found, break
          if (results.length) {
            log('Found in XYZ tile', results[0].tile);
            break;
          }

          // if not found and tryTMS, attempt TMS y
          if (tryTMS) {
            const featsTms = await tryFetchTile(t.z, t.x, t.y, true);
            if (featsTms && featsTms.length) {
              for (const f of featsTms) {
                if (geomContains(f, coord)) {
                  const props = Object.assign({}, f.getProperties());
                  if (props.geometry) delete props.geometry;
                  const gid = props[GIS_ID_PROP] || props.gid || props.id || null;
                  // compute tmsY for returned tile so tile info is meaningful to caller
                  const tmsY = (Math.pow(2, t.z) - 1) - t.y;
                  results.push({ feature: f, props, gid, tile: { z: t.z, x: t.x, y: tmsY, tms: true } });
                }
              }
            }
            if (results.length) {
              log('Found in TMS tile', results[0].tile);
              break;
            }
          }
        } catch (e) {
          // if fetch threw (network/CORS), log and continue with next tile
          console.warn('Tile handling error for', t, e);
        }
      }

      if (debug) log('Total matches found:', results.length);
      resolve(results);
    } catch (err) {
      reject(err);
    }
  });
}

// Inject grid CSS once (no breadcrumb styles)
(function injectJSBGridCSS() {
    if (document.getElementById('jsb-grid-styles')) return;
    const style = document.createElement('style');
    style.id = 'jsb-grid-styles';
    style.textContent = `
    .jsb-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        padding: 6px;
    }
    
    .jsb-grid .JSB-icon-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 3px;
        background: #fff;
        border-radius: 8px;
        border: 1px solid #eee;
        min-height: 80px;
        box-shadow: 0 1px 2px rgba(0,0,0,0.03);
        cursor: pointer;
    }
    .jsb-grid .icon-wrapper {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        background: #365fcf;
        display:flex;
        align-items:center;
        justify-content:center;
        margin-bottom:10px;
        box-shadow: inset 0 -6px 12px rgba(0,0,0,0.05);
        overflow:hidden;
    }
    .jsb-grid img {
        width: 28px;
        height: 28px;
        object-fit: contain;
    }
    .fa-icon {
        font-size: 18px;
        color: #fff;
    }
    .jsb-grid .card-title {
        font-size: 10px;
        text-align: center;
        color: #183b5a;
        line-height: 1.2;
        word-break: break-word;
    }
    `;
    document.head.appendChild(style);
})();


// Final JSBIconInfo (breadcrumb removed)
function JSBIconInfo(data, lat, long) {
    clearVertexLabels();
    facilitiesMarkerSourceClear();
    $(".error-message").empty().hide();
    enableSubPannelView();
    $(".boundaryContainer").empty();

    const iconSection = document.querySelector('.info-icons');
    const boundaryParent = document.querySelector('.boundaryContainer');

    // Remove previous container if any
    document.getElementById('JSB-info-container')?.remove();

    const JSBContainer = document.createElement('div');
    JSBContainer.id = 'JSB-info-container';
    JSBContainer.className = 'mt-1 p-3 border rounded position-relative';
    JSBContainer.style.maxHeight = '540px';
    JSBContainer.style.overflowY = 'auto';
    JSBContainer.style.background = '#f9f9f9';
    JSBContainer.style.border = '1px solid #ddd';
    JSBContainer.style.marginBottom = '8px';

    // Panel title (kept)
    const panelTitle = document.createElement('div');
    panelTitle.className = 'd-flex justify-content-between align-items-center';
    panelTitle.innerHTML = `<h6 class="m-0" id="selected-boundary"><i class="fa-solid fa-draw-polygon"></i> Boundary Information For</h6>`;
    JSBContainer.appendChild(panelTitle);

    // Grid container
    const gridContainer = document.createElement('div');
    gridContainer.className = 'jsb-grid';

    // Helper: create icon wrapper. If imageUrl empty or errors => show FA icon
    function createIconWrapper(imageUrl, title) {
        const wrap = document.createElement('div');
        wrap.className = 'icon-wrapper';

        if (imageUrl && imageUrl.trim() !== '') {
            const img = document.createElement('img');
            img.src = imageUrl;
            img.alt = title || '';

            img.onerror = function () {
                // Avoid repeated error handler calls
                img.onerror = null;

                // Remove the broken image from the DOM
                if (img.parentNode) img.parentNode.removeChild(img);

                // Append fallback FA icon if not already present
                if (!wrap.querySelector('.fa-icon')) {
                    const fa = document.createElement('i');
                    fa.className = 'fa-solid fa-layer-group fa-icon';
                    wrap.appendChild(fa);
                }
            };

            // In case image loads successfully later, ensure fallback is not present
            img.onload = function () {
                const existingFa = wrap.querySelector('.fa-icon');
                if (existingFa) existingFa.remove();
            };

            wrap.appendChild(img);
            return wrap;
        }

        // No image provided -> show FA icon immediately
        const fa = document.createElement('i');
        fa.className = 'fa-solid fa-layer-group fa-icon';
        wrap.appendChild(fa);
        return wrap;
    }

    // Fetch layers and build grid cards
    fetch('https://tngis.tn.gov.in/apps/mugavari/assets/scripts/layers.json')
        .then(response => response.json())
        .then(list => {
            let has = false;
            list.forEach(field => {
                if (field.status === 'active' && field.type === 'boundary' && field.layer_code != '1008' && field.layer_code != '1262') {
                    has = true;

                    const card = document.createElement('div');
                    card.className = 'JSB-icon-card';
                    card.setAttribute('layer_id', field.layer_code);
                    card.setAttribute('priority_order', field.priority_order);
                    card.setAttribute('title', field.layer_display_name || '');
                    card.setAttribute('layer_type', field.type);

                    const imageUrl = ((field.display_image_url || '') + (field.display_image_name || '')).trim();
                    const displayName = field.layer_display_name === 'TANGEDCO' ? 'TNPDCL' : (field.layer_display_name || '');

                    // icon (image or FA)
                    const iconWrap = createIconWrapper(imageUrl, displayName);
                    card.appendChild(iconWrap);

                    // title
                    const titleEl = document.createElement('div');
                    titleEl.className = 'card-title';
                    titleEl.textContent = displayName;
                    card.appendChild(titleEl);

                    // Append card (do NOT dispatch artificial click)
                    gridContainer.appendChild(card);
                }
            });

            if (!has) {
                $(".error-message").empty().text('No data available for the selected location.').show();
                return;
            }

            JSBContainer.appendChild(gridContainer);

            // Insert into preferred container (.boundaryContainer) or fallback
            if (boundaryParent) {
                boundaryParent.appendChild(JSBContainer);
                JSBContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (iconSection) {
                iconSection.insertAdjacentElement('afterend', JSBContainer);
            } else {
                document.body.appendChild(JSBContainer);
                JSBContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        })
        .catch(err => {
            console.error('Error fetching layers.json', err);
            $(".error-message").empty().text('Failed to load boundaries data.').show();
        });
}


// ---- Config / constants ----
const bmModal = document.getElementById("bmModal");
const closeBmModal = document.getElementById("closeBmModal");

// store coords & id of the currently opened bookmark
let currentBookmarkLat = null;
let currentBookmarkLng = null;
let currentBookmarkId = null;

// which section this bookmark belongs to (taken from data-section of clicked button)
let lastBookmarkSection = null;

/* Small helper to safely read values */
function safe(val, fallback = "-") {
  if (val === null || val === undefined || val === "") return fallback;
  return String(val);
}

/* ---- LocalStorage helpers ---- */
function getBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSingleBookmark(bm, localList) {

  // update only this bookmark in localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(localList));

  // send only this bookmark to DB
  saveBookmarkToDB([bm]);
}


async function saveBookmarkToDB(bookmarkList) {
    const url = "https://tngis.tnega.org/generic_api/land_stack/saveBookmarkedLand";

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookmarks: bookmarkList })
        });

        let result;

        // Invalid JSON / Empty response
        try {
            result = await response.json();
        } catch (err) {
            Swal.fire("Info", "External API connected but returned invalid response", "info");
            return null;
        }

        // SUCCESS
        if (response.ok && result?.data?.status === "SUCCESS") {
            Swal.fire("Success", "Bookmark saved successfully!", "success");
            renderBookmarksDropdown();
            return result;
        }

        // Backend returned controlled error
        Swal.fire(
            "Info",
            result?.message || "External API connected but throwing an error",
            "info"
        );
        return null;

    } catch (error) {

        // Network / DNS / Server unreachable
        if (
            error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError")
        ) {
            Swal.fire("Info", "Unable to reach the server. Please check your network.", "info");
            return null;
        }

        // Unknown error
        Swal.fire("Error", "Unexpected error: " + error.message, "error");
        return null;
    }
}




/* Get the bookmark object from localStorage by id */
function getCurrentBookmark() {
  if (!currentBookmarkId) return null;
  try {
    const all = getBookmarks();
    return all.find((b) => b.id === currentBookmarkId) || null;
  } catch (err) {
    console.error("Error reading bookmarks from localStorage", err);
    return null;
  }
}

/* Update button & list state based on current lat/long */
function updateBookmarkButtonState() {
  const lat = $("#latitude").val() || "";
  const long = $("#longitude").val() || "";
  const bookmarks = getBookmarks().filter((bm) => bm.userId === CURRENT_USER_ID);

  const bm = bookmarks.find(
    (b) => String(b.lat) === String(lat) && String(b.long) === String(long)
  );

  // Toggle button color/state
  document.querySelectorAll(".btn-icon-bookmark").forEach((btn) => {
    btn.classList.remove("bookmarked");

    if (!bm) return;

    const section = (btn.dataset.section || "").toLowerCase().trim();

    if (section === "land info" && bm.landDetails) {
      btn.classList.add("bookmarked");
    }
    if (section === "property tax info" && bm.propertyTax) {
      btn.classList.add("bookmarked");
    }
    if (
      (section === "utilities info" || section === "utility info") &&
      bm.utilities
    ) {
      btn.classList.add("bookmarked");
    }
  });

  // Highlight matching card in bookmark list
  $("#bookmarkItems .bookmark-card").each(function () {
    const $card = $(this);
    const clat = $card.data("lat");
    const clong = $card.data("long");
    if (String(clat) === String(lat) && String(clong) === String(long)) {
      $card.addClass("bm-current");
    } else {
      $card.removeClass("bm-current");
    }
  });
}

/* Icon helper for Selected Sections */
function getSectionIcon(label) {
  const l = (label || "").toLowerCase();
  if (l.includes("property")) return "fa-file-invoice";
  if (l.includes("utility")) return "fa-plug";
  if (l.includes("tax")) return "fa-file-invoice-dollar";
  return "fa-file-lines";
}

/* Simple bookmark view (NO accordion):
   - Basic land details (if available)
   - Selected sections list
*/
async function loadAccordion(lat,lon) {
  const container = document.getElementById("bmAccordion");
  container.innerHTML = "";

  const bookmark = getCurrentBookmark();
  if (!bookmark) {
    container.innerHTML = `<p class="p-2">No bookmark data found.</p>`;
    return;
  }

  // --------------------------------------------------------------------
  // 1️⃣ Fetch land details from API based on lat/lon
  // --------------------------------------------------------------------
  let landDetails = null;

  if (typeof lat !== "undefined" && typeof lon !== "undefined") {
    landDetails = await getSelectedLandDetails(lat, lon);
  }

  // --------------------------------------------------------------------
  // 2️⃣ If bookmark already stored landDetails, override API result
  // --------------------------------------------------------------------
  if (bookmark.landDetails) {
    try {
      landDetails =
        typeof bookmark.landDetails === "string"
          ? JSON.parse(bookmark.landDetails)
          : bookmark.landDetails;
    } catch (err) {
      console.error("Error parsing landDetails", err);
    }
  }

  if (!landDetails) {
    container.innerHTML = `<p class="p-2 mb-0">No details to display.</p>`;
    return;
  }

  let html = "";

  // --------------------------------------------------------------------
  // 3️⃣ Prepare LAND DETAILS BLOCK
  // --------------------------------------------------------------------
  const d = landDetails;

  const districtEn = safe(d.district_name);
  const districtTa = safe(d.district_tamil_name);

  const talukEn = safe(d.taluk_name);
  const talukTa = safe(d.taluk_tamil_name);

  const villageEn = safe(d.village_name);
  const villageTa = safe(d.village_tamil_name);

  const surveyNo = safe(d.survey_number);
  const subDiv = safe(d.sub_division);

  const revenueTownName = safe(d.revenue_town_name);
  const revenueTownTamilName = safe(d.revenue_town_tamil_name);
  const revenueWardName = safe(d.revenue_ward_name);
  const revenueWardTamilName = safe(d.revenue_ward_tamil_name);
  const revenueBlockName = safe(d.revenue_block_name);
  const revenueBlockTamilName = safe(d.revenue_block_tamil_name);

  const areaType = safe(d.rural_urban);

  let ruralDisplay = areaType === "rural" ? "display:block" : "display:none";
  let urbanDisplay = areaType === "urban" ? "display:block" : "display:none";

  html += `
    <div class="bm-info-box bm-land-block mb-1">
      <div class="d-flex justify-content-between align-items-center mb-1">
        <h6 class="mb-0">
          <i class="fa-solid fa-map-location-dot me-1"></i>
          Land Details
        </h6>
        <i class="fa fa-eye js-landview" title="View Land"></i>
      </div>

      <div class="survey-card">
        <div class="survey-row survey-row-top">
          <div class="field-box">
            <div class="field-label">DISTRICT</div>
            <div class="field-value-en">${districtEn}</div>
            <div class="field-value-ta">${districtTa}</div>
          </div>

          <div class="field-box">
            <div class="field-label">TALUK</div>
            <div class="field-value-en">${talukEn}</div>
            <div class="field-value-ta">${talukTa}</div>
          </div>
        </div>

        <div class="survey-row" style="${ruralDisplay}">
          <div class="town-box">
            <span class="field-label">Village:</span>
            <span class="town-value">${villageEn}</span>
            <span class="field-value-ta">${villageTa}</span>
          </div>
        </div>

        <div class="survey-row" style="${urbanDisplay}">
          <div class="town-box">
            <span class="field-label">Town:</span>
            <span class="town-value">${revenueTownName} ${revenueTownTamilName}</span>
            <span class="field-label">/ R.Ward:</span>
            <span class="town-value">${revenueWardName} ${revenueWardTamilName}</span>
            <span class="field-label">/ R.Block:</span>
            <span class="town-value">${revenueBlockName} ${revenueBlockTamilName}</span>
          </div>
        </div>

        <div class="survey-row survey-row-bottom">
          <div class="bottom-item">
            <span class="icon-hash"></span>
            <span class="bottom-label">Survey No:</span>
            <span class="bottom-value strong">${surveyNo}</span>
          </div>

          <div class="bottom-item">
            <span class="icon-sd"></span>
            <span class="bottom-label">Sub Division:</span>
            <span class="bottom-value strong">${subDiv}</span>
          </div>
        </div>

      </div>
    </div>
  `;

  // --------------------------------------------------------------------
  // 4️⃣ SELECTED SECTIONS BLOCK
  // --------------------------------------------------------------------
  let hasSections = false;

  if (Array.isArray(bookmark.section) && bookmark.section.length > 0) {

    const sectionObj = typeof bookmark.section[0] === "object" ? bookmark.section[0] : {};
    const sectionKeys = Object.keys(sectionObj).filter(
      (label) => !label.toLowerCase().includes("land")
    );

    if (sectionKeys.length) {
      hasSections = true;

      const itemsHtml = sectionKeys
        .map((label) => {
          const text = safe(label);
          const iconClass = getSectionIcon(text);
          return `
            <div class="bm-saved-item js-section-view" data-section="${text}">
              <span class="bm-saved-icon">
                <i class="fa-solid ${iconClass}"></i>
              </span>
              <span class="bm-saved-label">${text}</span>
              <span class="bm-saved-eye">
                <i class="fa-regular fa-eye"></i>
              </span>
            </div>
          `;
        })
        .join("");

      html += `
        <div class="bm-info-box bm-section-block">
          <h6 class="mb-2">
            <i class="fa-solid fa-list me-1"></i>
            Bookmarked Items
          </h6>
          <div class="bm-section-list">
            ${itemsHtml}
          </div>
        </div>
      `;
    }
  }

  if (!hasSections && !landDetails) {
    html = `<p class="p-2 mb-0">No details to display.</p>`;
  }

  container.innerHTML = html;
}

function getSelectedLandDetails(lat, lon) {
  return new Promise((resolve) => {

    if (currentRequest != null) {
      currentRequest.abort();
    }

    currentRequest = $.ajax({
      url: `https://tngis.tnega.org/api-gateway/public/api/tngis/land-details`,
      method: "POST",
      headers: { "X-APP-NAME": "demo" },
      data: { latitude: lat, longitude: lon, up: "" },

      success: function (response) {
        if (response.success == 1) {
          resolve(response.data);
        } else {
          resolve(defaultEmptyLandDetails());
        }
      },

      error: function () {
        resolve(defaultEmptyLandDetails());
      }
    });

  });
}

//  Default empty structure
function defaultEmptyLandDetails() {
  return {
    district_code: "",
    taluk_code: "",
    village_code: "",
    survey_number: "",
    sub_division: "",
    is_fmb: 1,
    ulpin: "",
    rural_urban: "",
    district_name: "",
    district_tamil_name: "",
    taluk_name: "",
    taluk_tamil_name: "",
    lgd_village_code: "",
    lgd_district_code: "",
    lgd_taluk_code: "",
    village_name: "",
    village_tamil_name: "",
    admin_type: "",
    centroid: "",
    geojson_geom: "",
    revenue_town_name: "",
    revenue_town_tamil_name: "",
    revenue_ward_name: "",
    revenue_ward_tamil_name: "",
    revenue_block_name: "",
    revenue_block_tamil_name: ""
  };
}


/* Eye click -> go to saved bookmark location (land) */
$(document).on("click", ".js-landview", function () {
  if (currentBookmarkLat != null && currentBookmarkLng != null) {
    const bookmark = getCurrentBookmark();
    markerSource.clear();

    const coord = ol.proj.fromLonLat([currentBookmarkLng, currentBookmarkLat]);
    const markerFeature = new ol.Feature({
      geometry: new ol.geom.Point(coord),
    });
    markerSource.addFeature(markerFeature);
    landDetailsShow(bookmark.lat, bookmark.long);
  }
  $("#closeBmModal").trigger("click");
  $("#parcelPopup").show();
  $("#panelHandleleft").show();
});

/* Saved Items click -> open live view by section label */
$(document).on("click", ".js-section-view", function () {
  const label = ($(this).data("section") || "").toLowerCase().trim();

  // property tax
  if (label.includes("property")) {
    const bookmark = getCurrentBookmark();
    let landDetaildata = {
            data: {
                geojson_geom: bookmark.landDetails.geojson_geom
            }
        };

    landDetailsShow(bookmark.lat, bookmark.long);
    propertyTaxInfo(landDetaildata);
    $("#parcelPopup").show();
    $("#panelHandleleft").show();
    setTimeout(() => {
        document.querySelector('.action-item[data-panel="properties"]').click();
    }, 1000);
    $("#closeBmModal").trigger("click");
    return;
  }

  // utilities
  if (label.includes("utility")) {
    const bookmark = getCurrentBookmark();
    let landDetaildata = {
            data: {
                geojson_geom: bookmark.landDetails.geojson_geom
            }
        };

    landDetailsShow(bookmark.lat, bookmark.long);
    propertyTaxInfo(landDetaildata);
    $("#parcelPopup").show();
    $("#panelHandleleft").show();
    setTimeout(() => {
        document.querySelector('.action-item[data-panel="properties"]').click();
        const tab = document.querySelector('#tab-utilities');
        const tabObj = new bootstrap.Tab(tab);
        tabObj.show();

    }, 1000);
    $("#closeBmModal").trigger("click");
    return;
  }
});

/**
 * Add or update bookmark
 * If same (lat, long) exists -> update that record (merge sections)
 */
function addBookmark({ userId, name, description, section }) {
  let localList = getBookmarks(); // read cached bookmarks

  const lat = $("#latitude").val() || "";
  const long = $("#longitude").val() || "";
  const uid = userId || CURRENT_USER_ID;

  const sectionRaw = (section || lastBookmarkSection || "").toLowerCase().trim();

  // Find existing bookmark with same user + lat + long
  let bm = localList.find(
    (b) =>
      b.userId === uid &&
      String(b.lat) === String(lat) &&
      String(b.long) === String(long)
  );

  if (!bm) {
    // Create new bookmark
    bm = {
      id: "bm_" + Date.now(),
      userId: uid,
      name,
      description,
      createdAt: new Date().toISOString(),
      lat,
      long,
      propertyTax: null,
      utilities: null,
      section: []
    };
    localList.push(bm); // only push into local cache
  } else {
    // Update name/description
    if (name) bm.name = name;
    if (description) bm.description = description;
  }

  // Section-specific data
  if (sectionRaw === "property tax info") {
    if (typeof window.currentPropertyTax !== "undefined") {
      bm.propertyTax = window.currentPropertyTax;
    }
  } else if (sectionRaw === "utilities info" || sectionRaw === "utility info") {
    if (typeof window.currentUtilities !== "undefined") {
      bm.utilities = window.currentUtilities;
    }
  }

  // Track sections
  const originalLabel = section || lastBookmarkSection;
  if (originalLabel) {
    if (!Array.isArray(bm.section)) bm.section = [];
    if (!bm.section.length || typeof bm.section[0] !== "object") {
      bm.section[0] = {};
    }

    const sectionObj = bm.section[0];
    if (!sectionObj[originalLabel]) {
      sectionObj[originalLabel] = originalLabel;
    }
  }

  // ---- SAVE ONLY THIS ONE BOOKMARK ----
  saveSingleBookmark(bm, localList);
}


/* Delete bookmark */

async function deleteBookmark(id) {
  try {
    const response = await fetch(
      "https://tngis.tnega.org/generic_api/land_stack/deleteSavedBookmark",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: id,
          updated_by: CURRENT_USER_ID
        })
      }
    );

    const result = await response.json();

    if (response.ok && result.status === 200) {

      // --- REMOVE FROM LOCAL STORAGE ---
      let all = getBookmarks();
      all = all.filter((bm) => bm.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));

      Swal.fire({
        title: "Deleted!",
        text: "Bookmark deleted successfully.",
        icon: "success",
        confirmButtonText: "OK"
      });

      // Refresh bookmark list
      renderBookmarksDropdown();
      updateBookmarkButtonState();

    } else {
      Swal.fire("Failed", result.message || "Unable to delete bookmark.", "error");
    }

  } catch (error) {
    Swal.fire("Error", "Something went wrong while deleting bookmark.", "error");
    console.error("Error deleting bookmark:", error);
  }
}





/* ---- Render bookmark list ---- */
function renderBookmarksDropdown() {
  const $container = $("#bookmarkItems");
  $container.empty();

  const currentLat = $("#latitude").val() || "";
  const currentLong = $("#longitude").val() || "";

  fetchBookmarksFromDB(CURRENT_USER_ID)
    .done((response) => {
      if (response.status !== 200) {
        Swal.fire("Info", response.message, "info");
        $container.append(`<div class="p-2 text-muted small">No bookmarks found.</div>`);
        return;
      }

      const bookmarks = response.data || [];

      // --- KEEP localStorage in sync with DB ---
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));

      if (!bookmarks.length) {
        $container.append(`<div class="p-2 text-muted small">No bookmarks saved.</div>`);
        updateBookmarkButtonState();
        return;
      }

      bookmarks.forEach((bm) => {
        const isCurrent =
          String(bm.lat) === String(currentLat) &&
          String(bm.long) === String(currentLong);

        $container.append(`
          <div class="bookmark-card ${isCurrent ? "bm-current" : ""}" 
               data-id="${bm.id}"
               data-lat="${bm.lat}"
               data-long="${bm.long}">
            <div class="bm-icon"><i class="fa-solid fa-bookmark"></i></div>
            <div class="bm-info">
              <a href="#" class="bm-title js-bookmark-goto">${safe(bm.name)}</a>
              <div class="bm-coords">${bm.lat}, ${bm.long}</div>
              ${
                bm.description
                  ? `<div class="bm-desc text-muted">${safe(bm.description)}</div>`
                  : ""
              }
            </div>
            <div class="bm-actions">
              <button class="bm-edit" type="button" title="Edit bookmark name">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="bm-delete" type="button" title="Delete bookmark">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>
        `);
      });

      updateBookmarkButtonState();
    })
    .fail((xhr) => {
      Swal.fire("Error", "Unable to fetch bookmarks from server", "error");
      console.error(xhr.responseText);
    });
}


function fetchBookmarksFromDB(userId) {
  return $.ajax({
    url: "https://tngis.tnega.org/generic_api/land_stack/getSavedBookmarkList",
    type: "POST",
    data: JSON.stringify({ userId: userId }),
    contentType: "application/json",
  });
}


/* ---- Save new bookmark (from popover) ---- */
$(document).on("click", "#bm2Save", function () {
  const name = $("#bm2Name").val().trim();
  const description = $("#bm2Desc").val().trim();

  if (!name) {
    alert("Please enter a name for the bookmark.");
    return;
  }

  addBookmark({
    userId: CURRENT_USER_ID,
    name,
    description,
    section: lastBookmarkSection,
  });

  $("#bm2Name").val("");
  $("#bm2Desc").val("");
  $("#bookmarkPanel").hide();

  renderBookmarksDropdown();

  const pop = document.getElementById("bm2Popover");
  const overlay = document.getElementById("bm2Overlay");
  pop.classList.remove("bm2-active");
  overlay.classList.remove("bm2-active");
});

/* ---- Edit bookmark name ---- */
$(document).on("click", ".bm-edit", function (e) {
  e.stopPropagation();

  const id = $(this).closest(".bookmark-card").data("id");
  if (!id) return;

  const all = getBookmarks();
  const idx = all.findIndex((bm) => bm.id === id);
  if (idx === -1) return;

  const oldName = all[idx].name || "";
  const newName = window.prompt("Edit bookmark name:", oldName);

  if (newName === null) return; // Cancelled

  const trimmed = newName.trim();
  if (!trimmed) {
    Swal.fire({
      icon: "warning",
      title: "Invalid Name",
      text: "Bookmark name cannot be empty."
    });
    return;
  }

  // LOCAL UPDATE
  all[idx].name = trimmed;

  if (currentBookmarkId && currentBookmarkId === String(id)) {
    $("#bmTitle").text(trimmed);
  }

  // -------------------------
  // 👉 API CALL FOR BOOKMARK UPDATE
  // -------------------------
  $.ajax({
    url: "https://tngis.tnega.org/generic_api/land_stack/editBookmarkName",
    method: "POST",
    contentType: "application/json",
    data: JSON.stringify({
      bookmarks: {
        id: id,
        name: trimmed,
        updatedBy: CURRENT_USER_ID || "1"
      }
    }),
    success: function (res) {
      console.log("Bookmark updated:", res);

      renderBookmarksDropdown();

      if (res.status !== 200) {
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: res.message
        });
        return;
      }

      // ✅ SWEETALERT SUCCESS POPUP
      Swal.fire({
        icon: "success",
        title: "Success!",
        text: "Bookmark name updated successfully",
        showConfirmButton: false
      });
    },
    error: function (xhr, status, err) {

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Error updating bookmark. Try again."
      });
    }
  });
});



/* ---- Delete bookmark ---- */
$(document).on("click", ".bm-delete", function (e) {
  e.stopPropagation();

  const id = $(this).closest(".bookmark-card").data("id");
    Swal.fire({
        title: "Are you sure?",
        text: "Do you really want to delete this item?",
        icon: "warning",
        width: "430px",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",
    }).then((result) => {
        if (result.isConfirmed) {
            deleteBookmark(id);
            
            if (currentBookmarkId && currentBookmarkId === String(id)) {
                $("#closeBmModal").trigger("click");
            }
        } else {
            
        }
    });

  
  
});

/* CLICK Bookmark Card (open modal) */
document.addEventListener("click", function (e) {
  if (e.target.closest(".bm-delete") || e.target.closest(".bm-edit")) return;

  const card = e.target.closest(".bookmark-card");
  if (!card) return;

  currentBookmarkId = card.dataset.id || null;

  document.getElementById("bmTitle").innerText =
    card.querySelector(".bm-title")?.innerText || "Bookmark";

  const coordText = card.querySelector(".bm-coords")?.innerText || "";
  document.getElementById("bmCoords").innerText = coordText;

  currentBookmarkLat = parseFloat(card.dataset.lat || "");
  currentBookmarkLng = parseFloat(card.dataset.long || "");

  loadAccordion(currentBookmarkLat,currentBookmarkLng); // now simple summary view
  bmModal.style.display = "flex";
});

/* Close Modal */
closeBmModal.addEventListener("click", () => {
  bmModal.style.display = "none";
  currentBookmarkId = null;
});

$(document).ready(function () {
  renderBookmarksDropdown();
  updateBookmarkButtonState();

  $(document).on("change", "#latitude, #longitude", updateBookmarkButtonState);
});

/* Popover / Bookmark icon click handling */
document.addEventListener("DOMContentLoaded", () => {
  const triggerButtons = document.querySelectorAll(".btn-icon-bookmark");
  const pop = document.getElementById("bm2Popover");
  const overlay = document.getElementById("bm2Overlay");
  const closeBtn = document.getElementById("bm2Close");
  const cancelBtn = document.getElementById("bm2Cancel");

  let currentAnchor = null;

  function positionPopover() {
    if (!currentAnchor) return;

    const btnRect = currentAnchor.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();

    const topPos = window.scrollY + btnRect.top - popRect.height - 8;
    const leftPos =
      window.scrollX + btnRect.left + (btnRect.width - popRect.width) / 2;

    pop.style.top = `${topPos}px`;
    pop.style.left = `${leftPos}px`;
  }

  function openPopoverFor(btn) {
    currentAnchor = btn;

    lastBookmarkSection = btn.dataset.section || null;

    const bmNameInput = document.getElementById("bm2Name");
    if (bmNameInput) {
      const label =
        btn.dataset.section ||
        btn.dataset.propertytax ||
        btn.getAttribute("title") ||
        "";
      if (label) bmNameInput.value = label;
    }

    pop.classList.add("bm2-active");
    overlay.classList.add("bm2-active");

    requestAnimationFrame(positionPopover);
  }

  function closePopover() {
    pop.classList.remove("bm2-active");
    overlay.classList.remove("bm2-active");
    currentAnchor = null;
  }

  triggerButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();

      const section = btn.dataset.section || null;
      lastBookmarkSection = section;

      const lat = $("#latitude").val() || "";
      const long = $("#longitude").val() || "";

      const bookmarks = getBookmarks().filter(
        (bm) => bm.userId === CURRENT_USER_ID
      );
      const existing = bookmarks.find(
        (b) => String(b.lat) === String(lat) && String(b.long) === String(long)
      );

      if (existing) {
        currentBookmarkId = existing.id;

        addBookmark({
          userId: CURRENT_USER_ID,
          name: null,
          description: null,
          section: section,
        });

        renderBookmarksDropdown();
        updateBookmarkButtonState();
        return;
      }

      if (pop.classList.contains("bm2-active") && currentAnchor === btn) {
        closePopover();
      } else {
        openPopoverFor(btn);
      }
    });
  });

  closeBtn.addEventListener("click", closePopover);
  cancelBtn.addEventListener("click", closePopover);
  overlay.addEventListener("click", closePopover);

  window.addEventListener("scroll", positionPopover);
  window.addEventListener("resize", positionPopover);
});

$("#exportPassbookBtn1").on("click", function(){
    Swal.fire({
        title: "Success!",
        text: "Land Pass Book Generation Initiated!",
        icon: "success",
        confirmButtonText: "OK",
        width: '430px',
    });
})

// OPEN DISCLAIMER MODAL
document.querySelectorAll('.disclaimer-link').forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = document.getElementById('disclaimerModal');
        modal.style.display = 'flex';
    });
});

// CLOSE ICON
document.getElementById('closeDisclaimer').addEventListener('click', () => {
    const modalBox = document.querySelector('.disclaimer-modal');
    modalBox.style.animation = "slideDown 0.3s ease forwards";

    setTimeout(() => {
        document.getElementById('disclaimerModal').style.display = 'none';
        modalBox.style.animation = "slideUp 0.35s ease-out forwards";
    }, 280);
});

// CLICK OUTSIDE TO CLOSE
document.getElementById('disclaimerModal').addEventListener('click', (e) => {
    if (e.target.id === 'disclaimerModal') {
        document.getElementById('closeDisclaimer').click();
    }
});