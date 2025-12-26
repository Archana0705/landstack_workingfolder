
// <!-- tour -->

    
      document.getElementById("closeParcel").addEventListener("click", () => {
        document.getElementById("parcelPopup").style.display = "none";
      });
    
    // <!-- land parcel icon animate -->
    
      const parcelPanel = document.querySelector(".parcel-actions");

      // function animateParcelItems() {
      //   const items = parcelPanel.querySelectorAll(".action-item");
      //   items.forEach((item, index) => {
      //     setTimeout(() => {
      //       item.classList.add("show");
      //     }, index * 200); // 0.2s delay per item
      //   });
      // } 

      

    
    // <!-- land parcel icon animate -->
  


    
      AOS.init({ duration: 600, once: true });
      
      // === MAP INITIALIZATION ===
      // const map = new ol.Map({
      //   target: 'map',
      //   layers: [new ol.layer.Tile({ source: new ol.source.OSM() })],
      //   view: new ol.View({
      //     center: ol.proj.fromLonLat([78.0, 11.0]),
      //     zoom: 7,
      //     minZoom: 6,
      //     maxZoom: 18,
      //   }),
      //   controls: ol.control.defaults.defaults({ attribution: false }),
      // });
      
      // === VECTOR LAYER FOR MARKERS ===
      // const vectorSource = new ol.source.Vector();
      // const vectorLayer = new ol.layer.Vector({ source: vectorSource });
      // map.addLayer(vectorLayer);
      
      // function addMarker(lon, lat) {
      //   vectorSource.clear();
      //   const feature = new ol.Feature({
      //     geometry: new ol.geom.Point(ol.proj.fromLonLat([lon, lat])),
      //   });
      //   const style = new ol.style.Style({
      //     image: new ol.style.Icon({
      //       src: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/geo-fill.svg',
      //       scale: 1.6,
      //     }),
      //   });
      //   feature.setStyle(style);
      //   vectorSource.addFeature(feature);
      // }
      
      // === LAT/LON DISPLAY ===
      function showPulse() {
        $('#pulseMarker').fadeIn(200);
      }
      showPulse();
      
      map.on('pointermove', function (evt) {
        const coord = ol.proj.toLonLat(evt.coordinate);
        $('#latlon').text(`Lat: ${coord[1].toFixed(6)}, Lon: ${coord[0].toFixed(6)}`);
      });
      
      // === CLICK ON MAP TO SHOW PARCEL POPUP ===
      // map.on('singleclick', function (evt) {
      //   const lonlat = ol.proj.toLonLat(evt.coordinate);
      //   const lon = lonlat[0].toFixed(6);
      //   const lat = lonlat[1].toFixed(6);
      //   addMarker(lon, lat);
      //   $('#parcelPopup')
      //     .css({ left: evt.pixel[0] + 40 + 'px', top: evt.pixel[1] - 60 + 'px' })
      //     .show();
      //   $('#popupCoords').text(`${lat}, ${lon}`);
      // });
      
      // Replace any previous singleclick handlers with this one.
      map.on('singleclick', function (evt) {

        // animateParcelItems();

        // coords
        const lonlat = ol.proj.toLonLat(evt.coordinate);
        const lon = Number(lonlat[0]).toFixed(6);
        const lat = Number(lonlat[1]).toFixed(6);
      
        // common content (you can expand this HTML as required)
        const infoHtml = `
          <div class="parcel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
              <div><strong>Land Parcel Information</strong><div style="font-size:12px;opacity:.8">${lat}, ${lon}</div></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div><strong>District</strong><div class="small text-muted">Namakkal</div></div>
              <div><strong>Taluk</strong><div class="small text-muted">Rasipuram</div></div>
              <div><strong>Village</strong><div class="small text-muted">Kattanchampatty</div></div>
              <div><strong>Survey No</strong><div class="small text-muted">92 / 2B</div></div>
            </div>
            <hr>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-primary">Patta</button>
              <button class="btn btn-sm btn-outline-primary">FMB</button>
              <button class="btn btn-sm btn-outline-primary">Crop</button>
            </div>
          </div>
        `;
      
        // marker
        // addMarker(lon, lat);
      
        // mobile vs desktop breakpoint
        const isMobile = window.innerWidth <= 991;
      
        // first, hide both to guarantee no dual UI
        // hide desktop popup
        $('#parcelPopup').hide();
        // hide offcanvas if someone left it open
        try {
          const ocEl = document.getElementById('offcanvasParcel');
          const ocInstance = bootstrap.Offcanvas.getInstance(ocEl);
          if (ocInstance) ocInstance.hide();
          // also remove show class just in case
          ocEl.classList.remove('show');
        } catch (e) { /* ignore if not present */ }
      
        if (isMobile) {
          // ---------- MOBILE: show bottom offcanvas only ----------
          // inject content into offcanvas body (match your mobile container id)
         
          // show offcanvas
          const ocEl = document.getElementById('offcanvasParcel');
          if (ocEl) {
      
      
       
          }
      
        } else {
          // ---------- DESKTOP: show popup only ----------
          // position and show #parcelPopup (desktop)
          const popup = document.getElementById('parcelPopup');
          if (popup) {
           
          }
        }
      });
      
      
      
      $('#closeParcel').on('click', function () {
        $('#parcelPopup').hide();
        vectorSource.clear();
      });
      
      // === TOOLBAR ACTIONS ===
      $('#zoomIn').on('click', function () {
        const view = map.getView();
        view.setZoom(view.getZoom() + 1);
      });
      $('#zoomOut').on('click', function () {
        const view = map.getView();
        view.setZoom(view.getZoom() - 1);
      });
      $('#btnLocate').on('click', function () {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            function (pos) {
              const lon = pos.coords.longitude;
              const lat = pos.coords.latitude;
              map.getView().animate({ center: ol.proj.fromLonLat([lon, lat]), zoom: 14 });
              // addMarker(lon, lat);
              $('#parcelPopup').css({ left: '60px', top: '140px' }).show();
              
              $('#popupCoords').text(`${lat.toFixed(6)}, ${lon.toFixed(6)}`);
              $('#pulseMarker').show();
            },
            function (err) {
              alert('Unable to get location: ' + err.message);
            }
          );
        } else alert('Geolocation not supported');
      });
      
      $('.basemap').on('click', function () {
        $('.basemap').removeClass('active');
        $(this).addClass('active');
        const val = $(this).data('value');
        map
          .getLayers()
          .getArray()[0]
          .setSource(
            val === 'Satellite'
              ? new ol.source.XYZ({ url: 'https://{a-c}.tile.openstreetmap.org/{z}/{x}/{y}.png' })
              : new ol.source.OSM()
          );
      });
      
      $('.layer-toggle').on('change', function () {
        const val = $(this).val();
        alert(`Layer ${val} turned ${$(this).is(':checked') ? 'ON' : 'OFF'} (mock)`);
      });
      
      $('#applyFilter').on('click', function () {
        const q = $('#searchParcel').val().trim();
        if (!q) return alert('Please enter a search term');
        alert('Searching for: ' + q + ' (mock)');
      });
      $('#clearFilter').on('click', function () {
        $('#searchParcel').val('');
      });
      
      $('#screenshot').on('click', function () {
        alert('Screenshot: Use browser devtools or implement map export (mock)');
      });
      $('#helpBtn').on('click', function () {
        const help = `How to use:\n- Click map to identify a parcel.\n- Use Layers panel to toggle data.\n- Use Locate to animate to your position.`;
        alert(help);
      });
      
      // === COLLAPSIBLE + DRAGGABLE LAYERS PANEL ===
      const panel = document.getElementById('layersPanel');
      const handle = document.getElementById('panelHandle');
      let isCollapsed = false;
      let isDragging = false;
      let startX, startY;
      
      handle.addEventListener('click', () => {
        if (isDragging) return;
        const rect = panel.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const handleVisibleWidth = 10;
        const safetyOffset = 8;
        if (!isCollapsed) {
          const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
          panel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          panel.style.transform = `translateX(${slideDistance}px)`;
          handle.querySelector('i').style.transform = 'rotate(180deg)';
        } else {
          panel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          panel.style.transform = 'translateX(0)';
          handle.querySelector('i').style.transform = 'rotate(0deg)';
        }
        isCollapsed = !isCollapsed;
      });
      
      // Drag logic
      panel.addEventListener('mousedown', (e) => {
        if (e.target.closest('.panel-handle')) return;
        // isDragging = true;
        panel.classList.add('dragging');
        const rect = panel.getBoundingClientRect();
        startX = e.clientX - rect.left;
        startY = e.clientY - rect.top;
      });
      
      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const x = e.clientX - startX;
        const y = e.clientY - startY;
        panel.style.transform = 'none';
        panel.style.left = x + 'px';
        panel.style.top = y + 'px';
        panel.style.right = 'auto';
      });
      
      document.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          panel.classList.remove('dragging');
        }
      });
      
      // Touch drag support
      panel.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        const rect = panel.getBoundingClientRect();
        startX = touch.clientX - rect.left;
        startY = touch.clientY - rect.top;
        isDragging = true;
      });
      document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const touch = e.touches[0];
        const x = touch.clientX - startX;
        const y = touch.clientY - startY;
        panel.style.transform = 'none';
        panel.style.left = x + 'px';
        panel.style.top = y + 'px';
        panel.style.right = 'auto';
      });
      document.addEventListener('touchend', () => {
        isDragging = false;
        panel.classList.remove('dragging');
      });
      
      // === FILTER + LAYER PANEL TOGGLE (MUTUALLY EXCLUSIVE) ===
      const layersPanel = document.getElementById('layersPanel');
      const toggleLayersBtn = document.getElementById('toggleLayers');
      const filterPanel = document.getElementById('filterPanel');
      const toggleFilterBtn = document.getElementById('toggleFilter');
      let isFilterVisible = false;
      let isLayersVisible = true;
      
      // Filter toggle
      toggleFilterBtn.addEventListener('click', () => {
        // hide Layers panel if visible
        if (isLayersVisible) {
          layersPanel.style.transition = 'none';
          layersPanel.style.transform = 'translateX(0)';
          layersPanel.style.display = 'none';
          isLayersVisible = false;
        }
      
        if (!isFilterVisible) {
          filterPanel.style.display = 'block';
          filterPanel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          filterPanel.style.transform = 'translateX(0)';
          isFilterVisible = true;
        } else {
          const rect = filterPanel.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const handleVisibleWidth = 10;
          const safetyOffset = 8;
          const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
          filterPanel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          filterPanel.style.transform = `translateX(${slideDistance}px)`;
          setTimeout(() => {
            filterPanel.style.display = 'none';
          }, 400);
          isFilterVisible = false;
        }
        // loadDistrict();
      });
      
      // Layers toggle
      toggleLayersBtn.addEventListener('click', () => {
        // hide Filter panel if visible
        if (isFilterVisible) {
          filterPanel.style.transition = 'none';
          filterPanel.style.transform = 'translateX(0)';
          filterPanel.style.display = 'none';
          isFilterVisible = false;
        }
      
        if (!isLayersVisible) {
          layersPanel.style.display = 'block';
          layersPanel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          layersPanel.style.transform = 'translateX(0)';
          isLayersVisible = true;
        } else {
          const rect = layersPanel.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const handleVisibleWidth = 10;
          const safetyOffset = 8;
          const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
          layersPanel.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
          layersPanel.style.transform = `translateX(${slideDistance}px)`;
          setTimeout(() => {
            layersPanel.style.display = 'none';
          }, 400);
          isLayersVisible = false;
        }
      });
      
      // === Filter Handle Slide-In / Out (Sync with Toggle Logic) ===
      const filterHandle = document.getElementById('filterHandle');
      let filterCollapsed = false;
      
      filterHandle.addEventListener('click', () => {
        const rect = filterPanel.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const handleVisibleWidth = 10;
        const safetyOffset = 8;
        const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
      
        if (!filterCollapsed) {
          // Slide out (hide)
          filterPanel.style.transition = "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
          filterPanel.style.transform = `translateX(${slideDistance}px)`;
          filterHandle.querySelector('i').style.transform = 'rotate(180deg)';
          filterCollapsed = true;
          isFilterVisible = false;
        } else {
          // Slide back in (show)
          filterPanel.style.transition = "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
          filterPanel.style.transform = 'translateX(0)';
          filterHandle.querySelector('i').style.transform = 'rotate(0deg)';
          filterCollapsed = false;
          isFilterVisible = true;
        }
      });
      
      // === Close Filter Button Logic ===
      const closeFilterBtn = document.getElementById('closeFilter');
      
      if (closeFilterBtn) {
        closeFilterBtn.addEventListener('click', () => {
          if (!filterPanel) return;
      
          const rect = filterPanel.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const handleVisibleWidth = 10;
          const safetyOffset = 8;
          const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
      
          // Smooth slide-out animation
          filterPanel.style.transition = "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
          filterPanel.style.transform = `translateX(${slideDistance}px)`;
      
          // Fade out overlay + hide after animation completes
          setTimeout(() => {
            filterPanel.style.display = 'none';
            overlay.classList.remove('active'); // fade overlay out
          }, 400);
      
          // Reset flags
          isFilterVisible = false;
        });
      }
      
      // === Close Layers Button Logic ===
      const closeLayersBtn = document.getElementById('closeLayers');
      
      if (closeLayersBtn) {
        closeLayersBtn.addEventListener('click', () => {
          if (!layersPanel) return;
      
          const rect = layersPanel.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const handleVisibleWidth = 10;
          const safetyOffset = 8;
          const slideDistance = viewportWidth - rect.left - handleVisibleWidth + safetyOffset;
      
          // Smooth slide-out
          layersPanel.style.transition = "transform 0.4s cubic-bezier(0.22,1,0.36,1)";
          layersPanel.style.transform = `translateX(${slideDistance}px)`;
      
          // Hide after animation
          setTimeout(() => {
            layersPanel.style.display = 'none';
            overlay.classList.remove('active');
          }, 400);
      
          // Reset state flag
          isLayersVisible = false;
        });
      }
      
      
      // === Map Tool Buttons ===
      
      // Reset map extent
      $('#extent').on('click', function() {
        map.getView().animate({ center: ol.proj.fromLonLat([78.0, 11.0]), zoom: 7 });
      });
      
      // Rotate map (simple rotation)
      $('#rotate').on('click', function() {
        const view = map.getView();
        const currentRotation = view.getRotation();
        view.animate({ rotation: currentRotation + Math.PI / 4, duration: 600 });
      });
      
      const tooltipTriggerList = document.querySelectorAll('[title]');
      tooltipTriggerList.forEach(el => new bootstrap.Tooltip(el));
      
      // === Map Hint Close Behavior (Safe DOM Load) ===
      document.addEventListener("DOMContentLoaded", () => {
        const mapHint = document.getElementById('mapHint');
        const closeHintBtn = document.getElementById('closeHint');
      
        if (mapHint && closeHintBtn) {
          closeHintBtn.addEventListener('click', () => {
            mapHint.classList.add('fade-out');
            setTimeout(() => mapHint.remove(), 500);
          });
        }
      });
      
      const $infoHint = $('#infoHint');
      const $closeinfoHintBtn = $('#closeinfoHint');

      if ($infoHint.length && $closeinfoHintBtn.length) {
          $closeinfoHintBtn.on('click', function () {
              $infoHint.addClass('fade-out');
              setTimeout(() => $infoHint.hide(), 500);
          });
      }

      function showToast(msg, type="info"){
        const toast = `<div class="toast align-items-center text-bg-${type} border-0 show" role="alert" style="position:fixed; bottom:80px; right:20px; z-index:2000;">
          <div class="d-flex"><div class="toast-body">${msg}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div></div>`;
        $('body').append(toast);
      }
      
      
      
      $('.filter-btn').on('click', function() {
        $('.filter-btn').removeClass('active');
        $(this).addClass('active');
      
        const mode = $(this).data('mode');
        console.log('Filter mode switched to:', mode);
      
        // Optional: dynamic behavior example
        if (mode === 'rural') {
          $('#searchParcel').attr('placeholder', 'Search rural survey or village...');
          $(".mainWrap").show();
        } else if (mode === 'urban') {
          $(".mainWrap").show();
          $('#searchParcel').attr('placeholder', 'Search urban property or ward...');
        } else {
          $(".mainWrap").hide();
          $('#searchParcel').attr('placeholder', 'Go to coordinates or location...');
        }
      });
      
      // === Make "Land Parcel Information" Card Draggable ===
      const parcelPopup = document.getElementById('parcelPopup');
      // const parcelHead = parcelPopup.querySelector('.parcel-head');
      const parcelHead = parcelPopup.querySelector('.parcel-header, .parcel-head'); 
      let isDraggingParcel = false;
      let offsetX = 0, offsetY = 0;
      
      // Mouse events
      parcelHead.addEventListener('mousedown', (e) => {
        isDraggingParcel = true;
        parcelPopup.classList.add('dragging');
        const rect = parcelPopup.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
      });
      
      document.addEventListener('mousemove', (e) => {
        if (!isDraggingParcel) return;
        parcelPopup.style.left = (e.clientX - offsetX) + 'px';
        parcelPopup.style.top = (e.clientY - offsetY) + 'px';
      });
      
      document.addEventListener('mouseup', () => {
        if (isDraggingParcel) {
          isDraggingParcel = false;
          parcelPopup.classList.remove('dragging');
        }
      });
      
      // Touch support (for mobile)
      parcelHead.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        isDraggingParcel = true;
        parcelPopup.classList.add('dragging');
        const rect = parcelPopup.getBoundingClientRect();
        offsetX = touch.clientX - rect.left;
        offsetY = touch.clientY - rect.top;
      });
      
      document.addEventListener('touchmove', (e) => {
        if (!isDraggingParcel) return;
        const touch = e.touches[0];
        parcelPopup.style.left = (touch.clientX - offsetX) + 'px';
        parcelPopup.style.top = (touch.clientY - offsetY) + 'px';
      });
      
      document.addEventListener('touchend', () => {
        isDraggingParcel = false;
        parcelPopup.classList.remove('dragging');
      });
      
      
      
        
      window.addEventListener('resize', () => map.updateSize());
      
      // === PERSONALIZE PANEL ===
      
      // Fonts
      $('.font-option').on('click', function() {
        const selectedFont = $(this).data('font');
        document.documentElement.style.setProperty('--app-font', selectedFont);
        $('.font-option').removeClass('active');
        $(this).addClass('active');
        localStorage.setItem('appFont', selectedFont);
      });
      
      $('#resetFont').on('click', function() {
        const defaultFont = "'Poppins','Noto Sans Tamil',sans-serif";
        document.documentElement.style.setProperty('--app-font', defaultFont);
        localStorage.removeItem('appFont');
        $('.font-option').removeClass('active').first().addClass('active');
      });
      
      // Themes
      const themes = {
        default: { primary: "#2f4cc1", bg: "#f6f8fb", text: "#1e293b" },
        green: { primary: "#008f5d", bg: "#f5fff9", text: "#0f3d2e" },
        purple: { primary: "#6b46c1", bg: "#f9f5ff", text: "#2f1d59" }
      };
      
      $('.theme-option').on('click', function() {
        const theme = $(this).data('theme');
        applyTheme(themes[theme]);
        $('.theme-option').removeClass('active');
        $(this).addClass('active');
        localStorage.setItem('appTheme', theme);
      });
      
      $('#customTheme').on('click', function() {
        $('#themePicker').trigger('click');
      });
      
      $('#themePicker').on('input', function() {
        const color = $(this).val();
        applyTheme({ primary: color, bg: '#f9fafb', text: getContrastYIQ(color) });
        localStorage.setItem('customTheme', color);
      });
      
      $('#resetTheme').on('click', function() {
        applyTheme(themes.default);
        localStorage.removeItem('appTheme');
        localStorage.removeItem('customTheme');
        $('.theme-option').removeClass('active').first().addClass('active');
      });
      
      function applyTheme(theme) {
        document.documentElement.style.setProperty('--primary', theme.primary);
        document.documentElement.style.setProperty('--bg', theme.bg);
        document.documentElement.style.setProperty('--text', theme.text);
      }
      
      function getContrastYIQ(hexcolor){
        hexcolor = hexcolor.replace("#", "");
        const r = parseInt(hexcolor.substr(0,2),16);
        const g = parseInt(hexcolor.substr(2,2),16);
        const b = parseInt(hexcolor.substr(4,2),16);
        const yiq = ((r*299)+(g*587)+(b*114))/1000;
        return (yiq >= 128) ? "#1e293b" : "#ffffff";
      }
      
      // Restore saved settings
      $(function() {
        const savedFont = localStorage.getItem('appFont');
        const savedTheme = localStorage.getItem('appTheme');
        const custom = localStorage.getItem('customTheme');
        if (savedFont) document.documentElement.style.setProperty('--app-font', savedFont);
        if (custom) applyTheme({ primary: custom, bg: '#f9fafb', text: getContrastYIQ(custom) });
        else if (savedTheme && themes[savedTheme]) applyTheme(themes[savedTheme]);
      });
      
      // Prevent dropdown from closing when clicking inside
      $('.personalize-panel').on('click', function (e) {
        e.stopPropagation();
      });
      
      // === Layout Switching ===
      $('.layout-option').on('click', function() {
        const layout = $(this).data('layout');
        $('.layout-option').removeClass('active');
        $(this).addClass('active');
      
        if (layout === 'boxed') {
          document.body.classList.add('boxed-layout');
          localStorage.setItem('layoutMode', 'boxed');
        } else {
          document.body.classList.remove('boxed-layout');
          localStorage.setItem('layoutMode', 'normal');
        }
      });
      
      $('#resetLayout').on('click', function() {
        document.body.classList.remove('boxed-layout');
        $('.layout-option').removeClass('active');
        $('.layout-option[data-layout="normal"]').addClass('active');
        localStorage.removeItem('layoutMode');
      });
      
      // Restore Layout Preference
      const savedLayout = localStorage.getItem('layoutMode');
      if (savedLayout === 'boxed') {
        document.body.classList.add('boxed-layout');
        $('.layout-option').removeClass('active');
        $('.layout-option[data-layout="boxed"]').addClass('active');
      }
      
      
      // === Header Active State Logic (Final Stable Version) ===
      const personalizeBtn = document.querySelector('button.btn-light.dropdown-toggle i.fa-sliders')?.closest('button');
      const layersBtn = document.getElementById('toggleLayers');
      const filterBtn = document.getElementById('toggleFilter');
      
      // Default state: Layers active at load
      layersBtn.classList.add('active');
      
      // Utility function: deactivate all
      function deactivateAll() {
        personalizeBtn?.classList.remove('active');
        layersBtn?.classList.remove('active');
        filterBtn?.classList.remove('active');
      }
      
      // === Personalize Button Logic ===
      if (personalizeBtn) {
        personalizeBtn.addEventListener('click', () => {
          const isActive = personalizeBtn.classList.contains('active');
          deactivateAll();
          if (!isActive) personalizeBtn.classList.add('active');
        });
      
        // Auto-remove active when dropdown closes
        const personalizeDropdown = personalizeBtn.closest('.dropdown');
        personalizeDropdown?.addEventListener('hide.bs.dropdown', () => {
          personalizeBtn.classList.remove('active');
        });
      }
      
      // === Layers Button Logic ===
      if (layersBtn) {
        layersBtn.addEventListener('click', () => {
          const isActive = layersBtn.classList.contains('active');
          deactivateAll();
          if (!isActive) layersBtn.classList.add('active');
        });
      }
      
      // === Filter Button Logic ===
      if (filterBtn) {
        filterBtn.addEventListener('click', () => {
          const isActive = filterBtn.classList.contains('active');
          deactivateAll();
          if (!isActive) filterBtn.classList.add('active');
        });
      }
      
      window.addEventListener('DOMContentLoaded', () => {
        const layersPanel = document.getElementById('layersPanel');
        if (layersPanel) {
          layersPanel.style.display = 'block';
          layersPanel.style.transform = 'translateX(0)';
        }
      });
      
      
      /* ===== Mobile bottom-sheet control (responsive only) ===== */
      (function () {
        const layersPanelEl = document.getElementById('layersPanel');
        const filterPanelEl = document.getElementById('filterPanel');
        const parcelEl = document.getElementById('parcelPopup');
      
        // helpers
        function isMobileView() {
          return window.innerWidth <= 992;
        }
        function makeMobileSheet(el) {
          if (!el) return;
          el.classList.add('mobile-sheet');
          // ensure it has a panel-card wrapper to allow scroll
          const card = el.querySelector('.panel-card') || el;
          card.style.height = '100%';
        }
        function openSheet(el, expanded = false) {
          if (!el) return;
          el.classList.add('open');
          if (expanded) el.classList.add('expanded'); else el.classList.remove('expanded');
          // dim map lightly (optional)
          showOverlay(true);
          // ensure map resizes only when fully opened (small delay safe)
          setTimeout(() => map.updateSize(), 360);
        }
        function closeSheet(el) {
          if (!el) return;
          el.classList.remove('expanded');
          el.classList.remove('open');
          showOverlay(false);
          setTimeout(() => { if (isMobileView()) el.style.transform = ''; map.updateSize(); }, 420);
        }
      
        // create overlay dim behind sheets
        let overlay = document.getElementById('mobileOverlay');
        // function showOverlay(enable) {
        //   if (!overlay) {
        //     overlay = document.createElement('div');
        //     overlay.id = 'mobileOverlay';
        //     Object.assign(overlay.style, {
        //       position: 'fixed',
        //       inset: '0',
        //       zIndex: 2100,
        //       background: 'rgba(8,12,24,0.28)',
        //       opacity: 0,
        //       transition: 'opacity 0.28s ease',
        //       pointerEvents: 'auto'
        //     });
        //     document.body.appendChild(overlay);
        //     overlay.addEventListener('click', () => {
        //       // close all sheets
        //       [layersPanelEl, filterPanelEl, parcelEl].forEach(closeSheet);
        //     });
        //   }
        //   if (enable) {
        //     overlay.style.opacity = 1;
        //     overlay.classList.add('active');
        //   } else {
        //     if (overlay) overlay.style.opacity = 0;
        //     overlay && overlay.classList.remove('active');
        //   }
        // }
        function showOverlay(enable) {
          if (!isMobileView()) return; // <--- add this line 
        if (!overlay) {
          overlay = document.createElement('div');
          overlay.id = 'mobileOverlay';
          Object.assign(overlay.style, {
            position: 'fixed',
            inset: '0',
            zIndex: '2100',
            background: 'rgba(8,12,24,0.28)',
            opacity: '0',
            transition: 'opacity 0.28s ease',
            pointerEvents: 'none'
          });
          document.body.appendChild(overlay);
          overlay.addEventListener('click', () => {
            [layersPanelEl, filterPanelEl, parcelEl].forEach(closeSheet);
          });
        }
      
        if (enable) {
          overlay.style.opacity = '1';
          overlay.style.pointerEvents = 'auto';
        } else {
          overlay.style.opacity = '0';
          overlay.style.pointerEvents = 'none';
        }
      }
      
      
        // wire header buttons to open appropriate sheet on mobile
        const toggleLayersBtnMobile = document.getElementById('toggleLayers');
        const toggleFilterBtnMobile = document.getElementById('toggleFilter');
      
        if (toggleLayersBtnMobile) toggleLayersBtnMobile.addEventListener('click', (e) => {
          if (!isMobileView()) return; // desktop handled elsewhere
          // toggle
          if (!layersPanelEl.classList.contains('open')) {
            makeMobileSheet(layersPanelEl);
            openSheet(layersPanelEl, false);
          } else closeSheet(layersPanelEl);
          // ensure other sheets closed
          closeSheet(filterPanelEl);
          closeSheet(parcelEl);
        });
      
        if (toggleFilterBtnMobile) toggleFilterBtnMobile.addEventListener('click', (e) => {
          if (!isMobileView()) return;
          if (!filterPanelEl.classList.contains('open')) {
            makeMobileSheet(filterPanelEl);
            openSheet(filterPanelEl, false);
          } else closeSheet(filterPanelEl);
          closeSheet(layersPanelEl);
          closeSheet(parcelEl);
        });
      
        // when parcel popup is shown on mobile, convert to bottom sheet
        const originalShowParcel = function(lon, lat, pixelX, pixelY) {
          // this function simply opens the parcelEl as sheet
          if (isMobileView() && parcelEl) {
            makeMobileSheet(parcelEl);
            openSheet(parcelEl, false);
          }
        };
      
        // Attach click behavior for parcel open (override existing singleclick handler to also open sheet on mobile)
        map.on('singleclick', function(evt){
          const lonlat = ol.proj.toLonLat(evt.coordinate);
          const lon = lonlat[0].toFixed(6);
          const lat = lonlat[1].toFixed(6);
          // addMarker(lon, lat);
          if (isMobileView()) {
            // open parcel as bottom-sheet
            makeMobileSheet(parcelEl);
            $('#popupCoords').text(`${lat}, ${lon}`);
            openSheet(parcelEl, false);
          } else {
            // desktop behavior (position near click)
            $('#parcelPopup').css({ left: evt.pixel[0] + 40 + 'px', top: evt.pixel[1] - 60 + 'px' }).show();
            $('#panelHandleleft').show();
            $('#popupCoords').text(`${lat}, ${lon}`);
          }
          resetUtilityDropdowns();
        });
      
        // allow header handle click to expand/collapse when mobile
        function wireSheetHeader(el) {
          if (!el) return;
          const handle = el.querySelector('.panel-handle');
          if (!handle) return;
          handle.addEventListener('click', () => {
            if (!el.classList.contains('open')) {
              openSheet(el, false);
            } else {
              // toggle expanded state
              el.classList.toggle('expanded');
            }
          });
      
          // touch drag down to dismiss (simple implementation)
          let startY = 0, currentY = 0, dragging = false;
          handle.addEventListener('touchstart', (ev) => {
            startY = ev.touches[0].clientY;
            dragging = true;
            el.style.transition = 'none';
          }, {passive: true});
          document.addEventListener('touchmove', (ev) => {
            if (!dragging) return;
            currentY = ev.touches[0].clientY;
            const delta = Math.max(0, currentY - startY);
            el.style.transform = `translateY(${delta}px)`;
          }, {passive: true});
          document.addEventListener('touchend', () => {
            if (!dragging) return;
            dragging = false;
            el.style.transition = 'transform 0.28s ease';
            const moved = currentY - startY;
            if (moved > 120) {
              closeSheet(el);
            } else {
              // snap back
              el.style.transform = '';
            }
          }, {passive: true});
        }
      
        [layersPanelEl, filterPanelEl, parcelEl].forEach(wireSheetHeader);
      
        // Close buttons behaviour: already wired for desktop; ensure they close mobile sheet too
        document.getElementById('closeFilter')?.addEventListener('click', () => closeSheet(filterPanelEl));
        document.getElementById('closeLayers')?.addEventListener('click', () => closeSheet(layersPanelEl));
        document.getElementById('closeParcel')?.addEventListener('click', () => closeSheet(parcelEl));
      
        // on resize, if exiting mobile view, ensure sheets are reset to desktop positions
        function resetSheetsOnResize() {
          if (!isMobileView()) {
            [layersPanelEl, filterPanelEl, parcelEl].forEach(el => {
              if (!el) return;
              el.classList.remove('mobile-sheet', 'open', 'expanded');
              el.style.transform = '';
              el.style.left = '';
              el.style.right = '';
              el.style.top = '';
              el.style.bottom = '';
            });
            // remove overlay if present
            if (overlay) { overlay.style.opacity = 0; overlay.classList.remove('active'); }
          } else {
            // ensure overlay hidden until needed
            if (overlay) overlay.style.opacity = 0;
          }
        }
        window.addEventListener('resize', () => {
          setTimeout(resetSheetsOnResize, 120);
        });
      
        // Initialize state on load
        resetSheetsOnResize();
      })();
      
      
      // ===== Mobile Action Bar Integration =====
      const mobilePersonalizeBtn = document.getElementById('mobilePersonalize');
      const mobileLayersBtn = document.getElementById('mobileLayers');
      const mobileFilterBtn = document.getElementById('mobileFilter');
      const mobileUserBtn = document.getElementById('mobileUser');
      
      // existing panels & overlay
      const layersPanelEl = document.getElementById('layersPanel');
      const filterPanelEl = document.getElementById('filterPanel');
      const parcelEl = document.getElementById('parcelPopup');
      // let overlay = document.getElementById('mobileOverlay');
      
      // helper: mobile check
      function isMobileView() { return window.innerWidth <= 992; }
      
      // overlay visibility control
      function showOverlay(enable) {
        if (!overlay) {
          overlay = document.createElement('div');
          overlay.id = 'mobileOverlay';
          document.body.appendChild(overlay);
          overlay.addEventListener('click', () => {
            closeSheet(layersPanelEl);
            closeSheet(filterPanelEl);
            closeSheet(parcelEl);
            overlay.classList.remove('active');
          });
        }
        // if (enable) overlay.classList.add('active');
        // else overlay.classList.remove('active');
      }
      
      // open / close sheet utilities
      function openSheet(el) {
        if (!el) return;
        el.classList.add('open');
        el.style.transform = 'translateY(0)';
        showOverlay(true);
      }
      function closeSheet(el) {
        if (!el) return;
        el.classList.remove('open');
        el.style.transform = 'translateY(100%)';
        showOverlay(false);
      }
      
      // close all before opening one
      function closeAllSheets() {
        [layersPanelEl, filterPanelEl, parcelEl].forEach(closeSheet);
      }
      
      // === Click Handlers ===
      if (mobileLayersBtn) {
        mobileLayersBtn.addEventListener('click', () => {
          closeAllSheets();
          if (isMobileView()) openSheet(layersPanelEl);
          else document.getElementById('toggleLayers').click();
        });
      }
      
      if (mobileFilterBtn) {
        mobileFilterBtn.addEventListener('click', () => {
          closeAllSheets();
          if (isMobileView()) openSheet(filterPanelEl);
          else document.getElementById('toggleFilter').click();
        });
      }
      
      if (mobilePersonalizeBtn) {
        mobilePersonalizeBtn.addEventListener('click', () => {
          // open the dropdown if desktop, or open theme panel sheet on mobile
          if (!isMobileView()) {
            document.querySelector('[data-bs-toggle="dropdown"]').click();
          } else {
            alert('Personalize UI (fonts, colors) coming soon in mobile sheet!');
          }
        });
      }
      
      if (mobileUserBtn) {
        mobileUserBtn.addEventListener('click', () => {
          alert('User menu coming soon!');
        });
      }
      
      
      // === Map Click → Show Parcel Offcanvas ===
      const parcelCanvas=new bootstrap.Offcanvas('#offcanvasParcel');
      map.on('singleclick',function(evt){
        const lonlat=ol.proj.toLonLat(evt.coordinate);
        const lon=lonlat[0].toFixed(6),lat=lonlat[1].toFixed(6);
        // addMarker(lon,lat);
        $('#parcelInfoBody').html(`
          <div class="mb-2"><strong>Coordinates</strong>: ${lat}, ${lon}</div>
          <div class="row text-muted small">
            <div class="col-6">District:<br><strong>Namakkal</strong></div>
            <div class="col-6">Taluk:<br><strong>Rasipuram</strong></div>
            <div class="col-6">Village:<br><strong>Kattanchampatty</strong></div>
            <div class="col-6">Survey No:<br><strong>92 / 2B</strong></div>
          </div>
          <hr><button class="btn btn-primary btn-sm w-100"><i class="fa-solid fa-file-lines me-1"></i> View Patta</button>
        `);
        parcelCanvas.show();
      });
      
      // === Mobile Dock Active State ===
      $('.mobile-dock .btn').on('click',function(){
        $('.mobile-dock .btn').removeClass('active');
        $(this).addClass('active');
        setTimeout(()=>{$('.mobile-dock .btn').removeClass('active');},800);
      });
      
    
    
      /*
      Header-draggable bottom sheet
      - Drag the offcanvas-header (.sheet-header) up/down to resize
      - Tap header to toggle expand/collapse
      - Works with pointer events (touch & mouse)
      */
      document.addEventListener('DOMContentLoaded', () => {
        const sheets = Array.from(document.querySelectorAll('.sheet-offcanvas'));
        if (!sheets.length) return;
      
        sheets.forEach(sheet => {
          const header = sheet.querySelector('.offcanvas-header.sheet-header');
          if (!header) return;
      
          // ratios
          const COLLAPSED_RATIO = 0.45;
          const EXPANDED_RATIO  = 0.90;
          const SNAP_RATIO      = 0.60;
          const MOVE_THRESHOLD  = 20; // px small noise tolerance
      
          // helpers
          const collapsedH = () => Math.round(window.innerHeight * COLLAPSED_RATIO);
          const expandedH  = () => Math.round(window.innerHeight * EXPANDED_RATIO);
          const snapPoint  = () => Math.round(window.innerHeight * SNAP_RATIO);
      
          // initial state
          let expanded = false;
          let dragging = false;
          let startY = 0;
          let startHeight = 0;
          let lastMove = 0;
          sheet.style.height = collapsedH() + 'px';
      
          // animate to target height
          function animateTo(h) {
            sheet.style.transition = 'height 240ms ease';
            sheet.style.height = Math.round(h) + 'px';
          }
      
          // pointer down
          header.addEventListener('pointerdown', (ev) => {
            // only primary pointer
            if (ev.isPrimary === false) return;
            dragging = true;
            startY = ev.clientY;
            startHeight = sheet.offsetHeight || collapsedH();
            lastMove = 0;
            sheet.style.transition = 'none';
            document.body.classList.add('dragging-sheet');
      
            // try to capture pointer to header (safe)
            try { header.setPointerCapture(ev.pointerId); } catch (e) {}
            ev.preventDefault();
          }, { passive: false });
      
          // pointer move
          window.addEventListener('pointermove', (ev) => {
            if (!dragging) return;
            // only respond to same pointer if supported
            // compute dy (positive = upwards)
            const dy = startY - ev.clientY;
            lastMove = dy;
            let newH = startHeight + dy;
            const minH = collapsedH();
            const maxH = expandedH();
            newH = Math.max(minH, Math.min(maxH, newH));
            sheet.style.height = Math.round(newH) + 'px';
            ev.preventDefault();
          }, { passive: false });
      
          // pointer up/cancel
          const finishDrag = (ev) => {
            if (!dragging) return;
            dragging = false;
            document.body.classList.remove('dragging-sheet');
            try { header.releasePointerCapture(ev && ev.pointerId); } catch(e){}
      
            // decide expanded or collapsed
            const currentH = sheet.offsetHeight;
            if (Math.abs(lastMove) <= MOVE_THRESHOLD) {
              // treat as tap (toggle)
              expanded = !expanded;
            } else {
              // drag direction: lastMove positive => dragged up => expand
              expanded = lastMove > 0 ? true : false;
            }
      
            // snap based on expanded or midpoint
            if (expanded) animateTo(expandedH());
            else animateTo(collapsedH());
      
            lastMove = 0;
          };
      
          window.addEventListener('pointerup', finishDrag, { passive: true });
          window.addEventListener('pointercancel', finishDrag, { passive: true });
      
          // Fallback: touch events for older browsers (if pointer API not available)
          header.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            dragging = true;
            startY = e.touches[0].clientY;
            startHeight = sheet.offsetHeight || collapsedH();
            lastMove = 0;
            sheet.style.transition = 'none';
            document.body.classList.add('dragging-sheet');
          }, { passive: true });
      
          window.addEventListener('touchmove', (e) => {
            if (!dragging) return;
            const y = e.touches[0].clientY;
            const dy = startY - y;
            lastMove = dy;
            let newH = startHeight + dy;
            const minH = collapsedH();
            const maxH = expandedH();
            newH = Math.max(minH, Math.min(maxH, newH));
            sheet.style.height = Math.round(newH) + 'px';
            e.preventDefault();
          }, { passive: false });
      
          window.addEventListener('touchend', (e) => {
            if (!dragging) return;
            dragging = false;
            document.body.classList.remove('dragging-sheet');
      
            if (Math.abs(lastMove) <= MOVE_THRESHOLD) {
              expanded = !expanded;
            } else {
              expanded = lastMove > 0 ? true : false;
            }
      
            if (expanded) animateTo(expandedH());
            else animateTo(collapsedH());
            lastMove = 0;
          }, { passive: true });
      
          // tap-to-toggle on header (click)
          header.addEventListener('click', (e) => {
            // ignore click if we just dragged (small delay)
            if (dragging) return;
            expanded = !expanded;
            if (expanded) animateTo(expandedH()); else animateTo(collapsedH());
          });
      
          // reset when offcanvas hides
          sheet.addEventListener('hidden.bs.offcanvas', () => {
            expanded = false;
            sheet.style.transition = 'none';
            sheet.style.height = collapsedH() + 'px';
          });
      
          // adjust on resize
          window.addEventListener('resize', () => {
            sheet.style.height = expanded ? expandedH() + 'px' : collapsedH() + 'px';
          });
        });
      });
    
    // <!-- layer and tools -->
    
      document.addEventListener("DOMContentLoaded", () => {
        const btns = document.querySelectorAll(".basemap-btn[data-section]");
        const sections = document.querySelectorAll(".layer-section");
      
        btns.forEach(btn => {
          btn.addEventListener("click", () => {
            const sectionId = btn.getAttribute("data-section");
            btns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
      
            sections.forEach(sec => {
              sec.classList.add("d-none");
              if (sec.id === "section-" + sectionId) sec.classList.remove("d-none");
            });
          });
        });
      });
    
    // <!-- layer and tools -->
    // <!-- layer and tools  -> base map -->
    
      document.addEventListener("DOMContentLoaded", () => {
        const baseCards = document.querySelectorAll(".grid-basemaps .base-card");
      
        baseCards.forEach(card => {
          card.addEventListener("click", () => {
            // remove active from all
            baseCards.forEach(c => c.classList.remove("active"));
            // make clicked one active
            card.classList.add("active");
      
            // (optional) handle map switching logic here
            const selectedMap = card.querySelector("span").textContent.trim();
            console.log("Selected Basemap:", selectedMap);
            // TODO: trigger your basemap change logic
          });
        });
      });
    
    // <!-- layer and tools  -> base map -->
    // <!-- thematic -->
    
      document.addEventListener("DOMContentLoaded", () => {
        const themeCards = document.querySelectorAll(".theme-card");
      
        themeCards.forEach(card => {
          card.addEventListener("click", () => {
            themeCards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            const title = card.querySelector(".theme-title").textContent.trim();
            console.log("Selected Thematic Layer:", title);
            // TODO: trigger your layer display logic here
          });
        });
      });
      
      // layer
      document.querySelectorAll(".layer-check").forEach(cb => {
        cb.addEventListener("change", () => {
          const title = cb.nextElementSibling.querySelector(".layer-title").textContent;
          console.log(cb.checked ? `Enabled: ${title}` : `Disabled: ${title}`);
          // TODO: toggle corresponding map layer visibility here
        });
      });
      
      // layer
      
      
    
    // <!-- thematic -->
    // <!-- filter -->
    
      document.addEventListener("DOMContentLoaded", () => {
        const buttons = document.querySelectorAll(".filter-btn");
        const tabs = document.querySelectorAll(".filter-tab");
      
        buttons.forEach(btn => {
          btn.addEventListener("click", () => {
            // deactivate all
            buttons.forEach(b => b.classList.remove("active"));
            tabs.forEach(t => t.classList.remove("active"));
      
            // activate current
            btn.classList.add("active");
            document.querySelector(`#filter${btn.dataset.mode.charAt(0).toUpperCase() + btn.dataset.mode.slice(1)}`).classList.add("active");
          });
        });
      });
    
    // <!-- filter -->
    // <!-- land parcel -->
    
      const subPanel = document.getElementById('parcelSubPanel');
      // const subPanelTitle = document.getElementById('subPanelTitle');
      // const subPanelContent = document.getElementById('subPanelContent');
      const minimizeBtn = document.getElementById('minimizeSubPanel');
      const closeBtn = document.getElementById('closeSubPanel');
      let isMinimized = false;
      
      // // hide subpanel by default
      // subPanel.classList.remove('active');
      
      // // click listener for all action items
      document.querySelectorAll('.action-item').forEach(item => {
        item.addEventListener('click', () => {
          const type = item.dataset.panel;
          // ✅ Safety check
          if (!type) {
            console.warn('Missing data-panel attribute on', item);
            return;
          }
          //  // show subpanel
          subPanel.classList.add('active');
          subPanel.classList.remove('minimized');
          isMinimized = false;
          minimizeBtn.classList.remove('rotate');
        
        
        });
      });
      
      // // close button
      closeBtn.addEventListener('click', () => {
        subPanel.classList.remove('active');
      });
      
      // // minimize button
      minimizeBtn.addEventListener('click', () => {
        if (!isMinimized) {
          subPanel.classList.add('minimized');
          minimizeBtn.classList.add('rotate');
          isMinimized = true;
        } else {
          subPanel.classList.remove('minimized');
          minimizeBtn.classList.remove('rotate');
          isMinimized = false;
        }
      });
      
      
    
    // <!-- land parcel -->


    // <!-- filter mob view -->
    
     
     document.addEventListener('DOMContentLoaded', () => {
  const desktopFilter = document.querySelector('#filterPanel .panel-body');
  const mobileFilter = document.querySelector('#offcanvasFilter .sheet-body');

  if (desktopFilter && mobileFilter) {
    // Clone the HTML content
    mobileFilter.innerHTML = desktopFilter.innerHTML;

    // Re-bind tab behavior for mobile clone
    const buttons = mobileFilter.querySelectorAll('.filter-btn');
    const tabs = mobileFilter.querySelectorAll('.filter-tab');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        // deactivate all
        buttons.forEach(b => b.classList.remove('active'));
        tabs.forEach(t => t.classList.remove('active'));

        // activate the clicked one
        btn.classList.add('active');

        const mode = btn.dataset.mode;
        const target = mobileFilter.querySelector(
          `#filter${mode.charAt(0).toUpperCase() + mode.slice(1)}`
        );

        if (target) target.classList.add('active');
      });
    });
  }
});


    
    // <!-- filter mob view -->


    // <!-- land parcel mobile -->
    

      document.addEventListener('DOMContentLoaded', () => {
  const webParcel = document.querySelector('#parcelPopup .parcel-body');
  const mobileContainer = document.querySelector('#parcelInfoBodyMobile');
  const offcanvas = document.getElementById('offcanvasParcel');

  if (webParcel && mobileContainer && offcanvas) {

    const cloneParcelUI = () => {
      const clonedHTML = webParcel.cloneNode(true);

      // Hide subpanel initially
      const subPanel = clonedHTML.querySelector('.parcel-subpanel');
      if (subPanel) {
        subPanel.classList.remove('active', 'minimized');
        subPanel.style.opacity = '0';
        subPanel.style.transform = 'translateY(100%)';
        subPanel.style.visibility = 'hidden';
      }

      mobileContainer.innerHTML = '';
      mobileContainer.appendChild(clonedHTML);

      // // Rebind listeners inside the cloned DOM
      // const actions = mobileContainer.querySelectorAll('.action-item');
      // const subPanelMobile = mobileContainer.querySelector('.parcel-subpanel');
      // const subPanelTitle = mobileContainer.querySelector('#subPanelTitle');
      // const subPanelContent = mobileContainer.querySelector('#subPanelContent');
      const backBtn = mobileContainer.querySelector('#closeSubPanel');
      const minimizeBtn = mobileContainer.querySelector('#minimizeSubPanel');

      $("#closeSubPanel").on("click", function(){
        $("#parcelSubPanel").attr("style", "display: none !important");
         map.removeLayer(vertexLayer);
         clearVectorBoundarySourceData();
         $('.parcel-actions .action-item').removeClass('active');
      });
      $("#backToSubPanel").on("click", function(){
        $(".infoSubPanel").attr("style", "display: none !important");
      }); 
      // // Open subpanel on icon click
      // actions.forEach(item => {
      //   item.addEventListener('click', () => {
      //     const type = item.dataset.panel || 'Info';
      //     if (subPanelMobile) {
      //       subPanelMobile.classList.add('active');
      //       subPanelMobile.style.opacity = '1';
      //       subPanelMobile.style.transform = 'translateY(0)';
      //       subPanelMobile.style.visibility = 'visible';

      //       // Load title & dummy data
      //       if (subPanelTitle) subPanelTitle.textContent = `${type.toUpperCase()} Information`;
      //       if (subPanelContent)
      //         subPanelContent.innerHTML = `<div class="p-3 text-muted small">Loading <strong>${type}</strong> details...</div>`;
      //     }
      //   });
      // });

      // Back button → hide subpanel
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          if (subPanelMobile) {
            subPanelMobile.classList.remove('active');
            subPanelMobile.style.opacity = '0';
            subPanelMobile.style.transform = 'translateY(100%)';
            subPanelMobile.style.visibility = 'hidden';
          }
        });
      }

      // Minimize toggle
      if (minimizeBtn) {
        minimizeBtn.addEventListener('click', () => {
          subPanelMobile.classList.toggle('minimized');
        });
      }
    };

    // Clone when opening offcanvas
    offcanvas.addEventListener('show.bs.offcanvas', cloneParcelUI);

    // Reset when closed
    offcanvas.addEventListener('hidden.bs.offcanvas', () => {
      const subPanel = mobileContainer.querySelector('.parcel-subpanel');
      if (subPanel) {
        subPanel.classList.remove('active', 'minimized');
        subPanel.style.opacity = '0';
        subPanel.style.visibility = 'hidden';
        subPanel.style.transform = 'translateY(100%)';
      }
    });
  }
});


    // <!-- export passbook -->
    

      document.addEventListener('DOMContentLoaded', () => {
  const exportPanel = document.getElementById('exportPassbookPanel');
  const exportBtn = document.getElementById('exportPassbookBtn');
  const closePanel = document.getElementById('closeExportPanel');
  const cards = document.querySelectorAll('.export-card');
  const generateBtn = document.getElementById('generatePassbook');

  // Open / Close panel
  exportBtn?.addEventListener('click', () => exportPanel.classList.add('active'));
  closePanel?.addEventListener('click', () => exportPanel.classList.remove('active'));

  // Card selection toggle
  cards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
    });
  });

  // Export logic
  generateBtn?.addEventListener('click', () => {
    const selected = Array.from(cards)
      .filter(card => card.classList.contains('selected'))
      .map(card => card.dataset.section);

    if (selected.length === 0) {
      alert('Please select at least one section to include.');
      return;
    }

    console.log('Generating passbook for:', selected);
    // trigger PDF generation logic here
  });
});


    
    // <!-- export passbook -->

    // <!-- generate passbook -->


