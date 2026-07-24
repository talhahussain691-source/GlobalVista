/* ==========================================================================
   GlobalVista Travel Application Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Global App State
  const state = {
    currency: 'USD',
    currencySymbols: { USD: '$', EUR: '€', GBP: '£', JPY: '¥' },
    currencyRates: { USD: 1, EUR: 0.92, GBP: 0.78, JPY: 155.4 },
    wishlist: new Set(),
    activeTab: 'flights'
  };

  // DOM Element References
  const currencySelect = document.getElementById('currency-select');
  const widgetTabs = document.querySelectorAll('.widget-tab');
  const travelSearchForm = document.getElementById('travel-search-form');
  const inputFrom = document.getElementById('input-from');
  const inputTo = document.getElementById('input-to');
  const btnSwap = document.getElementById('btn-swap');
  const labelFrom = document.getElementById('label-from');
  const labelTo = document.getElementById('label-to');
  
  const wishlistBtn = document.getElementById('wishlist-btn');
  const wishlistCount = document.getElementById('wishlist-count');
  const wishlistToggles = document.querySelectorAll('.wishlist-toggle-btn');
  
  const aiPromptInput = document.getElementById('ai-prompt-input');
  const btnGenerateAi = document.getElementById('btn-generate-ai');
  const aiOutputBox = document.getElementById('ai-output-box');
  const aiItineraryText = document.getElementById('ai-itinerary-text');
  const presetChips = document.querySelectorAll('.preset-chip');
  const btnCopyItinerary = document.getElementById('btn-copy-itinerary');
  
  const destPopCards = document.querySelectorAll('.dest-pop-card');
  const btnBookPackages = document.querySelectorAll('.btn-book-package');
  
  const bookingModal = document.getElementById('booking-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalBodyContent = document.getElementById('modal-body-content');
  const toastContainer = document.getElementById('toast-container');
  const newsletterForm = document.getElementById('newsletter-form');

  /* ==========================================================================
     1. Currency Converter Logic
     ========================================================================== */

  currencySelect.addEventListener('change', (e) => {
    state.currency = e.target.value;
    const symbol = state.currencySymbols[state.currency];
    const rate = state.currencyRates[state.currency];

    document.querySelectorAll('.price-val').forEach(el => {
      const basePrice = parseFloat(el.getAttribute('data-base-price'));
      if (!isNaN(basePrice)) {
        const converted = Math.round(basePrice * rate);
        el.textContent = `${symbol}${converted.toLocaleString()}`;
      }
    });

    document.querySelectorAll('.old-price').forEach(el => {
      const basePrice = parseFloat(el.getAttribute('data-base-price'));
      if (!isNaN(basePrice)) {
        const converted = Math.round(basePrice * rate);
        el.textContent = `${symbol}${converted.toLocaleString()}`;
      }
    });

    showToast(`Currency updated to ${state.currency} (${symbol})`);
  });

  /* ==========================================================================
     2. Widget Service Tab Switching
     ========================================================================== */

  const tabConfigs = {
    flights: {
      fromLabel: 'From',
      toLabel: 'To',
      fromVal: 'New York, USA',
      toVal: 'Anywhere',
      iconFrom: 'fa-location-dot',
      iconTo: 'fa-plane-arrival'
    },
    hotels: {
      fromLabel: 'Destination',
      toLabel: 'Hotel Name / Area',
      fromVal: 'Santorini, Greece',
      toVal: 'Luxury Villa / Ocean Resort',
      iconFrom: 'fa-hotel',
      iconTo: 'fa-bed'
    },
    cars: {
      fromLabel: 'Pickup Location',
      toLabel: 'Drop-off Location',
      fromVal: 'Dubai Airport (DXB)',
      toVal: 'Downtown Dubai',
      iconFrom: 'fa-car-side',
      iconTo: 'fa-location-dot'
    },
    cruises: {
      fromLabel: 'Departure Port',
      toLabel: 'Cruise Region',
      fromVal: 'Miami, USA',
      toVal: 'Caribbean Islands',
      iconFrom: 'fa-anchor',
      iconTo: 'fa-compass'
    }
  };

  widgetTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      widgetTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const targetTab = tab.getAttribute('data-tab');
      state.activeTab = targetTab;
      const config = tabConfigs[targetTab];

      if (config) {
        labelFrom.textContent = config.fromLabel;
        labelTo.textContent = config.toLabel;
        inputFrom.value = config.fromVal;
        inputTo.value = config.toVal;
      }
    });
  });

  // Swap Location Button Logic
  btnSwap.addEventListener('click', () => {
    const temp = inputFrom.value;
    inputFrom.value = inputTo.value;
    inputTo.value = temp;

    btnSwap.style.transform = 'rotate(180deg)';
    setTimeout(() => {
      btnSwap.style.transform = 'rotate(0deg)';
    }, 300);
  });

  /* ==========================================================================
     3. Search Form & Live Results Modal
     ========================================================================== */

  travelSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const from = inputFrom.value;
    const to = inputTo.value;
    const depart = document.getElementById('input-depart').value;
    const returnDate = document.getElementById('input-return').value;
    const travelers = document.getElementById('input-travelers').value;

    const currentSymbol = state.currencySymbols[state.currency];
    const rate = state.currencyRates[state.currency];

    modalTitle.textContent = `${state.activeTab.toUpperCase()} SEARCH RESULTS`;
    modalSubtitle.textContent = `${from} ➔ ${to} • ${depart} to ${returnDate} • ${travelers}`;

    modalBodyContent.innerHTML = `
      <div style="text-align: center; padding: 20px 0;">
        <i class="fa-solid fa-circle-notch fa-spin text-accent" style="font-size: 2.5rem; margin-bottom: 16px;"></i>
        <p style="font-weight: 600;">Scanning 500+ global airlines & luxury stays for best prices...</p>
      </div>
    `;

    openModal();

    setTimeout(() => {
      const mockResults = [
        {
          provider: 'Emirates Airways • Non-stop',
          badge: 'BEST VALUE',
          badgeClass: 'text-success',
          time: '08:30 AM ➔ 04:15 PM (7h 45m)',
          price: Math.round(850 * rate),
          details: 'Direct flight • Free seat selection • 2x 23kg checked bags'
        },
        {
          provider: 'Qatar Airways • 1 Layover',
          badge: 'FASTEST',
          badgeClass: 'text-accent',
          time: '11:15 AM ➔ 07:00 PM (6h 45m)',
          price: Math.round(790 * rate),
          details: 'VIP Lounge access • Gourmet in-flight menu'
        },
        {
          provider: 'Singapore Airlines • Luxury Business Class',
          badge: 'PREMIUM CHOICE',
          badgeClass: 'text-warning',
          time: '04:00 PM ➔ 11:30 PM (7h 30m)',
          price: Math.round(1420 * rate),
          details: 'Lie-flat beds • Champagne dining • Priority check-in'
        }
      ];

      modalBodyContent.innerHTML = mockResults.map(item => `
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 16px; padding: 18px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <span style="font-size: 0.75rem; font-weight: 800;" class="${item.badgeClass}">${item.badge}</span>
            <h4 style="font-size: 1.1rem; font-weight: 700; color: #0F172A; margin: 4px 0;">${item.provider}</h4>
            <p style="font-size: 0.85rem; color: #64748B; margin-bottom: 4px;"><i class="fa-regular fa-clock"></i> ${item.time}</p>
            <p style="font-size: 0.8rem; color: #94A3B8;">${item.details}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 1.4rem; font-weight: 800; color: #0066FF;">${currentSymbol}${item.price.toLocaleString()}</div>
            <button class="btn-primary btn-confirm-booking" style="padding: 8px 18px; font-size: 0.85rem; margin-top: 8px;">Book Now</button>
          </div>
        </div>
      `).join('');

      document.querySelectorAll('.btn-confirm-booking').forEach(btn => {
        btn.addEventListener('click', () => {
          closeModal();
          showToast('🎉 Reservation confirmed! Booking details sent to your email.');
        });
      });
    }, 1200);
  });

  /* ==========================================================================
     4. Popular Destination Card Click Handlers
     ========================================================================== */

  destPopCards.forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.wishlist-toggle-btn')) return;

      const dest = card.getAttribute('data-dest');
      const title = card.querySelector('.dest-pop-title').textContent;
      const priceText = card.querySelector('.dest-price-val').textContent;

      modalTitle.textContent = `EXPLORE ${title.toUpperCase()}`;
      modalSubtitle.textContent = `All-inclusive travel package from ${priceText} per person`;
      modalBodyContent.innerHTML = `
        <div style="line-height: 1.6;">
          <p style="margin-bottom: 14px;">Experience an extraordinary trip to <strong>${title}</strong>. Includes roundtrip flights, 5-star boutique hotel stay, daily gourmet dining, and guided city excursions.</p>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 16px; border-radius: 12px; margin-bottom: 18px;">
            <p style="margin-bottom: 6px;"><i class="fa-solid fa-check text-success"></i> Free cancellation up to 48 hours before trip</p>
            <p style="margin-bottom: 6px;"><i class="fa-solid fa-check text-success"></i> 24/7 dedicated personal AI concierge support</p>
            <p><i class="fa-solid fa-check text-success"></i> 100% Price Match & Lowest Fare Guarantee</p>
          </div>
          <button class="btn-primary" id="btn-modal-reserve" style="width: 100%; justify-content: center; font-size: 1rem;">Reserve ${dest} Package Now</button>
        </div>
      `;
      openModal();

      document.getElementById('btn-modal-reserve')?.addEventListener('click', () => {
        closeModal();
        showToast(`🎉 Reservation started for ${title}!`);
      });
    });
  });

  /* ==========================================================================
     5. AI Travel Planner Concierge
     ========================================================================== */

  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      aiPromptInput.value = chip.getAttribute('data-prompt');
      aiPromptInput.focus();
    });
  });

  btnGenerateAi.addEventListener('click', () => {
    const promptText = aiPromptInput.value.trim();
    if (!promptText) {
      showToast('Please enter or select a travel prompt first!');
      return;
    }

    btnGenerateAi.disabled = true;
    btnGenerateAi.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating...`;

    setTimeout(() => {
      aiOutputBox.classList.remove('hidden');
      aiItineraryText.innerHTML = `
        <div style="background: rgba(0, 102, 255, 0.1); border-left: 4px solid #0066FF; padding: 14px; border-radius: 8px; margin-bottom: 16px;">
          <strong>🎯 Customized Plan for:</strong> "${promptText}"
        </div>

        <h4>Day 1: Arrival & Sunset Welcome</h4>
        <ul>
          <li><strong>Morning:</strong> Arrive at destination airport; private luxury SUV transfer to 5-star oceanfront resort.</li>
          <li><strong>Afternoon:</strong> Check-in, relax by the infinity pool, welcome cocktail reception.</li>
          <li><strong>Evening:</strong> Candlelight seafood dining overlooking cliffside sunset views.</li>
        </ul>

        <h4>Day 2: Cultural Exploration & Local Hidden Gems</h4>
        <ul>
          <li><strong>Morning:</strong> Guided VIP walking tour of UNESCO heritage sites with local historian.</li>
          <li><strong>Afternoon:</strong> Artisanal market shopping & hands-on gourmet cooking class.</li>
          <li><strong>Evening:</strong> Exclusive rooftop cocktail bar experience.</li>
        </ul>

        <h4>Day 3: Private Yacht Excursion & Island Hopping</h4>
        <ul>
          <li><strong>Full Day:</strong> Board private catamaran charter for snorkeling pristine coral reefs and private beach picnic.</li>
        </ul>

        <p style="margin-top: 14px; font-size: 0.85rem; color: #94A3B8;">
          ✨ <em>Includes flight reservations, hotel vouchers, and 24/7 AI Concierge emergency assistance.</em>
        </p>
      `;

      btnGenerateAi.disabled = false;
      btnGenerateAi.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Generate Plan`;
      showToast('✨ AI Itinerary generated successfully!');

      aiOutputBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1500);
  });

  btnCopyItinerary.addEventListener('click', () => {
    showToast('📋 Itinerary copied to clipboard & saved in your account!');
  });

  /* ==========================================================================
     6. Wishlist Favorite Heart Toggle
     ========================================================================== */

  wishlistToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const destName = btn.getAttribute('data-name');
      const icon = btn.querySelector('i');

      if (state.wishlist.has(destName)) {
        state.wishlist.delete(destName);
        btn.classList.remove('active');
        icon.className = 'fa-regular fa-heart';
        showToast(`Removed ${destName} from Wishlist`);
      } else {
        state.wishlist.add(destName);
        btn.classList.add('active');
        icon.className = 'fa-solid fa-heart';
        showToast(`Added ${destName} to Wishlist ❤️`);
      }

      wishlistCount.textContent = state.wishlist.size;
    });
  });

  wishlistBtn.addEventListener('click', () => {
    if (state.wishlist.size === 0) {
      showToast('Your wishlist is currently empty. Click ❤️ on destinations to save!');
    } else {
      const items = Array.from(state.wishlist).join(', ');
      modalTitle.textContent = 'YOUR SAVED DESTINATIONS';
      modalSubtitle.textContent = `${state.wishlist.size} Saved Items`;
      modalBodyContent.innerHTML = `
        <div style="padding: 10px 0;">
          <p style="font-size: 1rem; color: #0F172A; margin-bottom: 16px;">Saved Destinations: <strong>${items}</strong></p>
          <button class="btn-primary" onclick="alert('Proceeding to customized package booking for saved items!')">Book All Saved Destinations</button>
        </div>
      `;
      openModal();
    }
  });

  /* ==========================================================================
     7. Package Buttons & Newsletter Helpers
     ========================================================================== */

  btnBookPackages.forEach(btn => {
    btn.addEventListener('click', () => {
      const pkg = btn.getAttribute('data-pkg');
      showToast(`⚡ Redirecting to instant checkout for: ${pkg}`);
    });
  });

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input');
    if (input.value) {
      showToast(`✨ Thanks for subscribing! VIP promo code sent to ${input.value}`);
      input.value = '';
    }
  });

  document.getElementById('sign-in-btn').addEventListener('click', () => {
    modalTitle.textContent = 'WELCOME BACK TO GLOBALVISTA';
    modalSubtitle.textContent = 'Sign in to access your saved trips & AI itineraries';
    modalBodyContent.innerHTML = `
      <form id="auth-form" style="display: flex; flex-direction: column; gap: 14px;">
        <input type="email" placeholder="Email Address" required style="padding: 12px 16px; border: 1px solid #CBD5E1; border-radius: 12px; font-size: 0.95rem;">
        <input type="password" placeholder="Password" required style="padding: 12px 16px; border: 1px solid #CBD5E1; border-radius: 12px; font-size: 0.95rem;">
        <button type="submit" class="btn-primary" style="justify-content: center; width: 100%; font-size: 1rem;">Sign In</button>
      </form>
    `;
    openModal();

    document.getElementById('auth-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal();
      showToast('👋 Welcome back! Signed in as Member');
    });
  });

  /* ==========================================================================
     Modal & Toast Helpers
     ========================================================================== */

  function openModal() {
    bookingModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    bookingModal.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }

  modalCloseBtn.addEventListener('click', closeModal);
  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) closeModal();
  });

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-info text-accent"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }
});
