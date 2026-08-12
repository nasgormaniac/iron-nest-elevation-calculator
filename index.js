document.addEventListener('DOMContentLoaded', () => {
  const MAX_CHARGE = 6;
  const KM_PER_CHARGE = 5;
  const MAX_DISTANCE_LIMIT = 30;

  const form = document.getElementById('calc-form');
  const distanceInput = document.getElementById('distance');
  const distanceHint = document.getElementById('distance-hint');
  const chargeSelect = document.getElementById('charge');
  const chargeHint = document.getElementById('charge-hint');
  const btnReset = document.getElementById('btn-reset');
  const resultBox = document.getElementById('result');
  const resultValue = document.getElementById('result-value');
  const resultMeta = document.getElementById('result-meta');

  let chargeManuallySet = false;

  // Hitung charge minimum yang dibutuhkan untuk sebuah distance
  function autoChargeFromDistance(distance) {
    if (isNaN(distance) || distance <= 0) return 1;

    const needed = Math.ceil(distance / KM_PER_CHARGE);

    return Math.min(Math.max(needed, 1), MAX_CHARGE);
  }

  function setDistanceError(message) {
    distanceInput.classList.add('invalid');
    distanceHint.classList.add('error');
    distanceHint.textContent = message;
  }

  function clearDistanceError() {
    distanceInput.classList.remove('invalid');
    distanceHint.classList.remove('error');
  }

  // Saat user mengetik distance, validasi max 30 km + auto-select charge
  distanceInput.addEventListener('input', () => {
    const rawValue = distanceInput.value;
    const distance = parseFloat(rawValue);

    if (rawValue !== '' && !isNaN(distance) && distance > MAX_DISTANCE_LIMIT) {
      setDistanceError(`Distance tidak boleh lebih dari ${MAX_DISTANCE_LIMIT} km`);
    } else {
      clearDistanceError();

      if (!chargeManuallySet) {
        const suggested = autoChargeFromDistance(distance);

        chargeSelect.value = String(suggested);
        updateChargeHint(distance, suggested);
      }
    }
  });

  // Jika user ubah dropdown charge secara manual, hormati pilihan itu
  chargeSelect.addEventListener('change', () => {
    chargeManuallySet = true;
    chargeHint.textContent = 'Charge dipilih manual';
  });

  function updateChargeHint(distance, suggested) {
    if (isNaN(distance) || distance <= 0) {
      chargeHint.textContent = 'Automatically selected by distance';
      return;
    }

    chargeHint.textContent =
      `Selected: ${suggested} charge (${suggested * KM_PER_CHARGE} km max)`;
  }

  function resetForm() {
    console.log("RESET CLICKED");
    form.reset();

    chargeManuallySet = false;

    clearDistanceError();

    distanceHint.textContent = `Maksimal ${MAX_DISTANCE_LIMIT} km`;

    chargeSelect.value = '1';

    chargeHint.textContent = 'Auto terpilih berdasarkan distance';

    resultValue.textContent = '—';
    resultValue.classList.add('no-unit');

    resultMeta.textContent = 'Isi distance untuk mulai menghitung';

    resultBox.classList.remove('active');

    // Hilangkan seluruh kotak result
    resultBox.style.display = 'none';

    distanceInput.focus();
  }

  btnReset.addEventListener('click', resetForm);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Tampilkan kembali result ketika melakukan perhitungan
    resultBox.style.display = '';

    const distance = parseFloat(distanceInput.value);
    const charge = parseInt(chargeSelect.value, 10);

    if (isNaN(distance) || distance <= 0) {
      resultValue.textContent = '—';
      resultValue.classList.add('no-unit');

      resultMeta.textContent =
        'Masukkan distance yang valid terlebih dahulu';

      resultBox.classList.remove('active');

      return;
    }

    if (distance > MAX_DISTANCE_LIMIT) {
      setDistanceError(
        `Distance tidak boleh lebih dari ${MAX_DISTANCE_LIMIT} km`
      );

      resultValue.textContent = '—';
      resultValue.classList.add('no-unit');

      resultMeta.textContent =
        `Distance melebihi batas maksimal ${MAX_DISTANCE_LIMIT} km`;

      resultBox.classList.remove('active');

      return;
    }

    const maxDistance = charge * KM_PER_CHARGE;
    const elevation = 60 * (distance / maxDistance);

    resultValue.textContent = elevation.toFixed(2);
    resultValue.classList.remove('no-unit');

    resultMeta.textContent =
      `Distance ${distance} km · Charge ${charge} · Max ${maxDistance} km`;

    resultBox.classList.add('active');
  });
});