const prices = { Kyoto: 8400, Iceland: 12900, 'New York': 15200, Maldives: 9900, Cairo: 11100, Reykjavik: 13600 };
const destination = document.querySelector('#destination');
const origin = document.querySelector('#origin');
const travellers = document.querySelector('#travellers');
const dateInput = document.querySelector('#travel-date');
const fareEstimate = document.querySelector('#fare-estimate');
const bookingForm = document.querySelector('#booking-form');
const accountModal = document.querySelector('#account-modal');
const reviewModal = document.querySelector('#review-modal');
const authForm = document.querySelector('#auth-form');
const toast = document.querySelector('#booking-toast');
const storageKeys = { user: 'teleportExpressDemoUser', requests: 'teleportExpressDemoRequests' };
let currentUser = readStorage(storageKeys.user, null);
let requests = readStorage(storageKeys.requests, []);
let pendingTrip = null;
let authMode = 'login';
let toastTimeout;

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    showToast('Demo storage unavailable', 'Your browser did not allow saving this demo profile.');
  }
}

const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = localDate;
dateInput.value = localDate;

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function updateFare() {
  const cost = prices[destination.value];
  fareEstimate.textContent = cost ? `${formatINR(cost * Number(travellers.value))} total` : 'Choose a destination';
}

destination.addEventListener('change', updateFare);
travellers.addEventListener('change', updateFare);

document.querySelectorAll('.destination-card').forEach((card) => {
  card.querySelector('.destination-select').addEventListener('click', () => {
    destination.value = card.dataset.destination;
    updateFare();
    document.querySelector('#booking').scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelector('#swap-route').addEventListener('click', () => {
  const previousOrigin = origin.value;
  const destinationChoices = [...destination.options].map((option) => option.value);
  if (destinationChoices.includes(previousOrigin)) destination.value = previousOrigin;
  origin.value = destination.value || 'Delhi';
  if (origin.value === previousOrigin) origin.value = 'Delhi';
  updateFare();
});

function setModal(modal, open) {
  modal.classList.toggle('open', open);
  modal.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('modal-open', open);
}

function openAccount() {
  document.querySelector('#auth-view').classList.toggle('hidden', Boolean(currentUser));
  document.querySelector('#member-view').classList.toggle('hidden', !currentUser);
  if (currentUser) renderDashboard();
  setModal(accountModal, true);
}

function updateMemberButton() {
  const label = document.querySelector('#member-label');
  label.textContent = currentUser ? `Hi, ${currentUser.name.split(' ')[0]}` : 'Traveller login';
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll('.auth-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.authMode === mode));
  const nameField = document.querySelector('.register-only');
  const nameInput = document.querySelector('#auth-name');
  nameField.classList.toggle('hidden', mode !== 'register');
  nameInput.required = mode === 'register';
  document.querySelector('#auth-password').autocomplete = mode === 'register' ? 'new-password' : 'current-password';
  document.querySelector('#auth-submit').innerHTML = mode === 'register' ? 'Create traveller profile <span>↗</span>' : 'Sign in <span>↗</span>';
  document.querySelector('#auth-error').textContent = '';
}

document.querySelector('#account-open').addEventListener('click', openAccount);
document.querySelectorAll('[data-auth-mode]').forEach((button) => button.addEventListener('click', () => setAuthMode(button.dataset.authMode)));

authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!authForm.reportValidity()) return;
  const email = document.querySelector('#auth-email').value.trim().toLowerCase();
  const enteredName = document.querySelector('#auth-name').value.trim();
  if (authMode === 'register' && enteredName.length < 2) {
    document.querySelector('#auth-error').textContent = 'Please enter a name with at least two characters.';
    return;
  }
  const name = authMode === 'register' ? enteredName : (email.split('@')[0].replace(/[._-]/g, ' ') || 'Traveller');
  currentUser = { name, email };
  writeStorage(storageKeys.user, currentUser);
  updateMemberButton();
  authForm.reset();
  setAuthMode('login');
  if (pendingTrip) {
    setModal(accountModal, false);
    openReview(pendingTrip);
    pendingTrip = null;
  } else {
    openAccount();
    showToast('Welcome aboard', 'Your demo traveller profile is ready.');
  }
});

function collectTrip() {
  const cost = prices[destination.value] * Number(travellers.value);
  return {
    origin: origin.options[origin.selectedIndex].text,
    destination: destination.options[destination.selectedIndex].text,
    place: destination.value,
    date: dateInput.value,
    travellers: Number(travellers.value),
    fare: cost,
  };
}

function openReview(trip) {
  document.querySelector('#review-origin').textContent = trip.origin;
  document.querySelector('#review-destination').textContent = trip.destination;
  document.querySelector('#review-date').textContent = formatDate(trip.date);
  document.querySelector('#review-travellers').textContent = `${trip.travellers} traveller${trip.travellers === 1 ? '' : 's'}`;
  document.querySelector('#review-fare').textContent = formatINR(trip.fare);
  setModal(reviewModal, true);
}

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!bookingForm.reportValidity()) return;
  const trip = collectTrip();
  if (!currentUser) {
    pendingTrip = trip;
    setAuthMode('login');
    document.querySelector('#auth-view').classList.remove('hidden');
    document.querySelector('#member-view').classList.add('hidden');
    setModal(accountModal, true);
    document.querySelector('#auth-error').textContent = 'Sign in or create a traveller profile to review this trip.';
    return;
  }
  openReview(trip);
});