document.addEventListener("DOMContentLoaded", () => {
  const { jsPDF } = window.jspdf;
  const generateBtn = document.getElementById("generatePassbook");
  const exportCards = document.querySelectorAll(".export-card");

  // ✅ Generate QR safely
  const generateQRCode = (text) => {
    return new Promise((resolve) => {
      const qrContainer = document.createElement("div");
      new QRCode(qrContainer, {
        text,
        width: 100,
        height: 100,
        correctLevel: QRCode.CorrectLevel.H,
      });
      setTimeout(() => {
        const img = qrContainer.querySelector("img") || qrContainer.querySelector("canvas");
        resolve(img ? img.src || img.toDataURL("image/png") : "");
      }, 500);
    });
  };

  generateBtn?.addEventListener("click", async () => {
    const selected = Array.from(exportCards)
      .filter((c) => c.classList.contains("selected"))
      .map((c) => c.dataset.section);

    if (!selected.length) {
      alert("Please select at least one section to export.");
      return;
    }

    const logoBase64 =
"data:image/png;base64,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";

    const doc = new jsPDF({ unit: "mm", format: [120, 180], compress: true });
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const logo = new Image();
    // logo.src = "tn-logo.png";
    logo.src = logoBase64; // use the optimized inline version

    logo.onload = async () => {
      const totalPages = selected.length + 2; // cover + summary
      let pageCount = 1;

      /* ===== COVER PAGE ===== */
      doc.setFillColor(41, 75, 218);
      doc.rect(0, 0, W, 40, "F");
      doc.setDrawColor(220, 220, 220);
      doc.rect(4, 4, W - 8, H - 8);

      doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(255, 255, 255);
      doc.text("TAMIL NILAM", W / 2, 14, { align: "center" });
      doc.setFontSize(9);
      doc.text("GI Viewer — Land Parcel Passbook", W / 2, 20, { align: "center" });

      const logoSize = 22;
      doc.addImage(logo, "PNG", W / 2 - logoSize / 2, 25, logoSize, logoSize);

      let y = 55;
      doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(41, 75, 218);
      doc.text("Land Parcel Information Passbook", W / 2, y, { align: "center" });

      y += 6;
      doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(90, 90, 90);
      doc.text("A digital record powered by TNeGA / TNGIS Project", W / 2, y, { align: "center" });

      y += 10;
      doc.setFont("helvetica", "bold").setFontSize(9).setTextColor(70, 70, 70);
      doc.text("Selected Components:", 15, y);
      doc.setFont("helvetica", "normal").setFontSize(8);
      selected.forEach((sec, i) => doc.text(`• ${sec.toUpperCase()}`, 22, y + 5 + i * 5));

      // Footer 2-line for compact size
      doc.setFillColor(41, 75, 218);
      doc.rect(0, H - 18, W, 18, "F");
      doc.setFontSize(7).setTextColor(255, 255, 255);
      doc.text("Issued by Survey & Settlement Dept", W / 2, H - 10, { align: "center" });
      doc.text("Developed by TNeGA – Govt of Tamil Nadu", W / 2, H - 5, { align: "center" });

      // Add page number
      doc.setFontSize(7).setTextColor(100, 100, 100);
      doc.text(`Page ${pageCount} of ${totalPages}`, W - 12, H - 5, { align: "right" });
      pageCount++;

      /* ===== SECTION PAGES ===== */
      selected.forEach((sec) => {
        doc.addPage();
        doc.setGState(new doc.GState({ opacity: 0.08 }));
        doc.addImage(logo, "PNG", W / 2 - 35, H / 2 - 35, 70, 70);
        doc.setGState(new doc.GState({ opacity: 1 }));

        doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(41, 75, 218);
        doc.text(`${sec.toUpperCase()} Information`, W / 2, 18, { align: "center" });
        doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(80, 80, 80);
        doc.text(`This section contains ${sec} details of the selected parcel.`, 12, 26);

        doc.autoTable({
          startY: 32,
          head: [["Field", "Value"]],
          body: [
            ["District", "Kallakurichi"],
            ["Taluk", "Ulundurpet"],
            ["Village", "Patchapalayam"],
            ["Survey No", "169"],
            ["Sub Division", "4"],
          ],
          theme: "grid",
          styles: { fontSize: 8, cellPadding: 2, halign: "center" },
          headStyles: { fillColor: [41, 75, 218] },
        });

        // Page number for each section
        doc.setFontSize(7).setTextColor(100, 100, 100);
        doc.text(`Page ${pageCount} of ${totalPages}`, W - 12, H - 5, { align: "right" });
        pageCount++;
      });

      /* ===== SUMMARY PAGE ===== */
      doc.addPage();
      doc.setGState(new doc.GState({ opacity: 0.08 }));
      doc.addImage(logo, "PNG", W / 2 - 35, H / 2 - 35, 70, 70);
      doc.setGState(new doc.GState({ opacity: 1 }));

      doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(41, 75, 218);
      doc.text("Passbook Summary", W / 2, 18, { align: "center" });

      doc.setFont("helvetica", "normal").setFontSize(8).setTextColor(70, 70, 70);
      doc.text("Modules included in this passbook:", 12, 28);
      selected.forEach((sec, i) => doc.text(`${i + 1}. ${sec}`, 16, 34 + i * 5));

      // QR + Signature Section
      const verifyUrl = "https://tngis.tn.gov.in/";
      const qrDataUrl = await generateQRCode(verifyUrl);

      const boxY = H - 65;
      const boxH = 40;

      // Beige certificate footer box
      doc.setFillColor(248, 244, 235);
      doc.setDrawColor(218, 165, 32);
      doc.roundedRect(12, boxY, W - 24, boxH, 2, 2, "FD");

      if (qrDataUrl) doc.addImage(qrDataUrl, "PNG", 15, boxY + 7, 22, 22);

      // QR Info Text
      doc.setFontSize(7).setTextColor(60, 60, 60);
      doc.text("Scan QR to verify this passbook online", 40, boxY + 12);
      doc.setTextColor(41, 75, 218);
      doc.text(verifyUrl, 40, boxY + 18);

      // Clean layout for signatures
      const signTop = boxY + 32;
      doc.setDrawColor(150, 150, 150);
      doc.line(40, signTop, 85, signTop);
      doc.line(W - 70, signTop, W - 25, signTop);

      doc.setFontSize(7).setTextColor(80, 80, 80);
      doc.text("Verified by", 40, signTop + 4);
      doc.text("Revenue Officer", 40, signTop + 8);
      // doc.text("Authorized Signatory", W - 70, signTop + 4);
      // doc.text("TNeGA / TNGIS Project", W - 70, signTop + 8);

      // Footer timestamp + page number
      doc.setFontSize(7).setTextColor(120, 120, 120);
      doc.text("Generated on " + new Date().toLocaleString(), 12, H - 5);
      doc.text("www.tngis.tn.gov.in", W - 12, H - 5, { align: "right" });
      doc.text(`Page ${pageCount} of ${totalPages}`, W - 12, H - 10, { align: "right" });

      doc.save("Tamil_Nilam_Land_Passbook.pdf");
    };
  });
});



    // <!-- generate passbook -->

