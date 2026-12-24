/**
 * Mock API gateway for end-to-end tests and offline UI work. Not used in production.
 *
 * Serves the same /api routes as api-gateway with an in-memory data set: stations and trains,
 * search, availability and seats, bookings (create / pay / cancel), PNR, profile, and the admin
 * console. Test account: asha@example.com / Secret123 (role ADMIN, so the console is reachable).
 *
 *   MOCK_API_PORT  port to listen on (default 4000, the gateway's port)
 *   MOCK_LATENCY   multiplier for the simulated network delay (default 1; e2e uses 0.2)
 *
 * Test hooks: POST /__mock/fail-next-create makes the next booking fail with 409 (seat taken).
 * An "Authorization: Bearer expired" header gets 401, to exercise the token refresh.
 */
const http = require('http');
const { URL } = require('url');

const user = { id: 'u1', firstName: 'Asha', lastName: 'Verma', email: 'asha@example.com', role: 'ADMIN', hasPassword: true };
const STATIONS = [
  { name: 'New Delhi', code: 'NDLS', stationId: 's1' },
  { name: 'Mathura Junction', code: 'MTJ', stationId: 's2' },
  { name: 'Kota Junction', code: 'KOTA', stationId: 's3' },
  { name: 'Vadodara Junction', code: 'BRC', stationId: 's4' },
  { name: 'Surat', code: 'ST', stationId: 's5' },
  { name: 'Mumbai Central', code: 'BCT', stationId: 's6' },
  { name: 'Mumbai CSMT', code: 'CSMT', stationId: 's7' },
  { name: 'Howrah Junction', code: 'HWH', stationId: 's8' },
];
const st = (code) => STATIONS.find((s) => s.code === code);

function route(stops) {
  return stops.map(([code, arr, dep, km], i) => ({
    stationId: st(code).stationId, stationName: st(code).name, stationCode: code,
    sequenceNumber: i + 1, arrivalTime: arr, departureTime: dep, distanceFromOrigin: km,
  }));
}

const TRAINS = [
  { trainId: 't1', trainNumber: '12952', trainName: 'Mumbai Rajdhani', trainType: 'RAJDHANI', runningDays: [0,1,2,3,4,5,6],
    route: route([['NDLS', null, '16:55', 0], ['KOTA', '21:40', '21:50', 465], ['BRC', '03:48', '03:58', 993], ['ST', '05:28', '05:33', 1122], ['BCT', '08:35', null, 1386]]),
    classes: { '1A': 20, '2A': 60, '3A': 120 } },
  { trainId: 't2', trainNumber: '22210', trainName: 'Mumbai Duronto', trainType: 'DURONTO', runningDays: [1,3,5],
    route: route([['NDLS', null, '23:00', 0], ['BCT', '15:55', null, 1386]]),
    classes: { '1A': 10, '2A': 40, '3A': 140, SL: 0 } },
  { trainId: 't3', trainNumber: '12904', trainName: 'Golden Temple Mail', trainType: 'EXPRESS', runningDays: [0,1,2,3,4,5,6],
    route: route([['NDLS', null, '07:20', 0], ['MTJ', '09:05', '09:10', 141], ['KOTA', '13:45', '13:55', 465], ['BRC', '21:30', '21:40', 993], ['ST', '23:40', '23:45', 1122], ['BCT', '04:05', null, 1386]]),
    classes: { '2A': 30, '3A': 90, SL: 300, '2S': 80 } },
  { trainId: 't4', trainNumber: '22440', trainName: 'Vande Bharat Express', trainType: 'VANDE_BHARAT', runningDays: [2,4,6],
    route: route([['NDLS', null, '06:00', 0], ['KOTA', '10:30', '10:32', 465], ['BCT', '20:10', null, 1386]]),
    classes: { EC: 50, CC: 400 } },
];

const today = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
// Seed dates are relative to today so the data never goes stale.
const daysFromNow = (n) => iso(new Date(Date.now() + n * 864e5));
const LATENCY = Number(process.env.MOCK_LATENCY ?? 1);

