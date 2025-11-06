import './scss/booking.scss';


export type Booking = {
    id: string;
    name: string;
    phone: string;
    email: string;
    restaurant: string;
    date: string;
    time: string;
    table: string;
};

const BASE_URL = `https://api.jsonbin.io/v3/b/690b45f6ae596e708f463078`;

export async function fetchBookings(): Promise<Booking[]> {
    const res = await fetch(`${BASE_URL}/latest`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
        }
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to fetch bookings: ${res.status} ${text}`);
    }

    const payload = await res.json();

    const record = payload && payload.record ? payload.record : null;
    if (!record) return [];

    if (!Array.isArray(record)) {
        if (Array.isArray(record.bookings)) return record.bookings;

        throw new Error('Unexpected bin format: expected array or { bookings: [...] }');
    }
    return record;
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

export async function addBookingToBin(newBooking: Booking): Promise<Booking> {
    const bookings = await fetchBookings();
    bookings.push(newBooking);
    await writeBookingsToBin(bookings);
    return newBooking;
}

export async function deleteBookingFromBin(id: string): Promise<void> {
    const bookings = await fetchBookings();
    const filtered = bookings.filter(b => String(b.id) !== String(id));
    await writeBookingsToBin(filtered);
}






const user = {
    name: "Maksym Yatskiv",
    phone: "0931234567",
    email: "maksym.yatskiv@knu.ua"
};

document.addEventListener('DOMContentLoaded', () => {
    const restaurantSelect = document.getElementById('restaurantSelect') as HTMLSelectElement;
    const dateInput = document.getElementById('date') as HTMLInputElement;
    const timeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.time-slot'));
    const tablePins = Array.from(document.querySelectorAll<HTMLButtonElement>('.table-pin'));
    const submitBtn = document.getElementById('submitBooking') as HTMLButtonElement;

    let selectedTime = '';
    let selectedTable = '';

    // select time
    timeButtons.forEach(btn => btn.addEventListener('click', () => {
        timeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTime = btn.dataset.time || '';

        updateDisabledTables();
    }));

    // select table
    tablePins.forEach(pin => pin.addEventListener('click', () => {
        if (pin.disabled) return;
        tablePins.forEach(p => p.classList.remove('selected'));
        pin.classList.add('selected');
        selectedTable = pin.dataset.table || '';
    }));

    // when restaurant/date change, refresh disabled tables
    [restaurantSelect, dateInput].forEach(el => {
        el?.addEventListener('change', () => updateDisabledTables());
    });

    async function updateDisabledTables() {
        const restaurant = restaurantSelect?.value;
        const date = dateInput?.value;
        const time = selectedTime;

        // reset
        tablePins.forEach(pin => {
            pin.disabled = false;
            pin.classList.remove('disabled');
        });

        if (!restaurant || !date || !time) return;

        try {
            const bookings = await fetchBookings();
            for (const b of bookings) {
                if (b.restaurant === restaurant && b.date === date && b.time === time) {

                    const pin = tablePins.find(p => p.dataset.table === String(b.table));
                    if (pin) {
                        pin.disabled = true;
                        pin.classList.add('disabled');
                        if (pin.classList.contains('selected')) {
                            pin.classList.remove('selected');
                            selectedTable = '';
                        }
                    }
                }
            }
        } catch (err) {
            console.error('Failed to update tables', err);
        }
    }

    submitBtn?.addEventListener('click', async () => {
        const restaurant = restaurantSelect?.value;
        const date = dateInput?.value;
        const time = selectedTime;
        const table = selectedTable;

        // basic validation
        if (!restaurant || !date || !time || !table) {
            alert('Заповніть усі поля, оберіть час і столик.');
            return;
        }

        const dt = new Date(`${date}T${time}:00`);
        if (isNaN(dt.getTime()) || dt.getTime() < Date.now()) {
            alert('Невірна дата/час або час вже пройшов.');
            return;
        }

        try {
            const bookings = await fetchBookings();
            const taken = bookings.some(b => 
                b.restaurant === restaurant && b.date === date && b.time === time && String(b.table) === String(table)); 

            if (taken) { 
                alert(`Стіл ${table} вже зайнятий в ${restaurant} на ${date} ${time}`);
                await updateDisabledTables();
                return;
            }

            const newBooking = {
                id: String(Date.now()),
                ...user,
                restaurant,
                date,
                time,
                table,
            };

            await addBookingToBin(newBooking);

            alert('Бронювання успішно створене!');

            await updateDisabledTables();

        } catch (err: any) {
            console.error(err);
            alert('Не вдалося створити бронювання: ' + (err.message || 'невідома помилка'));
        }
    });
});
