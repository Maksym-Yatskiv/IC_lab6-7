import './scss/main.scss';


type Booking = {
    id: string;
    name: string;
    phone: string;
    email: string;
    restaurant: string;
    date: string;
    time: string;
    table: string;
};

const BIN_ID = '690b45f6ae596e708f463078';
const BASE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

const CURRENT_USER = {
    name: 'Maksym Yatskiv',
    phone: '0931234567',
    email: 'maksym.yatskiv@knu.ua'
};

async function fetchBookings(): Promise<Booking[]> {
    const res = await fetch(`${BASE_URL}/latest`, {
        headers: {
            Accept: 'application/json',
        }
    });

    if (!res.ok) {
        const txt = await res.text();
        throw new Error(`GET /latest failed: ${res.status} ${txt}`);
    }

    const payload = await res.json();

    const rec = payload && payload.record ? payload.record : [];
    if (Array.isArray(rec)) return rec as Booking[];

    if (rec && Array.isArray(rec.bookings)) return rec.bookings as Booking[];

    return [];
}

export async function writeBookingsToBin(bookings: Booking[]): Promise<void> {
    const res = await fetch(BASE_URL, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookings)
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to write bookings: ${res.status} ${text}`);
    }
}


async function deleteBookingById(id: string): Promise<void> {
    const payload = await fetchBookings();

    const filtered = payload.filter((b: any) => String(b.id) !== String(id));
    await writeBookingsToBin(filtered);
}

function formatBookingLine(b: Booking) {
    const dateStr = b.date;
    const timeStr = b.time;
    const tableStr = b.table;
    const restaurant = b.restaurant;
    const id = String(b.id);
    return `
        <div class="booking-item" data-id="${id}">
            <div class="booking-info">
                <span class="booking-tim">${dateStr} ${timeStr}</span>
                <span class="booking-restaurant">${restaurant}</span>
                <span class="booking-table">Стіл #${tableStr}</span>
            </div>
            <div class="booking-actions">
                <button class="cancel-booking" data-id="${id}">Скасувати бронювання</button>
            </div>
        </div>
    `;
}

function showMessage(msg: string, type: 'ok'|'err' = 'ok') {
    if (type === 'ok') {
        alert(msg);
    } else {
        alert('Помилка: ' + msg);
    }
}

async function renderProfile() {
    const nameEl = document.getElementById('user-name');
    const phoneEl = document.getElementById('user-phone');
    const emailEl = document.getElementById('user-email');
    if (nameEl) nameEl.textContent = CURRENT_USER.name;
    if (phoneEl) phoneEl.textContent = CURRENT_USER.phone;
    if (emailEl) emailEl.textContent = CURRENT_USER.email;

    const listEl = document.querySelector('.booking-list') as HTMLElement | null;
    if (!listEl) return;

    listEl.innerHTML = '<p>Завантаження бронювань…</p>';

    try {
        const all = await fetchBookings();

        const mine = all.filter(b =>
            (b.email && b.email === CURRENT_USER.email) || 
                (b.phone && b.phone === CURRENT_USER.phone)
        );

       if (!mine || mine.length === 0) {
           listEl.innerHTML = '<p>У вас немає бронювань.</p>';
           return;
       }

       listEl.innerHTML = mine.map(formatBookingLine).join('\n');

       listEl.querySelectorAll('.cancel-booking').forEach(btn => {
           btn.addEventListener('click', async (e) => {
               const id = (btn as HTMLElement).getAttribute('data-id');
               if (!id) return;
               if (!confirm('Ви дійсно хочете скасувати це бронювання?')) return;
               try {
                   await deleteBookingById(id);
                   showMessage('Бронювання скасовано', 'ok');

                   await renderProfile();
               } catch (err: any) {
                   console.error(err);
                   showMessage(err.message || 'Не вдалося скасувати бронювання', 'err');
               }
           });
       });

    } catch (err: any) {
        console.error(err);
        listEl.innerHTML = '<p>Не вдалося завантажити бронювання.</p>';
        showMessage(err.message || 'Помилка при завантаженні', 'err');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const listEl = document.querySelector('.booking-list') as HTMLElement | null;
    if (listEl) listEl.innerHTML = '';

    renderProfile();
});