function search(from, to, date) {
  const f = st(from), t = st(to);
  if (!f) return { trains: [], message: `Station "${from}" not found. Please select a valid station from the suggestions.` };
  if (!t) return { trains: [], message: `Station "${to}" not found. Please select a valid station from the suggestions.` };
  const day = new Date(date + 'T00:00:00Z').getUTCDay();
  const trains = TRAINS.map((tr) => {
    const fh = tr.route.find((r) => r.stationCode === from), th = tr.route.find((r) => r.stationCode === to);
    if (!fh || !th || fh.sequenceNumber >= th.sequenceNumber) return null;
    const runs = tr.runningDays.includes(day);
    return {
      ...tr, runsOnSelectedDate: runs, classes: undefined,
      from: { name: fh.stationName, code: from, departure: fh.departureTime, stationId: fh.stationId, sequenceNumber: fh.sequenceNumber },
      to: { name: th.stationName, code: to, arrival: th.arrivalTime, stationId: th.stationId, sequenceNumber: th.sequenceNumber },
      seatSummary: { classes: tr.classes },
      schedule: runs ? { scheduleId: `${tr.trainId}-${date}`, departureDate: `${date}T00:00:00.000Z`, status: 'ACTIVE' } : null,
    };
  }).filter(Boolean);
  return { from: { resolved: f.name, code: from }, to: { resolved: t.name, code: to }, date, count: trains.length, trains };
}

const FARES = { '1A': 4755, '2A': 2840, '3A': 2015, SL: 765, '2S': 445, EC: 3330, CC: 1640 };
function availability(scheduleId) {
  const tr = TRAINS.find((t) => scheduleId.startsWith(t.trainId));
  const classes = {};
  Object.entries(tr.classes).forEach(([c, total], i) => {
    const available = total === 0 ? 0 : (i % 3 === 1 ? 0 : Math.round(total * 0.4));
    classes[c] = { totalSeats: total || 72, available, locked: 0, booked: (total || 72) - available, fare: FARES[c] };
  });
  return { scheduleId, status: 'ACTIVE', classes };
}