document.querySelector('#save-request').addEventListener('click', () => {
  if (!currentUser) return;
  const trip = collectTrip();
  const request = {
    id: `${Date.now()}`,
    ...trip,
    email: currentUser.email,
    status: 'AWAITING REVIEW',
    savedAt: new Date().toISOString(),
  };
  requests = [request, ...requests];
  writeStorage(storageKeys.requests, requests);
  setModal(reviewModal, false);
  renderDashboard();
  showToast('Trip request saved', 'It is pending in My account. No payment was taken.');
});

function renderDashboard() {
  if (!currentUser) return;
  document.querySelector('#member-title').textContent = `Welcome, ${currentUser.name.split(' ')[0]}.`;
  document.querySelector('#profile-email').textContent = currentUser.email;
  const userRequests = requests.filter((request) => request.email === currentUser.email);
  document.querySelector('#request-count').textContent = `${userRequests.length} saved`;
  const list = document.querySelector('#trip-list');
  list.replaceChildren();
  if (!userRequests.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-trips';
    empty.innerHTML = '<span>✧</span><b>No trips on your horizon yet.</b><small>Your reviewed requests will appear here.</small>';
    list.append(empty);
    return;
  }
  userRequests.forEach((request) => {
    const card = document.createElement('article');
    card.className = 'trip-item';
    const details = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = `${request.place} · ${request.travellers} traveller${request.travellers === 1 ? '' : 's'}`;
    const meta = document.createElement('p');
    meta.textContent = `${request.origin} → ${request.destination} · ${formatDate(request.date)} · ${formatINR(request.fare)}`;
    const status = document.createElement('span');
    status.className = 'trip-status';
    status.textContent = request.status;
    details.append(title, meta);
    card.append(details, status);
    list.append(card);
  });
}

document.querySelector('#sign-out').addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem(storageKeys.user);
  updateMemberButton();
  setModal(accountModal, false);
  showToast('Signed out', 'Your demo trip requests remain saved on this device.');
});

document.querySelectorAll('[data-close-modal]').forEach((button) => {
  button.addEventListener('click', (event) => {
    setModal(button.closest('.modal-shell'), false);
  });
});

document.querySelectorAll('.modal-shell').forEach((modal) => {
  modal.addEventListener('click', (event) => {
    if (event.target === modal) setModal(modal, false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') document.querySelectorAll('.modal-shell.open').forEach((modal) => setModal(modal, false));
});

function showToast(title, copy) {
  document.querySelector('#toast-title').textContent = title;
  document.querySelector('#toast-copy').textContent = copy;
  toast.classList.add('visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('visible'), 6500);
}

document.querySelector('#close-toast').addEventListener('click', () => {
  toast.classList.remove('visible');
  clearTimeout(toastTimeout);
});

updateMemberButton();
updateFare();