document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("tourOverlay");
  const highlight = document.querySelector(".tour-highlight");
  const card = document.getElementById("tourCard");
  const title = document.getElementById("tourTitle");
  const desc = document.getElementById("tourDescription");
  const progress = document.getElementById("tourProgress");
  const nextBtn = document.getElementById("tourNext");
  const prevBtn = document.getElementById("tourPrev");
  const startBtn = document.getElementById("tourStart");
  const welcome = document.getElementById("tourWelcome");
  const stepsUI = document.getElementById("tourSteps");
  const arrow = document.getElementById("tourArrow");
  const toggleTour = document.getElementById("toggleTour");

  const steps = [
    { el: ".header-panel", title: "Header Menu", desc: "Access Tamil Nilam controls, tools, and navigation here.", placement: "bottom" },
    { el: ".tourlayerToolsPanel", title: "Layers & Tools", desc: "Toggle basemaps, explore thematic maps, and manage layers.", placement: "left" },
    { el: ".bottom-dock-menu", title: "Dock Menu", desc: "Quick access to map filters, zoom tools, and settings.", placement: "top" },
  ];

  let current = 0;

  function positionCard(rect, placement) {
    const pad = 15;
    let x, y;

    switch (placement) {
      case "left":
        x = rect.left - card.offsetWidth - pad;
        y = rect.top + rect.height / 2 - card.offsetHeight / 2;
        arrow.className = "tour-arrow right";
        break;
      case "top":
        x = rect.left + rect.width / 2 - card.offsetWidth / 2;
        y = rect.top - card.offsetHeight - pad;
        arrow.className = "tour-arrow bottom";
        break;
      default: // bottom
        x = rect.left + rect.width / 2 - card.offsetWidth / 2;
        y = rect.bottom + pad;
        arrow.className = "tour-arrow top";
    }

    // Adjust for viewport boundaries
    x = Math.max(10, Math.min(window.innerWidth - card.offsetWidth - 10, x));
    y = Math.max(10, Math.min(window.innerHeight - card.offsetHeight - 10, y));

    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  }

  function showStep(i) {
    const step = steps[i];
    const el = document.querySelector(step.el);
    if (!el) return;

    const rect = el.getBoundingClientRect();

    highlight.style.width = rect.width + "px";
    highlight.style.height = rect.height + "px";
    highlight.style.top = rect.top + window.scrollY + "px";
    highlight.style.left = rect.left + window.scrollX + "px";

    title.textContent = step.title;
    desc.textContent = step.desc;
    progress.textContent = `Step ${i + 1} of ${steps.length}`;

    prevBtn.style.display = i === 0 ? "none" : "inline-block";
    nextBtn.textContent = i === steps.length - 1 ? "Finish" : "Next";

    positionCard(rect, step.placement);
  }

  startBtn.addEventListener("click", () => {
    welcome.classList.add("d-none");
    stepsUI.classList.remove("d-none");
    showStep(0);
  });

  nextBtn.addEventListener("click", () => {
    if (current < steps.length - 1) {
      current++;
      showStep(current);
    } else {
      overlay.classList.add("hidden");
      localStorage.setItem("tnTourCompleted", "true");
    }
  });

  prevBtn.addEventListener("click", () => {
    if (current > 0) {
      current--;
      showStep(current);
    }
  });

    const skipBtn = document.getElementById("tourSkip");

  skipBtn?.addEventListener("click", () => {
    overlay.classList.add("hidden");
    localStorage.setItem("tnTourCompleted", "true");
  });


  function startTour() {
    overlay.classList.remove("hidden");
    highlight.style.width = "0";
    highlight.style.height = "0";
    card.style.left = "50%";
    card.style.top = "50%";
    card.style.transform = "translate(-50%, -50%)";
    welcome.classList.remove("d-none");
    stepsUI.classList.add("d-none");
    current = 0;
  }

  toggleTour?.addEventListener("click", startTour);

  if (!localStorage.getItem("tnTourCompleted")) {
    setTimeout(() => startTour(), 1000);
  }
});



    // <!-- tour -->

    