// ── Booking mock: seats per class, bookings move PAYMENT_PENDING → CONFIRMING → CONFIRMED ──
const TYPES = ['LOWER', 'MIDDLE', 'UPPER', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER'];
const COACH = { '1A': 'H', '2A': 'A', '3A': 'B', SL: 'S', '2S': 'D', EC: 'E', CC: 'C' };
const taken = new Set();
function seats(scheduleId, tc) {
  const list = [];
  for (let c = 1; c <= 2; c++) for (let n = 1; n <= 8; n++) {
    const seatId = `${scheduleId}-${tc}-${c}-${n}`;
    const booked = (c === 1 && n <= 5) || taken.has(seatId) || tc === '2A';
    list.push({ seatId, seatNumber: (c - 1) * 8 + n, coach: `${COACH[tc]}${c}`, seatType: TYPES[n - 1], price: FARES[tc] + (n % 3 === 1 ? 40 : 0), travelClass: tc, status: booked ? 'BOOKED' : 'AVAILABLE', segmentStatus: booked ? 'UNAVAILABLE' : 'AVAILABLE' });
  }
  return { scheduleId, totalSeats: 16, seats: list };
}
const bookings = new Map();
const ST = { NDLS: { name: 'New Delhi', code: 'NDLS' }, BCT: { name: 'Mumbai Central', code: 'BCT' }, HWH: { name: 'Howrah Jn', code: 'HWH' }, SBC: { name: 'KSR Bengaluru', code: 'SBC' } };
const seed = (id, pnr, status, date, from, to, tc, train, pax, amount, created) => bookings.set(id, {
  id, pnr, status, travelClass: tc, trainName: train[0], trainNumber: train[1], departureDate: date + 'T00:00:00.000Z',
  from: ST[from], to: ST[to], totalAmount: amount, seatIds: status === 'WAITLISTED' ? [] : ['x'], seatCount: pax.length,
  createdAt: created || new Date(Date.now() - 20 * 864e5).toISOString(), lockExpiresAt: null,
  passengers: pax.map((n, i) => status === 'WAITLISTED'
    ? { id: id + i, name: n, age: 30 + i, gender: 'FEMALE', status: `WL #${4 + i} (${tc})`, coach: `WL (${tc})`, seat: `WL #${4 + i}`, berth: 'Waitlist' }
    : { id: id + i, name: n, age: 30 + i, gender: 'MALE', status: 'CNF', coach: 'A1', seat: `${12 + i} (LOWER)`, berth: 'LOWER' }),
});
seed('bk_up1', '4102938475', 'CONFIRMED', daysFromNow(10), 'NDLS', 'HWH', '2A', ['Howrah Rajdhani', '12302'], ['Asha Verma', 'Ravi Verma'], 5680);
seed('bk_up2', '4209384756', 'WAITLISTED', daysFromNow(25), 'BCT', 'NDLS', '3A', ['August Kranti', '12953'], ['Asha Verma'], 2015);
seed('bk_past', '4310293847', 'CONFIRMED', daysFromNow(-42), 'SBC', 'NDLS', 'SL', ['Karnataka Exp', '12627'], ['Asha Verma'], 865);
seed('bk_can', '4410293847', 'CANCELLED', daysFromNow(6), 'NDLS', 'BCT', '3A', ['Mumbai Rajdhani', '12952'], ['Asha Verma'], 2015);
seed('bk_fail', '4510293847', 'FAILED', daysFromNow(4), 'NDLS', 'BCT', '3A', ['Mumbai Rajdhani', '12952'], ['Asha Verma'], 2015);

let failNextCreate = 0;
function view(bk) {
  const age = Date.now() - bk.paidAt;
  let status = bk.status;
  if (bk.paidAt) status = age < 4000 ? 'CONFIRMING' : (bk.seatIds.length ? 'CONFIRMED' : 'WAITLISTED');
  return { ...bk, status };
}

// ── Admin mock ──
const ADM_STATIONS = STATIONS.map((x, i) => ({ id: x.stationId, name: x.name, code: x.code, city: x.name.split(' ')[0], state: ['Delhi','UP','Rajasthan','Gujarat','Gujarat','Maharashtra','Maharashtra','West Bengal'][i] }));
const admTrain = (t) => ({
  id: t.trainId, trainNumber: t.trainNumber, trainName: t.trainName, trainType: t.trainType, runningDays: t.runningDays,
  totalSeats: Object.values(t.classes).reduce((a, b) => a + b, 0),
  seats: Object.entries(t.classes).flatMap(([c, n]) => Array.from({ length: Math.min(n, 5) }, (_, i) => ({ seatNumber: i + 1, travelClass: c, price: FARES[c] + i * 10, seatType: 'LOWER' }))),
  route: t.route.length ? { routeStations: t.route.map((r) => ({ id: r.stationId + r.sequenceNumber, sequenceNumber: r.sequenceNumber, arrivalTime: r.arrivalTime, departureTime: r.departureTime, distanceFromOrigin: r.distanceFromOrigin, station: { name: r.stationName, code: r.stationCode } })) } : null,
});
const cancelledRuns = new Set();
const extraTrains = [];
function admSchedules(date) {
  const day = new Date(date + 'T00:00:00').getDay();
  return [...TRAINS, ...extraTrains].filter((t) => t.route.length && t.runningDays.includes(day)).map((t) => {
    const id = `${t.trainId}-${date}`;
    return { id, trainId: t.trainId, departureDate: date + 'T00:00:00.000Z', status: cancelledRuns.has(id) ? 'CANCELLED' : 'ACTIVE', train: admTrain(t) };
  });
}
http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    const json = (status, data, delay = 350) => setTimeout(() => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    }, delay * LATENCY);
    const b = body ? JSON.parse(body) : {};
    const p = url.pathname;
    if (p === '/api/users/auth/refresh') {
      return b.refreshToken === 'r' ? json(200, { accessToken: 'a', refreshToken: 'r' }, 200) : json(401, { message: 'Invalid refresh token' }, 200);
    }
    if (req.headers.authorization === 'Bearer expired' && !p.startsWith('/api/users/auth/')) {
      return json(401, { message: 'Token expired' }, 100);
    }
    if (p === '/api/search/autocomplete') {
      const q = url.searchParams.get('q').toLowerCase();
      return json(200, { data: STATIONS.filter((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().startsWith(q)) }, 150);
    }
    if (p === '/api/search/trains') return json(200, { data: search(url.searchParams.get('from'), url.searchParams.get('to'), url.searchParams.get('date') || iso(today)) }, 700);
    const av = p.match(/^\/api\/inventory\/schedules\/(.+)\/availability$/);
    if (av) return json(200, { data: availability(av[1]) }, 500);
    const st = p.match(/^\/api\/inventory\/schedules\/(.+)\/seats$/);
    if (st) return json(200, { data: seats(st[1], url.searchParams.get('travelClass')) }, 400);
    if (p === '/api/bookings/bookings' && req.method === 'POST') {
      if (failNextCreate > 0) { failNextCreate--; return json(409, { success: false, error: 'SEATS_LOCKED', message: 'One or more seats are being booked by another user.' }, 600); }
      const id = 'bk_' + Math.random().toString(36).slice(2, 8);
      const all = seats(b.scheduleId, b.travelClass).seats;
      const chosen = b.seatIds.map((sid) => all.find((x) => x.seatId === sid));
      chosen.forEach((x) => taken.add(x.seatId));
      const total = chosen.reduce((n, x) => n + x.price, 0) + (b.passengers.length - chosen.length) * FARES[b.travelClass];
      const bk = {
        id, pnr: String(Math.floor(4e9 + Math.random() * 5e9)), status: 'PAYMENT_PENDING', travelClass: b.travelClass,
        trainName: 'Mumbai Rajdhani', trainNumber: '12952', departureDate: b.scheduleId.slice(3) + 'T00:00:00.000Z',
        totalAmount: total, seatIds: b.seatIds, from: ST.NDLS, to: ST.BCT, seatCount: b.passengers.length, createdAt: new Date().toISOString(), lockExpiresAt: new Date(Date.now() + 600000).toISOString(),
        passengers: b.passengers.map((px, i) => chosen[i]
          ? { id: 'p' + i, ...px, status: 'CNF', coach: chosen[i].coach, seat: `${chosen[i].seatNumber} (${chosen[i].seatType})`, berth: chosen[i].seatType }
          : { id: 'p' + i, ...px, status: `WL #${i + 3} (${b.travelClass})`, coach: `WL (${b.travelClass})`, seat: `WL #${i + 3}`, berth: 'Waitlist' }),
      };
      bookings.set(id, bk);
      return json(201, { success: true, data: { bookingId: id, pnr: bk.pnr, status: 'PAYMENT_PENDING', totalAmount: total, lockExpiresAt: bk.lockExpiresAt, paymentOrder: { paymentOrderId: 'po1', gatewayOrderId: 'order_test', amount: total * 100, currency: 'INR', keyId: 'rzp_test_x' } } }, 900);
    }
    if (p === '/api/bookings/bookings' && req.method === 'GET') {
      const all = [...bookings.values()].map(view).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return json(200, { success: true, data: { bookings: all, pagination: { page: 1, limit: 20, total: all.length, totalPages: 1 } } }, 500);
    }
    const cn = p.match(/^\/api\/bookings\/bookings\/([^/]+)\/cancel$/);
    if (cn) {
      const bk = bookings.get(cn[1]);
      if (!bk) return json(404, { success: false, message: 'Booking not found' });
      bk.status = 'CANCELLED'; delete bk.paidAt;
      return json(200, { success: true, message: 'Booking cancelled successfully', data: {} }, 900);
    }
    const pn = p.match(/^\/api\/bookings\/pnr\/(\d+)$/);
    if (pn) {
      const bk = [...bookings.values()].find((x) => x.pnr === pn[1]);
      if (!bk) return json(404, { success: false, message: `No ticket reservation record found for PNR: ${pn[1]}` }, 500);
      const v = view(bk);
      return json(200, { success: true, data: {
        pnr: v.pnr, trainNumber: v.trainNumber, trainName: v.trainName, departureDate: v.departureDate, status: v.status, travelClass: v.travelClass,
        chartStatus: 'CHART NOT PREPARED', from: v.from.name, to: v.to.name, seatCount: v.seatCount,
        passengers: v.passengers.map((x) => ({ age: x.age, gender: x.gender, status: x.status === 'CNF' ? (v.status === 'CANCELLED' ? 'CAN (Cancelled)' : 'CNF (Confirmed)') : x.status + ' (Waitlist)', coach: x.coach, seat: x.seat, berth: x.berth })),
      } }, 600);
    }
    if (p === '/api/users/user/profile' && req.method === 'PUT') { Object.assign(user, b); return json(200, { success: true, data: { user } }, 600); }
    if (p === '/api/users/user/profile' && req.method === 'DELETE') return json(200, { success: true }, 600);
    if (p === '/api/users/user/change-password') return b.oldPassword === 'Secret123' ? json(200, { success: true }, 500) : json(400, { success: false, message: 'Current password is incorrect' }, 500);
    const gb = p.match(/^\/api\/bookings\/bookings\/([^/]+)(\/verify-payment)?$/);
    if (gb) {
      const bk = bookings.get(gb[1]);
      if (!bk) return json(404, { success: false, message: 'Booking not found' });
      if (gb[2]) { bk.paidAt = Date.now(); return json(200, { success: true, data: { bookingId: bk.id, paymentStatus: 'CAPTURED' } }, 500); }
      return json(200, { success: true, data: view(bk) });
    }
    if (p === '/api/admins/stations/station' && req.method === 'GET') {
      const q = (url.searchParams.get('search') || '').toLowerCase();
      const rows = ADM_STATIONS.filter((x) => !q || x.name.toLowerCase().includes(q) || x.code.toLowerCase().includes(q) || x.city.toLowerCase().includes(q));
      return json(200, { success: true, data: rows, pagination: { page: 1, limit: 100, total: rows.length, totalPages: 1 } }, 300);
    }
    if (p === '/api/admins/stations/station' && req.method === 'POST') {
      if (ADM_STATIONS.some((x) => x.code === b.code)) return json(409, { success: false, message: 'Station with this code already exists' }, 400);
      const row = { id: 's' + (ADM_STATIONS.length + 1), ...b }; ADM_STATIONS.push(row); STATIONS.push({ name: b.name, code: b.code, stationId: row.id });
      return json(201, { success: true, data: row }, 500);
    }
    if (p === '/api/admins/trains/train' && req.method === 'GET') {
      const q = (url.searchParams.get('search') || '').toLowerCase();
      return json(200, { success: true, data: [...TRAINS, ...extraTrains].map(admTrain).filter((t) => !q || t.trainNumber.includes(q) || t.trainName.toLowerCase().includes(q)) }, 400);
    }
    if (p === '/api/admins/trains/train' && req.method === 'POST') {
      if ([...TRAINS, ...extraTrains].some((t) => t.trainNumber === b.trainNumber)) return json(409, { success: false, message: 'Train with this number already exists' }, 400);
      const classes = {}; b.seats.forEach((x) => (classes[x.travelClass] = (classes[x.travelClass] || 0) + 1));
      const t = { trainId: 'tx' + (extraTrains.length + 1), trainNumber: b.trainNumber, trainName: b.trainName, trainType: b.trainType, runningDays: b.runningDays, route: [], classes, seatsRaw: b.seats };
      extraTrains.push(t);
      return json(201, { success: true, data: { id: t.trainId, trainNumber: t.trainNumber, trainName: t.trainName } }, 700);
    }
    const tr = p.match(/^\/api\/admins\/trains\/train\/([^/]+)$/);
    if (tr) { const t = [...TRAINS, ...extraTrains].find((x) => x.trainId === tr[1]); return t ? json(200, { success: true, data: admTrain(t) }, 300) : json(404, { success: false, message: 'Train not found' }); }
    if (p === '/api/admins/trains/route' && req.method === 'POST') {
      const t = extraTrains.find((x) => x.trainId === b.trainId);
      if (!t) return json(404, { success: false, message: 'Train not found' });
      t.route = b.stations.map((x) => { const s0 = ADM_STATIONS.find((y) => y.id === x.stationId); return { stationId: x.stationId, stationName: s0.name, stationCode: s0.code, sequenceNumber: x.sequenceNumber, arrivalTime: x.arrivalTime, departureTime: x.departureTime, distanceFromOrigin: x.distanceFromOrigin }; });
      return json(201, { success: true, data: {} }, 700);
    }
    if (p === '/api/admins/schedules/schedule' && req.method === 'GET') return json(200, { success: true, data: admSchedules(url.searchParams.get('date')) }, 400);
    if (p === '/api/admins/schedules/schedule' && req.method === 'POST') return json(201, { success: true, data: {} }, 500);
    const cs = p.match(/^\/api\/admins\/schedules\/schedule\/(.+)$/);
    if (cs) { cancelledRuns.add(cs[1]); return json(200, { success: true, data: {} }, 600); }
    if (p === '/api/admin/system-health') {
      const names = [['API Gateway', 4000], ['User Service', 4001], ['Search Service', 4002], ['Admin Service', 4003], ['Notification Service', 4004], ['Booking Service', 4005], ['Payment Service', 4006], ['Inventory Service', 4007]];
      return json(200, { success: true, timestamp: new Date().toISOString(), services: names.map(([name, port]) => name === 'Notification Service'
        ? { name, port, status: 'DOWN', latency: 'Timeout', live: false, error: 'connect ECONNREFUSED 127.0.0.1:4004' }
        : { name, port, status: 'OPERATIONAL', latency: `${5 + port % 13}ms`, live: true }),
        infrastructure: [{ name: 'Elasticsearch Cluster', status: 'Healthy' }] }, 500);
    }
    if (p === '/__mock/fail-next-create') { failNextCreate = 1; return json(200, { ok: true }, 0); }
    switch (p) {
      case '/api/users/auth/send-otp': return json(200, { success: true });
      case '/api/users/auth/verify-otp': return b.otp === '123456' ? json(201, { success: true }) : json(400, { message: 'Invalid or expired OTP' });
      case '/api/users/auth/login': return json(200, { accessToken: 'a', refreshToken: 'r', loggedInUser: { ...user, email: b.email } });
      case '/api/users/user/profile': return json(200, { data: { user } });
      case '/api/users/auth/logout': return json(200, { success: true });
      default: return json(404, { message: 'Not found' });
    }
  });
}).listen(Number(process.env.MOCK_API_PORT || 4000), function () {
  console.log(`mock API on http://localhost:${this.address().port}`);
});
