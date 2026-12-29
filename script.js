document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Scroll Reveal Animation
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    },
    { threshold: 0.15 }
  );
  reveals.forEach((el) => revealObserver.observe(el));

  // Animated Counters
  const counters = document.querySelectorAll('.stat-number');
  let counted = false;
  const statsSection = document.querySelector('.stats');

  if (statsSection) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !counted) {
          counted = true;
          counters.forEach((counter) => {
            const target = +counter.getAttribute('data-target');
            const suffix = counter.getAttribute('data-suffix') || '';
            let current = 0;
            const step = Math.max(1, Math.ceil(target / 60));

            const updateCounter = () => {
              current += step;
              if (current >= target) {
                counter.textContent = target + suffix;
              } else {
                counter.textContent = current + suffix;
                requestAnimationFrame(updateCounter);
              }
            };
            updateCounter();
          });
        }
      },
      { threshold: 0.3 }
    );
    counterObserver.observe(statsSection);
  }

  // Financial Projection Calculator & Chart.js
  const ctx = document.getElementById('projectionChart');
  let projectionChart = null;

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(angka);
  };

  const calculateProjection = () => {
    const initial = parseFloat(document.getElementById('initialFund').value) || 0;
    const monthly = parseFloat(document.getElementById('monthlyAdd').value) || 0;
    const rate = (parseFloat(document.getElementById('annualRate').value) || 0) / 100;
    const years = parseInt(document.getElementById('years').value, 10) || 1;

    const labels = [];
    const totalValues = [];
    const totalDeposits = [];

    let balance = initial;
    let deposited = initial;
    const monthlyRate = rate / 12;

    for (let y = 0; y <= years; y++) {
      labels.push('Thn ' + y);
      totalValues.push(Math.round(balance));
      totalDeposits.push(Math.round(deposited));

      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + monthlyRate) + monthly;
        deposited += monthly;
      }
    }

    const finalBalance = totalValues[totalValues.length - 1];
    const finalDeposited = totalDeposits[totalDeposits.length - 1];
    const growth = finalBalance - finalDeposited;

    document.getElementById('finalResult').textContent = formatRupiah(finalBalance);
    document.getElementById('totalGrowth').textContent = formatRupiah(growth);

    if (ctx && typeof Chart !== 'undefined') {
      if (projectionChart) {
        projectionChart.destroy();
      }

      projectionChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Total Proyeksi Aset',
              data: totalValues,
              borderColor: '#2563eb',
              backgroundColor: 'rgba(96, 165, 250, 0.2)',
              fill: true,
              tension: 0.35,
              borderWidth: 3,
            },
            {
              label: 'Total Modal Disetor',
              data: totalDeposits,
              borderColor: '#93c5fd',
              backgroundColor: 'transparent',
              borderDash: [6, 6],
              tension: 0.35,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'bottom',
            },
          },
          scales: {
            y: {
              ticks: {
                callback: (value) => 'Rp ' + (value / 1000000).toFixed(0) + ' Jt',
              },
            },
          },
        },
      });
    }
  };

  const calcBtn = document.getElementById('calcBtn');
  if (calcBtn) {
    calcBtn.addEventListener('click', calculateProjection);
    calculateProjection();
  }

  // Contact Form & Toast Notification
  const contactForm = document.getElementById('contactForm');
  const toast = document.getElementById('toast');

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  };

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      showToast(`Terima kasih, ${name}! Permintaan konsultasi Anda telah diterima.`);
      contactForm.reset();
    });
  }
});