document.addEventListener("DOMContentLoaded", () => {
  const mapHint = document.getElementById("mapHint");
  const closeHint = document.getElementById("closeHint");
  const mapContainer = document.getElementById("map"); // change this to your map div id

  function hideHint() {
    if (!mapHint.classList.contains("fade-out")) {
      mapHint.classList.add("fade-out");
      setTimeout(() => mapHint.style.display = "none", 400);
    }
  }

  // Hide when clicking close button
  closeHint.addEventListener("click", hideHint);

  // Hide when clicking anywhere on the map
  mapContainer.addEventListener("click", hideHint);
});


// <!-- bookmark dropdown -->

// document.addEventListener("DOMContentLoaded", () => {
//   const dropdown = document.getElementById("savedBookmarksDropdown");
//   const toggle = document.getElementById("toggleBookmarks");

//   // Fix Bootstrap dropdown animation class toggling
//   toggle.addEventListener("show.bs.dropdown", () => {
//     dropdown.classList.add("show");
//   });

//   toggle.addEventListener("hide.bs.dropdown", () => {
//     dropdown.classList.remove("show");
//   });
// });

// document.addEventListener("DOMContentLoaded", () => {
//     const toggle = document.getElementById("toggleBookmarks");
//     const closeBtn = document.getElementById("closeBookmarks");

