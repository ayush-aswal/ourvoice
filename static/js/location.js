
window.detectAndSetDistrict = function(districtSelectElement) {
  if (!navigator.geolocation) return alert('Location not supported');
  navigator.geolocation.getCurrentPosition(position => {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    fetch('/api/reverse_geocode', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({lat, lon})
    }).then(r => r.json())
      .then(data => {
        if (data.district) {
          const opts = Array.from(districtSelectElement.options);
          const found = opts.find(o => o.value.toLowerCase().includes(data.district.toLowerCase()));
          if (found) {
            districtSelectElement.value = found.value;
            alert('Detected district: ' + found.value);
          } else {
            alert('Detected district: ' + data.district + ' (not found in list)');
          }
        } else {
          alert('District not found from location');
        }
      });
  }, err => alert('Location error: ' + err.message));
};