//     closeBtn.addEventListener("click", () => {
//         const instance = bootstrap.Dropdown.getInstance(toggle);
//         instance.hide();
//     });
// });


document.addEventListener("DOMContentLoaded", () => {

    // Tooltip init
    new bootstrap.Tooltip(document.getElementById('toggleBookmarks'));

    const toggleBtn = document.getElementById("toggleBookmarks");
    const closeBtn = document.getElementById("closeBookmarks");

    closeBtn.addEventListener("click", () => {

        let instance = bootstrap.Dropdown.getInstance(toggleBtn);

        // If no instance yet, create one
        if (!instance) {
            instance = new bootstrap.Dropdown(toggleBtn);
        }

        instance.hide();
    });

});


// <!-- bookmark dropdown -->

// <!-- dropdown -->

  document.addEventListener('hide.bs.dropdown', e => {
  const menu = e.target.querySelector('.dropdown-menu');
  if (menu) {
    menu.classList.remove('show'); // triggers fade-out
    setTimeout(() => menu.classList.remove('showing'), 300);
  }
});


// <!-- dropdown -->

// <!-- layer and panel animation logic -->

  document.addEventListener("DOMContentLoaded", () => {
  function animateElements(selector) {
    const elements = document.querySelectorAll(selector);
    elements.forEach((el) => el.classList.remove("show")); // reset first
    elements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add("show");
      }, index * 150); // 0.15s stagger
    });
  }

  // === 1️⃣ BASMAPS animation ===
  const basemapBtn = document.querySelector('[data-section="basemaps"]');
  basemapBtn?.addEventListener("click", () => {
    const baseCards = document.querySelectorAll(".grid-basemaps .base-card");
    baseCards.forEach((card) => card.classList.add("animate-item"));
    animateElements(".grid-basemaps .base-card");
  });

  // === 2️⃣ THEMATIC MAPS animation ===
  const thematicBtn = document.querySelector('[data-section="thematic"]');
  thematicBtn?.addEventListener("click", () => {
    const themeItems = document.querySelectorAll("#themeAccordion .accordion-item");
    themeItems.forEach((item) => item.classList.add("animate-item"));
    animateElements("#themeAccordion .accordion-item");
  });

  // === 3️⃣ LAYERS animation ===
  const layersBtn = document.querySelector('[data-section="layers"]');
  layersBtn?.addEventListener("click", () => {
    const layerItems = document.querySelectorAll("#layerAccordion .accordion-item");
    layerItems.forEach((item) => item.classList.add("animate-item"));
    animateElements("#layerAccordion .accordion-item");
  });
});


// <!-- layer and panel animation logic -->

// <!-- filter animation -->


  document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = document.querySelectorAll(".filter-btn");

  function animateFilterFields(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const fields = container.querySelectorAll(".filter-field");
    // Reset any previous animations
    fields.forEach((field) => {
      field.classList.remove("show");
      void field.offsetWidth; // reflow to restart animation
    });

    // Animate each field with a stagger
    fields.forEach((field, index) => {
      setTimeout(() => {
        field.classList.add("show");
      }, index * 200);
    });
  }

  function activateTab(mode) {
    // Remove active from all buttons
    filterButtons.forEach((b) => b.classList.remove("active"));
    // Find and activate the clicked button
    const activeBtn = document.querySelector(`[data-mode="${mode}"]`);
    activeBtn?.classList.add("active");

    // Hide all tabs first
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.classList.remove("active");
    });

    // Show and animate the active tab
    const targetTab = document.getElementById(`filter${mode.charAt(0).toUpperCase() + mode.slice(1)}`);
    if (targetTab) {
      targetTab.classList.add("active");
      animateFilterFields(targetTab.id);
    }
  }

  // Handle button clicks
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      activateTab(mode);
    });
  });

  // 🔹 Default: show Rural tab content on page load
  activateTab("rural");
});



// <!-- filter animation -->


// <!-- land parcel -> sub panel expand -->

  
  document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("toggleFullPanel");
  const icon = toggleBtn.querySelector("i");
  const popup = document.getElementById("parcelPopup");

  toggleBtn.addEventListener("click", () => {
    const isFull = popup.classList.toggle("fullscreen");

    icon.classList.add("animate__animated", "animate__fadeIn"); // 👈 keep this for smooth icon fade

    if (isFull) {
      icon.classList.replace("fa-up-right-and-down-left-from-center", "fa-down-left-and-up-right-to-center");
      toggleBtn.title = "Restore";
      document.body.style.overflow = "hidden";
    } else {
      icon.classList.replace("fa-down-left-and-up-right-to-center", "fa-up-right-and-down-left-from-center");
      toggleBtn.title = "Maximize";
      document.body.style.overflow = "";
    }

    // remove animation class after fade completes
    setTimeout(() => icon.classList.remove("animate__animated", "animate__fadeIn"), 400);
  });
});


// <!-- tooltip --> 

document.addEventListener("DOMContentLoaded", () => {
  // Initialize all tooltips (Bootstrap 5)
  const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');

  tooltipTriggerList.forEach(el => {
    const tooltip = new bootstrap.Tooltip(el, {
      container: 'body',
      trigger: 'hover focus',
      placement: el.getAttribute('data-placement') || 'top'
    });

    // --- Hide tooltip immediately when clicked ---
    el.addEventListener('click', () => {
      tooltip.hide(); // Instantly hide
      el.blur(); // Remove focus
      el.setAttribute('data-clicked', 'true');

      // Force remove any lingering DOM node
      document.querySelectorAll('.tooltip.show').forEach(node => node.remove());

      // Re-enable hover tooltip after short delay
      setTimeout(() => {
        el.removeAttribute('data-clicked');
      }, 400);
    });

    // --- Prevent tooltip showing while still in "clicked" state ---
    el.addEventListener('mouseenter', () => {
      if (el.getAttribute('data-clicked') === 'true') {
        tooltip.hide();
      }
    });

    // --- Hide tooltip fully when mouse leaves the element ---
    el.addEventListener('mouseleave', () => {
      tooltip.hide();
      el.removeAttribute('aria-describedby');
    });
  });

  // --- Special handling for Maximize / Minimize button ---
  const toggleBtn = document.getElementById('toggleFullPanel');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      // Small delay to let animation/UI updates finish
      setTimeout(() => {
        document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
          const inst = bootstrap.Tooltip.getInstance(el);
          if (inst) inst.hide();
        });
        // Remove any stray tooltip DOM elements
        document.querySelectorAll('.tooltip').forEach(node => node.remove());
      }, 50);
    });
  }

  // --- Global click safeguard: remove any stray tooltip when clicking anywhere else ---
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-bs-toggle="tooltip"]')) {
      document.querySelectorAll('.tooltip').forEach(node => node.remove());
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {

    const bottomTooltipElements = [
        "#landPassDownload",
        "#toggleLayers",
        "#toggleFilter"
    ];

    bottomTooltipElements.forEach(selector => {
        const el = document.querySelector(selector);
        if (!el) return;

        // Destroy existing tooltip instance (created by your global script)
        const existing = bootstrap.Tooltip.getInstance(el);
        if (existing) existing.dispose();

        // Re-initialize tooltip with BOTTOM placement
        new bootstrap.Tooltip(el, {
            placement: "bottom",
            container: "body"
        });
    });

});


// <!-- tolltip -->

const pdfViewerState = {};

// Helper: base64 -> Uint8Array (PDF.js expects typed array for data)
function base64ToUint8Array(base64) {
    const clean = base64.replace(/\s/g, '');
    const raw = atob(clean);
    const len = raw.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = raw.charCodeAt(i);
    }
    return bytes;
}

// Main viewer
function viewPDF(source, options = {}) {
    const config = {
        modalType: 'default', // 'default', 'patta', 'ec', 'fmb', etc.
        onOpen: null,
        onClose: null,
        ...options
    };

    // IDs based on modalType
    const modalId   = config.modalType === 'default' ? 'pdfModal'   : `${config.modalType}Modal`;
    const canvasId  = config.modalType === 'default' ? 'pdfCanvas'  : `${config.modalType}Canvas`;
    const closeBtnId = config.modalType === 'default'
        ? 'closePdfBtn'
        : `close${config.modalType.charAt(0).toUpperCase() + config.modalType.slice(1)}Btn`;

    const prefix = config.modalType === 'default' ? 'pdf' : config.modalType; // for toolbar buttons

    const modal    = document.getElementById(modalId);
    const canvas   = document.getElementById(canvasId);
    const closeBtn = document.getElementById(closeBtnId);

    const btnDownload     = document.getElementById(`${prefix}DownloadBtn`);
    const btnPrint        = document.getElementById(`${prefix}PrintBtn`);
    const btnZoomIn       = document.getElementById(`${prefix}ZoomInBtn`);
    const btnZoomOut      = document.getElementById(`${prefix}ZoomOutBtn`);
    const btnZoomReset    = document.getElementById(`${prefix}ZoomResetBtn`);   // optional
    const btnRotateLeft   = document.getElementById(`${prefix}RotateLeftBtn`);
    const btnRotateRight  = document.getElementById(`${prefix}RotateRightBtn`);
    const btnRotateReset  = document.getElementById(`${prefix}RotateResetBtn`); // optional

    // NEW: page navigation controls
    const btnPrevPage     = document.getElementById(`${prefix}PrevPageBtn`);
    const btnNextPage     = document.getElementById(`${prefix}NextPageBtn`);
    const lblPageInfo     = document.getElementById(`${prefix}PageInfo`);

    if (!modal || !canvas) {
        console.error(`PDF modal or canvas not found for type: ${config.modalType}`);
        return false;
    }

    const overlay  = modal.querySelector('.pdf-overlay');
    const toolbar  = modal.querySelector('.pdf-toolbar');
    const ctx      = canvas.getContext('2d');

    // ---------- Process source (Base64 or URL or object) ----------
    let pdfDocInit;               // Passed into pdfjsLib.getDocument
    let originalDataUrl = null;   // data:application/pdf;base64,...
    let originalUrl = null;       // URL string

    if (typeof source === 'string') {
        if (source.startsWith('data:application/pdf')) {
            originalDataUrl = source;
            const cleanBase64 = source.replace(/^data:application\/pdf;base64,/, '');
            pdfDocInit = { data: base64ToUint8Array(cleanBase64) };
        } else if (source.length > 1000) {
            originalDataUrl = 'data:application/pdf;base64,' + source;
            pdfDocInit = { data: base64ToUint8Array(source) };
        } else {
            originalUrl = source;
            pdfDocInit = source;
        }
    } else if (source && typeof source === 'object') {
        if (source.base64) {
            const cleanBase64 = source.base64.replace(/^data:application\/pdf;base64,/, '');
            originalDataUrl = 'data:application/pdf;base64,' + cleanBase64;
            pdfDocInit = { data: base64ToUint8Array(cleanBase64) };
        } else if (source.url) {
            originalUrl = source.url;
            pdfDocInit = source.url;
        }
    }

    if (!pdfDocInit) {
        console.error('Invalid PDF source');
        return false;
    }

    // ---------- Initialize / get state object ----------
    if (!window.pdfViewerState) window.pdfViewerState = {};
    if (!pdfViewerState[config.modalType]) {
        pdfViewerState[config.modalType] = {
            pdfDoc: null,
            pageNum: 1,
            totalPages: 1,
            scale: 1,
            rotation: 0,
            originalDataUrl: null,
            originalUrl: null,
            userZoomed: false,
            initialFitScale: 1
        };
    }

    const state = pdfViewerState[config.modalType];
    state.pageNum = 1;
    state.scale = 1;
    state.rotation = 0;
    state.originalDataUrl = originalDataUrl;
    state.originalUrl = originalUrl;
    state.userZoomed = false;
    state.initialFitScale = 1;

    // ---------- helper: update page label + enable/disable buttons ----------
    function updatePageControls() {
        if (lblPageInfo && state.pdfDoc) {
            lblPageInfo.textContent = `${state.pageNum} / ${state.pdfDoc.numPages}`;
        }
        if (btnPrevPage) {
            btnPrevPage.disabled = !state.pdfDoc || state.pageNum <= 1;
        }
        if (btnNextPage) {
            btnNextPage.disabled = !state.pdfDoc || state.pageNum >= state.pdfDoc.numPages;
        }
    }

    // ---------- Render function (fit full page into modal) ----------
    function renderPage() {
        if (!state.pdfDoc) return;

        state.pdfDoc.getPage(state.pageNum).then(page => {
            const unscaledViewport = page.getViewport({
                scale: 1,
                rotation: state.rotation
            });

            const wrapper = canvas.parentElement || canvas;

            const containerWidth = wrapper.clientWidth || unscaledViewport.width;

            const modalRect   = modal.getBoundingClientRect();
            const toolbarRect = toolbar ? toolbar.getBoundingClientRect() : { height: 0 };
            const availableHeight = Math.max(
                0,
                modalRect.height - toolbarRect.height - 32
            ) || unscaledViewport.height;

            const scaleToFitWidth  = containerWidth / unscaledViewport.width;
            const scaleToFitHeight = availableHeight / unscaledViewport.height;
            const fitScale = Math.min(scaleToFitWidth, scaleToFitHeight);

            if (!state.userZoomed) {
                state.scale = fitScale;
                state.initialFitScale = fitScale;
            }

            const viewport = page.getViewport({
                scale: state.scale,
                rotation: state.rotation
            });

            const outputScale = window.devicePixelRatio || 1;

            canvas.width  = viewport.width * outputScale;
            canvas.height = viewport.height * outputScale;

            canvas.style.width  = viewport.width + 'px';
            canvas.style.height = viewport.height + 'px';

            ctx.setTransform(outputScale, 0, 0, outputScale, 0, 0);

            const renderTask = page.render({
                canvasContext: ctx,
                viewport: viewport
            });

            return renderTask.promise;
        }).then(() => {
            updatePageControls();
        }).catch(err => {
            console.error('Error rendering page:', err);
        });
    }

    // ---------- Open modal ----------
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (config.onOpen) config.onOpen();

    // ---------- Load document ----------
    const loadingTask = pdfjsLib.getDocument(pdfDocInit);

    loadingTask.promise
        .then(pdf => {
            state.pdfDoc = pdf;
            state.pageNum = 1;
            updatePageControls();
            renderPage(); // initial page
        })
        .catch(err => {
            console.error('Error loading PDF:', err);
        });

    // ---------- Toolbar controls ----------

    // Zoom In
    if (btnZoomIn) {
        btnZoomIn.onclick = function () {
            state.userZoomed = true;
            state.scale = Math.min(state.scale * 1.2, 4);
            renderPage();
        };
    }

    // Zoom Out
    if (btnZoomOut) {
        btnZoomOut.onclick = function () {
            state.userZoomed = true;
            state.scale = Math.max(state.scale / 1.2, 0.3);
            renderPage();
        };
    }

    // Zoom Reset – back to fit full page
    if (btnZoomReset) {
        btnZoomReset.onclick = function () {
            state.userZoomed = false;
            renderPage();
        };
    }

    // Rotate Left
    if (btnRotateLeft) {
        btnRotateLeft.onclick = function () {
            state.rotation = (state.rotation - 90 + 360) % 360;
            renderPage();
        };
    }

    // Rotate Right
    if (btnRotateRight) {
        btnRotateRight.onclick = function () {
            state.rotation = (state.rotation + 90) % 360;
            renderPage();
        };
    }

    // Rotate Reset
    if (btnRotateReset) {
        btnRotateReset.onclick = function () {
            state.rotation = 0;
            renderPage();
        };
    }

    // NEW: Prev / Next page
    if (btnPrevPage) {
        btnPrevPage.onclick = function () {
            if (!state.pdfDoc) return;
            if (state.pageNum <= 1) return;
            state.pageNum--;
            // keep same zoom level
            renderPage();
        };
    }

    if (btnNextPage) {
        btnNextPage.onclick = function () {
            if (!state.pdfDoc) return;
            if (state.pageNum >= state.pdfDoc.numPages) return;
            state.pageNum++;
            renderPage();
        };
    }

    // Download
    if (btnDownload) {
        btnDownload.onclick = function () {
            let href;
            const filename = 'TN-Landstack.pdf';

            if (state.originalDataUrl) {
                href = state.originalDataUrl;
            } else if (state.originalUrl) {
                href = state.originalUrl;
            } else {
                console.warn('No original source available for download');
                return;
            }

            const a = document.createElement('a');
            a.href = href;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
    }

    // Print
    if (btnPrint) {
        btnPrint.onclick = function () {
            let src;

            if (state.originalDataUrl) {
                src = state.originalDataUrl;
            } else if (state.originalUrl) {
                src = state.originalUrl;
            } else {
                console.warn('No original source available for print');
                return;
            }

            const iframe = document.createElement('iframe');
            iframe.style.position = 'fixed';
            iframe.style.right = '0';
            iframe.style.bottom = '0';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = '0';
            iframe.src = src;

            iframe.onload = function () {
                try {
                    const win = iframe.contentWindow;
                    if (!win) return;

                    win.focus();
                    win.onafterprint = function () {
                        if (iframe.parentNode) {
                            iframe.parentNode.removeChild(iframe);
                        }
                    };
                    win.print();
                } catch (err) {
                    console.error('Print failed:', err);
                }
            };

            document.body.appendChild(iframe);
        };
    }

    // ---------- Close handling ----------
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (config.onClose) config.onClose();

        if (closeBtn) closeBtn.removeEventListener('click', closeModal);
        if (overlay) overlay.removeEventListener('click', closeModal);
        document.removeEventListener('keydown', handleEscape);
    }

    function handleEscape(e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay)  overlay.addEventListener('click', closeModal);
    document.addEventListener('keydown', handleEscape);

    return closeModal;
}

    // <!-- pdf viewer -->


    // property tax 
      function toggleBuilding(id) {
        const section = document.getElementById(id);
        const header = section.previousElementSibling;
        const isOpen = section.classList.contains('show');
      
        if (isOpen) {
          section.classList.remove('show');
          header.classList.remove('open');
          section.style.maxHeight = null;
        } else {
          section.classList.add('show');
          header.classList.add('open');
          section.style.maxHeight = section.scrollHeight + "px";
        }
      }
      
      
    // property tax

    // 3rd sub panel
    // <!-- 3 panel -->

      document.addEventListener("DOMContentLoaded", () => {
  const parcelPopup = document.getElementById("parcelPopup");
  const parcelSubPanel = document.getElementById("parcelSubPanel");
  const infoSubPanel = document.querySelector(".infoSubPanel");
  const panelInfoWrap = document.querySelector(".panelInfoWrap");
  const backToSubPanel = document.getElementById("backToSubPanel");

  // Show main panel when clicking on map (example trigger)
  // document.getElementById("map").addEventListener("click", () => parcelPopup.style.display = "block");

  // Step 1: Click "action-item" -> open SubPanel
  document.querySelectorAll(".action-item").forEach(item => {
    item.addEventListener("click", () => {
      parcelSubPanel.classList.add("active");
    });
  });

  $(".infoSubPanel").attr("style", "display: none !important");

  // Step 2: Click panelInfoWrap -> open InfoSubPanel
  panelInfoWrap.addEventListener("click", () => {
    infoSubPanel.classList.add("active");
    parcelSubPanel.classList.remove("active");
    $(".infoSubPanel").attr("style", "display: block !important");
  });

  // Step 3: Back from InfoSubPanel → SubPanel
  backToSubPanel.addEventListener("click", () => {
    infoSubPanel.classList.remove("active");
    parcelSubPanel.classList.add("active");
  });
});

      

    {/* <!-- 3 panel --> */}


    {/* // <!-- 3rd panel toggle --> */}

      document.addEventListener("DOMContentLoaded", () => {
        const toggleBtn1 = document.getElementById("toggleFullPanel1");
        const icon = toggleBtn1.querySelector("i");
        const popup = document.getElementById("parcelPopup");

        toggleBtn1.addEventListener("click", () => {
          const isExpanded = popup.classList.toggle("subInfoPanel");

          icon.classList.add("animate__animated", "animate__fadeIn"); // subtle icon fade animation

          if (isExpanded) {
            icon.classList.replace("fa-up-right-and-down-left-from-center", "fa-down-left-and-up-right-to-center");
            toggleBtn1.title = "Restore";
          } else {
            icon.classList.replace("fa-down-left-and-up-right-to-center", "fa-up-right-and-down-left-from-center");
            toggleBtn1.title = "Maximize";
          }

          // Remove animation class after transition
          setTimeout(() => icon.classList.remove("animate__animated", "animate__fadeIn"), 400);
        });
      });


    {/* <!-- 3rd panel toggle --> */}
 
    // 3rd sub panel


    // error message close
    document.querySelector('.msg-close')?.addEventListener('click', () => {
  const msgBox = document.getElementById('msgBox1');
  msgBox.style.transition = 'all 0.4s ease';
  msgBox.style.opacity = '0';
  msgBox.style.transform = 'translateY(10px)';
  setTimeout(() => (msgBox.style.display = 'none'), 400);
});

    // error message close


    setTimeout(() => {
  const info = document.getElementById("subdivision_info");
  if (info) {
    info.style.transition = "opacity 0.4s ease";
    info.style.opacity = "0";
    setTimeout(() => (info.style.display = "none"), 400);
  }
}, 5000);



      // === Scroll Lock ===
      function temporarilyDisableScroll(duration = 800) {
        document.documentElement.classList.add("disable-scroll");
        document.body.classList.add("disable-scroll");
        setTimeout(() => {
          document.documentElement.classList.remove("disable-scroll");
          document.body.classList.remove("disable-scroll");
        }, duration);
      }
      
      // === Confetti Burst for Add Bookmark ===
      function launchBookmarkConfetti(x, y) {
        temporarilyDisableScroll(1200);
      
        const colors = ["#2f4cc1", "#f0ad4e", "#ffc107", "#17a2b8", "#6610f2", "#28a745"];
        const count = 25;
      
        for (let i = 0; i < count; i++) {
          const confetti = document.createElement("div");
          confetti.classList.add("bookmark-confetti");
      
          // Randomize flight path manually (no CSS random)
          const xMove = (Math.random() - 0.5) * 200;
          const yMove = (Math.random() - 1.2) * 250;
          const rotate = Math.random() * 720;
      
          confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
          confetti.style.left = `${x}px`;
          confetti.style.top = `${y}px`;
          confetti.style.transform = `translate(0, 0) rotate(0deg)`;
          confetti.style.setProperty("--x-move", `${xMove}px`);
          confetti.style.setProperty("--y-move", `${yMove}px`);
          confetti.style.setProperty("--rotate", `${rotate}deg`);
          document.body.appendChild(confetti);
      
          // Trigger reflow for animation
          confetti.offsetWidth;
          confetti.style.animation = "bookmarkConfettiFly 1.3s ease-out forwards";
      
          setTimeout(() => confetti.remove(), 1300);
        }
      }
      
      // === Ripple effect on Buttons ===
      document.addEventListener("click", (e) => {
        const target = e.target.closest("button");
        if (target) {
          temporarilyDisableScroll(600);
      
          const ripple = document.createElement("span");
          ripple.classList.add("ripple");
          const rect = target.getBoundingClientRect();
          const size = Math.max(rect.width, rect.height);
          ripple.style.width = ripple.style.height = `${size}px`;
          ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
          ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
          target.style.position = "relative";
          target.appendChild(ripple);
          setTimeout(() => ripple.remove(), 600);
        }
      });
      
      // === Ripple for Map Click ===
      document.getElementById("map")?.addEventListener("click", (e) => {
        temporarilyDisableScroll(700);
        const ripple = document.createElement("span");
        ripple.classList.add("ripple-map");
        const size = 120;
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - size / 2}px`;
        ripple.style.top = `${e.clientY - size / 2}px`;
        ripple.style.zIndex = "999999";
        document.body.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);
      });
      
      // === Confetti on Add Bookmark Button ===
      function bindBookmarkConfetti() {
        document.querySelectorAll(".btnAnimate").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            const x = e.clientX;
            const y = e.clientY;
            launchBookmarkConfetti(x, y);
          });
        });
      }
      
      // === DOM Ready Handling ===
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindBookmarkConfetti);
      } else {
        bindBookmarkConfetti();
      }
      
      // === Inject Styles ===
      const css = document.createElement("style");
      css.innerHTML = `
      .disable-scroll { overflow: hidden !important; }
      
      /* 🎉 Bookmark Confetti */
      .bookmark-confetti {
        position: fixed;
        width: 8px;
        height: 8px;
        border-radius: 2px;
        opacity: 0.9;
        z-index: 999999999;
        pointer-events: none;
      }
      
      @keyframes bookmarkConfettiFly {
        0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
        100% {
          transform: translate(var(--x-move), var(--y-move)) rotate(var(--rotate));
          opacity: 0;
        }
      }
      
      /* 🌊 Ripple for Buttons */
      .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.4);
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
        pointer-events: none;
        z-index: 10;
      }
      @keyframes rippleEffect {
        to { transform: scale(3.5); opacity: 0; }
      }
      
      /* 💧 Ripple for Map */
      .ripple-map {
        position: fixed;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: rippleMap 0.7s ease-out;
        pointer-events: none;
      }
      @keyframes rippleMap {
        to { transform: scale(4); opacity: 0; }
      }
      `;
      document.head.appendChild(css);
//  ripple

// network 
      document.addEventListener("DOMContentLoaded", () => {
        const toast = document.getElementById("networkToast");
        const iconWrapper = toast.querySelector(".toast-icon");
        const icon = toast.querySelector(".toast-icon i");
        const title = document.getElementById("toastTitle");
        const msg = document.getElementById("toastMessage");
      
        let toastTimeout;
      
        function showToast(status, message, iconClass, color, mode, pulse=false) {
          clearTimeout(toastTimeout);
          toast.classList.remove("reconnect");
          iconWrapper.className = `toast-icon ${mode}`;
          icon.className = `fa-solid ${iconClass}`;
          toast.style.background = color;
          title.textContent = status;
          msg.textContent = message;
          toast.style.display = "flex";
          requestAnimationFrame(() => {
            toast.classList.add("show");
            if(pulse) toast.classList.add("reconnect");
          });
        }
      
        function hideToast(delay=3000){
          clearTimeout(toastTimeout);
          toastTimeout=setTimeout(()=>{
            toast.classList.remove("show","reconnect");
            setTimeout(()=>toast.style.display="none",400);
          },delay);
        }
      
        // offline
        window.addEventListener("offline",()=>{
          showToast("No Internet","Please check your connection.","fa-wifi-slash","#dc3545","offline");
        });
      
        // online with pulse
        window.addEventListener("online",()=>{
          showToast("Back Online","Connection restored successfully!","fa-wifi","#28a745","online",true);
          hideToast(2500);
        });
      
        // slow network
        async function checkNetworkSpeed(){
          try{
            const start=Date.now();
            // https://httpbin.org/status/204
            await fetch("https://www.gstatic.com/generate_204",{cache:"no-store",mode:"no-cors"});
            const t=Date.now()-start;
            if(navigator.onLine && t>1500){
              showToast("Slow Internet","Your connection seems slow.","fa-gauge-low","#f0ad4e","slow");
              hideToast(4000);
            } else if(!navigator.onLine){
              showToast("No Internet","Please check your connection.","fa-wifi-slash","#dc3545","offline");
            }
          }catch{
            if(!navigator.onLine){
              showToast("No Internet","Please check your connection.","fa-wifi-slash","#dc3545","offline");
            }
          }
        }
        // setInterval(checkNetworkSpeed,10000);
      });
{/* // network */}


// loader
      window.addEventListener("load", () => {
        const loader = document.getElementById("appLoader");
        setTimeout(() => loader.classList.add("hide"), 500);   // smooth fade out
        setTimeout(() => loader.remove(), 1100);               // cleanup
      });
{/* loader */}


$(document).on('click', '#panelHandleleft', function () {
    const $panel = $('#parcelPopup');
    const panelWidth = $panel.outerWidth();
    const $icon = $(this).find('i');

    if ($panel.hasClass('is-collapsed')) {

        // Expand panel → move left to panel width
        $panel.removeClass('is-collapsed').animate({ left: panelWidth + 'px' }, 300);
        $('#panelHandleleft').animate({ left: panelWidth + 'px' }, 300);

        $icon.removeClass('fa-chevron-left').addClass('fa-chevron-right');

    } else {

        // Collapse panel → move left to 0
        $panel.addClass('is-collapsed').animate({ left: '0px' }, 300);
        $('#panelHandleleft').animate({ left: '0px' }, 300);

        $icon.removeClass('fa-chevron-right').addClass('fa-chevron-left');
    }
});


function openParcelPopup() {
    const $panel = $('#parcelPopup');
    const panelWidth = $panel.outerWidth();

    $panel.show().removeClass('is-collapsed').css({ left: panelWidth + 'px' });
    $('#panelHandleleft').css({ left: panelWidth + 'px' });

    $('#panelHandleleft i')
        .removeClass('fa-chevron-left')
        .addClass('fa-chevron-right');
}



// panel maximize
document.getElementById("toggleFullPanel").addEventListener("click", function () {
    const body = document.body;
    const btn = this;
    const icon = btn.querySelector("i");

    // Toggle class on body
    body.classList.toggle("panel-maximized-view");

    // If class was added
    if (body.classList.contains("panel-maximized-view")) {
        // Change to Restore icon
        icon.className = "fa-solid fa-down-left-and-up-right-to-center";
        btn.title = "Restore";
        btn.setAttribute("aria-label", "Restore");
    } 
    else {
        // Change to Maximize icon
        icon.className = "fa-solid fa-up-right-and-down-left-from-center";
        btn.title = "Maximize";
        btn.setAttribute("aria-label", "Maximize");
    }
});


// click on map miminixe the left side panel with handler

document.addEventListener("DOMContentLoaded", () => {

    const leftPanel = document.querySelector("#parcelPopup");

    const layersPanel = document.querySelector("#layersPanel");
    const layersHandle = document.querySelector("#panelHandle");

    const filterPanel = document.querySelector("#filterPanel");
    const filterHandle = document.querySelector("#filterHandle");

    // Icons that OPEN those panels
    const layersButton = document.querySelector("#layersBtn");
    const filterButton = document.querySelector("#filterBtn");

    let lastAction = 0;
    const DELAY = 250;

    function cooldown() {
        if (Date.now() - lastAction < DELAY) return true;
        lastAction = Date.now();
        return false;
    }

    function isLeftPanelOpen() {
        return leftPanel && !leftPanel.classList.contains("panel-closed");
    }

    function isPanelOpen(panel) {
        return panel && panel.style.transform === "translateX(0px)";
    }

    function collapse(panel, handle) {
        if (!isPanelOpen(panel)) return;
        handle.click();
    }

    /* -----------------------------------------------
       1️⃣  FIX: WHEN OPENING ONE PANEL → CLOSE OTHER
    -------------------------------------------------- */

    if (filterButton) {
        filterButton.addEventListener("click", () => {
            if (cooldown()) return;

            // Open filter → collapse layers immediately
            collapse(layersPanel, layersHandle);
        });
    }

    if (layersButton) {
        layersButton.addEventListener("click", () => {
            if (cooldown()) return;

            // Open layers → collapse filter immediately
            collapse(filterPanel, filterHandle);
        });
    }


    /* -------------------------------------------------
       2️⃣  CLICKING THE MAP → COLLAPSE PANELS ONLY
           IF LEFT PANEL IS OPEN
    -------------------------------------------------- */

    document.addEventListener("click", (e) => {
        
        const mapClick =
            e.target.closest("#map") ||
            e.target.closest(".leaflet-container") ||
            e.target.closest(".map");

        if (!mapClick) return;

        if (!isLeftPanelOpen()) return;

        collapse(layersPanel, layersHandle);
        collapse(filterPanel, filterHandle);
    });


    /* -------------------------------------------------
       3️⃣  Prevent double-toggle problems
    -------------------------------------------------- */

    [layersHandle, filterHandle].forEach(handle => {
        handle?.addEventListener("click", () => {
            if (cooldown()) return;
        });
    });
});
   



document.addEventListener("DOMContentLoaded", () => {

    const layersPanel = document.querySelector("#layersPanel");
    const layersHandle = document.querySelector("#panelHandle");

    const filterPanel = document.querySelector("#filterPanel");
    const filterHandle = document.querySelector("#filterHandle");

    const layerBtn = document.querySelector("#layerToggleButton");  // your icon button
    const filterBtn = document.querySelector("#filterToggleButton"); // your icon button

    function isOpen(panel) {
        return panel.style.transform === "translateX(0px)";
    }

    // ⭐ CLICK LAYER ICON → Toggle ONLY layer panel
    layerBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        layersHandle.click();        // toggle layers panel only
    });

    // ⭐ CLICK FILTER ICON → Toggle ONLY filter panel
    filterBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        filterHandle.click();        // toggle filter panel only
    });

});


// click on map miminixe the left side panel with handler  


document.addEventListener("DOMContentLoaded", () => {

    const openBtn = document.querySelector("#landPassDownload");
    const modalOverlay = document.querySelector("#lpModal");
    const closeBtn = document.querySelector("#closeLpModal");

    // OPEN MODAL
    openBtn.addEventListener("click", () => {
        modalOverlay.style.display = "flex";
    });

    // CLOSE MODAL
    closeBtn.addEventListener("click", () => {
        modalOverlay.style.display = "none";
    });

    // CLICK OUTSIDE → CLOSE
    modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.style.display = "none";
        }
    });

    openBtn.addEventListener("click", () => {

    // Reset animation (fixes close icon shifting)
    const modalBox = document.querySelector(".lp-modal");
    modalBox.style.animation = "none";          // Reset
    void modalBox.offsetWidth;                  // Trigger reflow (magic line)
    modalBox.style.animation = "";              // Re-apply animation

    // Then show modal
    modalOverlay.style.display = "flex";
});


});





// map.on('click', function () {
//     const ph = document.getElementById('mapPlaceholder');
//     if (ph) {
//         ph.classList.add('hidden');
//     }
// });
// map.on('click', function () {
//     document.getElementById("mapPlaceholder").style.opacity = "0";
// });

// let mapActivated = false;

// map.on('click', function () {
//     if (!mapActivated) {
//         document.getElementById("map").style.zIndex = "9";  // restore natural layer order
//         document.getElementById("mapPlaceholder").classList.add("hidden"); // fade out placeholder
//         mapActivated = true;
//     }
// });


// map.on('click', function () {
//     const ph = document.getElementById('mapPlaceholder');
//     if (!ph) return;

//     ph.classList.add('hidden');

//     // Reduce map z-index after animation completes
//     setTimeout(() => {
//         document.getElementById("map").style.zIndex = "9";
//     }, 600); // matches CSS fade duration
// });


// map.once('click', function () {
//     const lights = document.getElementById("softLights");
//     if (!lights) return;

//     lights.style.animation = "fadeOutLights 0.8s ease forwards";

//     // Lower z-index so map becomes interactive
//     setTimeout(() => {
//         lights.style.zIndex = "0";
//     }, 800);
// });



document.addEventListener("DOMContentLoaded", () => {
    const openBtn = document.getElementById("addProperty");
    const modal = document.getElementById("apModal");
    const closeBtn = document.getElementById("closeApModal");

    if (openBtn) {
        openBtn.addEventListener("click", () => {
            modal.style.display = "flex";
        });
    }

    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    // Optional: click outside to close
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });
});


// generic passbook 
document.addEventListener("DOMContentLoaded", () => {

  const openBtn  = document.getElementById("createPassBook");
  const overlay  = document.getElementById("cpbOverlay");
  const closeBtn = document.getElementById("cpbClose");

  function openPassbookModal() {
    overlay.classList.add("is-active");
    overlay.classList.remove("is-closing");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closePassbookModal() {
    overlay.classList.add("is-closing");

    setTimeout(() => {
      overlay.classList.remove("is-active", "is-closing");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }, 400);
  }

  openBtn?.addEventListener("click", openPassbookModal);
  closeBtn?.addEventListener("click", closePassbookModal);

  /* Click outside to close */
  overlay.addEventListener("click", e => {
    if (e.target === overlay) closePassbookModal();
  });

  /* ESC key support */
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && overlay.classList.contains("is-active")) {
      closePassbookModal();
    }
  });

});
// generic passbook

document.querySelectorAll(".pb-option-card").forEach(card => {
  card.addEventListener("click", () => {
    const checkbox = card.querySelector("input[type='checkbox']");
    checkbox.checked = !checkbox.checked;
    card.classList.toggle("active", checkbox.checked);
  });
});

